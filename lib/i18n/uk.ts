import type { PluralForms } from "./plural";

const deckCount: PluralForms = {
  one: "{n} колода",
  few: "{n} колоди",
  many: "{n} колод",
  other: "{n} колоди",
};

const words: PluralForms = {
  one: "{n} слово",
  few: "{n} слова",
  many: "{n} слів",
  other: "{n} слова",
};

export const uk = {
  appName: "Lingomot",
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
  deckPage: {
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
    daysAgo: {
      one: "{n} день тому",
      few: "{n} дні тому",
      many: "{n} днів тому",
      other: "{n} дня тому",
    },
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
    sessionSoon: "Сесія з'явиться в наступному кроці розробки.",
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
    languageHint: "Необов'язково. Наприклад: англійська.",
    titleRequired: "Введіть назву колоди.",
  },
  importPage: {
    title: "Створення колоди",
    submit: "Створити колоду",
  },
  errors: {
    title: "Щось пішло не так",
    generic: "Сталася непередбачена помилка. Спробуйте ще раз.",
    retry: "Спробувати ще раз",
    repository: {
      duplicate_title: "Колода з такою назвою вже існує.",
      not_found: "Запис не знайдено. Можливо, його вже видалено.",
    },
    backup: {
      invalid_json: "Файл не схожий на резервну копію: це не коректний JSON.",
      unsupported_version: "Ця версія резервної копії не підтримується.",
      invalid_data: "Файл резервної копії пошкоджений або має неправильну структуру.",
    },
  },
  levels: { 1: "Не знаю", 2: "Невпевнено", 3: "Добре" },
  intervals: { 1: "одразу", 2: "завтра", 3: "через 3 дні" },
  words,
  deckCount,
};