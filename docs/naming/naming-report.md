# Нейминг: исследование и рекомендация (рабочее название Outthink)

Дата проверки: 05.12.2026. Ничего не регистрировалось, аккаунты не создавались.

## TL;DR

- **Outthink не подходит.** .com и .app заняты. В смежных классах уже есть OutThink (UK, обучение кибербезопасности, SaaS), USPTO-марка OUTTHINK от IBM и iOS-приложение «Outthink — Mental Frameworks». Риск конфликта высокий.
- Я проверил около 1000 вариантов. Свободных .com оказалось около 13%, и почти все они составные. Все короткие придуманные слова на «think/mind/brain/wit/smart» заняты.
- **Рекомендация: Crispwit** (crispwit.com и crispwit.app свободны, GitHub `crispwit` свободен, совпадений в App Store и USPTO по точному написанию не найдено). Канал @crispwit на YouTube занят, поэтому там нужен фолбэк `@crispwitapp`.
- Резерв: **Quickaha**, затем **Honewit**.

---

## 1. Оценка «Outthink»

| Что проверено | Результат |
|---|---|
| outthink.com | **Занят.** Зарегистрирован 29.10.2003 через CSC Corporate Domains (корпоративный регистратор), продлён до 10.2027. DNS у NS1, сайт не ответил. Не похож на припаркованный «на продажу»: CSC означает корпоративного владельца, выкуп маловероятен или дорог. |
| outthink.app | **Занят** (2023, AWS DNS). Сайт работает, это OutThink, платформа «human risk management» и security awareness training. Их основной домен outthink.io. |
| getoutthink.com / playoutthink.com | Свободны (RDAP 404) |
| tryoutthink.com | Занят |
| GitHub `outthink` | **Занят** (user-аккаунт без репозиториев) |
| YouTube @outthink | Занят |
| X @outthink | Вероятно занят (x.com вернул 200) |
| USPTO | **OUTTHINK**, серийный 79199660, рег. 5521562, владелец IBM (подача 2016). Агрегаторы показывают противоречивый статус, в одном есть дата отмены 07.02.2025. Нужно проверить в TSDR. Есть и другие марки: OUTTHINK 75074247, OUT THINK 97143307, OUTTHINKER 85477421/86652723. |
| Компании | OutThink Ltd (Лондон, с 2015): обучение сотрудников, то есть класс 41/42. Прямое пересечение по «training». |
| App Store | «Outthink — Mental Frameworks» (инди-разработчик, ментальные модели, то есть почти та же ниша). Есть также «Elevat3: Outthink. Outperform.» |

**Вердикт:** 3/10. Использовать Outthink как бренд «один и тот же string везде» невозможно: заняты .com, .app, GitHub и YouTube, а в той же нише уже есть приложение с этим именем. Как слоган («Outthink your day») слово использовать можно.

---

## 2. Методика проверки (что реально проверено)

- **.com:** RDAP Verisign (`rdap.verisign.com/com/v1/domain/NAME.com`), 404 = свободен. Через него прошло около 1000 вариантов, включая комбинаторную генерацию «префикс × суффикс».
- **.app:** RDAP Google Registry (`pubapi.registry.google/rdap`), сверено с rdap.org на тестовых доменах.
- **Префиксы get/try/play + .com:** RDAP Verisign.
- **.io/.co:** **не проверено.** rdap.org для них не работает (google.co вернул 404). Проверяйте у регистратора.
- **GitHub:** прямой curl и API из этой среды блокируются (403). Проверка шла через WebFetch страницы `github.com/NAME`. На контроле `outthink` нашёлся существующий аккаунт, так что метод работает. Проверено только для шортлиста.
- **YouTube:** парсинг `canonicalBaseUrl` со страницы `youtube.com/@NAME`. Надёжно: для несуществующего handle приходит 404.
- **X:** HTTP-код `x.com/NAME` (200 у существующих, 404 у несуществующих на контроле). Это **косвенный** признак, поэтому помечен как «вероятно».
- **Instagram, TikTok:** отдают 200 на любой handle, так что **не проверено**.
- **npm:** `registry.npmjs.org/NAME` (404 = свободно). Npm-org (scope) напрямую не проверялся (403).
- **Конфликты:** веб-поиск по точному написанию, App Store и агрегаторам USPTO (Justia, Markinton). Полноценный поиск в USPTO (TESS/TSDR) **не проводился**.

