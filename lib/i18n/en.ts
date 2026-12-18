import type { Dictionary } from "./index";
import type { PluralForms } from "./plural";

const deckCount: PluralForms = { one: "{n} deck", other: "{n} decks" };

const rowsNeedFix: PluralForms = { one: "{n} row needs fixing", other: "{n} rows need fixing" };

const words: PluralForms = { one: "{n} word", other: "{n} words" };
const daysForms: PluralForms = { one: "{n} day", other: "{n} days" };
const weeksForms: PluralForms = { one: "{n} week", other: "{n} weeks" };
const yearsForms: PluralForms = { one: "{n} year", other: "{n} years" };

export const en: Dictionary = {
  appName: "Lingomot",
  appDescription: "Words and phrases from Google Sheets: flashcards in both directions, works offline.",
  nav: {
    ariaLabel: "Main navigation",
    decks: "Decks",
    study: "Study",
    add: "Add",
    import: "Import",
  },
  header: {
    settings: "Settings",
    offline: "Offline",
  },
  common: {
    close: "Close",
    cancel: "Cancel",
    loading: "Loading…",
    skipToContent: "Skip to content",
  },
  settings: {
    title: "Settings",
    language: { title: "Interface language", label: "Language" },
    backup: {
      title: "Backup",
      description: "Decks and words are stored only on this device. Keep a backup so you don't lose them.",
      export: "Save backup",
      import: "Restore from file",
      exported: "Backup created: {name}",
      restored: "Backup restored",
      confirmTitle: "Replace all data?",
      confirmText: "The file contains {decks} and {words}. All current decks and words will be replaced. This can't be undone.",
      confirmAction: "Replace",
    },
  },
  support: {
    title: "Enjoying Lingomot?",
    description: "The app is free and ad-free. If it's useful to you, you can support its creator.",
    koFi: "Support on Ko-fi",
    monobank: "Support with Monobank",
    later: "Not now",
    settingsTitle: "Support the creator",
    settingsDescription: "Choose a convenient way to support Lingomot.",
  },
  deckPage: {
    pageTitle: "Deck",
    allDecks: "All decks",
    addWord: "Add word",
    editDeck: "Edit deck",
    deleteDeck: "Delete deck",
    save: "Save",
    delete: {
      title: "Delete deck “{title}”?",
      withWords: "{words} will be deleted with it.",
      empty: "The deck is empty.",
      note: "It can only be restored from a backup.",
    },
    columns: { term: "Word", translation: "Translation" },
    notFound: { title: "Deck not found", description: "It may have already been deleted." },
    empty: { title: "This deck has no words yet", description: "Add the first word and it will appear here." },
  },
  word: {
    termLabel: "Word or phrase",
    translationLabel: "Translation",
    required: "Fill in this field.",
    save: "Save",
  },
  wordActions: {
    edit: "Edit",
    delete: "Delete",
    deleteTitle: "Delete word?",
    deleteText: "The word “{term}” will be deleted together with its progress.",
  },
  shown: {
    never: "Not shown yet",
    today: "Today",
    yesterday: "Yesterday",
    daysAgo: { one: "{n} day ago", other: "{n} days ago" },
  },
  directions: {
    forward: "Word → translation",
    reverse: "Translation → word",
  },
  addPage: {
    title: "Add word",
    deckLabel: "Deck",
    inDeck: "In the deck:",
    termLabel: "Word or phrase",
    translationLabel: "Translation",
    required: "Fill in this field.",
    submit: "Save",
    saved: "Word saved",
    noDecks: {
      title: "Create a deck first",
      description: "Words are added to a deck, and there are no decks yet.",
    },
  },
  study: {
    pageTitle: "Study",
    exit: "Exit",
    progressLabel: "Session progress",
    sessionDone: "Session complete",
    summary: {
      done: "Completed: {words}",
      toDecks: "To decks",
      changeDirection: "Change direction",
    },
    setup: {
      deckLabel: "Deck",
      directionLabel: "Direction",
      due: "Due for review: {n}",
      start: "Start",
      allDone: { title: "Everything is reviewed for today", description: "Choose another direction or deck." },
      emptyDeck: { title: "This deck has no words yet", action: "Add word" },
      noDecks: { title: "Create a deck first", description: "To learn words, you need a deck with words." },
    },
    promptLabel: { forward: "Word", reverse: "Translation" },
    answerLabel: { forward: "Translation", reverse: "Word" },
    inputLabel: "Try typing it…",
    inputHint: "Optional.",
    check: "Check",
    rateGroup: "How well do you know it",
    yourAnswer: "Your answer: {answer}",
    result: { match: "Matches", none: "Doesn't match" },
  },
  decks: {
    newDeck: "New deck",
    noLanguage: "No language",
    startStudy: "Start studying",
    view: "View",
    noWords: "No words yet",
    empty: {
      title: "No decks yet",
      description: "Create your first deck, add words to it and study them in the trainer.",
      action: "Create deck",
      steps: ["Create a deck.", "Add words with their translations.", "Study the words and rate how well you know them."],
    },
  },
  deckForm: {
    titleLabel: "Deck name",
    languageLabel: "Language of the words",
    languageHint: "Needed so screen readers pronounce the words correctly and to group decks.",
    languagePlaceholder: "Choose a language",
    languageRequired: "Choose the language of the words.",
    titleRequired: "Enter a deck name.",
  },
  pwa: {
    update: {
      title: "Update available",
      text: "A new version of Lingomot is ready. Updating will reload the page, so it's best to finish your study session first.",
      action: "Update",
    },
    install: {
      title: "Install Lingomot",
      text: "Add the app to your home screen: it opens like a regular app and works without a network.",
      iosText: "Tap “Share”, then “Add to Home Screen” — the app will appear on your home screen and work without a network.",
      action: "Install",
    },
  },
  importPage: {
    title: "Create a deck",
    submit: "Create deck",
    confirm: "Save",
    source: {
      label: "Source",
      sheet: "Google Sheet",
      text: "Text",
      empty: "Empty deck",
    },
    sheet: {
      urlLabel: "Link to the sheet",
      urlHint: "The sheet must be open to anyone with the link. A — word, B — translation.",
      load: "Load",
    },
    text: {
      label: "Words",
      hint: "One line — one word and its translation. Separator: a dash, “;”, “:”, several spaces or a tab.",
      parse: "Parse",
      empty: "Paste some words: one line — one word and its translation.",
    },
    fixes: {
      title: "Some data was corrected while parsing",
      skipped: "Rows skipped for missing word or translation: {n}",
      levelFixes: "Level replaced with 1: {n}",
      dateFixes: "Date not recognized: {n}",
    },
    preview: {
      title: "Preview",
      recognized: "Recognized: {n}",
      termLabel: "Word/phrase",
      translationLabel: "Translation",
      required: "Fill in this field or delete the row.",
      deleteRow: "Delete row {n}",
      empty: "All rows deleted.",
      needFix: rowsNeedFix,
    },
  },
  errors: {
    title: "Something went wrong",
    generic: "An unexpected error occurred. Please try again.",
    retry: "Try again",
    repository: {
      duplicate_title: "A deck with this name already exists.",
      not_found: "Record not found. It may have already been deleted.",
    },
    import: {
      invalid_url: "This doesn't look like a link to a Google Sheet. Copy it from the address bar.",
      not_public: "The sheet is private. Share it with “Anyone with the link” and try again.",
      not_found: "Sheet not found. Check the link.",
      too_large: "The sheet is too large to import (over 2 MB).",
      upstream: "Google didn't respond. Please try again in a moment.",
      empty: "The sheet has no words. The word must be in column A and the translation in column B.",
      offline: "Importing requires an internet connection.",
    },
    backup: {
      invalid_json: "The file doesn't look like a backup: it isn't valid JSON.",
      unsupported_version: "This backup version isn't supported.",
      invalid_data: "The backup file is damaged or has an invalid structure.",
    },
  },
  levels: { 1: "Don't know", 2: "Unsure", 3: "Good" },
  grades: { 1: "Don't know", 2: "Hard", 3: "Good", 4: "Easy" },
  interval: { now: "right away", days: daysForms, weeks: weeksForms, months: "{n} mo", years: yearsForms },
  words,
  deckCount,
};
