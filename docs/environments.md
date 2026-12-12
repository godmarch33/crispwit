---
title: Окружения
---

# Окружения

| Окружение | Где | Когда обновляется | Для чего |
|---|---|---|---|
| **dev** | Docker Compose на своём компьютере: `make up`, http://localhost:3000 | при сохранении файла | разработка |
| **preview** | Netlify Deploy Preview: `https://deploy-preview-<номер PR>--<проект>.netlify.app` | при каждом push в ветку открытого PR | проверить PR на телефоне до слияния |
| **test** | Render: артефакт CI из `main`, `TEST_URL` | после каждого слияния в `main`, когда CI зелёный | проверить то, что уже слито, — тот самый артефакт, который пойдёт в релиз |
| **prod** | Vercel, crispwit.com | после слияния в `main` | пользователи; появится в задаче L2 |

Ключей сервисов пока нет ни в одном окружении. Они появятся с D1 (Supabase). Правило такое: dev хранит ключи в `.env.local`, preview и test — только тестовые ключи (в переменных Netlify и Render), prod — в Vercel. Ключи не кладутся в репозиторий и не пишутся в чат.

## Dev: Docker Compose на своём компьютере

Dev-среда описана в `compose.yaml` и запускается одной командой. Node и Python ставить на компьютер не нужно, они есть в образе.

### Что нужно

