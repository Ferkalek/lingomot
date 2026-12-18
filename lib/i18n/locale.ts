export type Locale = "uk" | "en" | "pl";

export const DEFAULT_LOCALE: Locale = "uk";
/** Мови, доступні в перемикачі (ADR-021; en і pl — M7). */
export const AVAILABLE_LOCALES: readonly Locale[] = ["uk", "en", "pl"];
/** Назви мов їхніми ж мовами (не залежать від мови інтерфейсу). */
export const LOCALE_NAMES: Record<Locale, string> = { uk: "Українська", en: "English", pl: "Polski" };
export const LOCALE_STORAGE_KEY = "lf.locale";

type ReadableStorage = Pick<Storage, "getItem">;
type WritableStorage = Pick<Storage, "setItem">;

export function isAvailableLocale(value: unknown): value is Locale {
  return AVAILABLE_LOCALES.some((locale) => locale === value);
}

/** Найкраща підтримувана мова браузера; якщо збігів немає — типова мова. */
export function detectBrowserLocale(preferences: readonly string[]): Locale {
  for (const preference of preferences) {
    if (typeof preference !== "string" || preference.trim() === "") continue;
    const base = preference.toLowerCase().split(/[-_]/)[0];
    if (isAvailableLocale(base)) return base;
  }
  return "en";
}

export function readLocale(storage?: ReadableStorage): Locale {
  try {
    const value = (storage ?? window.localStorage).getItem(LOCALE_STORAGE_KEY);
    return isAvailableLocale(value) ? value : DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE; // сховище недоступне (SSR, приватний режим)
  }
}

/** Читає явний вибір користувача, відрізняючи його від типової мови. */
export function readSavedLocale(storage?: ReadableStorage): Locale | null {
  try {
    const value = (storage ?? window.localStorage).getItem(LOCALE_STORAGE_KEY);
    return isAvailableLocale(value) ? value : null;
  } catch {
    return null;
  }
}

export function writeLocale(locale: Locale, storage?: WritableStorage): void {
  try {
    (storage ?? window.localStorage).setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // сховище недоступне — лишається типова мова
  }
}

export function applyLocale(locale: Locale, root: { lang: string } = document.documentElement): void {
  root.lang = locale;
}
