import { applyGrade, isReviewDue } from "./fsrs";
import type { Card, Direction, Grade } from "./types";

/** Стан сесії тренажера. Незмінний: кожна дія повертає новий об'єкт. */
export interface Session {
  readonly direction: Direction;
  /** Картки, що лишилось показати; перша — поточна. */
  readonly queue: readonly Card[];
  /** Розмір черги на початок сесії (N у «7 / N»). Не змінюється. */
  readonly total: number;
  /** Скільки карток завершено (оцінка 2, 3 або 4). */
  readonly completed: number;
}

/**
 * Формує сесію без ліміту (ADR-016): усі картки «до повторення» в напрямку `direction`.
 * `cards` — картки однієї колоди. Порядок: спочатку прострочені (показувались раніше;
 * найраніший `due`, за рівності — раніше показані), потім нові (`lastShownAt === null`; у порядку вхідного списку).
 */
export function buildSession(cards: readonly Card[], direction: Direction, now: Date): Session {
  const due = cards.filter((card) => isReviewDue(card.progress[direction], now));
  const time = (iso: string | null): number => {
    const t = Date.parse(iso ?? "");
    return Number.isNaN(t) ? Number.NEGATIVE_INFINITY : t;
  };
  // `due` — початок дня, тож у багатьох карток він збігається: тоді раніше показані — першими
  const overdue = due
    .filter((card) => card.progress[direction].lastShownAt !== null)
    .sort(
      (a, b) =>
        time(a.progress[direction].due) - time(b.progress[direction].due) ||
        time(a.progress[direction].lastShownAt) - time(b.progress[direction].lastShownAt),
    );
  const fresh = due.filter((card) => card.progress[direction].lastShownAt === null);
  const queue = [...overdue, ...fresh];
  return { direction, queue, total: queue.length, completed: 0 };
}

export function currentCard(session: Session): Card | undefined {
  return session.queue[0];
}

export function isFinished(session: Session): boolean {
  return session.queue.length === 0;
}

/**
 * Оцінка поточної картки. «Не знаю» (1) повертає картку (з оновленим прогресом) у кінець черги;
 * 2–4 — завершує її й збільшує `completed`. Повертає новий стан сесії та оновлену картку
 * (її має зберегти викликач через `Repository.rateCard`). Для завершеної сесії — без змін.
 */
export function rateCurrent(
  session: Session,
  grade: Grade,
  now: Date,
): { session: Session; rated: Card | undefined } {
  const [current, ...rest] = session.queue;
  if (current === undefined) return { session, rated: undefined };
  const rated = applyGrade(current, session.direction, grade, now);
  if (grade === 1) {
    return { session: { ...session, queue: [...rest, rated] }, rated };
  }
  return { session: { ...session, queue: rest, completed: session.completed + 1 }, rated };
}
