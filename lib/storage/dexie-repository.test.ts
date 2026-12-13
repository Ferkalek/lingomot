import "fake-indexeddb/auto";
import Dexie from "dexie";
import { afterEach, describe, expect, it } from "vitest";
import { emptyFsrsProgress, fromLegacyLevel, levelOf, scheduleReview } from "../domain/fsrs";
import { DexieRepository, LingomotDB } from "./dexie-repository";
import { RepositoryError } from "./repository";

let dbCounter = 0;
const opened: LingomotDB[] = [];

function setup(idPrefix = "id") {
  const db = new LingomotDB(`test-${dbCounter++}`);
  opened.push(db);
  let idCounter = 0;
  const clock = { current: new Date("2026-06-15T10:00:00.000Z") };
  const repo = new DexieRepository(db, { now: () => clock.current, newId: () => `${idPrefix}-${++idCounter}` });
  return { db, repo, clock };
}

afterEach(() => {
  while (opened.length) opened.pop()?.close();
});

async function codeOf(promise: Promise<unknown>): Promise<string | undefined> {
  try {
    await promise;
    return undefined;
  } catch (e) {
    return e instanceof RepositoryError ? e.code : "other";
  }
}

describe("decks", () => {
  it("createDeck: обрізає назву, нормалізує мову, ставить id і час", async () => {
    const { repo } = setup();
    const deck = await repo.createDeck({ title: "  IT & Tech ", language: "  англійська " });
    expect(deck).toEqual({
      id: "id-1", title: "IT & Tech", language: "англійська",
      createdAt: "2026-06-15T10:00:00.000Z", updatedAt: "2026-06-15T10:00:00.000Z",
    });
    expect(await repo.getDeck("id-1")).toEqual(deck);
    expect(await repo.listDecks()).toEqual([deck]);
  });

  it("порожня мова не зберігається; довга обрізається до 40 символів", async () => {
    const { repo } = setup();
    const a = await repo.createDeck({ title: "A", language: "   " });
    const b = await repo.createDeck({ title: "B", language: "x".repeat(60) });
    expect("language" in a).toBe(false);
    expect(b.language).toHaveLength(40);
  });

  it("createDeck: дубль назви без урахування регістру → duplicate_title", async () => {
    const { repo } = setup();
    await repo.createDeck({ title: "Polish" });
    expect(await codeOf(repo.createDeck({ title: " polish " }))).toBe("duplicate_title");
    expect(await repo.listDecks()).toHaveLength(1);
  });

  it("updateDeck: перейменування, регістр власної назви дозволений, чужа назва — ні", async () => {
    const { repo, clock } = setup();
    const a = await repo.createDeck({ title: "Alpha" });
    await repo.createDeck({ title: "Beta" });
    clock.current = new Date("2026-06-16T10:00:00.000Z");
    const renamed = await repo.updateDeck(a.id, { title: "ALPHA" });
    expect(renamed.title).toBe("ALPHA");
    expect(renamed.updatedAt).toBe("2026-06-16T10:00:00.000Z");
    expect(renamed.createdAt).toBe(a.createdAt);
    expect(await codeOf(repo.updateDeck(a.id, { title: "beta" }))).toBe("duplicate_title");
    expect((await repo.getDeck(a.id))?.title).toBe("ALPHA");
  });

  it("updateDeck: встановити й прибрати мову; відсутня колода → not_found", async () => {
    const { repo } = setup();
    const d = await repo.createDeck({ title: "A" });
    expect((await repo.updateDeck(d.id, { language: "Polski" })).language).toBe("Polski");
    expect("language" in (await repo.updateDeck(d.id, { language: "" }))).toBe(false);
    expect(await codeOf(repo.updateDeck("nope", { title: "X" }))).toBe("not_found");
  });

  it("deleteDeck: видаляє колоду й лише її картки; повторне видалення без помилки", async () => {
    const { repo } = setup();
    const a = await repo.createDeck({ title: "A" });
    const b = await repo.createDeck({ title: "B" });
    await repo.addCard({ deckId: a.id, term: "a1", translation: "t" });
    await repo.addCard({ deckId: a.id, term: "a2", translation: "t" });
    await repo.addCard({ deckId: b.id, term: "b1", translation: "t" });
    await repo.deleteDeck(a.id);
    expect(await repo.getDeck(a.id)).toBeUndefined();
    expect(await repo.listCards(a.id)).toEqual([]);
    expect((await repo.listCards(b.id)).map((c) => c.term)).toEqual(["b1"]);
    await expect(repo.deleteDeck(a.id)).resolves.toBeUndefined();
  });
});

