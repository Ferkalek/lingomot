import { describe, expect, it } from "vitest";
import {
  LANGUAGE_CODES,
  isLanguageCode,
  langAttribute,
  languageName,
  languageOptionLabel,
  languageOptions,
  matchLanguage,
  normalizeLegacyLanguage,
} from "./languages";

describe("languages", () => {
  it("список без дублів, усі коди — валідні теги мови", () => {
    expect(new Set(LANGUAGE_CODES).size).toBe(LANGUAGE_CODES.length);
    for (const code of LANGUAGE_CODES) expect(() => new Intl.Locale(code)).not.toThrow();
  });

  it("isLanguageCode / langAttribute: лише коди зі списку", () => {
    expect(isLanguageCode("en")).toBe(true);
    expect(isLanguageCode("англійська")).toBe(false);
    expect(isLanguageCode(undefined)).toBe(false);
    expect(langAttribute("pl")).toBe("pl");
    expect(langAttribute("польська")).toBeUndefined();
    expect(langAttribute(undefined)).toBeUndefined();
  });

  it("languageName: назва в мові інтерфейсу з великої літери; старий текст — без змін", () => {
    expect(languageName("en", "uk")).toBe("Англійська");
    expect(languageName("pl", "uk")).toBe("Польська");
    expect(languageName("en", "en")).toBe("English");
    expect(languageName("my own text", "uk")).toBe("my own text");
  });

  it("languageOptionLabel: «Назва (код)»", () => {
    expect(languageOptionLabel("de", "uk")).toBe("Німецька (de)");
  });

  it("languageOptions: усі мови, відсортовані за назвою", () => {
    const options = languageOptions("uk");
    expect(options).toHaveLength(LANGUAGE_CODES.length);
    const labels = options.map((o) => o.label);
    expect(labels).toEqual([...labels].sort((a, b) => a.localeCompare(b, "uk")));
    expect(options.find((o) => o.value === "en")?.label).toBe("Англійська (en)");
  });

  it("matchLanguage: назви в uk/en/pl, самоназви, код, регістр і пробіли", () => {
    expect(matchLanguage("англійська")).toBe("en");
    expect(matchLanguage("  Англійська ")).toBe("en");
    expect(matchLanguage("English")).toBe("en");
    expect(matchLanguage("angielski")).toBe("en");
    expect(matchLanguage("Polski")).toBe("pl");
    expect(matchLanguage("польська")).toBe("pl");
    expect(matchLanguage("Deutsch")).toBe("de");
    expect(matchLanguage("DE")).toBe("de");
  });

  it("matchLanguage: невпізнане й порожнє → null", () => {
    expect(matchLanguage("клінгонська")).toBeNull();
    expect(matchLanguage("")).toBeNull();
    expect(matchLanguage(undefined)).toBeNull();
  });

  it("normalizeLegacyLanguage: код, якщо впізнано; інакше без змін", () => {
    expect(normalizeLegacyLanguage("англійська")).toBe("en");
    expect(normalizeLegacyLanguage("клінгонська")).toBe("клінгонська");
  });
});