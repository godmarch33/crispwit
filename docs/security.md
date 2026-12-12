---
title: Безопасность
---

# Безопасность

Какие проверки безопасности идут в CI, какие риски OWASP Top 10 они закрывают и что ещё предстоит. Источник правды — `.github/workflows/ci.yml`, `next.config.ts`, `.zap/rules.tsv`.

## Проверки в CI

Все jobs ниже входят в `needs` проверки **CI result**: упавший скан блокирует слияние.

| Job | Инструмент | Что проверяет | Падает, когда |
|---|---|---|---|
| OWASP Top 10 web scan (ZAP) | OWASP ZAP baseline 2.17.1 (`scripts/zap-baseline.sh`) | Пассивный DAST собранного артефакта: обходит страницы и проверяет каждый ответ на заголовки, утечки, куки, смешанный контент, уязвимые JS-библиотеки | любое правило с уровнем `FAIL` в `.zap/rules.tsv` |
| OWASP Top 10 code scan (Semgrep) | Semgrep 1.187 с набором `p/owasp-top-ten` (`scripts/semgrep-owasp.sh`) | SAST кода, скриптов, workflows и настроек Dependabot по правилам, размеченным категориями OWASP | любая находка; результаты уходят в Security → Code scanning |
| Snyk (dependencies and code) | Snyk CLI 1.1309 | `snyk test` — уязвимости продакшен-зависимостей; `snyk code test` — SAST; на `main` — `snyk monitor` | уязвимость high или critical |
| E2E and pixel tests | Playwright, `e2e/security-headers.spec.ts` | заголовки безопасности на каждой странице и статике; любая ошибка в консоли, включая нарушения CSP | заголовка нет или он ослаблен |
| CodeQL (отдельный workflow) | CodeQL `security-extended` | SAST JS/TS и workflows | находки видны в Security |
| Dependency audit | `npm audit`, dependency review | известные уязвимости зависимостей; новые зависимости в PR | high и выше |

Локально: `npm run scan:code`; для ZAP сначала `npm run build && PORT=3124 npm start`, затем `npm run scan:web`. Отчёты — в `reports/zap/` и `reports/semgrep/`.

## OWASP Top 10:2025