describe("cards", () => {
  it("addCard: прогрес за замовчуванням в обох напрямках", async () => {
    const { repo } = setup();
    const d = await repo.createDeck({ title: "A" });
    const c = await repo.addCard({ deckId: d.id, term: "to run", translation: "бігти" });
    expect(c.progress).toEqual({ forward: emptyFsrsProgress(), reverse: emptyFsrsProgress() });
    expect(await repo.listCards(d.id)).toEqual([c]);
  });

  it("addCard: початковий прогрес лише для зазначеного напрямку; дублі дозволені", async () => {
    const { repo } = setup();
    const d = await repo.createDeck({ title: "A" });
    const iso = "2026-06-01T00:00:00.000Z";
    const c = await repo.addCard({ deckId: d.id, term: "x", translation: "y", progress: { forward: fromLegacyLevel(3, iso, new Date(iso)) } });
    expect(levelOf(c.progress.forward)).toBe(3);
    expect(c.progress.reverse).toEqual(emptyFsrsProgress());
    await repo.addCard({ deckId: d.id, term: "x", translation: "y" });
    expect(await repo.listCards(d.id)).toHaveLength(2);
  });

  it("addCard: немає колоди → not_found", async () => {
    const { repo } = setup();
    expect(await codeOf(repo.addCard({ deckId: "nope", term: "a", translation: "b" }))).toBe("not_found");
  });

  it("updateCard: змінює текст і updatedAt, прогрес не чіпає", async () => {
    const { repo, clock } = setup();
    const d = await repo.createDeck({ title: "A" });
    const c = await repo.addCard({ deckId: d.id, term: "a", translation: "b" });
    clock.current = new Date("2026-06-16T10:00:00.000Z");
    const u = await repo.updateCard(c.id, { translation: "в" });
    expect([u.term, u.translation, u.updatedAt]).toEqual(["a", "в", "2026-06-16T10:00:00.000Z"]);
    expect(u.progress).toEqual(c.progress);
    expect(await codeOf(repo.updateCard("nope", { term: "x" }))).toBe("not_found");
  });

  it("rateCard: зберігає оцінку лише в одному напрямку і пише запис журналу", async () => {
    const { repo, db } = setup();
    const d = await repo.createDeck({ title: "A" });
    const c = await repo.addCard({ deckId: d.id, term: "a", translation: "b" });
    const now = new Date("2026-06-20T08:00:00.000Z");
    const rated = await repo.rateCard(c.id, "reverse", 3, now);
    expect(rated.progress.reverse).toEqual(scheduleReview(emptyFsrsProgress(), 3, now));
    expect(rated.progress.forward).toEqual(c.progress.forward);
    expect(rated.updatedAt).toBe(now.toISOString());
    expect((await repo.listCards(d.id))[0]).toEqual(rated);
    expect(await db.reviews.toArray()).toEqual([
      {
        id: expect.any(String), cardId: c.id, deckId: d.id, direction: "reverse", grade: 3,
        reviewedAt: now.toISOString(), before: emptyFsrsProgress(), after: rated.progress.reverse,
      },
    ]);
    expect(await codeOf(repo.rateCard("nope", "forward", 2, now))).toBe("not_found");
    expect(await db.reviews.count()).toBe(1);
  });

  it("rateCard: кожне натискання — окремий запис журналу; `before` — стан до оцінки", async () => {
    const { repo, db } = setup();
    const d = await repo.createDeck({ title: "A" });
    const c = await repo.addCard({ deckId: d.id, term: "a", translation: "b" });
    const t1 = new Date("2026-06-20T08:00:00.000Z");
    const t2 = new Date("2026-06-20T08:05:00.000Z");
    const first = await repo.rateCard(c.id, "forward", 1, t1);
    await repo.rateCard(c.id, "forward", 3, t2);
    const log = (await db.reviews.toArray()).sort((x, y) => x.reviewedAt.localeCompare(y.reviewedAt));
    expect(log.map((r) => r.grade)).toEqual([1, 3]);
    expect(log[1]!.before).toEqual(first.progress.forward);
  });

  it("rateCard: збій запису журналу відкочує оцінку картки (одна транзакція)", async () => {
    const { repo, db } = setup();
    const d = await repo.createDeck({ title: "A" });
    const c = await repo.addCard({ deckId: d.id, term: "a", translation: "b" });
    await db.reviews.add({
      id: "id-3", cardId: "x", deckId: d.id, direction: "forward", grade: 3, reviewedAt: "t",
      before: emptyFsrsProgress(), after: emptyFsrsProgress(),
    });
    // наступний `newId()` дасть "id-3" — дубль ключа в `reviews`
    await expect(repo.rateCard(c.id, "forward", 3, new Date("2026-06-20T08:00:00.000Z"))).rejects.toBeDefined();
    expect((await repo.listCards(d.id))[0]!.progress.forward).toEqual(emptyFsrsProgress());
  });

  it("deleteCard: видаляє; повторно — без помилки", async () => {
    const { repo } = setup();
    const d = await repo.createDeck({ title: "A" });
    const c = await repo.addCard({ deckId: d.id, term: "a", translation: "b" });
    await repo.deleteCard(c.id);
    expect(await repo.listCards(d.id)).toEqual([]);
    await expect(repo.deleteCard(c.id)).resolves.toBeUndefined();
  });

  it("deleteCard і deleteDeck видаляють журнал повторень (лише свій)", async () => {
    const { repo, db } = setup();
    const a = await repo.createDeck({ title: "A" });
    const b = await repo.createDeck({ title: "B" });
    const ca1 = await repo.addCard({ deckId: a.id, term: "a1", translation: "x" });
    const ca2 = await repo.addCard({ deckId: a.id, term: "a2", translation: "x" });
    const cb = await repo.addCard({ deckId: b.id, term: "b", translation: "x" });
    const now = new Date("2026-06-20T08:00:00.000Z");
    for (const card of [ca1, ca2, cb]) await repo.rateCard(card.id, "forward", 3, now);
    await repo.deleteCard(ca1.id);
    expect((await db.reviews.toArray()).map((r) => r.cardId).sort()).toEqual([ca2.id, cb.id].sort());
    await repo.deleteDeck(a.id);
    expect((await db.reviews.toArray()).map((r) => r.cardId)).toEqual([cb.id]);
  });
});

