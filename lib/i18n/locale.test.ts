import { describe, expect, it } from "vitest";
import { applyLocale, DEFAULT_LOCALE, LOCALE_STORAGE_KEY, readLocale, writeLocale } from "./locale";

const fakeStorage = (initial: Record<string, string> = {}) => {
  const data = { ...initial };
  return {
    data,
    getItem: (k: string) => data[k] ?? null,
    setItem: (k: string, v: string) => {
      data[k] = v;
    },
  };
};

describe("locale", () => {
  it("за замовчуванням — типова мова", () => {
    expect(readLocale(fakeStorage())).toBe(DEFAULT_LOCALE);
  });

  it("читає збережену доступну мову (uk, en, pl)", () => {
    for (const locale of ["uk", "en", "pl"] as const) {
      expect(readLocale(fakeStorage({ [LOCALE_STORAGE_KEY]: locale }))).toBe(locale);
    }
  });

  it("ігнорує невідому мову", () => {
    expect(readLocale(fakeStorage({ [LOCALE_STORAGE_KEY]: "xx" }))).toBe(DEFAULT_LOCALE);
    expect(readLocale(fakeStorage({ [LOCALE_STORAGE_KEY]: "de" }))).toBe(DEFAULT_LOCALE);
  });

  it("не падає, якщо сховище кидає помилку", () => {
    const broken = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
    };
    expect(readLocale(broken)).toBe(DEFAULT_LOCALE);
    expect(() => writeLocale("uk", broken)).not.toThrow();
  });

  it("записує мову й ставить lang", () => {
    const storage = fakeStorage();
    writeLocale("uk", storage);
    expect(storage.data[LOCALE_STORAGE_KEY]).toBe("uk");
    const root = { lang: "" };
    applyLocale("uk", root);
    expect(root.lang).toBe("uk");
  });
});