---

## 3. Длинный список: 31 кандидат

Легенда: ✅ свободен (RDAP 404), ❌ занят. Стиль: R = реальное слово, C = композит, K = придуманное.

| # | Имя | Букв | Стиль | .com | .app | get+.com | Заметки |
|---|---|---|---|---|---|---|---|
| 1 | **Outthink** | 8 | R | ❌ | ❌ | ✅ | См. раздел 1, высокий риск |
| 2 | **Crispwit** | 8 | C | ✅ | ✅ | ✅ | Чисто. YouTube @crispwit занят (пустой канал) |
| 3 | **Quickaha** | 8 | C | ✅ | ✅ | ✅ | Ровно «quick win / aha». YouTube «Quick AHA» — научпоп-эксплейнеры, смысловое пересечение |
| 4 | **Honewit** | 7 | C | ✅ | ✅ | ✅ | «Hone your wit». Есть марка HONE (класс 41, Hone Group, обучение) |
| 5 | **Smartsday** | 9 | C | ✅ | ✅ | ✅ | «Every day is Smartsday». Рядом SmartyMe (микролёрнинг) |
| 6 | **Mindstreak** | 10 | C | ❌ (продаётся на Atom/Squadhelp, премиум) | ✅ | ❌ | YouTube и X заняты, длиннее 9 букв |
| 7 | Ahawit | 6 | C | ✅ | ✅ | ✅ | Неочевидное написание на слух. YouTube и X заняты |
| 8 | Sprywit | 7 | C | ✅ | ✅ | ✅ | GitHub `sprywit` создан 28.11.2026. «Spry» звучит как «бодрый пенсионер» |
| 9 | Oddswit | 7 | C | ✅ | ✅ | ✅ | Ассоциация с беттингом, читается как «odd switch». YouTube @OddSwit занят |
| 10 | Outpuzzle | 9 | R/C | ✅ | ✅ | ✅ | Наследник Outthink, но YouTube и X заняты |
| 11 | Outponder | 9 | C | ✅ | ✅ | ✅ | «Ponder» означает медленно, а продукт про быстро |
| 12 | Fathomday | 9 | C | ✅ | ✅ | ✅ | «Did you fathom today?» Но есть «Fathom: Learn Philosophy» (Education, daily habit) и марка FATHOM в классе 42. YouTube и X заняты |
| 13 | Fiveaha | 7 | C | ✅ | ✅ | ✅ | Читается как «fivea-ha» |
| 14 | Sharpaday | 9 | C | ✅ | ✅ | ✅ | Есть инди-приложение SharpDay (продуктивность) |
| 15 | Wittoday | 8 | C | ✅ | ✅ | ✅ | Плохо читается («witto-day») |
| 16 | Witaday | 7 | C | ✅ | ✅ | ✅ | Слышится как «wait a day» |
| 17 | Outwitday | 9 | C | ✅ | ✅ | ✅ | Есть Outwit AI (игра) |
| 18 | Keawit | 6 | C | ✅ | ✅ | ✅ | «Kea» (умный попугай) никто не знает |
| 19 | Puzzwit | 7 | K | ✅ | ✅ | ✅ | Неясно, puz или puzz |
| 20 | Solvewit | 8 | C | ✅ | ✅ | ✅ | Тяжеловесно |
| 21 | Reasonwit | 9 | C | ✅ | ✅ | ✅ | Слабо, длинно |
| 22 | Gleamwit | 8 | C | ✅ | ✅ | ✅ | Размытый смысл |
| 23 | Fermiday | 8 | C | ✅ | ✅ | ✅ | Слишком нишево (задачи Ферми) |
| 24 | Nogwit | 6 | C | ✅ | ✅ | ✅ | Перекликается с «nitwit» (дурак) |
| 25 | Deftwit | 7 | C | ✅ | ✅ | ✅ | Внутри «twit», на слух «daft wit» (глупый) |
| 26 | Zestwit | 7 | C | ✅ | ✅ | ✅ | Внутри «twit» |
| 27 | Ahabit | 6 | C | ❌ (политический блог) | ❌ | ❌ | try/play-.com свободны |
| 28 | Ahaday | 6 | C | ❌ (живой сайт «Ahaday») | ❌ | ✅ | |
| 29 | Brainstreak | 11 | C | ❌ | ❌ | ❌ | Длинно |
| 30 | Thinkly | 7 | K | ❌ | ❌ (припаркован, «Make an Offer») | ❌ | Только выкуп |
| 31 | Witsy | 5 | K | ❌ | ❌ | ✅ | witsy.app ведёт на witsy.io, приложение для изучения Excel. Прямой конфликт |