describe("createDeckWithCards", () => {
  it("створює колоду й картки; C/D йдуть у forward; дублі зберігаються (ADR-019)", async () => {
    const { repo, clock } = setup();
    const iso = "2026-05-01T00:00:00.000Z";
    const deck = await repo.createDeckWithCards({ title: "Імпорт", language: "польська" }, [
      { term: "pies", translation: "собака", level: 2, lastShownAt: iso },
      { term: "kot", translation: "кіт" },
      { term: "kot", translation: "кіт" },
    ]);
    const cards = await repo.listCards(deck.id);
    expect(cards).toHaveLength(3);
    const pies = cards.find((c) => c.term === "pies");
    expect(pies?.progress.forward).toEqual(fromLegacyLevel(2, iso, clock.current));
    expect(levelOf(pies!.progress.forward)).toBe(2);
    expect(pies?.progress.reverse).toEqual(emptyFsrsProgress());
    expect(cards.find((c) => c.term === "kot")?.progress.forward).toEqual(emptyFsrsProgress());
  });

  it("дубль назви → duplicate_title, нічого не записано", async () => {
    const { repo } = setup();
    await repo.createDeck({ title: "A" });
    expect(await codeOf(repo.createDeckWithCards({ title: "a" }, [{ term: "x", translation: "y" }]))).toBe("duplicate_title");
    expect(await repo.listDecks()).toHaveLength(1);
  });
});

