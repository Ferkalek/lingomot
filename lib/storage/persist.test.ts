import { afterEach, describe, expect, it, vi } from "vitest";
import { ensurePersistentStorage, PERSIST_FLAG_KEY, requestPersistentStorage } from "./persist";

afterEach(() => vi.unstubAllGlobals());

describe("requestPersistentStorage", () => {
  it("без підтримки → false", async () => {
    vi.stubGlobal("navigator", {});
    expect(await requestPersistentStorage()).toBe(false);
  });

  it("повертає результат persist()", async () => {
    vi.stubGlobal("navigator", { storage: { persist: vi.fn().mockResolvedValue(true) } });
    expect(await requestPersistentStorage()).toBe(true);
    vi.stubGlobal("navigator", { storage: { persist: vi.fn().mockResolvedValue(false) } });
    expect(await requestPersistentStorage()).toBe(false);
  });

  it("помилка persist() → false", async () => {
    vi.stubGlobal("navigator", { storage: { persist: vi.fn().mockRejectedValue(new Error("x")) } });
    expect(await requestPersistentStorage()).toBe(false);
  });
});

const flagStorage = (initial: Record<string, string> = {}) => {
  const data = { ...initial };
  return {
    data,
    getItem: (k: string) => data[k] ?? null,
    setItem: (k: string, v: string) => {
      data[k] = v;
    },
  };
};

describe("ensurePersistentStorage", () => {
  it("перший запуск: просить persist і ставить прапорець", async () => {
    const persist = vi.fn().mockResolvedValue(true);
    vi.stubGlobal("navigator", { storage: { persist } });
    const storage = flagStorage();
    expect(await ensurePersistentStorage(storage)).toBe("granted");
    expect(persist).toHaveBeenCalledTimes(1);
    expect(storage.data[PERSIST_FLAG_KEY]).toBe("1");
  });

  it("відмова браузера → denied, але прапорець усе одно ставиться", async () => {
    vi.stubGlobal("navigator", { storage: { persist: vi.fn().mockResolvedValue(false) } });
    const storage = flagStorage();
    expect(await ensurePersistentStorage(storage)).toBe("denied");
    expect(storage.data[PERSIST_FLAG_KEY]).toBe("1");
  });

  it("повторний виклик нічого не робить", async () => {
    const persist = vi.fn().mockResolvedValue(true);
    vi.stubGlobal("navigator", { storage: { persist } });
    const storage = flagStorage();
    await ensurePersistentStorage(storage);
    expect(await ensurePersistentStorage(storage)).toBe("already-asked");
    expect(persist).toHaveBeenCalledTimes(1);
  });

  it("два виклики підряд (StrictMode) → один запит", async () => {
    const persist = vi.fn().mockResolvedValue(true);
    vi.stubGlobal("navigator", { storage: { persist } });
    const storage = flagStorage();
    const results = await Promise.all([ensurePersistentStorage(storage), ensurePersistentStorage(storage)]);
    expect(results).toEqual(["granted", "already-asked"]);
    expect(persist).toHaveBeenCalledTimes(1);
  });

  it("сховище прапорців кидає помилку → не падає, просить persist", async () => {
    const persist = vi.fn().mockResolvedValue(true);
    vi.stubGlobal("navigator", { storage: { persist } });
    const broken = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
    };
    expect(await ensurePersistentStorage(broken)).toBe("granted");
    expect(persist).toHaveBeenCalledTimes(1);
  });
});
