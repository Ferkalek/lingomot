import "fake-indexeddb/auto";
import Dexie from "dexie";
import { afterEach, describe, expect, it } from "vitest";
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
    expect(c.progress).toEqual({
      forward: { level: 1, lastShownAt: null },
      reverse: { level: 1, lastShownAt: null },
    });
    expect(await repo.listCards(d.id)).toEqual([c]);
  });

  it("addCard: початковий прогрес лише для зазначеного напрямку; дублі дозволені", async () => {
    const { repo } = setup();
    const d = await repo.createDeck({ title: "A" });
    const iso = "2026-06-01T00:00:00.000Z";
    const c = await repo.addCard({ deckId: d.id, term: "x", translation: "y", progress: { forward: { level: 3, lastShownAt: iso } } });
    expect(c.progress.forward).toEqual({ level: 3, lastShownAt: iso });
    expect(c.progress.reverse).toEqual({ level: 1, lastShownAt: null });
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

  it("rateCard: зберігає оцінку лише в одному напрямку", async () => {
    const { repo } = setup();
    const d = await repo.createDeck({ title: "A" });
    const c = await repo.addCard({ deckId: d.id, term: "a", translation: "b" });
    const now = new Date("2026-06-20T08:00:00.000Z");
    const rated = await repo.rateCard(c.id, "reverse", 3, now);
    expect(rated.progress.reverse).toEqual({ level: 3, lastShownAt: now.toISOString() });
    expect(rated.progress.forward).toEqual(c.progress.forward);
    expect((await repo.listCards(d.id))[0]).toEqual(rated);
    expect(await codeOf(repo.rateCard("nope", "forward", 2, now))).toBe("not_found");
  });

  it("deleteCard: видаляє; повторно — без помилки", async () => {
    const { repo } = setup();
    const d = await repo.createDeck({ title: "A" });
    const c = await repo.addCard({ deckId: d.id, term: "a", translation: "b" });
    await repo.deleteCard(c.id);
    expect(await repo.listCards(d.id)).toEqual([]);
    await expect(repo.deleteCard(c.id)).resolves.toBeUndefined();
  });
});

describe("createDeckWithCards", () => {
  it("створює колоду й картки; C/D йдуть у forward; дублі зберігаються (ADR-019)", async () => {
    const { repo } = setup();
    const iso = "2026-05-01T00:00:00.000Z";
    const deck = await repo.createDeckWithCards({ title: "Імпорт", language: "польська" }, [
      { term: "pies", translation: "собака", level: 2, lastShownAt: iso },
      { term: "kot", translation: "кіт" },
      { term: "kot", translation: "кіт" },
    ]);
    const cards = await repo.listCards(deck.id);
    expect(cards).toHaveLength(3);
    const pies = cards.find((c) => c.term === "pies");
    expect(pies?.progress.forward).toEqual({ level: 2, lastShownAt: iso });
    expect(pies?.progress.reverse).toEqual({ level: 1, lastShownAt: null });
    expect(cards.find((c) => c.term === "kot")?.progress.forward).toEqual({ level: 1, lastShownAt: null });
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
    expect(backup.version).toBe(1);
    expect(backup.exportedAt).toBe("2026-06-15T10:00:00.000Z");

    const b = setup();
    await b.repo.importAll(JSON.parse(JSON.stringify(backup)));
    expect(await b.repo.listDecks()).toEqual(backup.decks);
    expect(await b.repo.listCards(d.id)).toEqual(backup.cards);
  });

  it("importAll замінює наявні дані", async () => {
    const a = setup();
    const old = await a.repo.createDeck({ title: "Old" });
    await a.repo.addCard({ deckId: old.id, term: "o", translation: "o" });
    const b = setup("b");
    const nd = await b.repo.createDeck({ title: "New" });
    await b.repo.importAll(await a.repo.exportAll());
    expect((await b.repo.listDecks()).map((d) => d.title)).toEqual(["Old"]);
    expect(await b.repo.listCards(nd.id)).toEqual([]);
  });

  it("помилка під час імпорту (дублі id) відкочує транзакцію: старі дані на місці", async () => {
    const { repo } = setup();
    const keep = await repo.createDeck({ title: "Keep" });
    const bad = {
      version: 1 as const,
      exportedAt: "2026-06-15T10:00:00.000Z",
      decks: [
        { id: "x", title: "X", createdAt: "t", updatedAt: "t" },
        { id: "x", title: "X2", createdAt: "t", updatedAt: "t" },
      ],
      cards: [],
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