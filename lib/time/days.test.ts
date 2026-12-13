import { afterAll, describe, expect, it } from "vitest";
import { addLocalDays, daysBetween, startOfLocalDay } from "./days";

const originalTz = process.env.TZ;
afterAll(() => {
  if (originalTz === undefined) delete process.env.TZ;
  else process.env.TZ = originalTz;
});

describe.each(["Europe/Warsaw", "Europe/Kyiv", "America/New_York", "UTC"])("days у зоні %s", (tz) => {
  const use = () => {
    process.env.TZ = tz;
  };

  it("startOfLocalDay скидає час на 00:00 локально", () => {
    use();
    const s = startOfLocalDay(new Date(2026, 5, 15, 23, 59, 59, 999));
    expect([s.getFullYear(), s.getMonth(), s.getDate()]).toEqual([2026, 5, 15]);
    expect([s.getHours(), s.getMinutes(), s.getSeconds(), s.getMilliseconds()]).toEqual([0, 0, 0, 0]);
  });

  it("startOfLocalDay не змінює вхідну дату", () => {
    use();
    const d = new Date(2026, 5, 15, 12);
    const t = d.getTime();
    startOfLocalDay(d);
    expect(d.getTime()).toBe(t);
  });

  it("daysBetween: той самий день → 0, незалежно від часу", () => {
    use();
    expect(daysBetween(new Date(2026, 5, 15, 0, 0), new Date(2026, 5, 15, 23, 59))).toBe(0);
  });

  it("daysBetween: за хвилину до півночі й після → 1 (не +24 год)", () => {
    use();
    expect(daysBetween(new Date(2026, 5, 15, 23, 59), new Date(2026, 5, 16, 0, 1))).toBe(1);
  });

  it("daysBetween: від’ємне значення, якщо b раніше", () => {
    use();
    expect(daysBetween(new Date(2026, 5, 18, 10), new Date(2026, 5, 15, 10))).toBe(-3);
  });

  it("daysBetween: межа місяця й року", () => {
    use();
    expect(daysBetween(new Date(2026, 11, 30, 20), new Date(2027, 0, 2, 8))).toBe(3);
  });

  it("daysBetween: перехід на літній час (весна) не дає зсуву", () => {
    use();
    // Європа: 2026-03-29; США: 2026-03-08 — доба триває 23 год
    expect(daysBetween(new Date(2026, 2, 28, 23, 30), new Date(2026, 2, 30, 0, 30))).toBe(2);
    expect(daysBetween(new Date(2026, 2, 7, 12), new Date(2026, 2, 10, 12))).toBe(3);
    expect(daysBetween(new Date(2026, 2, 29, 0, 0), new Date(2026, 2, 30, 0, 0))).toBe(1);
  });

  it("daysBetween: перехід на зимовий час (осінь) не дає зсуву", () => {
    use();
    // Європа: 2026-10-25; США: 2026-11-01 — доба триває 25 год
    expect(daysBetween(new Date(2026, 9, 25, 0, 0), new Date(2026, 9, 26, 0, 0))).toBe(1);
    expect(daysBetween(new Date(2026, 9, 24, 23, 59), new Date(2026, 9, 26, 0, 1))).toBe(2);
    expect(daysBetween(new Date(2026, 10, 1, 0, 0), new Date(2026, 10, 2, 0, 0))).toBe(1);
  });
});

describe.each(["Europe/Warsaw", "America/New_York", "UTC"])("addLocalDays у зоні %s", (tz) => {
  it("додає календарні дні й скидає час; перехід часу не дає зсуву", () => {
    process.env.TZ = tz;
    const a = addLocalDays(new Date(2026, 2, 28, 23, 30), 2); // через перехід на літній час
    expect([a.getFullYear(), a.getMonth(), a.getDate(), a.getHours()]).toEqual([2026, 2, 30, 0]);
    const b = addLocalDays(new Date(2026, 9, 24, 12), 3); // через перехід на зимовий час
    expect([b.getMonth(), b.getDate(), b.getHours()]).toEqual([9, 27, 0]);
    const c = addLocalDays(new Date(2026, 11, 30, 8), 3); // межа року
    expect([c.getFullYear(), c.getMonth(), c.getDate()]).toEqual([2027, 0, 2]);
  });
});
