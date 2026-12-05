/** Доменні типи (00-product.md, «Сутності»). */

/** 1 — не знаю, 2 — невпевнено, 3 — добре */
export type Level = 1 | 2 | 3;

/** forward: слово → переклад; reverse: переклад → слово */
export type Direction = "forward" | "reverse";

export interface Deck {
  id: string;
  /** Унікальна в межах застосунку (без урахування регістру) */
  title: string;
  /** Мова слів колоди — довільний текст, обрізаний, ≤ 40 символів; необов'язково (ADR-020) */
  language?: string;
  /** ISO UTC */
  createdAt: string;
  updatedAt: string;
}

export interface Progress {
  /** За замовчуванням 1 */
  level: Level;
  /** null = ще не показувалось у цьому напрямку */
  lastShownAt: string | null;
}

export interface Card {
  id: string;
  deckId: string;
  /** Іноземне слово/фраза (колонка A) */
  term: string;
  /** Переклад (колонка B) */
  translation: string;
  /** Окремий прогрес на кожен напрямок (ADR-018) */
  progress: Record<Direction, Progress>;
  createdAt: string;
  updatedAt: string;
}
