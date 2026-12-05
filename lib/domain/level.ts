import { daysBetween } from "../time/days";
import type { Card, Direction, Level } from "./types";

/** Інтервал до наступного показу в календарних днях: 1 → 0, 2 → 1, 3 → 3 (00-product, ADR-007). */
export function intervalDays(level: Level): 0 | 1 | 3 {
  switch (level) {
    case 1:
      return 0;
    case 2:
      return 1;
    case 3:
      return 3;
  }
}

/**
 * Чи картка «до повторення» в напрямку `direction`: ще не показувалась, або рівень 1,
 * або сьогодні ≥ день(lastShownAt) + інтервал(рівень). Напрямки незалежні.
 */
export function isDue(card: Card, direction: Direction, now: Date): boolean {
  const { level, lastShownAt } = card.progress[direction];
  if (lastShownAt === null || level === 1) return true;
  const shown = new Date(lastShownAt);
  if (Number.isNaN(shown.getTime())) return true;
  return daysBetween(shown, now) >= intervalDays(level);
}

/** Нова картка після оцінки: змінюється лише прогрес зазначеного напрямку; вхідна картка не мутується. */
export function rate(card: Card, direction: Direction, level: Level, now: Date): Card {
  const iso = now.toISOString();
  return {
    ...card,
    progress: { ...card.progress, [direction]: { level, lastShownAt: iso } },
    updatedAt: iso,
  };
}
