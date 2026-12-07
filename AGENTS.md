# AGENTS.md — правила роботи над Lingomot

Прочитай цей файл повністю перед будь-якою зміною. Потім відкрий документи, що стосуються задачі.

## Про проєкт

Lingomot — PWA на Next.js для вивчення слів і фраз іноземною мовою. Користувач імпортує слова з
відкритої Google Таблиці (колонки: слово, переклад, рівень 1/2/3, дата останнього показу) або додає вручну,
вчить картками (в обох напрямках: слово → переклад і навпаки) й оцінює знання. Усе працює офлайн після першого завантаження.
Один користувач, один пристрій. Інтерфейс — зараз українською, структура готова до en/pl (ADR-021).

## Стек (див. ADR-001…ADR-004)

- Next.js (App Router) + TypeScript (strict) + React
- Стилі: **Tailwind CSS v4** (ADR-024); токени живуть у `app/globals.css` (`@theme static`), компоненти використовують лише згенеровані з них утиліти (ADR-005). CSS Modules не використовуємо
- Сховище: IndexedDB (Dexie) за інтерфейсом репозиторію
- PWA: manifest + service worker на **Serwist** (`@serwist/turbopack`, ADR-006); деплой — **Vercel** (ADR-004)
- Тести: Vitest (логіка), Playwright (e2e, офлайн)

## Порядок роботи над задачею

1. Знайди задачу в `docs/04-roadmap.md` або в журналі нових рішень (`docs/05-decisions.md`).
2. Прочитай релевантні документи: продукт → `00`, вигляд → `01`, код → `03`.
3. Якщо задача змінює правила продукту чи дизайну — **спочатку** онови документ і додай ADR, потім код.
4. Реалізуй. Перевір за чеклістом «Definition of Done» нижче.
5. Додай запис у `docs/CHANGELOG.md`.
6. Якщо щось неоднозначне й блокує — внеси в `docs/06-open-questions.md` і запитай власника. Не вигадуй мовчки.

## Жорсткі правила дизайну (порушення = баг)

1. **Жодних кольорів, розмірів, радіусів, тіней у компонентах «руками».** Лише утиліти з токенів `globals.css` (таблиця — `01-design-system.md` §0).
   Заборонено: hex/rgb у JSX/CSS, довільні значення в дужках (`h-[52px]`, `bg-[#fff]`, `p-[13px]`), палітра й шкали Tailwind за замовчуванням (`bg-emerald-50`, `shadow-md`, `rounded-2xl`, `text-xl` — їх у проєкті не існує),
   кроки відступів поза {0, 1, 2, 3, 4, 6, 8, 12}. Перевіряє `npm run check:tokens`.
2. **Одна реалізація кожного елемента.** Header, BottomNav, Button, Field, Card, Notice, Toast, Badge,
   ProgressBar існують один раз у `components/ui` і `components/layout`. Сторінки їх **імпортують**,
   а не копіюють розмітку. Якщо потрібен новий варіант — додай його в компонент, не клонуй.
3. **Усі сторінки йдуть через `AppShell` + `PageHeader`.** Відступи зверху/знизу, ширина контейнера,
   safe areas — тільки там.
4. **Іконки — лише з `components/icons` (власні лінійні SVG).** Без Material Symbols, без емодзі в ролі іконок,
   без зовнішніх шрифтів чи CDN. Додаток не повинен робити жодного мережевого запиту до сторонніх хостів,
   окрім імпорту таблиці.
5. **Стан ≠ лише колір.** Рівень знання — текст + форма; помилка — текст біля поля; фокус — видимий контур.
6. **Мінімальні цілі дотику 44×44 px.** Висота кнопок і полів — `h-control` (46 px, токен `--spacing-control`).
7. **Тексти інтерфейсу — лише у словнику `lib/i18n/` (зараз `uk.ts`).** Множина через `plural(locale, n, forms)` на `Intl.PluralRules`, ніколи не склеювати «N слів» вручну.
   Жодних рядків українською прямо в JSX.
8. Кожна нова сторінка або компонент має з'явитися на `/design` (жива вітрина станів).

## Жорсткі правила коду

- TypeScript strict, без `any`. Доменні типи — у `lib/domain`.
- Доступ до сховища **лише** через `lib/storage` (інтерфейс `Repository`). Компоненти не знають про Dexie.
- Чиста логіка (рівні, черга, парсер таблиці, дати) — у `lib/*` без React, покрита юніт-тестами.
- Дати зберігати як ISO-рядки UTC; «день» для повторення — календарний день за локальною часовою зоною (ADR-007).
- Компоненти з текстами інтерфейсу — клієнтські (`"use client"`), тексти беруть через `useT()` (`lib/i18n/react`; ADR-031). Статичний `t` — лише в `layout.tsx`/metadata. У `nav-items` і подібних списках зберігати ключі словника, а не тексти.
- Мережа тільки в `lib/import` і лише через `/api/import-sheet`. Помилки мережі завжди показуються користувачеві зрозумілим текстом.
- Жодного `localStorage` для даних колод. Допустимо лише для дрібних UI-налаштувань (мова інтерфейсу, остання колода й напрямок тренажера) і технічний прапорець «постійне сховище вже запитували» (`lf.persist`).
- Прогрес зберігається окремо для кожного напрямку (`card.progress.forward` / `.reverse`); оцінка в одному напрямку не змінює інший.
- Перевірка введеної відповіді — лише через `lib/domain/answer.ts`; вона **не** виставляє оцінку автоматично.
- Видалення колоди видаляє всі її картки в одній транзакції; видалення слова й колоди — лише через `Dialog` підтвердження.
- Імпорт із тексту — чиста функція `lib/import/parse-text.ts` (без мережі); таблиця попереднього перегляду — один компонент `EditableRows` для обох джерел.
- Не додавай залежності без запису в `docs/05-decisions.md` (зокрема CVA, tailwind-merge, clsx — спершу ADR).

## Мова

- Інтерфейс (зараз), документація, повідомлення комітів — українською.
- Ідентифікатори в коді, імена файлів, змінні — англійською.
- Терміни: **колода** (не «розділ»), **слово** (охоплює і фрази), **тренажер** (розділ навчання), **рівень** (1/2/3: «Не знаю / Невпевнено / Добре»),
  **напрямок** («Слово → переклад» / «Переклад → слово»), **налаштування** (`/settings`: мова інтерфейсу, резервна копія).
- Мова інтерфейсу ≠ мова колоди (`deck.language`, необов'язкова).

## Definition of Done

- [ ] Працює на 360×640 і 1280×800; без горизонтального скролу
- [ ] Використано лише токени й спільні компоненти
- [ ] Клавіатурна навігація, видимий фокус, `aria-*` де треба; `prefers-reduced-motion` поважається
- [ ] Контраст тексту ≥ 4.5:1 (великий ≥ 3:1)
- [ ] Є стани: порожній, завантаження, помилка (де релевантно)
- [ ] Працює офлайн (крім імпорту)
- [ ] Юніт-тести на нову логіку; `npm run lint && npm run typecheck && npm run check:tokens && npm test` зелені
- [ ] Оновлено документи й `docs/CHANGELOG.md`

## Що НЕ робимо (поки)

Акаунти й вхід; синхронізація між пристроями; запис у Google Таблицю (OAuth/Apps Script); повторний імпорт / merge;
ліміт сесії; озвучення; повний FSRS; гейміфікація; темна тема. Кожен пункт можна переглянути лише через новий ADR.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
