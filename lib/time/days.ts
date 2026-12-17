/** Локальні календарні дні (ADR-007). Усі порівняння «днів» — лише тут. */

/** Початок локального календарного дня (00:00 за локальною часовою зоною). */
export function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Різниця в календарних локальних днях: скільки днів від дня `a` до дня `b`.
 * Додатна, якщо `b` пізніше. Час доби не впливає; перехід на літній/зимовий час не дає зсуву.
 */
export function daysBetween(a: Date, b: Date): number {
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / 86_400_000);
}

/**
 * Початок локального дня через `n` календарних днів від дня `date` (час доби відкидається).
 * Рахується за компонентами дати, а не додаванням 24 год: перехід на літній/зимовий час не дає зсуву.
 */
export function addLocalDays(date: Date, n: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
}