Категории по [OWASP Top 10:2025](https://owasp.org/Top10/2025/). «Сейчас» — что закрыто проверками, «дальше» — что добавить вместе с функциональностью.

| Категория | Сейчас | Дальше |
|---|---|---|
| **A01 Broken Access Control** | Аккаунтов и серверных данных пока нет; Semgrep и CodeQL ищут открытые редиректы и SSRF | D1: тесты RLS в Supabase («пользователь видит только свои строки»); D4: e2e «без подписки экраны Plus закрыты» |
| **A02 Security Misconfiguration** | Заголовки в `next.config.ts` (ниже), без `X-Powered-By`; e2e-тест заголовков; ZAP проверяет каждый ответ | L2: проверить, что Vercel отдаёт те же заголовки и HTTPS-редиректы |
| **A03 Software Supply Chain Failures** | Snyk, `npm audit`, dependency review, `npm ci` по lock-файлу; actions и Docker-образы закреплены по SHA; Dependabot с карантином 7 дней (`cooldown`); аттестация сборки; уязвимый minimatch 10.x в typedoc заменён на 11.x (`overrides` и патч, ниже) | снять заплатку typedoc после его релиза с minimatch 11 |
| **A04 Cryptographic Failures** | HSTS на 2 года; секретов в коде нет (secret scanning и push protection в GitHub) | D2: куки сессии `Secure`, `HttpOnly`, `SameSite` — ZAP проверяет их правилами 10010, 10011, 10054 |
| **A05 Injection** | CSP; React экранирует вывод; `calc` в контенте считается без `eval`; Semgrep и CodeQL ищут XSS и инъекции | D1–Q4: параметризованные запросы Supabase, проверка входа server actions и вебхука на границе |
| **A06 Insecure Design** | Принципы fail fast на границах и тесты поведения (`CLAUDE.md`) | Q4: проверка подписи вебхука Paddle и идемпотентность — с тестами |
| **A07 Authentication Failures** | Входа пока нет | D2: magic link Supabase, срок жизни ссылки, ограничение частоты; e2e входа |
| **A08 Software or Data Integrity Failures** | Аттестация происхождения артефакта, SHA-256 артефакта сверяется перед тестами; `content:check` проверяет контент по схеме | Q4: подпись вебхуков Paddle |
| **A09 Security Logging and Alerting Failures** | — | L2: логи Vercel, оповещения об ошибках; A1: события оплаты и возвратов |
| **A10 Mishandling of Exceptional Conditions** | Любая ошибка в консоли роняет e2e-тест; хранилище работает в памяти, если localStorage недоступен | L2: страницы 404 и 500 без деталей ошибки (ZAP 90022 проверит) |

## Заголовки безопасности

Задаются в `next.config.ts` для всех ответов, проверяются `e2e/security-headers.spec.ts` и ZAP.

| Заголовок | Значение | Зачем |
|---|---|---|
| `Content-Security-Policy` | `default-src 'self'`, скрипты и стили только свои, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'` | ограничивает XSS и встраивание |
| `X-Frame-Options` | `DENY` | защита от кликджекинга в старых браузерах |
| `X-Content-Type-Options` | `nosniff` | браузер не угадывает тип файла |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | адреса страниц не уходят на чужие сайты |
| `Permissions-Policy` | камера, микрофон, геолокация, оплата, USB, Topics выключены | сторонний код не получит доступ к устройствам |
| `Cross-Origin-Opener-Policy` | `same-origin` | чужие окна не получают ссылку на наше |
| `Cross-Origin-Resource-Policy` | `same-origin`; `cross-origin` у OG-картинок | наши файлы не встраиваются чужими сайтами; картинки превью показывают мессенджеры и соцсети |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains` | только HTTPS (на `localhost` браузер его игнорирует) |

### Сервис-воркер

`public/sw.js` (задача H3) показывает офлайн-страницу `/offline`, когда страница не загружается без связи. Проверяют `e2e/offline.spec.ts` и ZAP.

- **Что хранит:** только `/offline` и файлы сборки, на которые ссылается её HTML (стили, скрипты, шрифт из `/_next/static/`). Страницы, ответы и данные игрока он не кэширует: онлайн каждый запрос идёт в сеть, как без него.
- **Заголовки `/sw.js`:** `Cache-Control: no-cache` — исправление доходит до телефонов при следующем открытии; собственная CSP `default-src 'self'` — воркер может обращаться только к своему сайту. Область действия — весь сайт (`/`), поэтому файл лежит в корне.
- **Регистрация** — `src/components/offline/ServiceWorker.tsx`, только в production-сборке. Неудачная регистрация ничего не ломает: сайт работает как без воркера.
- **Обновление офлайн-страницы:** телефоны забирают её заново, когда меняется код воркера. Поменяли `/offline` — поднимите `CACHE` в `public/sw.js` (`offline-v1` → `offline-v2`), иначе у вернувшихся игроков останется прежняя версия (целая и рабочая, но старая).

## Принятые риски

Каждый записан и в `.zap/rules.tsv` (уровень `WARN`: показывается в отчёте, не роняет CI; или `OUTOFSCOPE` для отдельных адресов).

- **`'unsafe-inline'` в `script-src` и `style-src` (ZAP 10055).** Страницы пререндерятся (`cacheComponents`), и Next кладёт в них встроенные загрузочные скрипты; React пишет атрибуты `style` (задержки анимации клеток). Nonce-подход потребует рендерить каждую страницу на запрос, а это потеря статики и скорости (Lighthouse ≥ 90 в Q1). Риск невысокий: приложение не выводит пользовательский HTML. Пересмотреть, если появится пользовательский контент.
- **Параметр `g` страницы шеринга попадает в атрибуты (ZAP 10031, только для `/s/<номер>?g=…`).** Адрес картинки превью (`og:image`, `twitter:image`) и `og:url` содержат `g` по замыслу: картинка рисует результат из ссылки (H2). До разметки `g` проходит `readSharedResult` (`src/lib/shared-result.ts`, тесты): пропускаются только 4 буквы из `w`, `h`, `m`, `x`, иначе страница показывает обычный лендинг. React к тому же экранирует атрибуты. В `.zap/rules.tsv` правило 10031 выключено строкой `OUTOFSCOPE` только для этих адресов, на остальных оно по-прежнему роняет CI. Обход ZAP в CI начинается с `/` и до `/s/` не доходит; проверка вручную — `TARGET="http://127.0.0.1:3124/s/9?g=whmx" npm run scan:web`.
- **Нет `Cross-Origin-Embedder-Policy` (ZAP 90004).** `require-corp` заблокирует оверлей Paddle (Q4) и рекламные пиксели (A2), а межсайтовая изоляция приложению не нужна (нет `SharedArrayBuffer`). COOP и CORP при этом стоят и проверяются e2e-тестом.

Риск вне ZAP: **превью PR на Netlify и test на Render открыты всем, у кого есть адрес** (`docs/environments.md`). Пароль на бесплатных тарифах недоступен. Превью закрыты от поисковиков заголовком `X-Robots-Tag: noindex`, test — пока нет (закрыть в L2). В preview и test нет настоящих данных и production-ключей, только тестовые. PR из чужих форков Netlify собирает после одобрения основателя (политика untrusted deploys «Require approval»). Образ test в GHCR публичный: в нём только собранное приложение без `.env`, исходники и так открыты. Deploy hook Render — секрет окружения `test`, куда деплоит только `main`.

Заметки на будущее: Paddle (Q4), PostHog (A1) и пиксели (A2) потребуют добавить их домены в CSP (`script-src`, `connect-src`, `frame-src`, `img-src`); картинки для писем (Q6) — отдавать с `Cross-Origin-Resource-Policy: cross-origin` на своих путях, как уже сделано для OG-картинок `/opengraph-image` и `/s/<номер>/og` (H2, `next.config.ts`).

## Snyk: настройка (делает основатель, один раз)

Без токена job Snyk проходит с предупреждением «Snyk did not run», остальные проверки работают.

1. Войти на [snyk.io](https://snyk.io) через GitHub. Организация проекта — `godmarch33`: CI передаёт её флагом `--org` (`SNYK_ORG` в `ci.yml`), потому что «Preferred Organization» аккаунта — другой проект, и без флага `snyk monitor` положил бы crispwit туда. **Snyk Code** в организации `godmarch33` включён 2026-12-09 (Settings → Snyk Code).
2. Создать токен: лучше Personal Access Token со сроком действия (Account settings → Personal Access Tokens) или личный API-токен (Account settings → General → Auth Token). Токен со сроком нужно перевыпускать до истечения.
3. Положить токен в GitHub Environment `security-scan` (окружение создаётся первым прогоном CI или вручную в Settings → Environments):
   ```bash
   gh secret set SNYK_TOKEN --env security-scan -R godmarch33/crispwit
   ```
   В обычном терминале команда спросит значение сама: токен не нужно вставлять в чат или в файлы. В Claude Code через `!` ввода нет: `gh` прочитает пустой ввод и сохранит **пустой** секрет. Там скопируйте токен в буфер и передайте его через канал (Wayland; на X11 — `xclip -selection clipboard -o`):
   ```bash
   wl-paste --no-newline | gh secret set SNYK_TOKEN --env security-scan -R godmarch33/crispwit
   ```
   Или задайте секрет на сайте: Settings → Environments → `security-scan` → Environment secrets.
4. Перезапустить CI. После первого прогона на `main` проект появится в Snyk (`snyk monitor`), и Snyk будет присылать письма о новых уязвимостях.

Окружение `security-scan` без обязательного одобрения: токен только читает. В PR от Dependabot секреты окружений недоступны, там Snyk пропускается, а `npm audit` и dependency review работают.

## Временные заплатки зависимостей

- **minimatch в typedoc** (GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4, обе moderate). typedoc 0.28.20 требует minimatch 10.x, исправления есть только в 11.x. `overrides.typedoc.minimatch: ^11.0.8` ставит 11.x, а `patches/typedoc+0.28.20.patch` (применяется `postinstall`) заменяет убранный в minimatch 11 `matchOne` тем же кодом, что в upstream-PR TypeStrong/typedoc#3169. Документация собирается побайтно так же, как до замены. Снять оба, когда typedoc выпустит поддержку minimatch 11 (issue TypeStrong/typedoc#3150).

## Обновление сканеров

Образы ZAP и Semgrep и версия Snyk CLI закреплены в `scripts/zap-baseline.sh`, `scripts/semgrep-owasp.sh` и `ci.yml`. Обновлять раз в 1–2 месяца вручную: новый digest — `docker pull <образ>:<версия> && docker inspect --format '{{index .RepoDigests 0}}' <образ>:<версия>`. Набор правил Semgrep берётся из реестра при каждом прогоне, поэтому новая находка может появиться без изменения кода: её исправляют или записывают как принятый риск с причиной.
