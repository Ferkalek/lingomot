import { daysBetween } from "../time/days";
import type { Dictionary } from "./index";
import type { Locale } from "./locale";
import { plural } from "./plural";

/** Підпис «коли показувалось»: «Ще не показувалось» / «Сьогодні» / «Вчора» / «3 дні тому» (за календарними днями, ADR-007). */
export function formatLastShown(lastShownAt: string | null, now: Date, locale: Locale, dict: Dictionary): string {
  if (lastShownAt === null) return dict.shown.never;
  const date = new Date(lastShownAt);
  if (Number.isNaN(date.getTime())) return dict.shown.never;
  const days = daysBetween(date, now);
  if (days <= 0) return dict.shown.today;
  if (days === 1) return dict.shown.yesterday;
  return plural(locale, days, dict.shown.daysAgo);
}