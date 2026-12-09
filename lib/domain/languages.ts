/**
 * Мови слів колоди (ADR-034): обираються зі списку кодів BCP 47, а не вводяться текстом.
 * Код потрібен для атрибута `lang` на іноземних словах (екранні читачі вимовляють слово правильною мовою, WCAG 3.1.2)
 * і для групування колод на головній. Додати мову = додати код у цей масив.
 */
export const LANGUAGE_CODES = [
  "en", "pl", "de", "fr", "es", "it", "pt", "nl", "cs", "sk", "uk", "ru", "sv", "no", "da", "fi",
  "hu", "ro", "bg", "el", "tr", "ar", "he", "ja", "ko", "zh", "hi", "la",
] as const;

export type LanguageCode = (typeof LANGUAGE_CODES)[number];

export function isLanguageCode(value: string | undefined | null): value is LanguageCode {
  return value != null && (LANGUAGE_CODES as readonly string[]).includes(value);
}

function displayName(code: string, locale: string | undefined): string | undefined {
  try {
    return new Intl.DisplayNames(locale ? [locale] : undefined, { type: "language" }).of(code);
  } catch {
    return undefined; // немає Intl.DisplayNames або невідомий код
  }
}

const capitalize = (text: string, locale: string | undefined) =>
  text === "" ? text : text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);

/**
 * Назва мови для інтерфейсу («Англійська» в uk). Для коду зі списку бере назву з `Intl.DisplayNames` (працює офлайн);
 * для старого довільного тексту («англійська», якого не вдалось зіставити з кодом) повертає його без змін.
 */
export function languageName(language: string, locale?: string): string {
  if (!isLanguageCode(language)) return language;
  return capitalize(displayName(language, locale) ?? language, locale);
}

/** Підпис у списку вибору: «Англійська (en)». */
export function languageOptionLabel(code: LanguageCode, locale?: string): string {
  return `${languageName(code, locale)} (${code})`;
}

/** Варіанти для `<select>`: за назвою в активній мові інтерфейсу. */
export function languageOptions(locale?: string): { value: LanguageCode; label: string }[] {
  return LANGUAGE_CODES.map((code) => ({ value: code, label: languageOptionLabel(code, locale) })).sort((a, b) =>
    a.label.localeCompare(b.label, locale),
  );
}

/** Значення для атрибута `lang`: лише код зі списку (довільний текст — невалідний `lang`, який шкодить екранним читачам). */
export function langAttribute(language: string | undefined): LanguageCode | undefined {
  return isLanguageCode(language) ? language : undefined;
}

const MATCH_LOCALES = ["uk", "en", "pl"] as const;

/**
 * Міграція довільного тексту, введеного до ADR-034 («англійська», «English», «Polski»), на код зі списку.
 * Порівнює без урахування регістру й зайвих пробілів з кодом, назвою в uk/en/pl і назвою мови нею самою.
 * Не впізнане → `null` (текст лишається як є й показується без `lang`).
 */
export function matchLanguage(text: string | undefined): LanguageCode | null {
  const key = (text ?? "").trim().replace(/\s+/g, " ").toLocaleLowerCase();
  if (key === "") return null;
  for (const code of LANGUAGE_CODES) {
    if (key === code) return code;
    const names = [...MATCH_LOCALES, code].map((locale) => displayName(code, locale)?.toLocaleLowerCase());
    if (names.includes(key)) return code;
  }
  return null;
}

/** Старе довільне значення → код, якщо впізнано; інакше без змін. */
export function normalizeLegacyLanguage(language: string): string {
  return matchLanguage(language) ?? language;
}