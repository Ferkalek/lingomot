import type { Card, Deck, Direction, Grade, Level, Progress } from "../domain/types";
import type { BackupV2 } from "./backup";

export interface NewDeck {
  title: string;
  language?: string;
}

export interface NewCard {
  deckId: string;
  term: string;
  translation: string;
  /** Початковий прогрес (з колонок C/D таблиці). Пропущений напрямок = нова картка (`emptyFsrsProgress`). */
  progress?: Partial<Record<Direction, Progress>>;
}

/** Розібраний рядок імпорту (спільний для Google Таблиці й тексту). */
export interface ParsedRow {
  term: string;
  translation: string;
  /** Рівень з колонки C → початковий стан `progress.forward` через `fromLegacyLevel` (ADR-039); за замовчуванням 1. */
  level?: Level;
  /** Дата з колонки D (ISO UTC) → `progress.forward`; за замовчуванням `null`. */
  lastShownAt?: string | null;
}

export type RepositoryErrorCode = "duplicate_title" | "not_found";

export class RepositoryError extends Error {
  readonly code: RepositoryErrorCode;

  constructor(code: RepositoryErrorCode, message?: string) {
    super(message ?? code);
    this.name = "RepositoryError";
    this.code = code;
  }
}

/** Єдина точка доступу до даних (AGENTS.md): компоненти не знають про Dexie. */
export interface Repository {
  listDecks(): Promise<Deck[]>;
  getDeck(id: string): Promise<Deck | undefined>;
  /** `duplicate_title`, якщо назва вже є (без урахування регістру). */
  createDeck(input: NewDeck): Promise<Deck>;
  /** Одна транзакція: колода + усі її картки + журнал повторень. Відсутня колода — без помилки. */
  deleteDeck(id: string): Promise<void>;
  listCards(deckId: string): Promise<Card[]>;
  /** `not_found`, якщо колоди немає. */
  addCard(input: NewCard): Promise<Card>;
  /** Лише текст слова; прогрес змінює `rateCard`. */
  updateCard(id: string, patch: Partial<Pick<Card, "term" | "translation">>): Promise<Card>;
  /** Порожній рядок у `language` прибирає мову. `duplicate_title` / `not_found`. */
  updateDeck(id: string, patch: Partial<Pick<Deck, "title" | "language">>): Promise<Deck>;
  /** Нова оцінка: стан картки й запис журналу повторень — в одній транзакції (ADR-039). `not_found`, якщо картки немає. */
  rateCard(id: string, direction: Direction, grade: Grade, now: Date): Promise<Card>;
  /**
   * Кількість різних локальних календарних днів з оцінками в журналі повторень.
   * З `limit` читання зупиняється, щойно знайдено `limit` днів (результат ≤ `limit`): журнал росте без обмеження,
   * а розкладу підтримки потрібен лише поріг (ADR-042).
   */
  countReviewDays(limit?: number): Promise<number>;
  /** Відсутня картка — без помилки. Журнал повторень картки видаляється в тій самій транзакції. */
  deleteCard(id: string): Promise<void>;
  /** Імпорт = одноразове створення колоди в одній транзакції (ADR-014). */
  createDeckWithCards(input: NewDeck, rows: readonly ParsedRow[]): Promise<Deck>;
  exportAll(): Promise<BackupV2>;
  /** Повна заміна всіх даних резервною копією в одній транзакції (помилка = нічого не змінено). */
  importAll(data: BackupV2): Promise<void>;
}