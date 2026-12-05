import { afterAll, describe, expect, it } from "vitest";
import { buildSession, currentCard, isFinished, rateCurrent } from "./queue";
import type { Card, Level, Progress } from "./types";

const originalTz = process.env.TZ;
afterAll(() => {
  if (originalTz === undefined) delete process.env.TZ;
  else process.env.TZ = originalTz;
});

const fresh = (): Progress => ({ level: 1, lastShownAt: null });
const shown = (level: Level, at: Date): Progress => ({ level, lastShownAt: at.toISOString() });
function card(id: string, forward: Progress = fresh(), reverse: Progress = fresh()): Card {
  return {
    id, deckId: "d1", term: id, translation: `${id}-tr`,
    progress: { forward, reverse },
    createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z",
  };
}
const ids = (cards: readonly Card[]) => cards.map((c) => c.id);

describe.each(["Europe/Warsaw", "America/New_York"])("queue у зоні %s", (tz) => {
  const use = () => {
    process.env.TZ = tz;
  };
  const now = new Date(2026, 5, 15, 12);

  describe("buildSession", () => {
    it("бере лише картки до повторення", () => {
      use();
      const cards = [
        card("new"),
        card("l2-today", shown(2, new Date(2026, 5, 15, 8))),
        card("l2-yesterday", shown(2, new Date(2026, 5, 14, 8))),
        card("l3-2days", shown(3, new Date(2026, 5, 13, 8))),
        card("l3-3days", shown(3, new Date(2026, 5, 12, 8))),
      ];
      expect(ids(buildSession(cards, "forward", now).queue)).toEqual(["l3-3days", "l2-yesterday", "new"]);
    });

    it("спочатку прострочені (найстаріші першими), потім нові у вхідному порядку", () => {
      use();
      const cards = [
        card("n1"),
        card("old-b", shown(2, new Date(2026, 5, 10))),
        card("n2"),
        card("old-a", shown(3, new Date(2026, 5, 1))),
        card("old-c", shown(2, new Date(2026, 5, 13))),
      ];
      expect(ids(buildSession(cards, "forward", now).queue)).toEqual(["old-a", "old-b", "old-c", "n1", "n2"]);
    });

    it("рівень 1, що вже показувався, — серед прострочених за датою", () => {
      use();
      const cards = [card("n"), card("l1", shown(1, new Date(2026, 5, 15, 9))), card("l2", shown(2, new Date(2026, 5, 10)))];
      expect(ids(buildSession(cards, "forward", now).queue)).toEqual(["l2", "l1", "n"]);
    });

    it("напрямки незалежні", () => {
      use();
      const cards = [card("a", shown(3, now), fresh()), card("b", fresh(), shown(3, now))];
      expect(ids(buildSession(cards, "forward", now).queue)).toEqual(["b"]);
      expect(ids(buildSession(cards, "reverse", now).queue)).toEqual(["a"]);
    });

    it("без ліміту", () => {
      use();
      const cards = Array.from({ length: 500 }, (_, i) => card(`c${i}`));
      const s = buildSession(cards, "forward", now);
      expect(s.queue).toHaveLength(500);
      expect(s.total).toBe(500);
      expect(s.completed).toBe(0);
    });

    it("порожній результат і не мутує вхід", () => {
      use();
      expect(isFinished(buildSession([], "forward", now))).toBe(true);
      const cards = [card("b", shown(2, new Date(2026, 5, 10))), card("a", shown(2, new Date(2026, 5, 1)))];
      buildSession(cards, "forward", now);
      expect(ids(cards)).toEqual(["b", "a"]);
    });

    it("некоректна дата показу — на початку прострочених", () => {
      use();
      const cards = [card("old", shown(2, new Date(2026, 5, 1))), card("bad", { level: 3, lastShownAt: "x" })];
      expect(ids(buildSession(cards, "forward", now).queue)).toEqual(["bad", "old"]);
    });
  });

  describe("rateCurrent", () => {
    it("оцінка 2 або 3 завершує картку й збільшує completed", () => {
      use();
      let s = buildSession([card("a"), card("b"), card("c")], "forward", now);
      expect(currentCard(s)?.id).toBe("a");
      s = rateCurrent(s, 2, now).session;
      s = rateCurrent(s, 3, now).session;
      expect(ids(s.queue)).toEqual(["c"]);
      expect([s.completed, s.total]).toEqual([2, 3]);
    });

    it("оцінка 1 повертає картку в кінець черги, completed і total не змінюються", () => {
      use();
      let s = buildSession([card("a"), card("b"), card("c")], "forward", now);
      const r = rateCurrent(s, 1, now);
      s = r.session;
      expect(ids(s.queue)).toEqual(["b", "c", "a"]);
      expect([s.completed, s.total]).toEqual([0, 3]);
      expect(s.queue[2]?.progress.forward).toEqual({ level: 1, lastShownAt: now.toISOString() });
      expect(r.rated?.id).toBe("a");
    });

    it("єдина картка з оцінкою 1 лишається в сесії, доки не оцінять 2/3", () => {
      use();
      let s = buildSession([card("a")], "forward", now);
      s = rateCurrent(s, 1, now).session;
      expect(isFinished(s)).toBe(false);
      s = rateCurrent(s, 3, now).session;
      expect(isFinished(s)).toBe(true);
      expect([s.completed, s.total]).toEqual([1, 1]);
    });

    it("повернена картка має оновлений прогрес лише в напрямку сесії", () => {
      use();
      const s = buildSession([card("a")], "reverse", now);
      const { rated } = rateCurrent(s, 3, now);
      expect(rated?.progress.reverse).toEqual({ level: 3, lastShownAt: now.toISOString() });
      expect(rated?.progress.forward).toEqual(fresh());
    });

    it("завершена сесія — без змін; вхідний стан не мутується", () => {
      use();
      const empty = buildSession([], "forward", now);
      expect(rateCurrent(empty, 2, now)).toEqual({ session: empty, rated: undefined });
      const s = buildSession([card("a"), card("b")], "forward", now);
      const snapshot = JSON.stringify(s);
      rateCurrent(s, 1, now);
      expect(JSON.stringify(s)).toBe(snapshot);
    });
  });
});