Что ещё отсеяно. **Whetday** (.com свободен) не проходит радиотест: на слух это «wet day». **Whizday** (.com свободен) отпадает, потому что «take a whiz» в сленге значит «пописать». Шаблон «-dle» (Oddsdle, Moneydle, Reasonle, Bayesle, .com свободны) производный от Wordle (марка NYT) и звучит вторично. Всё со «Spark» исключено: у Elevate (The Mind Company) есть «Spark: Daily Learning Puzzles», прямой конкурент. Brainly и BrainPop — существующие ed-tech бренды.

---

## 4. Топ-5

### 1. Crispwit: 8/10
- **Смысл:** crisp (чёткий, свежий, острый) + wit (ум, сообразительность), то есть «острый ум за 5 минут». Короткая победа звучит «хрустко». Подходит и деньгам/данным, и общему «будь в форме». Радиотест: два частых слова, пишется однозначно. В испанском негатива нет.
- **Ритуал:** «Did you Crispwit today?», «Today's Crispwit», «Stay crisp».
- **.com:** ✅ свободен. **.app:** ✅ свободен. get/try/play-.com: ✅
- **GitHub:** ✅ `crispwit` свободен (404)
- **Соцсети:** YouTube @crispwit ❌ занят (пустой канал). @crispwitapp, @getcrispwit, @playcrispwit ✅ свободны. X @crispwit: вероятно свободен (404). Instagram и TikTok: не проверено. npm `crispwit`: ✅ свободен
- **Конфликты:** точных совпадений в вебе, App Store и агрегаторах USPTO не найдено. Есть множество марок CRISP (видео, медиа, репутационный SaaS) без «wit». Риск низкий, но нужна проверка юристом.
- **Слоган:** «Five minutes. One sharp win.» / «Stay crisp.»

### 2. Quickaha: 7/10
- **Смысл:** «quick aha» буквально описывает механику: быстрый инсайт и быстрая победа.
- **Ритуал:** «Got your Quickaha?»
- **.com:** ✅ **.app:** ✅ **GitHub:** ✅ свободен
- **Соцсети:** YouTube @QuickAHA ❌ (научпоп-эксплейнеры). @getquickaha и @quickahaapp на YouTube ✅. X @quickaha вероятно свободен. IG и TikTok не проверено
- **Конфликты:** YouTube-канал «Quick AHA» в той же смысловой зоне. Есть «AHA» = American Heart Association, но это не критично. На стыке «quick|aha» глаз может споткнуться (лечится написанием QuickAha).
- **Слоган:** «Your daily aha in 5 minutes.»

### 3. Honewit: 6.5/10
- **Смысл:** «hone your wit», оттачивать ум. Ритуал «Did you hone today?» звучит очень естественно.
- **.com:** ✅ **.app:** ✅ **GitHub:** ✅ свободен
- **Соцсети:** YouTube ✅ свободен. X вероятно свободен. IG и TikTok не проверено
- **Конфликты:** **HONE** — зарегистрированная марка USPTO в классе 41 (Hone Group, Inc., live-learning платформа, рег. 7764908). Есть ещё HONE в классе 41 у Time Therapeutics. Доминирующий элемент совпадает, отсюда умеренный юридический риск. Плюс риск прочтения «honey-wit».
- **Слоган:** «Hone your wit. 5 minutes a day.»

### 4. Smartsday: 6/10
- **Смысл:** «smarts» + «day», как день недели. «Every day is Smartsday». Хорошо работает в рекламе и share-карточке.
- **.com:** ✅ **.app:** ✅ **GitHub:** ✅ свободен
- **Соцсети:** YouTube ✅. X вероятно свободен. IG и TikTok не проверено
- **Конфликты:** точных нет. Рядом SmartyMe (микролёрнинг 5–15 мин, прямой конкурент по механике) и Smarter Day (планер). Глаголом не становится, 9 букв.
- **Слоган:** «Every day is Smartsday.»

