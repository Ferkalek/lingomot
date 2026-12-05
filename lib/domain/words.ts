import type { Card } from "./types";
import type { Locale } from "../i18n/locale";

/**
 * Порядок слів у колоді: за алфавітом (слово, потім переклад) без урахування регістру.
 * Так однакові слова стоять поруч і дублікати видно одразу (ADR-019). Вхід не мутується.
 */
export function sortWords(cards: readonly Card[], locale: Locale): Card[] {
  const collator = new Intl.Collator(locale, { sensitivity: "base" });
  return [...cards].sort((a, b) => collator.compare(a.term, b.term) || collator.compare(a.translation, b.translation) || a.id.localeCompare(b.id));
}