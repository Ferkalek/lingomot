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

/**
 * Оцінка повторення (ADR-037): 1 — «Не знаю» (Again), 2 — «Важко» (Hard),
 * 3 — «Добре» (Good), 4 — «Легко» (Easy). Значення збігаються з рейтингами планувальника.
 */
export type Grade = 1 | 2 | 3 | 4;

/** Стан картки в планувальнику. Без хвилинних кроків (ADR-038) трапляються лише `new` і `review`. */
export type CardState = "new" | "learning" | "review" | "relearning";

/**
 * Стан повторення одного напрямку картки (ADR-039). У кроці 2 M8 замінить `Progress`
 * (поле `level` зникне; рівень для чіпів — `levelOf`).
 */
export interface FsrsProgress {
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
  before: FsrsProgress;
  after: FsrsProgress;
}