### 5. Mindstreak: 5.5/10 (только при бюджете на выкуп)
- **Смысл:** прямая отсылка к стрикам и привычке.
- **.com:** ❌ занят, выставлен на продажу на Atom (бывший Squadhelp), цена не видна, обычно это $2–10k+. **.app:** ✅ свободен
- **GitHub:** не проверено. **Соцсети:** YouTube @MindStreak ❌, X ❌ (вероятно занят)
- **Конфликты:** приложений с точным именем не найдено. «Mind-» перенасыщено (The Mind Company / Elevate). 10 букв, выходит за бриф.
- **Слоган:** «Keep your mind on a streak.»

---

## 5. Рекомендация: **Crispwit** — полная карта идентичности

### Домены
| Роль | Значение |
|---|---|
| Основной (канонический) | **crispwit.com** (apex) |
| Редиректы (301 на crispwit.com) | www.crispwit.com, **crispwit.app**, getcrispwit.com. Опционально playcrispwit.com, crispwit.co и crispwit.io (статус .co/.io не проверен) |
| Сабдомены | `app.crispwit.com` (PWA/приложение), `api.crispwit.com` (бэкенд), `go.crispwit.com` (короткие ссылки и UTM-редиректы для Meta/TikTok), `quiz.crispwit.com` (квиз-лендинг, отдельный от маркетингового сайта, удобно для A/B), `share.crispwit.com` (страницы и OG-картинки share-карточек 🟧🟦⬛⭐⬜), `help.crispwit.com` (поддержка), `status.crispwit.com`, `staging.` / `dev.` (окружения) |
| Почтовые сабдомены | `mail.crispwit.com` (транзакционная почта через ESP, отдельные SPF/DKIM), `news.crispwit.com` (маркетинговые рассылки, чтобы не портить репутацию основного домена). DMARC на apex. |

### Email
- `hello@crispwit.com` (публичный), `support@`, `billing@` (указать в Paddle), `privacy@` (для политики), `team@`/`founders@`
- Отправитель писем: `Crispwit <hello@mail.crispwit.com>` или `streak@mail.crispwit.com` для напоминаний

### GitHub и код
| Объект | Значение |
|---|---|
| GitHub org | **`crispwit`** |
| Репозитории | Монорепо **`crispwit`**, или раздельно `crispwit-app` (PWA), `crispwit-api`, `crispwit-web` (лендинг и квиз), `crispwit-content` (задачи), `.github` |
| npm | Корневой `package.json`: `"name": "crispwit"`, `"private": true`. Пакеты в scope **`@crispwit/*`**: `@crispwit/app`, `@crispwit/api`, `@crispwit/ui`, `@crispwit/challenges`. Имя `crispwit` в npm свободно, scope-org `crispwit` на npm стоит занять (бесплатно, проверка scope не удалась) |
| Bundle ID (если будет нативное приложение) | `com.crispwit.app` |
| Env/infra-префиксы | `crispwit-prod`, `crispwit-staging` (проекты Vercel/Supabase/GCP) |

### Соцсети
| Платформа | Основной handle | Статус | Фолбэк |
|---|---|---|---|
| Instagram | @crispwit | не проверено | @crispwitapp, затем @getcrispwit |
| TikTok | @crispwit | не проверено | @crispwitapp, затем @getcrispwit |
| X | @crispwit | вероятно свободен | @crispwitapp |
| YouTube | @crispwit занят | ❌ | **@crispwitapp** ✅ (или @getcrispwit ✅) |

Правило фолбэков: `crispwit`, затем `crispwitapp`, затем `getcrispwit`, затем `playcrispwit`. Лучше сразу использовать **один и тот же фолбэк везде**, где точный handle занят. Если YouTube остаётся единственным исключением, допустимо @crispwitapp только там.

