import { emptyFsrsProgress, fromLegacyLevel } from "../domain/fsrs";
import type { Level, Progress } from "../domain/types";

/**
 * Прогрес старої схеми (до M8): `{ level, lastShownAt }`. Використовується міграцією Dexie v3
 * і розбором резервних копій версії 1 (ADR-039).
 */
export function isLegacyProgress(value: unknown): value is { level?: unknown; lastShownAt?: unknown } {
  return typeof value === "object" && value !== null && !("state" in value) && ("level" in value || "lastShownAt" in value);
}

/**
 * Старий прогрес → стан повторення. Зіпсовані значення не ламають міграцію:
 * невідомий рівень = 1, дата, що не розбирається, = «не показувалось».
 */
export function migrateLegacyProgress(value: unknown, now: Date): Progress {
  if (!isLegacyProgress(value)) return emptyFsrsProgress();
  const level: Level = value.level === 2 || value.level === 3 ? value.level : 1;
  const shown = typeof value.lastShownAt === "string" && !Number.isNaN(Date.parse(value.lastShownAt)) ? value.lastShownAt : null;
  return fromLegacyLevel(level, shown, now);
}