- **Docker** с Compose v2: Docker Engine на Linux, Docker Desktop на macOS и Windows.
- **make** и **Git.** На Linux и macOS они обычно уже стоят.
- **Node 24** на компьютере нужен только для e2e и пиксельных тестов (`npm run e2e`, `npm run visual`): Playwright запускается с хоста. Проще всего поставить через [nvm](https://github.com/nvm-sh/nvm) командой `nvm install` в папке проекта, а Chromium для e2e — один раз через `npx playwright install chromium`.

### Первый запуск

```bash
git clone https://github.com/godmarch33/crispwit.git
cd crispwit
make up        # собирает образ, ставит зависимости, ждёт готовности сервера
```

Откройте http://localhost:3000. Первый запуск идёт 1–2 минуты (скачивается образ, ставятся зависимости), следующие — несколько секунд. Страницы: `/` — главная, `/today` — задача дня, `/challenge` — прохождение, `/design` — токены палитры. Код и контент (`content/days/*.json`) подхватываются без перезапуска.

### Ярлыки

`make` без аргументов показывает список.

| Команда | Что делает |
|---|---|
| `make up` | запускает dev-сервер в фоне и ждёт, пока он ответит: http://localhost:3000 |
| `make down` | останавливает среду |
| `make restart` | пересоздаёт контейнер: подхватывает новые зависимости и правки `compose.yaml` |
| `make logs` | вывод dev-сервера (Ctrl+C выходит из просмотра, сервер работает дальше) |
| `make sh` | оболочка в контейнере: `npm install <пакет>`, `npm run test:watch`, разовые скрипты |
| `make check` | все проверки и production-сборка в контейнере (`npm run check`) |
| `make start` | сборка как в CI и production-сервер на http://localhost:3001, рядом с dev; Ctrl+C останавливает |
| `make build` | пересобирает образ после правки `docker/dev/Dockerfile` |

### Как устроено

- **Образ** `docker/dev/Dockerfile`: Node той же мажорной версии, что в `.nvmrc` (сверяет `scripts/toolchain.test.ts`), и Python для `tokens:check`. Базовый образ закреплён по digest.
- **Код не копируется в образ:** репозиторий монтируется в `/app`. `node_modules` лежит в папке проекта на компьютере, поэтому редактор видит те же зависимости, что и контейнер.
- **Зависимости ставятся при старте.** `scripts/dev-container.sh` сравнивает `package-lock.json` с последним установленным и при расхождении запускает `npm ci`. После `git pull` с новыми зависимостями достаточно `make restart`, пересобирать образ не нужно.
- **Контейнер работает от вашего пользователя** (UID и GID передаёт `Makefile`), поэтому файлы, которые он пишет в проект, остаются вашими.
- **`next dev` пишет в `.next/dev`,** а `next build` — в остальную `.next/`. Сборка на компьютере и в контейнере не мешает работающему dev-серверу.

### Когда что-то добавляется

Среда меняется в той же ветке, что и код, которому это нужно.

- **npm-пакет:** `make sh`, затем `npm install <пакет>` (или `npm install -D`). Меняются `package.json` и `package-lock.json`; у остальных пакет поставится сам при `make restart`.
- **Системная программа** (`apt`): строка в `docker/dev/Dockerfile`, затем `make build && make restart`.
- **Сервис** (база, почтовый перехватчик): новый сервис в `compose.yaml`. Образ закрепляется по digest, данные хранятся в именованном томе, адреса и ключи для приложения задаются в `environment` сервиса `app`. Пароли сервисов, которые живут только внутри compose (например, локальной базы), можно писать в `compose.yaml`. Ключи внешних сервисов — только в `.env.local`, его Next читает и в контейнере.
- **Новая версия Node:** `docker pull node:24-bookworm-slim && docker inspect --format '{{index .RepoDigests 0}}' node:24-bookworm-slim`, поменять версию и digest в строке `FROM`, затем `make build && make restart`. Мажорная версия меняется вместе с `.nvmrc`, `engines.node` и `@types/node`.

### Без Docker

Всё работает и напрямую, на Node 24: `nvm install && npm ci && npm run dev`. Так же работают агенты: проверки из `CLAUDE.md` идут на хосте.

### Редактор

`tsc` в проекте — TypeScript 7, а в `node_modules/typescript` лежит обёртка с API 6.0 для ESLint и typedoc. Редактор, который берёт TypeScript оттуда, не находит стандартную библиотеку и подчёркивает весь код: `Cannot find name 'Record'`, `An async function or method must return a 'Promise'`. Код при этом в порядке (`make check` зелёный), нужно переключить редактор:

- **JetBrains (WebStorm, IDEA):** Settings → Languages & Frameworks → TypeScript → TypeScript: `node_modules/@typescript/old`.
- **VS Code:** `"typescript.tsdk": "node_modules/@typescript/old/lib"` в `.vscode/settings.json` или расширение `TypeScriptTeam.native-preview` (TypeScript 7).

Пока контейнер выполняет `npm ci`, `node_modules` пересоздаётся, и редактор на несколько секунд может показать ошибки импорта. Подробнее о TypeScript — в [CI/CD](ci-cd.md#node-и-typescript), раздел «Node и TypeScript».

### Посмотреть с телефона в той же сети

```bash
hostname -I                                 # Linux; на macOS: ipconfig getifaddr en0
make restart ALLOWED_DEV_ORIGINS=<IP>       # без Docker: ALLOWED_DEV_ORIGINS=<IP> npm run dev
```

На телефоне откройте `http://<IP>:3000`.

- Без `ALLOWED_DEV_ORIGINS` страница по IP не оживает: Next блокирует свои dev-ресурсы для чужих адресов и пишет в лог `Blocked cross-origin request`. Переменная действует только в `next dev`.
- Порт 3000 должен быть открыт в файрволе компьютера.
- Страница по `http://` не считается защищённой, поэтому кнопка копирования результата сработает с ошибкой. Копирование проверяйте в preview или test (там HTTPS) или на `localhost`.

### Прогресс и дата

- Прогресс лежит в браузере, в `localStorage` под ключом `crispwit:progress:v1`. Чтобы начать заново, удалите его: DevTools → Application → Local Storage или `localStorage.removeItem("crispwit:progress:v1")` в консоли.
- Задача дня выбирается по локальной дате устройства и меняется в полночь. В e2e и пиксельных тестах время зафиксировано (`e2e/support/test.ts`).
- Подсказка «добавить на экран Домой» на Today появляется только в Safari на iPhone и iPad после трёх законченных дней; закрытую помнит `localStorage` под ключом `crispwit:home-screen-hint:dismissed`. В Chrome на компьютере её не увидеть: там нет `navigator.standalone`. Как подставить его — `e2e/support/home-screen.ts`.

### Офлайн-страница и сервис-воркер

- `next dev` сервис-воркер не регистрирует, чтобы офлайн-страница не мешала перезагрузке. Он работает в production-сборке: `make start` (порт 3001), `npm start`, preview и test.
- Посмотреть офлайн-страницу: откройте сайт, в DevTools → Network включите Offline и перезагрузите. Сама страница открывается и напрямую: `/offline`.
- Убрать воркер из браузера: DevTools → Application → Service workers → Unregister (и Storage → Clear site data).
- Добавить на экран Домой и проверить запуск без браузерных панелей можно только по HTTPS: в preview или test.

### Тесты и проверки

- `make check` — то же, что `npm run check`: lint, типы, тесты с покрытием, токены, контент, документация, сборка.
- `make sh`, затем `npm run test:watch` — тесты в режиме наблюдения (цикл TDD).
- e2e и пиксельные тесты, сканы безопасности и охрана защищённых тестов запускаются с хоста: [CI/CD](ci-cd.md), раздел «Те же проверки локально».

## Preview: превью каждого PR на Netlify

На каждый pull request Netlify собирает приложение и выкладывает его по отдельному адресу. Push в ветку PR пересобирает превью по тому же адресу. После слияния превью остаётся доступным, но больше не обновляется.

### Почему Netlify

Нужна бесплатная площадка, разрешённая для коммерческого проекта, с отдельным адресом на каждый PR и поддержкой нашего Next.js 16.5 с `cacheComponents`. Сверено в декабре 2026.

| Площадка | Итог | Почему |
|---|---|---|
| **Netlify Free** | **выбрана** | Коммерческое использование разрешено. Deploy Preview и branch deploy не тратят кредиты, тратят только production-деплои и трафик. Адаптер Next.js (OpenNext) заявляет полную поддержку Cache Components. Сборка проверена локально: основной цикл проходит e2e. |
| Vercel Hobby | нет | Тариф только для некоммерческого личного использования. Crispwit — коммерческий проект, ему нужен Pro ($20 в месяц), то есть уже не бесплатно. Production будет на Vercel Pro (L2), превью там появятся вместе с ним. |
| Cloudflare Workers | нет | В адаптере OpenNext для Cloudflare открыты ошибки с `cacheComponents`: ответы 500, зависания, сбои гидратации. |
| Render, Koyeb, Cloud Run | нет | Превью на каждый PR пришлось бы собирать самим в GitHub Actions (для test из `main` выбран Render, см. «Test»). Koyeb и Cloud Run просят банковскую карту, бесплатные сервисы засыпают при простое. |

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
3. Имя проекта — например, `crispwit-preview`: оно войдёт в адрес превью. Ветка — `main`. Команду сборки Netlify возьмёт из `netlify.toml`. Остальные поля оставить пустыми, переменные окружения не нужны.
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

- **Превью доступно всем, у кого есть ссылка.** Пароль на тарифе Free недоступен. Netlify отдаёт превью с `X-Robots-Tag: noindex`, чтобы их не индексировали поисковики. Поэтому в preview не бывает настоящих данных и production-ключей (`docs/security.md`, «Принятые риски»).
- **Preview ≠ prod.** Netlify и Vercel по-разному кэшируют и отдают ответы. Поведение, зависящее от платформы (заголовки, кэш), проверяется ещё раз на Vercel в L2.
- **Ключи для preview** (с D1 и Q4): только тестовые (отдельный проект Supabase, Paddle sandbox), в переменных Netlify с областью Deploy Previews.

### Проверить сборку Netlify локально

Нужно, когда меняются `netlify.toml`, `next.config.ts` или версия Next. Аккаунт не нужен:

```bash
npx -y netlify-cli@27.23.1 build --offline --context deploy-preview
npx -y netlify-cli@27.23.1 serve --offline --context deploy-preview --port 3125   # во втором терминале — e2e:
BASE_URL=http://localhost:3125 npm run e2e
```

Локальный прокси Netlify CLI добавляет `X-Powered-By: Express`. Поэтому тесты заголовков безопасности локально падают на этой проверке и только на ней. Настоящий Netlify проверяется по адресу превью (пункт 5 в «Как проверять PR»). CLI пишет служебные файлы в `.netlify/`, эта папка в `.gitignore`.

## Test: сборка `main` на Render

После каждого слияния в `main`, когда все проверки CI зелёные, тот же артефакт, который CI собрал и проверил, уезжает в test. Пересборки нет.

```
слияние в main → CI: проверки, сборка, e2e и пиксельные тесты артефакта → CI result
  → Test environment image: артефакт → образ ghcr.io/godmarch33/crispwit:<коммит> (Dockerfile: docker/server), аттестация
  → Deploy and check the test environment: deploy hook Render с этим образом → ждём новый BUILD_ID → e2e против test
```

- **Где:** `https://crispwit-test.onrender.com` (точный адрес — в карточке сервиса на Render и в переменной `TEST_URL`). На странице репозитория: Environments → **test** показывает, какой коммит там сейчас.
- **Как CI узнаёт, что новая сборка уже отвечает:** каждая сборка Next отдаёт `/_next/static/<BUILD_ID>/_buildManifest.js` только для своего `BUILD_ID`. Ждёт `scripts/wait-for-build.sh`, до 10 минут.
- **Вручную задеплоить текущий `main`:** `gh workflow run ci.yml --ref main -R godmarch33/crispwit`, весь CI и деплой.
- **Если деплой упал:** код в `main` уже прошёл все проверки, а test может продолжать работать на прошлой версии. Отчёт e2e лежит в артефакте прогона `test-env-e2e-reports`.

### Почему Render

| Площадка | Итог | Почему |
|---|---|---|
| **Render Free** | **выбрана** | Запускает готовый образ, то есть наш артефакт, а не собирает код сам. Постоянный адрес с HTTPS. Деплой одним секретом (deploy hook) с точным образом по digest. Карта не нужна. |
| Google Cloud Run | нет | Квота больше и просыпается быстрее, но нужен аккаунт GCP с картой и настройка проекта, реестра и входа из GitHub. |
| Koyeb Free | нет | Один бесплатный сервис, засыпает после часа простоя, при регистрации ставят холд на карту. |
| Netlify, Vercel | нет | Собирают код сами и не запускают standalone-сервер; Vercel Hobby к тому же только для некоммерческого использования. |

### Лимиты Render Free

- 512 МБ памяти и 0,1 CPU, одна копия. Render может перезапустить сервис в любой момент, файлы внутри контейнера не сохраняются.
- **Засыпает после 15 минут без запросов,** первое открытие после этого занимает около минуты: Render показывает страницу ожидания.
- 750 бесплатных часов на workspace в месяц, спящий сервис их не тратит. Исходящий трафик ограничен включённым в тариф объёмом. Если часы или трафик кончились, Render без карты не списывает деньги, а приостанавливает бесплатные сервисы до следующего месяца.
- Render прямо пишет, что Free — для тестов, не для production. Production — Vercel (L2).

### Настройка (основатель, один раз)

1. **Слить PR с этими изменениями.** CI на `main` опубликует первый образ `ghcr.io/godmarch33/crispwit:main` (job «Test environment image»). Job деплоя пропустится: `TEST_URL` ещё не задан.
2. **Доступ к образу:** https://github.com/users/godmarch33/packages/container/crispwit/settings
   - **Manage Actions access → Add Repository → `crispwit`, роль Write.** Без этого GHCR отклоняет публикацию (`error from registry: denied`), если пакет с таким именем уже есть. Затем перезапустить упавший job: `gh run rerun <id прогона> --failed`.
   - **Danger Zone → Change visibility → Public,** чтобы Render скачивал образ без ключей. В образе только собранное приложение, без секретов (`.env` в артефакт не попадают), а код репозитория и так публичный.
3. **Создать сервис на Render:** зарегистрироваться на [render.com](https://render.com) → New → **Web Service** → вкладка **Existing Image**, не Git Provider: сервис из репозитория собирает код сам и сразу после коммита, до CI, а deploy hook с образом для него не работает. Образ: `ghcr.io/godmarch33/crispwit:main` → Name `crispwit-test` → регион ближе к вам → Instance Type **Free**. В Advanced: Health Check Path `/today`. Затем Deploy Web Service. Через пару минут сервис ответит по адресу из карточки.
4. **Окружение `test` в GitHub:** Settings → Environments → New environment `test` → Deployment branches and tags: Selected branches → `main`. Деплоить в test сможет только `main`.
5. **Секрет:** в Render — Settings → Deploy Hook, скопировать адрес. В обычном терминале (не через `!` в Claude Code: там нет ввода, и сохранится пустой секрет):

   ```bash
   gh secret set RENDER_DEPLOY_HOOK --env test -R godmarch33/crispwit   # команда сама спросит значение
   ```

   Deploy hook — секрет: с ним кто угодно может перезапустить сервис. Не пишите его в чат и в код.
6. **Адрес** (не секрет, переменная репозитория):

   ```bash
   gh variable set TEST_URL --body https://crispwit-test.onrender.com -R godmarch33/crispwit
   ```

7. **Первый деплой:** `gh workflow run ci.yml --ref main -R godmarch33/crispwit` или следующее слияние. В прогоне должны пройти «Test environment image» и «Deploy and check the test environment».

### Как пользоваться

- Через несколько минут после слияния test работает на новом `main`. Откройте `TEST_URL` на телефоне: HTTPS, копирование результата работает.
- Прогресс хранится в браузере отдельно для каждого адреса: у test он свой, не общий с превью и localhost.
- Ключи для test (с D1 и Q4) — только тестовые, в Environment variables сервиса на Render.

### Ограничения

- **Test открыт всем, у кого есть адрес,** и Render не добавляет `X-Robots-Tag: noindex`. Настоящих данных и production-ключей в test нет. Закрыть test от поисковиков — в L2, вместе с настройками production (`docs/security.md`).
- **Образы копятся в GHCR,** по одному на слияние (общие слои хранятся один раз). Чистить старые — по мере надобности: Packages → `crispwit` → Manage versions.