describe("резервна копія", () => {
  it("exportAll → importAll у порожню базу відновлює все", async () => {
    const a = setup();
    const d = await a.repo.createDeck({ title: "A", language: "en" });
    await a.repo.addCard({ deckId: d.id, term: "x", translation: "y" });
    const backup = await a.repo.exportAll();
    expect(backup.version).toBe(2);
    expect(backup.exportedAt).toBe("2026-06-15T10:00:00.000Z");

    const b = setup();
    await b.repo.importAll(JSON.parse(JSON.stringify(backup)));
    expect(await b.repo.listDecks()).toEqual(backup.decks);
    expect(await b.repo.listCards(d.id)).toEqual(backup.cards);
  });

  it("importAll замінює наявні дані (разом із журналом)", async () => {
    const a = setup();
    const old = await a.repo.createDeck({ title: "Old" });
    const oldCard = await a.repo.addCard({ deckId: old.id, term: "o", translation: "o" });
    await a.repo.rateCard(oldCard.id, "forward", 3, new Date("2026-06-20T08:00:00.000Z"));
    const b = setup("b");
    const nd = await b.repo.createDeck({ title: "New" });
    const newCard = await b.repo.addCard({ deckId: nd.id, term: "n", translation: "n" });
    await b.repo.rateCard(newCard.id, "forward", 2, new Date("2026-06-21T08:00:00.000Z"));
    await b.repo.importAll(await a.repo.exportAll());
    expect((await b.repo.listDecks()).map((d) => d.title)).toEqual(["Old"]);
    expect(await b.repo.listCards(nd.id)).toEqual([]);
    expect((await b.db.reviews.toArray()).map((r) => r.cardId)).toEqual([oldCard.id]);
  });

  it("exportAll віддає версію 2 з журналом повторень", async () => {
    const { repo } = setup();
    const d = await repo.createDeck({ title: "A" });
    const c = await repo.addCard({ deckId: d.id, term: "a", translation: "b" });
    await repo.rateCard(c.id, "forward", 4, new Date("2026-06-20T08:00:00.000Z"));
    const backup = await repo.exportAll();
    expect(backup.version).toBe(2);
    expect(backup.reviews).toHaveLength(1);
    expect(backup.reviews[0]).toMatchObject({ cardId: c.id, deckId: d.id, direction: "forward", grade: 4 });
  });

  it("помилка під час імпорту (дублі id) відкочує транзакцію: старі дані на місці", async () => {
    const { repo } = setup();
    const keep = await repo.createDeck({ title: "Keep" });
    const bad = {
      version: 2 as const,
      exportedAt: "2026-06-15T10:00:00.000Z",
      decks: [
        { id: "x", title: "X", createdAt: "t", updatedAt: "t" },
        { id: "x", title: "X2", createdAt: "t", updatedAt: "t" },
      ],
      cards: [],
      reviews: [],
    };
    await expect(repo.importAll(bad)).rejects.toBeDefined();
    expect(await repo.listDecks()).toEqual([keep]);
  });
});

describe("схема", () => {
  it("дані переживають повторне відкриття бази тієї самої версії", async () => {
    const name = `reopen-${dbCounter++}`;
    const first = new LingomotDB(name);
    await new DexieRepository(first).createDeck({ title: "Persisted" });
    first.close();
    const second = new LingomotDB(name);
    opened.push(second);
    expect((await new DexieRepository(second).listDecks()).map((d) => d.title)).toEqual(["Persisted"]);
  });
});


describe("міграція v1 → v2 (ADR-034)", () => {
  it("довільний текст мови зіставляється з кодом, невпізнане й відсутнє лишається", async () => {
    const name = `migration-${dbCounter++}`;
    const old = new Dexie(name);
    old.version(1).stores({ decks: "id, title", cards: "id, deckId" });
    const stamp = "2026-06-15T10:00:00.000Z";
    await old.table("decks").bulkPut([
      { id: "a", title: "A", language: "англійська", createdAt: stamp, updatedAt: stamp },
      { id: "b", title: "B", language: " Polski ", createdAt: stamp, updatedAt: stamp },
      { id: "c", title: "C", language: "клінгонська", createdAt: stamp, updatedAt: stamp },
      { id: "d", title: "D", createdAt: stamp, updatedAt: stamp },
    ]);
    old.close();

    const db = new LingomotDB(name);
    opened.push(db);
    const decks = Object.fromEntries((await db.decks.toArray()).map((d) => [d.id, d.language]));
    expect(decks).toEqual({ a: "en", b: "pl", c: "клінгонська", d: undefined });
  });
});

