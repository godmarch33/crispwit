---
title: CI/CD
---

# CI/CD

Всё, что проверяет и собирает GitHub Actions, и как этим пользоваться. Источник правды — файлы в `.github/`.

## Workflows

| Файл | Когда запускается | Что делает |
|---|---|---|
| `ci.yml` (CI) | каждый pull request (и смена его меток), каждый push в `main`, вызов из релиза | проверки, модульные и компонентные тесты с покрытием, сборка и упаковка артефакта, e2e и пиксельные тесты артефакта, сканы безопасности (ZAP, Semgrep, Snyk), документация, аудит зависимостей, охрана защищённых тестов; после слияния в `main` — образ артефакта и деплой в test на Render |
| `release.yml` (Release) | push тега `vX.Y.Z` | сверяет тег с версией в `package.json`, прогоняет весь CI на этом коммите, публикует GitHub Release с артефактом |
| `docs-pages.yml` (Docs on Pages) | после успешного CI на `main` | выкладывает документацию, собранную этим CI, на GitHub Pages (выключено, пока Pages не настроен) |
| `codeql.yml` (CodeQL) | pull request, push в `main`, по понедельникам | анализ безопасности кода JS/TS и самих workflows |
| `dependabot.yml` | по понедельникам | группированные обновления npm-пакетов и actions |

## Jobs в CI

| Job | Что проверяет | Артефакт |
|---|---|---|
| Workflow lint | `actionlint` вместе с `shellcheck` для всех workflows | — |
| Lint, types, tokens, content | ESLint, `npm run typecheck` (`next typegen`, затем `tsc --noEmit`: на чистой копии без `next typegen` нет типов маршрутов вроде `LayoutProps`), контраст палитры, `content:check` | — |
| Unit and component tests, coverage | Vitest: модульные тесты в Node и компонентные в jsdom (Testing Library); пороги покрытия для `src/lib/**` и `scripts/lib/**`; аннотации упавших тестов в PR; сводка покрытия в отчёте job | `test-reports`: JUnit, HTML и lcov покрытия |
| Build and package | `npm run build` (сначала `content:check`) и упаковка standalone-сервера; на push — аттестация происхождения сборки | `crispwit-build`: `crispwit-<версия>-<коммит>.tar.gz` и `.sha256` |
| E2E and pixel tests of the artifact | скачивает тот же артефакт, сверяет SHA-256, запускает `node server.js` (`.github/actions/serve-artifact`); в закреплённом образе Playwright прогоняет e2e основного цикла, заголовки безопасности и пиксельное сравнение 34 экранов с эталонами (`docs/testing.md`) | `e2e-reports`: HTML-отчёт, JUnit, разница скриншотов, трейсы упавших тестов |
| OWASP Top 10 web scan (ZAP) | пассивный DAST того же артефакта; правила и принятые риски в `.zap/rules.tsv` (`docs/security.md`) | `zap-report`: HTML, JSON, Markdown; сводка в отчёте job |
| OWASP Top 10 code scan (Semgrep) | Semgrep с набором `p/owasp-top-ten`; любая находка роняет job | SARIF в Security → Code scanning |
| Snyk (dependencies and code) | `snyk test` и `snyk code test` (high и выше), на `main` — `snyk monitor`; токен в окружении `security-scan`, без него job проходит с предупреждением | — |
| API docs | TypeDoc; экспорт без JSDoc-комментария роняет сборку | `docs` |
| Dependency audit | `npm audit` продакшен-зависимостей (high и выше); в PR — dependency review новых зависимостей | — |
| Protected tests unchanged | только в PR: падает, если изменены или удалены компонентные, e2e или пиксельные тесты, пока основатель не поставил метку `tests-approved` | — |
| **CI result** | общий итог: падает, если упал или отменён любой job выше | — |
| Test environment image | только `main` (push или ручной запуск), после CI result: артефакт → образ в GHCR (`docker/server/Dockerfile`) с аттестацией | образ `ghcr.io/godmarch33/crispwit:<коммит>` и `:main` |
| Deploy and check the test environment | после образа, если задана переменная `TEST_URL`: deploy hook Render с образом по digest, ожидание нового `BUILD_ID` (`scripts/wait-for-build.sh`), e2e против test (`docs/environments.md`) | `test-env-e2e-reports` при падении |

Защиту ветки `main` достаточно настроить на одну обязательную проверку — **CI result**. Новые jobs добавляются в её `needs`, и настройки репозитория менять не нужно. Исключение — два job деплоя в test: они идут после CI result и только на `main`, так что pull request никогда не деплоит.

## Node и TypeScript

**Node 24** (LTS Krypton, поддержка до 30 апреля 2028). Версия записана в трёх местах, их согласованность проверяет `scripts/toolchain.test.ts`:

- `.nvmrc` — для CI (`node-version-file`) и локально (`nvm use`);
- `engines.node: "24.x"` — для хостинга (Vercel берёт мажорную версию отсюда), npm на другой версии предупреждает `EBADENGINE`;
- `@types/node` той же мажорной версии — типы не обещают API новее рантайма.

