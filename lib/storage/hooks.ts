import { useLiveQuery } from "dexie-react-hooks";
import type { Card, Deck } from "../domain/types";
import { getRepository } from "./index";

/**
 * Усі колоди; список оновлюється сам при кожній зміні в сховищі.
 * `undefined` — ще завантажується (на сервері й до першого читання з IndexedDB).
 * Помилка читання кидається під час рендеру — її ловить error boundary.
 */
export function useDecks(): Deck[] | undefined {
  return useLiveQuery(() => getRepository().listDecks(), []);
}

/**
 * Слова колоди `deckId`; оновлюються сами. Без `deckId` (немає параметра в адресі) — порожній список.
 * `undefined` — ще завантажується.
 */
export function useCards(deckId: string | null | undefined): Card[] | undefined {
  return useLiveQuery(() => (deckId ? getRepository().listCards(deckId) : []), [deckId]);
}

/**
 * Кількість різних локальних днів із повтореннями; `undefined` поки читається IndexedDB.
 * `limit` — рахувати лише до порога (див. `Repository.countReviewDays`). `enabled = false` — журнал не читається, результат 0.
 */
export function useReviewDays(limit?: number, enabled = true): number | undefined {
  const days = useLiveQuery(() => (enabled ? getRepository().countReviewDays(limit) : 0), [limit, enabled]);
  return enabled ? days : 0;
}