import { DEFAULT_LOCALE, type Locale } from "./locale";
import { en } from "./en";
import { pl } from "./pl";
import { uk } from "./uk";

export type Dictionary = typeof uk;

const dictionaries: Record<Locale, Dictionary> = { uk, en, pl };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/** Статична мова для серверних компонентів. Клієнтські компоненти беруть мову з `useT()` (`lib/i18n/react`). Заголовки вкладок і `description` лишаються українською (ADR-031). */
export const activeLocale: Locale = DEFAULT_LOCALE;
export const t: Dictionary = getDictionary(activeLocale);

export { plural, type PluralForms } from "./plural";
export { AVAILABLE_LOCALES, DEFAULT_LOCALE, type Locale } from "./locale";