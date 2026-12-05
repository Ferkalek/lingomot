import { describe, expect, it } from "vitest";
import { formatLastShown } from "./last-shown";
import { uk } from "./uk";

const now = new Date(2026, 11, 4, 9, 0); // 4 грудня, ранок
const iso = (y: number, m: number, d: number, h = 12) => new Date(y, m, d, h).toISOString();
const f = (value: string | null) => formatLastShown(value, now, "uk", uk);

describe("formatLastShown", () => {
  it("null й некоректна дата → «Ще не показувалось»", () => {
    expect(f(null)).toBe(uk.shown.never);
    expect(f("не дата")).toBe(uk.shown.never);
  });

  it("сьогодні, вчора (за календарними днями, не за 24 год)", () => {
    expect(f(iso(2026, 11, 4, 1))).toBe(uk.shown.today);
    expect(f(iso(2026, 11, 3, 23))).toBe(uk.shown.yesterday);
  });

  it("майбутня дата не дає «мінус днів»", () => {
    expect(f(iso(2026, 11, 6))).toBe(uk.shown.today);
  });

  it("множина днів за правилами української", () => {
    expect(f(iso(2026, 11, 2))).toBe("2 дні тому");
    expect(f(iso(2026, 11, 1))).toBe("3 дні тому");
    expect(f(iso(2026, 10, 29))).toBe("5 днів тому");
    expect(f(iso(2026, 10, 13))).toBe("21 день тому");
    expect(f(iso(2026, 10, 4))).toBe("30 днів тому");
  });
});