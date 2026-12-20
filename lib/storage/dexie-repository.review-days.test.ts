import "fake-indexeddb/auto";
import { afterAll, afterEach, describe, expect, it } from "vitest";
import { emptyFsrsProgress } from "../domain/fsrs";
import type { ReviewLog } from "../domain/types";
import { DexieRepository, LingomotDB } from "./dexie-repository";

let dbCounter = 0;
const opened: LingomotDB[] = [];

function setup() {
  const db = new LingomotDB(`review-days-${dbCounter++}`);
  opened.push(db);
  return { db, repo: new DexieRepository(db) };
}

let logCounter = 0;
function log(reviewedAt: string): ReviewLog {
  const progress = emptyFsrsProgress();
  return { id: `r-${logCounter++}`, cardId: "c", deckId: "d", direction: "forward", grade: 3, reviewedAt, before: progress, after: progress };
}

const originalTz = process.env.TZ;
afterEach(() => {
  while (opened.length) opened.pop()?.close();
});
afterAll(() => {
  if (originalTz === undefined) delete process.env.TZ;
  else process.env.TZ = originalTz;
});

describe("countReviewDays", () => {
  it("порожній журнал → 0", async () => {
    expect(await setup().repo.countReviewDays()).toBe(0);
  });

  it("кілька оцінок за один день — один день", async () => {
    const { db, repo } = setup();
    await db.reviews.bulkAdd([log("2026-12-01T09:00:00.000Z"), log("2026-12-01T10:00:00.000Z"), log("2026-12-01T11:00:00.000Z")]);
    expect(await repo.countReviewDays()).toBe(1);
  });

  it("різні дні рахуються окремо", async () => {
    const { db, repo } = setup();
    await db.reviews.bulkAdd(["01", "02", "03", "05"].map((d) => log(`2026-12-${d}T12:00:00.000Z`)));
    expect(await repo.countReviewDays()).toBe(4);
  });

  it("рахує записи, зроблені через `rateCard`", async () => {
    const { repo } = setup();
    const deck = await repo.createDeck({ title: "A" });
    const card = await repo.addCard({ deckId: deck.id, term: "run", translation: "бігти" });
    await repo.rateCard(card.id, "forward", 3, new Date("2026-12-01T12:00:00.000Z"));
    await repo.rateCard(card.id, "reverse", 3, new Date("2026-12-01T13:00:00.000Z"));
    await repo.rateCard(card.id, "forward", 3, new Date("2026-12-04T12:00:00.000Z"));
    expect(await repo.countReviewDays()).toBe(2);
  });

  describe("з порогом `limit`", () => {
    it("зупиняється на порозі й не вантажить журнал цілком", async () => {
      const { db, repo } = setup();
      const days = Array.from({ length: 20 }, (_, i) => String(i + 1).padStart(2, "0"));
      await db.reviews.bulkAdd(days.map((d) => log(`2026-11-${d}T12:00:00.000Z`)));
      let reads = 0;
      db.reviews.hook("reading", (obj) => {
        reads++;
        return obj;
      });
      expect(await repo.countReviewDays(7)).toBe(7);
      expect(reads).toBeLessThan(20);
      expect(reads).toBeLessThanOrEqual(8); // 7 днів + (щонайбільше) запис, на якому курсор зупинився
    });

    it("поріг більший за кількість днів — повний результат", async () => {
      const { db, repo } = setup();
      await db.reviews.bulkAdd(["01", "02", "03"].map((d) => log(`2026-12-${d}T12:00:00.000Z`)));
      expect(await repo.countReviewDays(7)).toBe(3);
    });

    it("поріг не плутає записи одного дня з різними днями", async () => {
      const { db, repo } = setup();
      await db.reviews.bulkAdd([
        ...Array.from({ length: 10 }, (_, i) => log(`2026-12-01T${String(i + 8).padStart(2, "0")}:00:00.000Z`)),
        log("2026-12-02T12:00:00.000Z"),
      ]);
      expect(await repo.countReviewDays(2)).toBe(2);
      expect(await repo.countReviewDays(5)).toBe(2);
    });

    it("поріг 0 → 0", async () => {
      const { db, repo } = setup();
      await db.reviews.add(log("2026-12-01T12:00:00.000Z"));
      expect(await repo.countReviewDays(0)).toBe(0);
    });
  });
});

describe.each(["Europe/Warsaw", "Europe/Kyiv", "America/New_York", "UTC"])("countReviewDays: день за локальною датою (зона %s)", (tz) => {
  it("межа доби: 22:30 UTC і 05:00 UTC наступної доби", async () => {
    process.env.TZ = tz;
    const { db, repo } = setup();
    // Однакова відповідь у цій зоні, що й у прямому обчисленні за локальною датою
    const a = new Date("2026-06-14T22:30:00.000Z");
    const b = new Date("2026-06-15T05:00:00.000Z");
    await db.reviews.bulkAdd([log(a.toISOString()), log(b.toISOString())]);
    const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    expect(await repo.countReviewDays()).toBe(new Set([key(a), key(b)]).size);
  });

});

describe("countReviewDays: межа доби у Варшаві", () => {
  it("22:30 UTC і 05:00 UTC наступної доби — один локальний день (00:30 і 07:00 за літнім часом)", async () => {
    process.env.TZ = "Europe/Warsaw";
    const { db, repo } = setup();
    await db.reviews.bulkAdd([log("2026-06-14T22:30:00.000Z"), log("2026-06-15T05:00:00.000Z")]);
    expect(await repo.countReviewDays()).toBe(1);
  });
});