describe("міграція v2 → v3 (M8, ADR-039)", () => {
  const stamp = "2026-06-15T10:00:00.000Z";
  const legacyCard = (id: string, forward: unknown, reverse: unknown) => ({
    id, deckId: "d", term: id, translation: id, progress: { forward, reverse }, createdAt: stamp, updatedAt: stamp,
  });

  async function legacyDb(name: string, cards: unknown[]) {
    const old = new Dexie(name);
    old.version(2).stores({ decks: "id, title", cards: "id, deckId" });
    await old.table("decks").put({ id: "d", title: "D", language: "en", createdAt: stamp, updatedAt: stamp });
    await old.table("cards").bulkPut(cards);
    old.close();
  }

  it("рівні 1–3 і дата показу перетворюються на стан повторення; «не показувалось» — нова картка", async () => {
    const name = `migration-v3-${dbCounter++}`;
    const shown = new Date(2026, 5, 10, 21, 30).toISOString();
    await legacyDb(name, [
      legacyCard("l1", { level: 1, lastShownAt: shown }, { level: 1, lastShownAt: null }),
      legacyCard("l2", { level: 2, lastShownAt: shown }, { level: 3, lastShownAt: null }),
      legacyCard("l3", { level: 3, lastShownAt: shown }, { level: 2, lastShownAt: shown }),
    ]);

    const before = Date.now();
    const db = new LingomotDB(name);
    opened.push(db);
    const cards = Object.fromEntries((await db.cards.toArray()).map((c) => [c.id, c]));

    expect(cards.l1!.progress.reverse).toEqual(emptyFsrsProgress());
    expect(cards.l1!.progress.forward.state).toBe("review");
    expect(levelOf(cards.l1!.progress.forward)).toBe(1);
    expect(Date.parse(cards.l1!.progress.forward.due!)).toBeGreaterThanOrEqual(before);

    expect(levelOf(cards.l2!.progress.forward)).toBe(2);
    expect(cards.l2!.progress.forward.due).toBe(new Date(2026, 5, 11).toISOString());
    expect(cards.l2!.progress.reverse).toEqual(emptyFsrsProgress()); // рівень без дати = не показувалось

    expect(levelOf(cards.l3!.progress.forward)).toBe(3);
    expect(cards.l3!.progress.forward.due).toBe(new Date(2026, 5, 13).toISOString());
    expect(cards.l3!.progress.forward.lastShownAt).toBe(shown);
    expect(levelOf(cards.l3!.progress.reverse)).toBe(2);

    expect(await db.reviews.count()).toBe(0);
  });

  it("зіпсований старий прогрес не ламає міграцію", async () => {
    const name = `migration-v3-${dbCounter++}`;
    await legacyDb(name, [legacyCard("bad", { level: 7, lastShownAt: "вчора" }, { level: "2" })]);
    const db = new LingomotDB(name);
    opened.push(db);
    const [card] = await db.cards.toArray();
    expect(card!.progress.forward).toEqual(emptyFsrsProgress());
    expect(card!.progress.reverse).toEqual(emptyFsrsProgress());
  });

  it("мігровані дані працюють із репозиторієм: оцінка планується далі й потрапляє в журнал", async () => {
    const name = `migration-v3-${dbCounter++}`;
    await legacyDb(name, [legacyCard("w", { level: 3, lastShownAt: new Date(2026, 5, 1).toISOString() }, { level: 1, lastShownAt: null })]);
    const db = new LingomotDB(name);
    opened.push(db);
    const repo = new DexieRepository(db);
    const before = (await repo.listCards("d"))[0]!.progress.forward;
    const now = new Date(2026, 5, 20, 9);
    const rated = await repo.rateCard("w", "forward", 3, now);
    expect(rated.progress.forward.stability).toBeGreaterThan(before.stability);
    expect((await db.reviews.toArray())[0]!.before).toEqual(before);
  });

  it("повторне відкриття вже мігрованої бази не змінює дані", async () => {
    const name = `migration-v3-${dbCounter++}`;
    await legacyDb(name, [legacyCard("w", { level: 2, lastShownAt: new Date(2026, 5, 1).toISOString() }, { level: 1, lastShownAt: null })]);
    const first = new LingomotDB(name);
    const migrated = await first.cards.toArray();
    first.close();
    const second = new LingomotDB(name);
    opened.push(second);
    expect(await second.cards.toArray()).toEqual(migrated);
  });
});
