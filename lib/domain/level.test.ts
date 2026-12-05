import { afterAll, describe, expect, it } from "vitest";
import { intervalDays, isDue, rate } from "./level";
import type { Card, Level, Progress } from "./types";

const originalTz = process.env.TZ;
afterAll(() => {
  if (originalTz === undefined) delete process.env.TZ;
  else process.env.TZ = originalTz;
});

const fresh = (): Progress => ({ level: 1, lastShownAt: null });
function makeCard(forward: Progress = fresh(), reverse: Progress = fresh()): Card {
  return {
    id: "c1", deckId: "d1", term: "to run", translation: "бігти",
    progress: { forward, reverse },
    createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z",
  };
}
const shown = (level: Level, at: Date): Progress => ({ level, lastShownAt: at.toISOString() });

describe("intervalDays", () => {
  it("1 → 0, 2 → 1, 3 → 3", () => {
    expect([intervalDays(1), intervalDays(2), intervalDays(3)]).toEqual([0, 1, 3]);
  });
});

describe.each(["Europe/Warsaw", "Europe/Kyiv", "America/New_York", "UTC"])("level у зоні %s", (tz) => {
  const use = () => {
    process.env.TZ = tz;
  };

  describe("isDue", () => {
    it("не показувалась → до повторення", () => {
      use();
      expect(isDue(makeCard(), "forward", new Date(2026, 5, 15, 12))).toBe(true);
    });

    it("рівень 1 → завжди до повторення, навіть показана щойно", () => {
      use();
      const now = new Date(2026, 5, 15, 12);
      expect(isDue(makeCard(shown(1, now)), "forward", now)).toBe(true);
    });

    it("рівень 2: того ж дня — ні, наступного календарного дня — так", () => {
      use();
      const card = makeCard(shown(2, new Date(2026, 5, 15, 9)));
      expect(isDue(card, "forward", new Date(2026, 5, 15, 23, 59))).toBe(false);
      expect(isDue(card, "forward", new Date(2026, 5, 16, 0, 1))).toBe(true);
    });

    it("рівень 2: оцінена ввечері, з’являється вранці (ADR-007), а не через 24 год", () => {
      use();
      const card = makeCard(shown(2, new Date(2026, 5, 15, 23, 30)));
      expect(isDue(card, "forward", new Date(2026, 5, 16, 0, 10))).toBe(true);
    });

    it("рівень 3: через 2 дні — ні, через 3 календарні — так", () => {
      use();
      const card = makeCard(shown(3, new Date(2026, 5, 15, 20)));
      expect(isDue(card, "forward", new Date(2026, 5, 17, 23, 59))).toBe(false);
      expect(isDue(card, "forward", new Date(2026, 5, 18, 0, 1))).toBe(true);
    });

    it("рівень 3 через перехід на літній/зимовий час", () => {
      use();
      const spring = makeCard(shown(3, new Date(2026, 2, 27, 12)));
      expect(isDue(spring, "forward", new Date(2026, 2, 29, 23, 59))).toBe(false);
      expect(isDue(spring, "forward", new Date(2026, 2, 30, 0, 0))).toBe(true);
      const autumn = makeCard(shown(3, new Date(2026, 9, 23, 12)));
      expect(isDue(autumn, "forward", new Date(2026, 9, 25, 23, 59))).toBe(false);
      expect(isDue(autumn, "forward", new Date(2026, 9, 26, 0, 0))).toBe(true);
    });

    it("напрямки незалежні", () => {
      use();
      const now = new Date(2026, 5, 15, 12);
      const card = makeCard(shown(3, now), fresh());
      expect(isDue(card, "forward", now)).toBe(false);
      expect(isDue(card, "reverse", now)).toBe(true);
    });

    it("некоректна дата → до повторення", () => {
      use();
      const card = makeCard({ level: 3, lastShownAt: "not-a-date" });
      expect(isDue(card, "forward", new Date(2026, 5, 15))).toBe(true);
    });
  });

  describe("rate", () => {
    it("записує рівень і час лише в зазначений напрямок", () => {
      use();
      const now = new Date(2026, 5, 15, 12);
      const card = makeCard();
      const out = rate(card, "reverse", 3, now);
      expect(out.progress.reverse).toEqual({ level: 3, lastShownAt: now.toISOString() });
      expect(out.progress.forward).toEqual(fresh());
      expect(out.updatedAt).toBe(now.toISOString());
    });

    it("не мутує вхідну картку", () => {
      use();
      const card = makeCard();
      const snapshot = JSON.stringify(card);
      rate(card, "forward", 2, new Date(2026, 5, 15));
      expect(JSON.stringify(card)).toBe(snapshot);
    });

    it("зберігає інші поля й перезаписує попередню оцінку", () => {
      use();
      const card = makeCard(shown(3, new Date(2026, 5, 1)));
      const now = new Date(2026, 5, 15, 8);
      const out = rate(card, "forward", 1, now);
      expect(out.progress.forward).toEqual({ level: 1, lastShownAt: now.toISOString() });
      expect([out.id, out.deckId, out.term, out.translation, out.createdAt]).toEqual(
        [card.id, card.deckId, card.term, card.translation, card.createdAt],
      );
    });

    it("після оцінки 2 картка не до повторення того ж дня, а 1 — до повторення", () => {
      use();
      const now = new Date(2026, 5, 15, 12);
      expect(isDue(rate(makeCard(), "forward", 2, now), "forward", now)).toBe(false);
      expect(isDue(rate(makeCard(), "forward", 1, now), "forward", now)).toBe(true);
    });
  });
});
