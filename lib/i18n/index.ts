import { DEFAULT_LOCALE, type Locale } from "./locale";
import { uk } from "./uk";

export type Dictionary = typeof uk;

const dictionaries: Partial<Record<Locale, Dictionary>> = { uk };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? uk;
}

/** Статична мова для серверних компонентів. Клієнтські компоненти беруть мову з `useT()` (`lib/i18n/react`). Зараз доступна лише українська (ADR-021). */
export const activeLocale: Locale = DEFAULT_LOCALE;
export const t: Dictionary = getDictionary(activeLocale);

export { plural, type PluralForms } from "./plural";
export { AVAILABLE_LOCALES, DEFAULT_LOCALE, type Locale } from "./locale";
