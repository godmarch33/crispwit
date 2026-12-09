---
title: Окружения
---

# Окружения

| Окружение | Где | Когда обновляется | Для чего |
|---|---|---|---|
| **dev** | на своём компьютере: `npm run dev`, http://localhost:3000 | при сохранении файла | разработка |
| **test** | Netlify Deploy Preview: `https://deploy-preview-<номер PR>--<проект>.netlify.app` | при каждом push в ветку открытого PR | проверить результат PR на телефоне до слияния |
| **prod** | Vercel, crispwit.com | после слияния в `main` | пользователи; появится в задаче L2 |

Ключей сервисов пока нет ни в одном окружении. Они появятся с D1 (Supabase). Правило такое: dev хранит ключи в `.env.local`, test — в переменных Netlify только с тестовыми ключами, prod — в Vercel. Ключи не кладутся в репозиторий и не пишутся в чат.

## Dev: запуск на своём компьютере

### Что нужно

- **Node 24.** Версия записана в `.nvmrc`. Проще всего поставить через [nvm](https://github.com/nvm-sh/nvm): `nvm install` в папке проекта ставит и включает нужную версию. npm 11 идёт вместе с Node 24.
- **Git.**
- **Python 3** — для `npm run tokens:check`.
- **Docker** — только для пиксельных тестов (`npm run visual`) и сканов безопасности (`npm run scan:web`, `npm run scan:code`).
- **Chromium для Playwright** — для `npm run e2e`, ставится один раз: `npx playwright install chromium`.

### Первый запуск

```bash
git clone https://github.com/godmarch33/crispwit.git
cd crispwit
nvm install     # Node из .nvmrc
npm ci          # зависимости ровно по package-lock.json; postinstall накладывает патч typedoc
npm run dev     # http://localhost:3000
```

Страницы: `/` — главная, `/today` — задача дня, `/challenge` — прохождение, `/design` — токены палитры.

Код и контент (`content/days/*.json`) подхватываются без перезапуска. `npm run dev` показывает dev-режим: страницы компилируются по запросу, CSP разрешает `unsafe-eval`, React пишет предупреждения. Тесты проверяют не его, а сборку, поэтому перед PR смотрите и её:

```bash
npm run build   # сначала content:check, затем standalone-сборка
npm start       # http://localhost:3000, тот же сервер, что в артефакте CI
```

### Редактор

`tsc` в проекте — TypeScript 7, а в `node_modules/typescript` лежит обёртка с API 6.0 для ESLint и typedoc. Редактор, который берёт TypeScript оттуда, не находит стандартную библиотеку и подчёркивает весь код: `Cannot find name 'Record'`, `An async function or method must return a 'Promise'`. Код при этом в порядке (`npm run typecheck` зелёный), нужно переключить редактор:

- **JetBrains (WebStorm, IDEA):** Settings → Languages & Frameworks → TypeScript → TypeScript: `node_modules/@typescript/old`.
- **VS Code:** `"typescript.tsdk": "node_modules/@typescript/old/lib"` в `.vscode/settings.json` или расширение `TypeScriptTeam.native-preview` (TypeScript 7).

Подробнее — в [CI/CD](ci-cd.md#node-и-typescript), раздел «Node и TypeScript».

### Посмотреть с телефона в той же сети

```bash
hostname -I               # Linux; на macOS: ipconfig getifaddr en0
npm run dev -- -H <IP>    # на телефоне и на компьютере: http://<IP>:3000
```

- Без `-H` страница по IP не оживает: Next блокирует свои dev-ресурсы для чужих адресов и пишет в терминал `Blocked cross-origin request`. С `-H` адрес `localhost` перестаёт отвечать, на компьютере тоже открывайте `http://<IP>:3000`.
- Порт 3000 должен быть открыт в файрволе компьютера.
- Страница по `http://` не считается защищённой, поэтому кнопка копирования результата сработает с ошибкой. Копирование проверяйте в test (там HTTPS) или на `localhost`.

### Прогресс и дата

- Прогресс лежит в браузере, в `localStorage` под ключом `crispwit:progress:v1`. Чтобы начать заново, удалите его: DevTools → Application → Local Storage или `localStorage.removeItem("crispwit:progress:v1")` в консоли.
- Задача дня выбирается по локальной дате устройства и меняется в полночь. В e2e и пиксельных тестах время зафиксировано (`e2e/support/test.ts`).

### Тесты и проверки

```bash
npm run test:watch   # модульные и компонентные тесты в режиме наблюдения (цикл TDD)
```

Полный набор проверок перед PR — в [CI/CD](ci-cd.md), раздел «Те же проверки локально», и в `CLAUDE.md`, шаг 5.

## Test: превью каждого PR на Netlify

На каждый pull request Netlify собирает приложение и выкладывает его по отдельному адресу. Push в ветку PR пересобирает превью по тому же адресу. После слияния превью остаётся доступным, но больше не обновляется.

### Почему Netlify

Нужна бесплатная площадка, разрешённая для коммерческого проекта, с отдельным адресом на каждый PR и поддержкой нашего Next.js 16.5 с `cacheComponents`. Сверено в декабре 2026.

| Площадка | Итог | Почему |
|---|---|---|
| **Netlify Free** | **выбрана** | Коммерческое использование разрешено. Deploy Preview и branch deploy не тратят кредиты, тратят только production-деплои и трафик. Адаптер Next.js (OpenNext) заявляет полную поддержку Cache Components. Сборка проверена локально: основной цикл проходит e2e. |
| Vercel Hobby | нет | Тариф только для некоммерческого личного использования. Crispwit — коммерческий проект, ему нужен Pro ($20 в месяц), то есть уже не бесплатно. Production будет на Vercel Pro (L2), превью там появятся вместе с ним. |
| Cloudflare Workers | нет | В адаптере OpenNext для Cloudflare открыты ошибки с `cacheComponents`: ответы 500, зависания, сбои гидратации. |
| Render, Koyeb, Cloud Run | нет | Превью на каждый PR пришлось бы собирать самим в GitHub Actions. Koyeb и Cloud Run просят банковскую карту, бесплатные сервисы засыпают при простое. |

### Сколько это стоит

Тариф Free — 300 кредитов в месяц, без карты и без доплат.

| Что | Кредиты |
|---|---|
| Deploy Preview и branch deploy | 0 |
| Production-деплой | 15 (у нас пропускается, см. ниже) |
| 10 000 запросов | 2 |
| 1 ГБ трафика | 20 |
| Серверные функции, 1 ГБ·час | 10 |

- Production-сборки выключены в `netlify.toml` (`[context.production] ignore = "exit 0"`): в `main` бывает несколько слияний в день, и по 15 кредитов за каждое лимит кончился бы за неделю. Правило защищает тест `scripts/netlify.test.ts`.
- Когда кредиты кончаются, Netlify ничего не списывает, а ставит все проекты на паузу («Site not available») до следующего месяца. Расход виден на странице Usage команды.
- Для одного тестировщика остаётся только трафик превью, это малая часть лимита.

### Настройка (основатель, один раз)

1. Зарегистрироваться на [app.netlify.com](https://app.netlify.com) через GitHub, тариф Free.
2. **Add new project → Import an existing project → GitHub.** В окне GitHub дать приложению Netlify доступ только к репозиторию `godmarch33/crispwit` (Only select repositories).
3. Имя проекта — например, `crispwit-test`: оно войдёт в адрес превью. Ветка — `main`. Команду сборки Netlify возьмёт из `netlify.toml`. Остальные поля оставить пустыми, переменные окружения не нужны.
4. **Deploy.** Первая сборка `main` завершится как **Canceled** — так и задумано: production не собирается.
5. В настройках проекта (Project configuration), раздел **Continuous deployment**:
   - **Branches and deploy contexts:** Deploy Previews — «Any pull request against your production branch / branch deploy branches» (по умолчанию так и есть), Branch deploys — только production branch.
   - **Сборки из форков** (untrusted deploys) — оставить «Require approval» (по умолчанию). Репозиторий публичный, и PR из чужого форка не должен запускать сборку без вашего одобрения.
   - **Collaboration tools → Configure:** выключить Netlify Drawer для Deploy Previews. Панель подгружает скрипт с домена Netlify, наш CSP разрешает только свои скрипты, поэтому панель не заработает и даст ошибки в консоли. На любой ошибке консоли падают e2e.
6. По желанию: **Project configuration → Notifications → Deploy notifications** → комментарий в GitHub PR, когда Deploy Preview готов. Без этого ссылка всё равно видна в проверках PR.
7. Открыть первый же PR и убедиться, что в проверках появился Deploy Preview, а на странице Deploys production-деплой из `main` значится **Canceled**, а не Published. Если production опубликовался, сразу остановите сборки (Continuous deployment → Build settings → Stop builds) и напишите агенту.

### Как проверять PR

1. В PR, в блоке проверок, найдите **Deploy Preview** от Netlify. Ссылка Details (или комментарий бота) ведёт на превью. Сборка занимает 1–2 минуты после push.
2. Адрес: `https://deploy-preview-<номер PR>--<проект>.netlify.app`. Его можно открыть на телефоне: страница отдаётся по HTTPS, копирование результата работает.
3. У каждого PR свой адрес, а значит свой `localStorage`: прогресс в каждом превью начинается с нуля.
4. Если сборка упала, проверка в PR красная, а лог лежит в Netlify → Deploys. Обычно ту же ошибку раньше показывает CI.
5. Автоматическая проверка превью: `BASE_URL=https://deploy-preview-<N>--<проект>.netlify.app npm run e2e` прогоняет основной цикл и заголовки безопасности против самого превью.

### Ограничения

- **Превью доступно всем, у кого есть ссылка.** Пароль на тарифе Free недоступен. Netlify отдаёт превью с `X-Robots-Tag: noindex`, чтобы их не индексировали поисковики. Поэтому в test не бывает настоящих данных и production-ключей (`docs/security.md`, «Принятые риски»).
- **Test ≠ prod.** Netlify и Vercel по-разному кэшируют и отдают ответы. Поведение, зависящее от платформы (заголовки, кэш), проверяется ещё раз на Vercel в L2.
- **Ключи для test** (с D1 и Q4): только тестовые (отдельный проект Supabase, Paddle sandbox), в переменных Netlify с областью Deploy Previews.

### Проверить сборку Netlify локально

Нужно, когда меняются `netlify.toml`, `next.config.ts` или версия Next. Аккаунт не нужен:

```bash
npx -y netlify-cli@27.23.1 build --offline --context deploy-preview
npx -y netlify-cli@27.23.1 serve --offline --context deploy-preview --port 3125   # во втором терминале — e2e:
BASE_URL=http://localhost:3125 npm run e2e
```

Локальный прокси Netlify CLI добавляет `X-Powered-By: Express`. Поэтому тесты заголовков безопасности локально падают на этой проверке и только на ней. Настоящий Netlify проверяется по адресу превью (пункт 5 в «Как проверять PR»). CLI пишет служебные файлы в `.netlify/`, эта папка в `.gitignore`.
