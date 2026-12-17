import { levelOf } from "./fsrs";
import { languageName } from "./languages";
import type { Card, Deck, Direction, Level } from "./types";

export interface DeckGroup {
  /** Значення мови групи: код зі списку (ADR-034) або старий довільний текст (написання першої колоди групи); `null` — без заголовка або група «Без мови». Назву для заголовка дає `languageName`. */
  language: string | null;
  decks: Deck[];
}

/** Ключ групи: `trim`, згортання пробілів, нижній регістр. Порожня мова → `null`. */
function languageKey(language: string | undefined): string | null {
  const key = (language ?? "").trim().replace(/\s+/g, " ").toLocaleLowerCase();
  return key === "" ? null : key;
}

function byTitle(locale: string | undefined) {
  return (a: Deck, b: Deck) => a.title.localeCompare(b.title, locale);
}

/**
 * Групування колод за мовою (ADR-020, ADR-034).
 * - Груп із заголовками стає лише коли в колодах ≥ 2 різних мов; тоді групи йдуть за мовою
 *   (`localeCompare`), група без мови (`language: null`) — останньою, колоди всередині — за назвою.
 * - Інакше (усі колоди однієї мови, без мови, або порожній вхід) — одна група без заголовка зі списком за назвою
 *   (для порожнього входу — `[]`). Тобто заголовки показувати лише коли груп більше однієї.
 * Вхідний масив не змінюється; `locale` — активна мова інтерфейсу.
 */
export function groupDecks(decks: readonly Deck[], locale?: string): DeckGroup[] {
  if (decks.length === 0) return [];

  const keyed = new Map<string, DeckGroup>();
  const unlabeled: Deck[] = [];
  for (const deck of decks) {
    const key = languageKey(deck.language);
    if (key === null) {
      unlabeled.push(deck);
      continue;
    }
    const group = keyed.get(key);
    if (group) group.decks.push(deck);
    else keyed.set(key, { language: (deck.language ?? "").trim().replace(/\s+/g, " "), decks: [deck] });
  }

  if (keyed.size < 2) {
    return [{ language: null, decks: [...decks].sort(byTitle(locale)) }];
  }

  const groups = [...keyed.values()]
    .sort((a, b) => languageName(a.language ?? "", locale).localeCompare(languageName(b.language ?? "", locale), locale))
    .map((g) => ({ language: g.language, decks: [...g.decks].sort(byTitle(locale)) }));
  if (unlabeled.length > 0) groups.push({ language: null, decks: [...unlabeled].sort(byTitle(locale)) });
  return groups;
}

/** Скільки слів на кожному рівні в обраному напрямку (для міні-розподілу на картці колоди). */
export function countLevels(cards: readonly Card[], direction: Direction): Record<Level, number> {
  const counts: Record<Level, number> = { 1: 0, 2: 0, 3: 0 };
  for (const card of cards) counts[levelOf(card.progress[direction])] += 1;
  return counts;
}