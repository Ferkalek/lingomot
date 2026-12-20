/** Доменні типи (00-product.md, «Сутності»). */

/** Похідний показник для чіпів (`levelOf`, ADR-039), не зберігається: 1 — не знаю, 2 — невпевнено, 3 — добре */
export type Level = 1 | 2 | 3;

/** forward: слово → переклад; reverse: переклад → слово */
export type Direction = "forward" | "reverse";

export interface Deck {
  id: string;
  /** Унікальна в межах застосунку (без урахування регістру) */
  title: string;
  /**
   * Мова слів колоди: код зі списку `LANGUAGE_CODES` (`en`, `pl`…; ADR-034), у формах обов'язкова.
   * У сховищі необов'язкова й ≤ 40 символів: старий довільний текст міграція зіставляє з кодом, невпізнане лишається як є.
   */
  language?: string;
  /** ISO UTC */
  createdAt: string;
  updatedAt: string;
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

/**
 * Оцінка повторення (ADR-037): 1 — «Не знаю» (Again), 2 — «Важко» (Hard),
 * 3 — «Добре» (Good), 4 — «Легко» (Easy). Значення збігаються з рейтингами планувальника.
 */
export type Grade = 1 | 2 | 3 | 4;

/** Стан картки в планувальнику. Без хвилинних кроків (ADR-038) трапляються лише `new` і `review`. */
export type CardState = "new" | "learning" | "review" | "relearning";

/** Стан повторення одного напрямку картки (ADR-039). Рівня для чіпів тут немає — його дає `levelOf`. */
export interface Progress {
  /** ISO UTC; null = ще не показувалось у цьому напрямку */
  lastShownAt: string | null;
  /** ISO UTC; null для нової картки. Для «Не знаю» — момент оцінки, інакше — початок локального дня */
  due: string | null;
  /** Стабільність, дні (0 для нової) */
  stability: number;
  /** Складність 1…10 (0 для нової) */
  difficulty: number;
  state: CardState;
  reps: number;
  lapses: number;
}

/** Запис журналу повторень (ADR-039, таблиця `reviews`). UI немає; збирається для майбутньої оптимізації. */
export interface ReviewLog {
  id: string;
  cardId: string;
  deckId: string;
  direction: Direction;
  grade: Grade;
  /** ISO UTC */
  reviewedAt: string;
  before: Progress;
  after: Progress;
}