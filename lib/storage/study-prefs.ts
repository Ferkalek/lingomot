import type { Direction } from "../domain/types";

/** Ключ дрібного UI-налаштування «остання колода й напрямок тренажера» (не дані колод; AGENTS). */
export const STUDY_PREFS_KEY = "lf.study";

export type StudyPrefs = { deckId?: string; direction: Direction };

type ReadableStorage = Pick<Storage, "getItem">;
type WritableStorage = Pick<Storage, "setItem">;

/** Прочитати налаштування; пошкоджене або недоступне сховище → типові значення (напрямок «слово → переклад»). */
export function readStudyPrefs(storage?: ReadableStorage): StudyPrefs {
  try {
    const raw = (storage ?? window.localStorage).getItem(STUDY_PREFS_KEY);
    if (!raw) return { direction: "forward" };
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return { direction: "forward" };
    const { deckId, direction } = value as Record<string, unknown>;
    const prefs: StudyPrefs = { direction: direction === "reverse" ? "reverse" : "forward" };
    if (typeof deckId === "string" && deckId !== "") prefs.deckId = deckId;
    return prefs;
  } catch {
    return { direction: "forward" }; // сховище недоступне (SSR, приватний режим) або не JSON
  }
}

export function writeStudyPrefs(prefs: StudyPrefs, storage?: WritableStorage): void {
  try {
    (storage ?? window.localStorage).setItem(STUDY_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // сховище недоступне — налаштування просто не запам'ятовується
  }
}