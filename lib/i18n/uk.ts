import type { PluralForms } from "./plural";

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
  importPage: {
    title: "Створення колоди",
    titleLabel: "Назва колоди",
    languageLabel: "Мова слів",
    languageHint: "Необов'язково. Наприклад: англійська.",
    titleRequired: "Введіть назву колоди.",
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
};