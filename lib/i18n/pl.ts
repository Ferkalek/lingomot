import type { Dictionary } from "./index";
import type { PluralForms } from "./plural";

const deckCount: PluralForms = {
  one: "{n} talia",
  few: "{n} talie",
  many: "{n} talii",
  other: "{n} talii",
};

const rowsNeedFix: PluralForms = {
  one: "{n} wiersz wymaga poprawy",
  few: "{n} wiersze wymagają poprawy",
  many: "{n} wierszy wymaga poprawy",
  other: "{n} wiersza wymaga poprawy",
};

const daysForms: PluralForms = {
  one: "{n} dzień",
  few: "{n} dni",
  many: "{n} dni",
  other: "{n} dnia",
};

const weeksForms: PluralForms = {
  one: "{n} tydzień",
  few: "{n} tygodnie",
  many: "{n} tygodni",
  other: "{n} tygodnia",
};

const yearsForms: PluralForms = {
  one: "{n} rok",
  few: "{n} lata",
  many: "{n} lat",
  other: "{n} roku",
};

const words: PluralForms = {
  one: "{n} słowo",
  few: "{n} słowa",
  many: "{n} słów",
  other: "{n} słowa",
};

export const pl: Dictionary = {
  appName: "Lingomot",
  appDescription: "Słowa i frazy z Arkuszy Google: fiszki w obu kierunkach, działa offline.",
  nav: {
    ariaLabel: "Nawigacja główna",
    decks: "Talie",
    study: "Nauka",
    add: "Dodaj",
    import: "Import",
  },
  header: {
    settings: "Ustawienia",
    offline: "Offline",
  },
  common: {
    close: "Zamknij",
    cancel: "Anuluj",
    loading: "Ładowanie…",
    skipToContent: "Przejdź do treści",
  },
  settings: {
    title: "Ustawienia",
    language: { title: "Język interfejsu", label: "Język" },
    backup: {
      title: "Kopia zapasowa",
      description: "Talie i słowa są zapisane tylko na tym urządzeniu. Zachowaj kopię, żeby ich nie stracić.",
      export: "Zapisz kopię",
      import: "Przywróć z pliku",
      exported: "Kopia utworzona: {name}",
      restored: "Kopia przywrócona",
      confirmTitle: "Zastąpić wszystkie dane?",
      confirmText: "W pliku: {decks} i {words}. Wszystkie obecne talie i słowa zostaną zastąpione. Tej operacji nie można cofnąć.",
      confirmAction: "Zastąp",
    },
  },
  support: {
    title: "Podoba Ci się Lingomot?",
    description: "Aplikacja jest bezpłatna i bez reklam. Jeśli jest dla Ciebie przydatna, możesz wesprzeć jej twórcę.",
    koFi: "Wesprzyj przez Ko-fi",
    monobank: "Wesprzyj przez Monobank",
    later: "Nie teraz",
    settingsTitle: "Wesprzyj twórcę",
    settingsDescription: "Wybierz wygodny sposób wsparcia Lingomot.",
  },
  deckPage: {
    pageTitle: "Talia",
    allDecks: "Wszystkie talie",
    addWord: "Dodaj słowo",
    editDeck: "Edytuj talię",
    deleteDeck: "Usuń talię",
    save: "Zapisz",
    delete: {
      title: "Usunąć talię „{title}”?",
      withWords: "Razem z nią zostanie usunięte: {words}.",
      empty: "Talia jest pusta.",
      note: "Można ją przywrócić tylko z kopii zapasowej.",
    },
    columns: { term: "Słowo", translation: "Tłumaczenie" },
    notFound: { title: "Nie znaleziono talii", description: "Być może została już usunięta." },
    empty: { title: "W talii nie ma jeszcze słów", description: "Dodaj pierwsze słowo, a pojawi się tutaj." },
  },
  word: {
    termLabel: "Słowo lub fraza",
    translationLabel: "Tłumaczenie",
    required: "Wypełnij pole.",
    save: "Zapisz",
  },
  wordActions: {
    edit: "Edytuj",
    delete: "Usuń",
    deleteTitle: "Usunąć słowo?",
    deleteText: "Słowo „{term}” zostanie usunięte razem z postępami.",
  },
  shown: {
    never: "Jeszcze nie pokazano",
    today: "Dzisiaj",
    yesterday: "Wczoraj",
    daysAgo: {
      one: "{n} dzień temu",
      few: "{n} dni temu",
      many: "{n} dni temu",
      other: "{n} dnia temu",
    },
  },
  directions: {
    forward: "Słowo → tłumaczenie",
    reverse: "Tłumaczenie → słowo",
  },
  addPage: {
    title: "Dodaj słowo",
    deckLabel: "Talia",
    inDeck: "W talii:",
    termLabel: "Słowo lub fraza",
    translationLabel: "Tłumaczenie",
    required: "Wypełnij pole.",
    submit: "Zapisz",
    saved: "Słowo zapisane",
    noDecks: {
      title: "Najpierw utwórz talię",
      description: "Słowa dodaje się do talii, a talii jeszcze nie ma.",
    },
  },
  study: {
    pageTitle: "Nauka",
    exit: "Wyjdź",
    progressLabel: "Postęp sesji",
    sessionDone: "Sesja zakończona",
    summary: {
      done: "Ukończono: {words}",
      toDecks: "Do talii",
      changeDirection: "Zmień kierunek",
    },
    setup: {
      deckLabel: "Talia",
      directionLabel: "Kierunek",
      due: "Do powtórki: {n}",
      start: "Zacznij",
      allDone: { title: "Na dziś wszystko powtórzone", description: "Wybierz inny kierunek lub talię." },
      emptyDeck: { title: "W talii nie ma jeszcze słów", action: "Dodaj słowo" },
      noDecks: { title: "Najpierw utwórz talię", description: "Żeby uczyć się słów, potrzebna jest talia ze słowami." },
    },
    promptLabel: { forward: "Słowo", reverse: "Tłumaczenie" },
    answerLabel: { forward: "Tłumaczenie", reverse: "Słowo" },
    inputLabel: "Spróbuj napisać…",
    inputHint: "Opcjonalnie.",
    check: "Sprawdź",
    rateGroup: "Ocena znajomości",
    yourAnswer: "Twoja odpowiedź: {answer}",
    result: { match: "Zgadza się", none: "Nie zgadza się" },
  },
  decks: {
    newDeck: "Nowa talia",
    noLanguage: "Bez języka",
    startStudy: "Zacznij naukę",
    view: "Podgląd",
    noWords: "Nie ma jeszcze słów",
    empty: {
      title: "Nie ma jeszcze talii",
      description: "Utwórz pierwszą talię, dodaj do niej słowa i ucz się ich w trybie nauki.",
      action: "Utwórz talię",
      steps: ["Utwórz talię.", "Dodaj do niej słowa z tłumaczeniem.", "Ucz się słów i oceniaj, jak je znasz."],
    },
  },
  deckForm: {
    titleLabel: "Nazwa talii",
    languageLabel: "Język słów",
    languageHint: "Potrzebny, aby czytniki ekranu poprawnie wymawiały słowa, oraz do grupowania talii.",
    languagePlaceholder: "Wybierz język",
    languageRequired: "Wybierz język słów.",
    titleRequired: "Wpisz nazwę talii.",
  },
  pwa: {
    update: {
      title: "Dostępna aktualizacja",
      text: "Nowa wersja Lingomot jest gotowa. Aktualizacja przeładuje stronę — lepiej najpierw dokończyć naukę.",
      action: "Zaktualizuj",
    },
    install: {
      title: "Zainstaluj Lingomot",
      text: "Dodaj aplikację do ekranu głównego: otwiera się jak zwykła aplikacja i działa bez sieci.",
      iosText: "Stuknij „Udostępnij”, a potem „Dodaj do ekranu początkowego” — aplikacja pojawi się na ekranie głównym i będzie działać bez sieci.",
      action: "Zainstaluj",
    },
  },
  importPage: {
    title: "Tworzenie talii",
    submit: "Utwórz talię",
    confirm: "Zapisz",
    source: {
      label: "Źródło",
      sheet: "Arkusz Google",
      text: "Tekst",
      empty: "Pusta talia",
    },
    sheet: {
      urlLabel: "Link do arkusza",
      urlHint: "Arkusz musi być dostępny dla wszystkich, którzy mają link. A — słowo, B — tłumaczenie.",
      load: "Wczytaj",
    },
    text: {
      label: "Słowa",
      hint: "Jeden wiersz — jedno słowo i tłumaczenie. Separator: myślnik, „;”, „:”, kilka spacji lub tabulator.",
      parse: "Przetwórz",
      empty: "Wklej słowa: jeden wiersz — jedno słowo i tłumaczenie.",
    },
    fixes: {
      title: "Podczas przetwarzania coś poprawiono",
      skipped: "Pominięte wiersze bez słowa lub tłumaczenia: {n}",
      levelFixes: "Poziom zastąpiono 1: {n}",
      dateFixes: "Nie rozpoznano daty: {n}",
    },
    preview: {
      title: "Podgląd",
      recognized: "Rozpoznano: {n}",
      termLabel: "Słowo/fraza",
      translationLabel: "Tłumaczenie",
      required: "Wypełnij pole lub usuń wiersz.",
      deleteRow: "Usuń wiersz {n}",
      empty: "Wszystkie wiersze usunięto.",
      needFix: rowsNeedFix,
    },
  },
  errors: {
    title: "Coś poszło nie tak",
    generic: "Wystąpił nieoczekiwany błąd. Spróbuj ponownie.",
    retry: "Spróbuj ponownie",
    repository: {
      duplicate_title: "Talia o takiej nazwie już istnieje.",
      not_found: "Nie znaleziono wpisu. Być może został już usunięty.",
    },
    import: {
      invalid_url: "To nie wygląda na link do Arkusza Google. Skopiuj go z paska adresu.",
      not_public: "Arkusz jest prywatny. Udostępnij go opcją „Każdy, kto ma link” i spróbuj ponownie.",
      not_found: "Nie znaleziono arkusza. Sprawdź link.",
      too_large: "Arkusz jest za duży do importu (ponad 2 MB).",
      upstream: "Google nie odpowiedział. Spróbuj ponownie za chwilę.",
      empty: "W arkuszu nie ma słów. Słowo ma być w kolumnie A, a tłumaczenie w kolumnie B.",
      offline: "Import wymaga połączenia z internetem.",
    },
    backup: {
      invalid_json: "Plik nie wygląda na kopię zapasową: to nie jest poprawny JSON.",
      unsupported_version: "Ta wersja kopii zapasowej nie jest obsługiwana.",
      invalid_data: "Plik kopii zapasowej jest uszkodzony lub ma nieprawidłową strukturę.",
    },
  },
  levels: { 1: "Nie znam", 2: "Niepewnie", 3: "Dobrze" },
  grades: { 1: "Nie wiem", 2: "Trudne", 3: "Dobrze", 4: "Łatwe" },
  interval: { now: "od razu", days: daysForms, weeks: weeksForms, months: "{n} mies.", years: yearsForms },
  words,
  deckCount,
};