`engine-strict` не включён: он блокирует и установку только lock-файла, которую Dependabot выполняет на своей версии Node.

**TypeScript 7 рядом с TypeScript 6.0** — схема из заметок к релизу TypeScript 7.0 и документации Next.js 16.5 (`node_modules/next/dist/docs/app/api-reference/config/eslint.md`). У TypeScript 7 пока нет JavaScript API (обещан в 7.1), а `typescript-eslint`, `eslint-config-next` и typedoc его загружают.

| Запись в `package.json` | Что ставится | Кто пользуется |
|---|---|---|
| `@typescript/native` → `npm:typescript@^7.0.2` | компилятор на Go, команда `tsc` | `npm run typecheck` |
| `typescript` → `npm:@typescript/typescript6@~6.0.2` | API TypeScript 6.0 (сам компилятор лежит в `@typescript/old`), команда `tsc6` | ESLint (`typescript-eslint`), typedoc, проверка типов в `next build` (Next находит пакет `typescript` и запускает его `tsc6`) |

- TypeScript 7 нельзя ставить под именем `typescript`: ESLint и typedoc падают, `npm ci` ломается (PR #8). Это ловит `scripts/toolchain.test.ts`, а Dependabot держит `typescript` ниже 6.1.
- `npm ls` помечает `@typescript/native@7.0.2` как invalid: `typescript-estree` объявляет его необязательной зависимостью для экспериментального бэкенда tsgo и ждёт 7.1+. Бэкенд выключен, на работу это не влияет; пометка уйдёт с TypeScript 7.1.
- **Редактор.** В `node_modules/typescript` лежит обёртка без `lib.*.d.ts` и `tsserver.js`. Редактор, который берёт TypeScript оттуда, не находит стандартную библиотеку (`Cannot find name 'Promise'`). Есть два варианта:
  - языковой сервер TypeScript 7: в VS Code — расширение `TypeScriptTeam.native-preview`; плагин Next в TypeScript 7 не работает;
  - TypeScript 6 из `node_modules/@typescript/old`: в VS Code — `"typescript.tsdk": "node_modules/@typescript/old/lib"`; в JetBrains — Settings → Languages & Frameworks → TypeScript → пакет `node_modules/@typescript/old`.
- **`tsconfig.json`:** `verbatimModuleSyntax` и `erasableSyntaxOnly` держат код «стираемым». Node 24 сам снимает типы (`process.features.typescript` равно `"strip"`), и Next 16.5 так загружает `next.config.ts`. Enum, namespace, параметры-свойства и импорт типа без `import type` ловит проверка типов, а не падение при запуске.
- Dependabot может не поддерживать алиасы npm. Если PR на TypeScript 7 не приходят, обновлять вручную: `npm install -D @typescript/native@npm:typescript@^7.x`.
- **Как снять схему:** когда `typescript-eslint`, `eslint-config-next` и typedoc поддержат TypeScript 7, поставить `"typescript": "^7.x"`, убрать `@typescript/native`, исключение в `dependabot.yml` и проверку API 6.0 в `scripts/toolchain.test.ts`.

## Артефакт сборки

Один архив на коммит: Next.js в режиме `output: "standalone"` вместе со статикой и `public/`. Для запуска нужен только Node (версия в `.nvmrc`), `node_modules` ставить не нужно.

```bash
gh run download <run-id> -n crispwit-build -R godmarch33/crispwit
sha256sum --check crispwit-*.tar.gz.sha256
tar -xzf crispwit-*.tar.gz
PORT=3000 node crispwit/server.js
```

- **Воспроизводимость.** Архив собирается с фиксированными временем, владельцем и порядком файлов, поэтому тот же коммит даёт те же байты.
- **Метаданные.** В `crispwit/build-info.json` записаны версия, коммит, ветка или тег и версия Node.
- **Секреты.** Файлы `.env` в архив не попадают: секреты задаёт окружение хостинга.
- **Происхождение.** Сборки из `main` и релизов подписаны аттестацией: `gh attestation verify crispwit-*.tar.gz -R godmarch33/crispwit`.

Срок хранения в Actions: сборка и документация — 30 дней, отчёты тестов и сканов — 14 дней. Релизные архивы хранятся в GitHub Releases без срока.

## Релиз

1. Поднять версию в pull request: `npm version patch --no-git-tag-version`, закоммитить `package.json` и `package-lock.json`.
2. После слияния поставить тег на коммит в `main`: `git tag v0.1.1 <commit> && git push origin v0.1.1`.
3. Workflow Release проверит, что тег совпадает с `package.json`, прогонит CI и опубликует релиз с архивом, контрольной суммой и автоматическими заметками.

## Документация

`npm run docs` собирает TypeDoc в `docs-site/` (откройте `docs-site/index.html`). В сайт входят API модулей `src/lib`, `src/content`, `scripts/lib` и документы `docs/ci-cd.md`, `docs/MVP_PLAN.md`, `content/README.md`. Каждый экспорт этих модулей — контракт и обязан иметь JSDoc-комментарий.

Чтобы публиковать документацию на GitHub Pages (делается один раз):

1. Settings → Pages → Source: **GitHub Actions**.
2. `gh variable set DOCS_ON_PAGES --body true -R godmarch33/crispwit`.

После этого каждый успешный CI на `main` выкладывает свою сборку документации. Docs on Pages не пересобирает документацию, а берёт артефакт из этого CI.

## Безопасность цепочки поставки

- **Actions закреплены по SHA коммита** с комментарием версии. Dependabot обновляет их раз в неделю.
- **Минимальные права.** По умолчанию `contents: read` или `permissions: {}`. Права на запись выдаются только тем jobs, которым они нужны: аттестация, релиз, Pages, CodeQL и загрузка SARIF Semgrep (`security-events: write`), публикация образа test (`packages: write`). Релиз передаёт вызванному CI и `packages: write`: GitHub сверяет права вложенных jobs при загрузке, даже если на теге job образа пропускается.
- **Токен не остаётся в рабочей копии:** `persist-credentials: false` в каждом `checkout`.
- **Docs on Pages запускается только для доверенных прогонов:** успешный CI после push в `main`, не pull request.
- **Секреты — только в GitHub Environments.** `SNYK_TOKEN` — в окружении `security-scan` (без одобрения, токен только читает; настройка в `docs/security.md`). `RENDER_DEPLOY_HOOK` — в окружении `test`, куда деплоить может только ветка `main`; одобрения нет, test обновляется сам после каждого слияния (`docs/environments.md`). Ключи Vercel и Supabase появятся в L2 и D1, для production — с обязательным одобрением.
- **Проверки уязвимостей:** CodeQL (`security-extended`), Semgrep OWASP Top 10, ZAP baseline, Snyk, dependency review в PR, `npm audit` на каждом прогоне. Карта по OWASP Top 10:2025 — в `docs/security.md`.
- **Docker-образы закреплены по digest:** Playwright, ZAP, Semgrep, actionlint, Node для dev-среды (`docker/dev/Dockerfile`, `docs/environments.md`). Обновляются вручную (`docs/testing.md`, `docs/security.md`).
- **Карантин обновлений:** Dependabot предлагает версию не раньше чем через 7 дней после выхода (`cooldown`).

## Те же проверки локально

```bash
npm run check                                           # lint, typecheck, test:coverage, tokens:check, content:check, docs, build (в Docker: make check)
npm run package                                         # dist/crispwit-*.tar.gz
npm run e2e                                             # e2e против сборки (Playwright сам запустит npm start)
npm run visual                                          # пиксельные тесты в закреплённом образе Playwright
PORT=3124 npm start & npm run scan:web                  # ZAP baseline против запущенной сборки
npm run scan:code                                       # Semgrep OWASP Top 10
bash scripts/protected-tests.sh origin/main             # не изменены ли защищённые тесты
docker run --rm -v "$PWD":/repo -w /repo rhysd/actionlint:1.7.12   # после правки workflows
```

## Настройка репозитория (делает основатель, один раз)

1. **Ruleset для `main`** (Settings → Rules → Rulesets): только через pull request, обязательная проверка **CI result**, ветка актуальна перед слиянием, без force push и удаления.
2. **Pages** — см. «Документация».
3. **Code security** (Settings → Code security): Dependency graph и Dependabot alerts включены 2026-12-09 (без них dependency review в CI получает 403); secret scanning и push protection уже включены. Остаётся по желанию включить Dependabot security updates.
4. **Snyk:** токен в окружении `security-scan`, см. `docs/security.md`.
5. **Метка `tests-approved`** для одобрения изменений защищённых тестов (`docs/testing.md`); ставит только основатель.
6. **Test-среда:** публичный образ в GHCR, сервис на Render, окружение `test` с секретом `RENDER_DEPLOY_HOOK` и переменная `TEST_URL` — `docs/environments.md`, раздел «Test».

## Что дальше

- **L2:** деплой на Vercel, production из `main`. Решить, собирает ли Vercel сам или выкладывает готовую сборку через `vercel deploy --prebuilt`. Превью каждого PR уже есть (Netlify Deploy Preview, вне GitHub Actions), test из `main` — тот же артефакт на Render (`docs/environments.md`).
- **L1:** e2e-тесты квиза, оплаты и входа появятся вместе с этими экранами (Q2, Q4, D2). Пороги покрытия поднимаются по мере роста тестов.
- **Обновление окружения:** снять схему TypeScript 6 + 7, когда инструменты поддержат TypeScript 7 (раздел «Node и TypeScript»). Node 24 с 20 октября 2026 в режиме Maintenance LTS, Active LTS — Node 26. Переход на Node 26 — по решению основателя: `.nvmrc`, `engines.node` и `@types/node` меняются вместе, их сверяет `scripts/toolchain.test.ts`. Playwright обновляется вручную вместе с образом (`docs/testing.md`).
- **typedoc:** после релиза с minimatch 11 снять `overrides.typedoc` и `patches/typedoc+0.28.20.patch` (`docs/security.md`).
