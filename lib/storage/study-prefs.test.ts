import { describe, expect, it } from "vitest";
import { readStudyPrefs, STUDY_PREFS_KEY, writeStudyPrefs } from "./study-prefs";

function memoryStorage(initial?: string) {
  let value: string | null = initial ?? null;
  return {
    getItem: (key: string) => (key === STUDY_PREFS_KEY ? value : null),
    setItem: (key: string, next: string) => {
      if (key === STUDY_PREFS_KEY) value = next;
    },
    get value() {
      return value;
    },
  };
}

describe("study-prefs", () => {
  it("порожнє сховище → слово → переклад, без колоди", () => {
    expect(readStudyPrefs(memoryStorage())).toEqual({ direction: "forward" });
  });

  it("записане читається назад", () => {
    const storage = memoryStorage();
    writeStudyPrefs({ deckId: "abc", direction: "reverse" }, storage);
    expect(readStudyPrefs(storage)).toEqual({ deckId: "abc", direction: "reverse" });
  });

  it("не JSON, не об'єкт, невідомий напрямок, не-рядковий deckId → типові значення", () => {
    expect(readStudyPrefs(memoryStorage("{oops"))).toEqual({ direction: "forward" });
    expect(readStudyPrefs(memoryStorage("42"))).toEqual({ direction: "forward" });
    expect(readStudyPrefs(memoryStorage("null"))).toEqual({ direction: "forward" });
    expect(readStudyPrefs(memoryStorage('{"deckId":5,"direction":"sideways"}'))).toEqual({ direction: "forward" });
    expect(readStudyPrefs(memoryStorage('{"deckId":"","direction":"reverse"}'))).toEqual({ direction: "reverse" });
  });

  it("недоступне сховище не кидає помилку", () => {
    const broken = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
    };
    expect(readStudyPrefs(broken)).toEqual({ direction: "forward" });
    expect(() => writeStudyPrefs({ direction: "forward" }, broken)).not.toThrow();
  });
});