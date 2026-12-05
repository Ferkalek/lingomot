import { describe, expect, it } from "vitest";
import { activeLocale, plural, t } from "./index";
import type { Locale } from "./locale";

const marker = { one: "one", few: "few", many: "many", other: "other" };
const cases: Array<[Locale, Array<[number, string]>]> = [
  ["uk", [[0, "many"], [1, "one"], [2, "few"], [4, "few"], [5, "many"], [11, "many"], [12, "many"], [21, "one"], [22, "few"], [25, "many"], [1.5, "other"]]],
  ["pl", [[0, "many"], [1, "one"], [2, "few"], [5, "many"], [12, "many"], [22, "few"], [1.5, "other"]]],
  ["en", [[0, "other"], [1, "one"], [2, "other"], [1.5, "other"]]],
];

describe("plural", () => {
  for (const [locale, rows] of cases) {
    it.each(rows)(`${locale}: %s → %s`, (n, expected) => {
      expect(plural(locale, n, marker)).toBe(expected);
    });
  }

  it("падає на other, якщо потрібної форми немає", () => {
    expect(plural("uk", 1, { other: "x" })).toBe("x");
  });

  it("підставляє число в шаблон словника", () => {
    expect(plural(activeLocale, 1, t.words)).toBe("1 слово");
    expect(plural(activeLocale, 24, t.words)).toBe("24 слова");
    expect(plural(activeLocale, 64, t.words)).toBe("64 слова");
    expect(plural(activeLocale, 110, t.words)).toBe("110 слів");
    expect(plural(activeLocale, 142, t.words)).toBe("142 слова");
  });
});
