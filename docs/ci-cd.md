---
title: CI/CD
---

# CI/CD

Всё, что проверяет и собирает GitHub Actions, и как этим пользоваться. Источник правды — файлы в `.github/`.

## Workflows

| Файл | Когда запускается | Что делает |
|---|---|---|
| `ci.yml` (CI) | каждый pull request, каждый push в `main`, вызов из релиза | проверки, тесты с покрытием, сборка и упаковка артефакта, smoke-тест артефакта, документация, аудит зависимостей |
| `release.yml` (Release) | push тега `vX.Y.Z` | сверяет тег с версией в `package.json`, прогоняет весь CI на этом коммите, публикует GitHub Release с артефактом |
| `docs-pages.yml` (Docs on Pages) | после успешного CI на `main` | выкладывает документацию, собранную этим CI, на GitHub Pages (выключено, пока Pages не настроен) |
| `codeql.yml` (CodeQL) | pull request, push в `main`, по понедельникам | анализ безопасности кода JS/TS и самих workflows |
| `dependabot.yml` | по понедельникам | группированные обновления npm-пакетов и actions |

## Jobs в CI

| Job | Что проверяет | Артефакт |
|---|---|---|
| Workflow lint | `actionlint` вместе с `shellcheck` для всех workflows | — |
| Lint, types, tokens, content | ESLint, `npm run typecheck` (`next typegen`, затем `tsc --noEmit`: на чистой копии без `next typegen` нет типов маршрутов вроде `LayoutProps`), контраст палитры, `content:check` | — |
| Unit tests and coverage | Vitest с порогами покрытия для `src/lib/**` и `scripts/lib/**`; аннотации упавших тестов в PR; сводка покрытия в отчёте job | `test-reports`: JUnit, HTML и lcov покрытия |
| Build and package | `npm run build` (сначала `content:check`) и упаковка standalone-сервера; на push — аттестация происхождения сборки | `crispwit-build`: `crispwit-<версия>-<коммит>.tar.gz` и `.sha256` |
| Smoke test of the artifact | скачивает тот же артефакт, сверяет SHA-256, запускает `node server.js` и проходит основной цикл в Playwright в светлой и тёмной теме | `smoke-screenshots` |
| API docs | TypeDoc; экспорт без JSDoc-комментария роняет сборку | `docs` |
| Dependency audit | `npm audit` продакшен-зависимостей (high и выше); в PR — dependency review новых зависимостей | — |
| **CI result** | общий итог: падает, если упал или отменён любой job выше | — |

Защиту ветки `main` достаточно настроить на одну обязательную проверку — **CI result**. Новые jobs добавляются в её `needs`, и настройки репозитория менять не нужно.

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

Срок хранения в Actions: сборка и документация — 30 дней, отчёты и скриншоты — 14 дней. Релизные архивы хранятся в GitHub Releases без срока.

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
- **Минимальные права.** По умолчанию `contents: read` или `permissions: {}`. Права на запись выдаются только тем jobs, которым они нужны: аттестация, релиз, Pages, CodeQL.
- **Токен не остаётся в рабочей копии:** `persist-credentials: false` в каждом `checkout`.
- **Docs on Pages запускается только для доверенных прогонов:** успешный CI после push в `main`, не pull request.
- **Секретов в CI сейчас нет.** Ключи Vercel и Supabase появятся в L2 и D1. Их хранить в GitHub Environments с обязательным одобрением для production.
- **Проверки уязвимостей:** CodeQL (`security-extended`), dependency review в PR, `npm audit` на каждом прогоне.

## Те же проверки локально

```bash
npm run lint && npm run typecheck && npm run test:coverage && npm run tokens:check && npm run content:check && npm run docs && npm run build
npm run package                                         # dist/crispwit-*.tar.gz
PORT=3124 npm start & npm run smoke                     # тот же сервер, что в артефакте
docker run --rm -v "$PWD":/repo -w /repo rhysd/actionlint:1.7.12   # после правки workflows
```

## Настройка репозитория (делает основатель, один раз)

1. **Ruleset для `main`** (Settings → Rules → Rulesets): только через pull request, обязательная проверка **CI result**, ветка актуальна перед слиянием, без force push и удаления.
2. **Pages** — см. «Документация».
3. **Code security** (Settings → Code security): Dependency graph и Dependabot alerts включены 2026-12-09 (без них dependency review в CI получает 403); secret scanning и push protection уже включены. Остаётся по желанию включить Dependabot security updates.

## Что дальше

- **L2:** деплой на Vercel. Preview на каждый PR, production из `main`. Решить, собирает ли Vercel сам или выкладывает готовую сборку через `vercel deploy --prebuilt`.
- **L1:** e2e-тесты квиза, оплаты и входа, тесты компонентов. Пороги покрытия поднимаются по мере роста тестов.
- **Обновление окружения:** переход на Node 24 и Vitest 5, после чего снять `overrides.vite` и исключения в Dependabot.