### App Store / продукт
- **Title (≤30):** `Crispwit: Daily Thinking Game` (29 симв.)
- **Subtitle (≤30):** `Money, odds & AI in 5 minutes` (29 симв.)
- **Paddle:** продукт `Crispwit Plus` с ценами `Crispwit Plus — Monthly` ($9.99) и `Crispwit Plus — Annual` ($39.99). Statement descriptor: `CRISPWIT`.
- **Share-карточка:** `Crispwit #142 🟧🟦⬛⭐⬜ 4/5 · crispwit.com`

### Палитра
«Crisp» хорошо ложится на petrol teal #0B5F63 как базу и amber #C47200 как момент «хруста» победы. Менять палитру не нужно.

### Ориентировочная стоимость
| Позиция | Цена (ориентир) |
|---|---|
| crispwit.com | ~$10–12/год (Cloudflare Registrar по себестоимости, около $10.5) |
| crispwit.app | ~$14–20/год |
| getcrispwit.com (+ опц. playcrispwit.com) | ~$10–12/год каждый |
| .co/.io (опционально, защитно) | ~$25–60/год каждый |
| GitHub org, npm scope, соцсети | $0 |
| Apple Developer (если будет нативное приложение) | $99/год |
| USPTO, заявка | $350 за класс (base application). Классы 9 и 41 (+ опц. 42) дают **$700–1 050**. При подаче intent-to-use позже нужен Statement of Use, около $150 за класс |
| Юрист: поиск и подача | ~$500–2 000 |
| **Итого старт (домены + 2 класса без юриста)** | **≈ $750–800** |

### Следующие шаги (по порядку)
1. **Сегодня:** зарегистрировать crispwit.com и crispwit.app, затем getcrispwit.com (имена «уходят»: GitHub `sprywit` был создан 28.11.2026). Включить WHOIS privacy и автопродление.
2. **Сразу же:** занять GitHub org `crispwit`, npm scope `@crispwit`, а также handles в Instagram, TikTok, X и YouTube (@crispwitapp). Вручную проверить IG и TikTok, которые здесь проверить не удалось.
3. Настроить DNS: 301-редиректы (.app и get- на .com), сабдомены `app.` и `go.`, почта (SPF/DKIM/DMARC на `mail.`), `hello@`.
4. **Проверка марки до трат на рекламу:** поиск в USPTO Trademark Search (CRISPWIT, CRISP WIT, CRISP-марки в классах 9/41/42), App Store и Google Play. Желательно юридический clearance-поиск.
5. **Подача в USPTO:** intent-to-use (1(b)) на **стандартный символьный знак CRISPWIT**: класс 9 (загружаемое ПО и приложения), класс 41 (образовательные услуги, онлайн-челленджи и игры), опционально класс 42 (SaaS). Подавать до запуска платной рекламы, чтобы закрепить дату приоритета. Логотип можно подать отдельно позже.
6. Paddle: завести продукт после того, как на crispwit.com появятся pricing, terms и privacy (Paddle проверяет сайт при онбординге).

---

## Что не удалось проверить
- Instagram и TikTok handles: для всех кандидатов не проверено.
- X: проверка косвенная (по HTTP-коду).
- Домены .io и .co: не проверено.
- GitHub: проверен только шортлист (crispwit, quickaha, honewit, smartsday свободны; sprywit и outthink заняты).
- Официальная база USPTO не запрашивалась, только агрегаторы. Статус марки IBM OUTTHINK противоречив.
- Цена mindstreak.com на Atom не видна (страница за Cloudflare).

## Источники
- [OUTTHINK, USPTO 79199660 (Justia)](https://trademarks.justia.com/791/99/outthink-79199660.html)
- [OutThink (CB Insights)](https://www.cbinsights.com/company/outthink)
- [Outthink — Mental Frameworks (App Store)](https://apps.apple.com/us/app/id6756206189)
- [HONE, USPTO 97565583 (Justia)](https://trademark.justia.com/975/65/hone-97565583.html)
- [Fathom: Learn Philosophy (App Store)](https://apps.apple.com/app/id6742149252)
- [Spark: Daily Learning Puzzles, Elevate (App Store)](https://apps.apple.com/app/id6744417372)
- [SmartyMe (App Store)](https://apps.apple.com/us/app/6736654449)
- [SharpDay (Indie Hackers)](https://www.indiehackers.com/product/sharpday)
- [Outwit AI (App Store)](https://apps.apple.com/us/app/outwit-ai/id6463755298)
