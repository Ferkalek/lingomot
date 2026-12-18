import type { PluralForms } from "./plural";

const deckCount: PluralForms = {
  one: "{n} колода",
  few: "{n} колоди",
  many: "{n} колод",
  other: "{n} колоди",
};

const rowsNeedFix: PluralForms = {
  one: "{n} рядок потребує виправлення",
  few: "{n} рядки потребують виправлення",
  many: "{n} рядків потребують виправлення",
  other: "{n} рядка потребують виправлення",
};

const daysAgo: PluralForms = {
  one: "{n} день тому",
  few: "{n} дні тому",
  many: "{n} днів тому",
  other: "{n} дня тому",
};

const daysForms: PluralForms = {
  one: "{n} день",
  few: "{n} дні",
  many: "{n} днів",
  other: "{n} дня",
};

const weeksForms: PluralForms = {
  one: "{n} тиждень",
  few: "{n} тижні",
  many: "{n} тижнів",
  other: "{n} тижня",
};

const yearsForms: PluralForms = {
  one: "{n} рік",
  few: "{n} роки",
  many: "{n} років",
  other: "{n} року",
};

const words: PluralForms = {
  one: "{n} слово",
  few: "{n} слова",
  many: "{n} слів",
  other: "{n} слова",
};

export const uk = {
  appName: "Lingomot",
  appDescription: "Слова й фрази з Google Таблиць: картки в обох напрямках, працює офлайн.",
  nav: {
    ariaLabel: "Головна навігація",
    decks: "Колоди",
    study: "Тренажер",
    add: "Додати",
    import: "Імпорт",
  },
  header: {
    settings: "Налаштування",
    offline: "Офлайн",
  },
  common: {
    close: "Закрити",
    cancel: "Скасувати",
    loading: "Завантаження…",
    skipToContent: "Перейти до вмісту",
  },
  settings: {
    title: "Налаштування",
    language: { title: "Мова інтерфейсу", label: "Мова" },
    backup: {
      title: "Резервна копія",
      description: "Колоди й слова зберігаються лише на цьому пристрої. Зберігайте копію, щоб не втратити їх.",
      export: "Зберегти копію",
      import: "Відновити з файлу",
      exported: "Копію створено: {name}",
      restored: "Копію відновлено",
      confirmTitle: "Замінити всі дані?",
      confirmText: "У файлі: {decks} і {words}. Усі поточні колоди й слова буде замінено. Це не можна скасувати.",
      confirmAction: "Замінити",
    },
  },
  support: {
    title: "Подобається Lingomot?",
    description: "Застосунок безкоштовний і без реклами. Якщо він вам корисний, можете підтримати автора.",
    koFi: "Підтримати на Ko-fi",
    monobank: "Підтримати Monobank",
    later: "Не зараз",
    settingsTitle: "Підтримати автора",
    settingsDescription: "Оберіть зручний спосіб підтримати розвиток Lingomot.",
  },
  deckPage: {
    pageTitle: "Колода",
    allDecks: "Усі колоди",
    addWord: "Додати слово",
    editDeck: "Редагувати колоду",
    deleteDeck: "Видалити колоду",
    save: "Зберегти",
    delete: {
      title: "Видалити колоду «{title}»?",
      withWords: "Разом із нею буде видалено {words}.",
      empty: "Колода порожня.",
      note: "Відновити можна лише з резервної копії.",
    },
    columns: { term: "Слово", translation: "Переклад" },
    notFound: { title: "Колоду не знайдено", description: "Можливо, її вже видалено." },
    empty: { title: "У колоді ще немає слів", description: "Додайте перше слово, і воно з'явиться тут." },
  },
  word: {
    termLabel: "Слово або фраза",
    translationLabel: "Переклад",
    required: "Заповніть поле.",
    save: "Зберегти",
  },
  wordActions: {
    edit: "Редагувати",
    delete: "Видалити",
    deleteTitle: "Видалити слово?",
    deleteText: "Слово «{term}» буде видалено разом із прогресом.",
  },
  shown: {
    never: "Ще не показувалось",
    today: "Сьогодні",
    yesterday: "Вчора",
    daysAgo,
  },
  directions: {
    forward: "Слово → переклад",
    reverse: "Переклад → слово",
  },
  addPage: {
    title: "Додати слово",
    deckLabel: "Колода",
    inDeck: "У колоді:",
    termLabel: "Слово або фраза",
    translationLabel: "Переклад",
    required: "Заповніть поле.",
    submit: "Зберегти",
    saved: "Слово збережене",
    noDecks: {
      title: "Спершу створіть колоду",
      description: "Слова додаються в колоду, а колод поки немає.",
    },
  },
  study: {
    pageTitle: "Тренажер",
    exit: "Вийти",
    progressLabel: "Прогрес сесії",
    sessionDone: "Сесію завершено",
    summary: {
      done: "Пройдено: {words}",
      toDecks: "До колод",
      changeDirection: "Змінити напрямок",
    },
    setup: {
      deckLabel: "Колода",
      directionLabel: "Напрямок",
      due: "До повторення: {n}",
      start: "Почати",
      allDone: { title: "На сьогодні все повторено", description: "Оберіть інший напрямок або колоду." },
      emptyDeck: { title: "У колоді ще немає слів", action: "Додати слово" },
      noDecks: { title: "Спершу створіть колоду", description: "Щоб вчити слова, потрібна колода зі словами." },
    },
    promptLabel: { forward: "Слово", reverse: "Переклад" },
    answerLabel: { forward: "Переклад", reverse: "Слово" },
    inputLabel: "Спробуй написати…",
    inputHint: "Необов'язково.",
    check: "Перевірити",
    rateGroup: "Оцінка знання",
    yourAnswer: "Твоя відповідь: {answer}",
    result: { match: "Збігається", none: "Не збігається" },
  },
  decks: {
    newDeck: "Нова колода",
    noLanguage: "Без мови",
    startStudy: "Почати вчити",
    view: "Перегляд",
    noWords: "Слів ще немає",
    empty: {
      title: "Колод поки немає",
      description: "Створіть першу колоду, додайте в неї слова й вчіть їх у тренажері.",
      action: "Створити колоду",
      steps: ["Створіть колоду.", "Додайте в неї слова з перекладом.", "Вчіть слова в тренажері й оцінюйте знання."],
    },
  },
  deckForm: {
    titleLabel: "Назва колоди",
    languageLabel: "Мова слів",
    languageHint: "Потрібна для правильної вимови слів екранними читачами й для групування колод.",
    languagePlaceholder: "Оберіть мову",
    languageRequired: "Оберіть мову слів.",
    titleRequired: "Введіть назву колоди.",
  },
  pwa: {
    update: {
      title: "Доступне оновлення",
      text: "Нова версія Lingomot готова. Оновлення перезавантажить сторінку — краще закінчити тренування.",
      action: "Оновити",
    },
    install: {
      title: "Встановіть Lingomot",
      text: "Додайте застосунок на головний екран: він відкриватиметься як звичайний і працюватиме без мережі.",
      iosText: "Натисніть «Поділитися», потім «На екран “Додому”» — застосунок з'явиться на головному екрані й працюватиме без мережі.",
      action: "Встановити",
    },
  },
  importPage: {
    title: "Створення колоди",
    submit: "Створити колоду",
    confirm: "Зберегти",
    source: {
      label: "Джерело",
      sheet: "Google Таблиця",
      text: "Текст",
      empty: "Порожня колода",
    },
    sheet: {
      urlLabel: "Посилання на таблицю",
      urlHint: "Таблиця має бути відкрита для всіх за посиланням. A — слово, B — переклад.",
      load: "Завантажити",
    },
    text: {
      label: "Слова",
      hint: "Один рядок — одне слово й переклад. Роздільник: тире, «;», «:», кілька пробілів або табуляція.",
      parse: "Розібрати",
      empty: "Вставте слова: один рядок — одне слово й переклад.",
    },
    fixes: {
      title: "Під час розбору дещо виправлено",
      skipped: "Пропущено рядків без слова або перекладу: {n}",
      levelFixes: "Рівень замінено на 1: {n}",
      dateFixes: "Дату не розпізнано: {n}",
    },
    preview: {
      title: "Попередній перегляд",
      recognized: "Розпізнано: {n}",
      termLabel: "Слово/фраза",
      translationLabel: "Переклад",
      required: "Заповніть поле або видаліть рядок.",
      deleteRow: "Видалити рядок {n}",
      empty: "Усі рядки видалено.",
      needFix: rowsNeedFix,
    },
  },
  errors: {
    title: "Щось пішло не так",
    generic: "Сталася непередбачена помилка. Спробуйте ще раз.",
    retry: "Спробувати ще раз",
    repository: {
      duplicate_title: "Колода з такою назвою вже існує.",
      not_found: "Запис не знайдено. Можливо, його вже видалено.",
    },
    import: {
      invalid_url: "Це не схоже на посилання на Google Таблицю. Скопіюйте його з адресного рядка.",
      not_public: "Таблиця закрита. Відкрийте доступ «Усі, хто має посилання» і спробуйте ще раз.",
      not_found: "Таблицю не знайдено. Перевірте посилання.",
      too_large: "Таблиця завелика для імпорту (понад 2 МБ).",
      upstream: "Google не відповів. Спробуйте ще раз трохи пізніше.",
      empty: "У таблиці немає слів. Слово має бути в колонці A, переклад — у колонці B.",
      offline: "Для імпорту потрібен інтернет.",
    },
    backup: {
      invalid_json: "Файл не схожий на резервну копію: це не коректний JSON.",
      unsupported_version: "Ця версія резервної копії не підтримується.",
      invalid_data: "Файл резервної копії пошкоджений або має неправильну структуру.",
    },
  },
  levels: { 1: "Не знаю", 2: "Невпевнено", 3: "Добре" },
  /** Кнопки оцінки в тренажері й чіпи підсумку сесії (ADR-037) */
  grades: { 1: "Не знаю", 2: "Важко", 3: "Добре", 4: "Легко" },
  /** Прогнозований інтервал під кнопкою оцінки: дні → тижні → місяці → роки */
  interval: { now: "одразу", days: daysForms, weeks: weeksForms, months: "{n} міс.", years: yearsForms },
  words,
  deckCount,
};
