import { describe, expect, it } from "vitest";
import { en } from "./en";
import { formatInterval } from "./interval";
import { pl } from "./pl";
import { uk } from "./uk";

describe("formatInterval", () => {
  it("uk: одразу / дні / тижні / місяці / роки", () => {
    const f = (days: number) => formatInterval(days, "uk", uk);
    expect([0, 1, 2, 5, 6, 13].map(f)).toEqual(["одразу", "1 день", "2 дні", "5 днів", "6 днів", "13 днів"]);
    expect([14, 20, 35, 59].map(f)).toEqual(["2 тижні", "3 тижні", "5 тижнів", "8 тижнів"]);
    expect([60, 90, 180, 340].map(f)).toEqual(["2 міс.", "3 міс.", "6 міс.", "11 міс."]);
    expect([360, 365, 700, 1100].map(f)).toEqual(["1 рік", "1 рік", "2 роки", "3 роки"]);
    expect(f(365 * 5)).toBe("5 років");
  });

  it("en: однина й множина", () => {
    const f = (days: number) => formatInterval(days, "en", en);
    expect([0, 1, 6, 14, 21, 90, 365, 800].map(f)).toEqual(["right away", "1 day", "6 days", "2 weeks", "3 weeks", "3 mo", "1 year", "2 years"]);
  });

  it("pl: форми one / few / many", () => {
    const f = (days: number) => formatInterval(days, "pl", pl);
    expect([0, 1, 2, 5, 14, 35, 90, 365, 800, 365 * 5].map(f)).toEqual([
      "od razu", "1 dzień", "2 dni", "5 dni", "2 tygodnie", "5 tygodni", "3 mies.", "1 rok", "2 lata", "5 lat",
    ]);
  });

  it("ніколи не повертає порожній рядок і не показує 0 / дроби", () => {
    for (const locale of ["uk", "en", "pl"] as const) {
      const dict = { uk, en, pl }[locale];
      for (let days = 0; days <= 4000; days += 7) {
        const text = formatInterval(days, locale, dict);
        expect(text.length).toBeGreaterThan(0);
        expect(text).not.toMatch(/(^|\s)0\s|\d[.,]\d/);
      }
    }
  });
});
