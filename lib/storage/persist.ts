/**
 * Просить браузер не очищати сховище сайту (особливо Safari). Безпечно викликати будь-де:
 * без підтримки або при помилці повертає `false`. Викликається один раз при першому запуску.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (typeof navigator === "undefined" || typeof navigator.storage?.persist !== "function") return false;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export const PERSIST_FLAG_KEY = "lf.persist";

export type PersistOutcome = "already-asked" | "granted" | "denied";

type FlagStorage = Pick<Storage, "getItem" | "setItem">;

/**
 * Запитує постійне сховище **один раз** (при першому запуску): прапорець `lf.persist` ставиться до запиту,
 * тож повторні виклики (перезавантаження, StrictMode) нічого не роблять. Це технічний прапорець, не дані колод.
 * Якщо `localStorage` недоступний — запит не повторюється в цій сесії лише завдяки виклику один раз із `AppBootstrap`.
 */
export async function ensurePersistentStorage(storage?: FlagStorage): Promise<PersistOutcome> {
  try {
    const flags = storage ?? window.localStorage;
    if (flags.getItem(PERSIST_FLAG_KEY) !== null) return "already-asked";
    flags.setItem(PERSIST_FLAG_KEY, "1");
  } catch {
    // сховище прапорців недоступне — просимо persist без прапорця
  }
  return (await requestPersistentStorage()) ? "granted" : "denied";
}
