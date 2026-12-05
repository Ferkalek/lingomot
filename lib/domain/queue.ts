import { isDue, rate } from "./level";
import type { Card, Direction, Level } from "./types";

/** Стан сесії тренажера. Незмінний: кожна дія повертає новий об'єкт. */
export interface Session {
  readonly direction: Direction;
  /** Картки, що лишилось показати; перша — поточна. */
  readonly queue: readonly Card[];
  /** Розмір черги на початок сесії (N у «7 / N»). Не змінюється. */
  readonly total: number;
  /** Скільки карток завершено (оцінка 2 або 3). */
  readonly completed: number;
}

/**
 * Формує сесію без ліміту (ADR-016): усі картки «до повторення» в напрямку `direction`.
 * `cards` — картки однієї колоди. Порядок: спочатку прострочені (показувались раніше;
 * найстаріші `lastShownAt` першими), потім нові (`lastShownAt === null`; у порядку вхідного списку).
 */
export function buildSession(cards: readonly Card[], direction: Direction, now: Date): Session {
  const due = cards.filter((card) => isDue(card, direction, now));
  const shownAt = (card: Card): number => {
    const t = Date.parse(card.progress[direction].lastShownAt ?? "");
    return Number.isNaN(t) ? Number.NEGATIVE_INFINITY : t;
  };
  const overdue = due
    .filter((card) => card.progress[direction].lastShownAt !== null)
    .sort((a, b) => shownAt(a) - shownAt(b));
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
 * Оцінка поточної картки. Оцінка 1 повертає картку (з оновленим прогресом) у кінець черги;
 * 2 або 3 — завершує її й збільшує `completed`. Повертає новий стан сесії та оновлену картку
 * (її має зберегти викликач через `Repository.rateCard`). Для завершеної сесії — без змін.
 */
export function rateCurrent(
  session: Session,
  level: Level,
  now: Date,
): { session: Session; rated: Card | undefined } {
  const [current, ...rest] = session.queue;
  if (current === undefined) return { session, rated: undefined };
  const rated = rate(current, session.direction, level, now);
  if (level === 1) {
    return { session: { ...session, queue: [...rest, rated] }, rated };
  }
  return { session: { ...session, queue: rest, completed: session.completed + 1 }, rated };
}
