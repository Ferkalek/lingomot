import { afterAll, describe, expect, it } from "vitest";
import { addLocalDays, daysBetween, startOfLocalDay } from "../time/days";
import {
  applyGrade,
  emptyFsrsProgress,
  fromLegacyLevel,
  isReviewDue,
  levelOf,
  previewIntervals,
  scheduleReview,
} from "./fsrs";
import type { Card, Grade, Level, Progress } from "./types";

const originalTz = process.env.TZ;
afterAll(() => {
  if (originalTz === undefined) delete process.env.TZ;
  else process.env.TZ = originalTz;
});

/** Правило старої схеми (рівень 1/2/3, інтервали 0/1/3 дні; видалено в M8): еталон для перевірки міграції. */
const LEGACY_INTERVAL: Record<Level, number> = { 1: 0, 2: 1, 3: 3 };
const legacyIsDue = (level: Level, shownAt: Date, now: Date): boolean =>
  level === 1 || daysBetween(shownAt, now) >= LEGACY_INTERVAL[level];

const ZONES = ["Europe/Warsaw", "Europe/Kyiv", "America/New_York", "UTC"];

describe.each(ZONES)("fsrs у зоні %s", (tz) => {
  const use = () => {
    process.env.TZ = tz;
  };
  const at = (y: number, m: number, d: number, h = 10, min = 0) => new Date(y, m - 1, d, h, min);
  const sameDay = (iso: string | null, expected: Date) => {
    expect(iso).not.toBeNull();
    expect(new Date(iso as string).getTime()).toBe(startOfLocalDay(expected).getTime());
  };

  describe("scheduleReview: нова картка", () => {
    it("«Добре» → review, due через 2 дні на початок локального дня", () => {
      use();
      const now = at(2026, 12, 10, 18, 30);
      const next = scheduleReview(emptyFsrsProgress(), 3, now);
      expect(next.state).toBe("review");
      expect(next.reps).toBe(1);
      expect(next.lapses).toBe(0);
      expect(next.stability).toBeCloseTo(2.3065, 3);
      expect(next.lastShownAt).toBe(now.toISOString());
      sameDay(next.due, at(2026, 12, 12));
    });

    it("«Легко» → +8 днів, «Важко» → +1 день (мінімум наступний день)", () => {
      use();
      const now = at(2026, 12, 10);
      sameDay(scheduleReview(emptyFsrsProgress(), 4, now).due, at(2026, 12, 18));
      sameDay(scheduleReview(emptyFsrsProgress(), 2, now).due, at(2026, 12, 11));
    });

    it("«Не знаю» → due = зараз, стан review (без хвилинних кроків), reps = 1", () => {
      use();
      const now = at(2026, 12, 10, 9, 15);
      const next = scheduleReview(emptyFsrsProgress(), 1, now);
      expect(next.due).toBe(now.toISOString());
      expect(next.state).toBe("review");
      expect(next.reps).toBe(1);
      expect(next.stability).toBeCloseTo(0.2120, 3);
    });

    it("не мутує вхідний стан", () => {
      use();
      const input = emptyFsrsProgress();
      const snapshot = JSON.stringify(input);
      scheduleReview(input, 3, at(2026, 12, 10));
      expect(JSON.stringify(input)).toBe(snapshot);
    });
  });

  describe("scheduleReview: календарні дні", () => {
    const after = (grade: Grade, first: Date, second: Date): Progress =>
      scheduleReview(scheduleReview(emptyFsrsProgress(), 3, first), grade, second);

    it("година доби не впливає: ввечері й зранку того ж дня — той самий результат", () => {
      use();
      const first = at(2026, 12, 10, 23, 50);
      const early = after(3, first, at(2026, 12, 12, 0, 10));
      const late = after(3, first, at(2026, 12, 12, 23, 0));
      expect(early.stability).toBe(late.stability);
      expect(early.difficulty).toBe(late.difficulty);
      expect(early.due).toBe(late.due);
    });

    it("перехід на літній час не дає зсуву: ті самі 2 дні дають ту саму стабільність", () => {
      use();
      const dst = after(3, at(2026, 3, 28, 12), at(2026, 3, 30, 12));
      const plain = after(3, at(2026, 6, 1, 12), at(2026, 6, 3, 12));
      expect(dst.stability).toBe(plain.stability);
    });

    it("перехід на зимовий час не дає зсуву", () => {
      use();
      const dst = after(3, at(2026, 10, 24, 12), at(2026, 10, 26, 12));
      const plain = after(3, at(2026, 6, 1, 12), at(2026, 6, 3, 12));
      expect(dst.stability).toBe(plain.stability);
    });

    it("due через перехід часу лишається початком локального дня", () => {
      use();
      const next = scheduleReview(emptyFsrsProgress(), 4, at(2026, 3, 25, 12)); // +8 днів, через 29.03 (Європа)
      sameDay(next.due, at(2026, 4, 2));
      expect(new Date(next.due as string).getHours()).toBe(0);
    });
  });

  describe("повторне «Не знаю» в тій самій сесії (ADR-038, spike)", () => {
    it("лишає картку до повторення; стабільність спадає; лише стани new/review", () => {
      use();
      let p = emptyFsrsProgress();
      let prev = Infinity;
      for (let i = 0; i < 3; i++) {
        const now = at(2026, 12, 10, 10, i);
        p = scheduleReview(p, 1, now);
        expect(p.due).toBe(now.toISOString());
        expect(isReviewDue(p, new Date(now.getTime() + 1000))).toBe(true);
        expect(p.state).toBe("review");
        expect(p.stability).toBeLessThan(prev);
        prev = p.stability;
      }
    });

    it("після «Не знаю» і «Добре» в ту ж сесію — наступний показ не раніше завтра", () => {
      use();
      const forgot = scheduleReview(emptyFsrsProgress(), 1, at(2026, 12, 10, 10, 0));
      const remembered = scheduleReview(forgot, 3, at(2026, 12, 10, 10, 5));
      expect(new Date(remembered.due as string).getTime()).toBeGreaterThanOrEqual(at(2026, 12, 11).getTime());
      expect(remembered.stability).toBeGreaterThan(0);
    });
  });

  describe("previewIntervals", () => {
    it("нова картка: одразу / 1 / 2 / 8 днів", () => {
      use();
      expect(previewIntervals(emptyFsrsProgress(), at(2026, 12, 10))).toEqual({ 1: 0, 2: 1, 3: 2, 4: 8 });
    });

    it("збігається з фактичним due після оцінки; інтервали не спадають від 2 до 4", () => {
      use();
      const now = at(2026, 12, 14, 8);
      const p = scheduleReview(emptyFsrsProgress(), 3, at(2026, 12, 10));
      const preview = previewIntervals(p, now);
      expect(preview[1]).toBe(0);
      expect(preview[2]).toBeGreaterThanOrEqual(1);
      expect(preview[3]).toBeGreaterThanOrEqual(preview[2]);
      expect(preview[4]).toBeGreaterThanOrEqual(preview[3]);
      for (const g of [2, 3, 4] as const) {
        sameDay(scheduleReview(p, g, now).due, addLocalDays(now, preview[g]));
      }
    });
  });

  describe("isReviewDue", () => {
    it("нова картка — до повторення", () => {
      use();
      expect(isReviewDue(emptyFsrsProgress(), at(2026, 12, 10))).toBe(true);
    });

    it("«Добре»: не раніше початку дня due, потім так", () => {
      use();
      const p = scheduleReview(emptyFsrsProgress(), 3, at(2026, 12, 10, 18)); // due 12.12 00:00
      expect(isReviewDue(p, at(2026, 12, 11, 23, 59))).toBe(false);
      expect(isReviewDue(p, at(2026, 12, 12, 0, 0))).toBe(true);
      expect(isReviewDue(p, at(2026, 12, 15))).toBe(true);
    });

    it("зіпсований due не ховає картку", () => {
      use();
      const p: Progress = { ...emptyFsrsProgress(), state: "review", lastShownAt: "2026-12-10T10:00:00.000Z", due: "oops" };
      expect(isReviewDue(p, at(2026, 12, 10))).toBe(true);
    });
  });

  describe("levelOf", () => {
    it("нова → 1; перша оцінка: Не знаю → 1, Важко → 2, Добре → 2, Легко → 3", () => {
      use();
      const now = at(2026, 12, 10);
      expect(levelOf(emptyFsrsProgress())).toBe(1);
      expect(levelOf(scheduleReview(emptyFsrsProgress(), 1, now))).toBe(1);
      expect(levelOf(scheduleReview(emptyFsrsProgress(), 2, now))).toBe(2);
      expect(levelOf(scheduleReview(emptyFsrsProgress(), 3, now))).toBe(2);
      expect(levelOf(scheduleReview(emptyFsrsProgress(), 4, now))).toBe(3);
    });

    it("межі: < 1 день → 1, [1; 3) → 2, ≥ 3 → 3; стан не review → 1", () => {
      use();
      const base: Progress = { ...emptyFsrsProgress(), state: "review", lastShownAt: "2026-12-10T10:00:00.000Z" };
      expect(levelOf({ ...base, stability: 0.99 })).toBe(1);
      expect(levelOf({ ...base, stability: 1 })).toBe(2);
      expect(levelOf({ ...base, stability: 2.99 })).toBe(2);
      expect(levelOf({ ...base, stability: 3 })).toBe(3);
      expect(levelOf({ ...base, stability: 30, state: "relearning" })).toBe(1);
    });

    it("друге «Добре» через два дні піднімає до 3", () => {
      use();
      const first = scheduleReview(emptyFsrsProgress(), 3, at(2026, 12, 10));
      expect(levelOf(scheduleReview(first, 3, at(2026, 12, 12)))).toBe(3);
    });
  });

  describe("fromLegacyLevel", () => {
    const now = at(2026, 12, 10, 12);

    it("не показувалось (або дата зіпсована) → нова картка", () => {
      use();
      expect(fromLegacyLevel(3, null, now)).toEqual(emptyFsrsProgress());
      expect(fromLegacyLevel(2, "не дата", now)).toEqual(emptyFsrsProgress());
    });

    it("рівень 1: «забута» — до повторення зараз, рівень чіпа 1", () => {
      use();
      const shown = at(2026, 12, 5, 9);
      const p = fromLegacyLevel(1, shown.toISOString(), now);
      expect(p.state).toBe("review");
      expect(p.due).toBe(now.toISOString());
      expect(p.lastShownAt).toBe(shown.toISOString());
      expect(p.stability).toBeCloseTo(0.2120, 3);
      expect(levelOf(p)).toBe(1);
      expect(p.reps).toBe(1);
      expect(p.lapses).toBe(0);
    });

    it("рівень 2: стабільність 1, due = початок дня + 1", () => {
      use();
      const shown = at(2026, 12, 5, 21);
      const p = fromLegacyLevel(2, shown.toISOString(), now);
      expect(p.stability).toBe(1);
      sameDay(p.due, at(2026, 12, 6));
      expect(levelOf(p)).toBe(2);
      expect(p.state).toBe("review");
    });

    it("рівень 3: стабільність 3, due = початок дня + 3", () => {
      use();
      const shown = at(2026, 12, 5, 21);
      const p = fromLegacyLevel(3, shown.toISOString(), now);
      expect(p.stability).toBe(3);
      sameDay(p.due, at(2026, 12, 8));
      expect(levelOf(p)).toBe(3);
    });

    it("мігрована картка далі планується звичайно", () => {
      use();
      const p = fromLegacyLevel(3, at(2026, 12, 5).toISOString(), now);
      const next = scheduleReview(p, 3, now);
      expect(next.stability).toBeGreaterThan(p.stability);
      expect(new Date(next.due as string).getTime()).toBeGreaterThan(now.getTime());
    });

    it.each([1, 2, 3] as Level[])("рівень %i: «до повторення» так само, як за старою схемою (isDue)", (level) => {
      use();
      const shownAt = at(2026, 3, 27, 20); // поруч із переходом на літній час
      const iso = shownAt.toISOString();
      const migrated = fromLegacyLevel(level, iso, at(2026, 3, 27, 21));
      for (let day = 27; day <= 32; day++) {
        for (const hour of [0, 6, 23]) {
          const t = new Date(2026, 2, day, hour, 30);
          if (level === 1) {
            // рівень 1 у старій схемі завжди «до повторення»; у новій — після моменту міграції
            expect(legacyIsDue(level, shownAt, t)).toBe(true);
            continue;
          }
          expect(isReviewDue(migrated, t), `рівень ${level}, ${t.toISOString()}`).toBe(legacyIsDue(level, shownAt, t));
        }
      }
    });
  });
  describe("applyGrade", () => {
    const card: Card = {
      id: "c", deckId: "d", term: "run", translation: "бігти",
      progress: { forward: emptyFsrsProgress(), reverse: emptyFsrsProgress() },
      createdAt: "2026-12-01T10:00:00.000Z", updatedAt: "2026-12-01T10:00:00.000Z",
    };

    it("змінює лише зазначений напрямок і updatedAt; вхідну картку не мутує", () => {
      use();
      const now = at(2026, 12, 10, 12);
      const out = applyGrade(card, "reverse", 3, now);
      expect(out.progress.reverse).toEqual(scheduleReview(emptyFsrsProgress(), 3, now));
      expect(out.progress.forward).toEqual(emptyFsrsProgress());
      expect(out.updatedAt).toBe(now.toISOString());
      expect(card.progress.reverse).toEqual(emptyFsrsProgress());
      expect(card.updatedAt).toBe("2026-12-01T10:00:00.000Z");
    });
  });
});
