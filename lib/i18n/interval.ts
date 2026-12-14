import type { Dictionary } from "./index";
import type { Locale } from "./locale";
import { plural } from "./plural";

const DAYS_IN_MONTH = 30.4375;
const DAYS_IN_YEAR = 365.25;

/**
 * Підпис прогнозованого інтервалу під кнопкою оцінки (ADR-037): «одразу», «6 днів», «2 тижні», «3 міс.», «2 роки».
 * Межі: до 14 днів — дні, до 60 — тижні, до року — місяці, далі — роки; тижні, місяці й роки округлюються.
 */
export function formatInterval(days: number, locale: Locale, dict: Dictionary): string {
  const text = dict.interval;
  if (days <= 0) return text.now;
  if (days < 14) return plural(locale, days, text.days);
  if (days < 60) return plural(locale, Math.round(days / 7), text.weeks);
  const months = Math.round(days / DAYS_IN_MONTH);
  if (months < 12) return plural(locale, months, { other: text.months });
  return plural(locale, Math.max(1, Math.round(days / DAYS_IN_YEAR)), text.years);
}
