import "fake-indexeddb/auto";
import { afterEach, describe, expect, it } from "vitest";
import { emptyFsrsProgress, fromLegacyLevel, levelOf, scheduleReview } from "../domain/fsrs";
import { BackupError, parseBackup, type BackupV2 } from "./backup";
import { DexieRepository, LingomotDB } from "./dexie-repository";

const ISO = "2026-06-15T10:00:00.000Z";
const progress = () => emptyFsrsProgress();
const NOW = new Date(ISO);

function valid(): BackupV2 {
  const forward = scheduleReview(emptyFsrsProgress(), 3, NOW);
  return {
    version: 2,
    exportedAt: ISO,
    decks: [{ id: "d1", title: "Польська", language: "pl", createdAt: ISO, updatedAt: ISO }],
    cards: [
      {
        id: "c1", deckId: "d1", term: "pies", translation: "собака",
        progress: { forward, reverse: emptyFsrsProgress() },
        createdAt: ISO, updatedAt: ISO,
      },
    ],
    reviews: [
      { id: "r1", cardId: "c1", deckId: "d1", direction: "forward", grade: 3, reviewedAt: ISO, before: emptyFsrsProgress(), after: forward },
    ],
  };
}

/** Файл старого формату v1 (до M8): `level` + `lastShownAt`, без журналу. */
function legacyFile(): string {
  return JSON.stringify({
    version: 1,
    exportedAt: ISO,
    decks: [{ id: "d1", title: "Польська", language: "pl", createdAt: ISO, updatedAt: ISO }],
    cards: [
      { id: "c1", deckId: "d1", term: "pies", translation: "собака", progress: { forward: { level: 3, lastShownAt: ISO }, reverse: { level: 1, lastShownAt: null } }, createdAt: ISO, updatedAt: ISO },
      { id: "c2", deckId: "d1", term: "kot", translation: "кіт", progress: { forward: { level: 2, lastShownAt: ISO }, reverse: { level: 1, lastShownAt: ISO } }, createdAt: ISO, updatedAt: ISO },
    ],
  });
}

function codeOf(source: string): string | undefined {
  try {
    parseBackup(source);
    return undefined;
  } catch (e) {
    return e instanceof BackupError ? e.code : "other";
  }
}

/** Копія валідного файлу після змін `mutate` → JSON. */
function broken(mutate: (b: Record<string, unknown> & { decks: Record<string, unknown>[]; cards: Record<string, unknown>[] }) => void): string {
  const copy = JSON.parse(JSON.stringify(valid()));
  mutate(copy);
  return JSON.stringify(copy);
}

describe("parseBackup — коректні файли", () => {
  it("повертає ту саму копію", () => {
    expect(parseBackup(JSON.stringify(valid()))).toEqual(valid());
  });

  it("порожня копія (без колод і карток) валідна", () => {
    const empty = { version: 2, exportedAt: ISO, decks: [], cards: [], reviews: [] };
    expect(parseBackup(JSON.stringify(empty))).toEqual(empty);
  });

  it("зайві поля відкидаються; порожня мова не зберігається", () => {
    const out = parseBackup(
      broken((b) => {
        b.extra = 1;
        b.decks[0]!.extra = "x";
        b.decks[0]!.language = "  ";
        b.cards[0]!.extra = "y";
      }),
    );
    expect(out).toEqual({ ...valid(), decks: [{ id: "d1", title: "Польська", createdAt: ISO, updatedAt: ISO }] });
  });

  it("колода без поля language", () => {
    const out = parseBackup(broken((b) => delete b.decks[0]!.language));
    expect("language" in out.decks[0]!).toBe(false);
  });
});

describe("parseBackup — мова колоди (ADR-034)", () => {
  it("копія зі старим текстом мови: впізнане → код, невпізнане лишається", () => {
    const old = JSON.parse(JSON.stringify(valid()));
    old.decks[0].language = " Польська ";
    old.decks.push({ id: "d2", title: "Інша", language: "клінгонська", createdAt: ISO, updatedAt: ISO });
    const parsed = parseBackup(JSON.stringify(old));
    expect(parsed.decks.map((d) => d.language)).toEqual(["pl", "клінгонська"]);
  });
});

describe("parseBackup — помилки", () => {
  it("не JSON → invalid_json", () => {
    expect(codeOf("{ not json")).toBe("invalid_json");
    expect(codeOf("")).toBe("invalid_json");
  });

  it("корінь не об'єкт → invalid_data", () => {
    expect(codeOf("[]")).toBe("invalid_data");
    expect(codeOf("null")).toBe("invalid_data");
    expect(codeOf('"x"')).toBe("invalid_data");
  });

  it("версія: інша число → unsupported_version; відсутня чи не число → invalid_data", () => {
    expect(codeOf(broken((b) => (b.version = 3)))).toBe("unsupported_version");
    expect(codeOf(broken((b) => (b.version = 0)))).toBe("unsupported_version");
    expect(codeOf(broken((b) => delete b.version))).toBe("invalid_data");
    expect(codeOf(broken((b) => (b.version = "1")))).toBe("invalid_data");
  });

  it("exportedAt, decks, cards мають правильний тип", () => {
    expect(codeOf(broken((b) => delete b.exportedAt))).toBe("invalid_data");
    expect(codeOf(broken((b) => (b.exportedAt = "вчора")))).toBe("invalid_data");
    expect(codeOf(broken((b) => ((b as Record<string, unknown>).decks = {})))).toBe("invalid_data");
    expect(codeOf(broken((b) => delete (b as Record<string, unknown>).cards))).toBe("invalid_data");
  });

  it("колода: потрібні id, title, дати; language — рядок", () => {
    expect(codeOf(broken((b) => delete b.decks[0]!.id))).toBe("invalid_data");
    expect(codeOf(broken((b) => (b.decks[0]!.id = "")))).toBe("invalid_data");
    expect(codeOf(broken((b) => delete b.decks[0]!.title))).toBe("invalid_data");
    expect(codeOf(broken((b) => (b.decks[0]!.createdAt = "x")))).toBe("invalid_data");
    expect(codeOf(broken((b) => (b.decks[0]!.language = 5)))).toBe("invalid_data");
    expect(codeOf(broken((b) => (b.decks[0] = null as never)))).toBe("invalid_data");
  });

  it("дубль id колоди або назви (без урахування регістру) → invalid_data", () => {
    const other = { id: "d2", title: "ПОЛЬСЬКА ", createdAt: ISO, updatedAt: ISO };
    expect(codeOf(broken((b) => b.decks.push({ ...other, title: "Інша", id: "d1" })))).toBe("invalid_data");
    expect(codeOf(broken((b) => b.decks.push(other)))).toBe("invalid_data");
  });

  it("картка: потрібні поля; deckId має вказувати на колоду з файлу", () => {
    expect(codeOf(broken((b) => delete b.cards[0]!.term))).toBe("invalid_data");
    expect(codeOf(broken((b) => (b.cards[0]!.translation = 1)))).toBe("invalid_data");
    expect(codeOf(broken((b) => (b.cards[0]!.deckId = "nope")))).toBe("invalid_data");
    expect(codeOf(broken((b) => delete b.cards[0]!.progress))).toBe("invalid_data");
  });

  it("дубль id картки → invalid_data", () => {
    expect(codeOf(broken((b) => b.cards.push({ ...b.cards[0]! })))).toBe("invalid_data");
  });

  it("прогрес: обидва напрямки, стан, числа ≥ 0, дати — рядок або null", () => {
    const set = (key: string, value: unknown) =>
      broken((b) => ((b.cards[0]!.progress as Record<string, unknown>)[key] = value));
    const withField = (field: string, value: unknown) => set("forward", { ...progress(), [field]: value });
    expect(codeOf(set("reverse", undefined))).toBe("invalid_data");
    expect(codeOf(withField("state", "done"))).toBe("invalid_data");
    expect(codeOf(withField("stability", -1))).toBe("invalid_data");
    expect(codeOf(withField("difficulty", "5"))).toBe("invalid_data");
    expect(codeOf(withField("reps", 1.5))).toBe("invalid_data");
    expect(codeOf(withField("lapses", -1))).toBe("invalid_data");
    expect(codeOf(withField("due", 123))).toBe("invalid_data");
    expect(codeOf(withField("due", "вчора"))).toBe("invalid_data");
    expect(codeOf(withField("lastShownAt", "вчора"))).toBe("invalid_data");
    expect(codeOf(set("forward", { lastShownAt: null }))).toBe("invalid_data");
    expect(codeOf(set("forward", progress()))).toBeUndefined();
  });

  it("журнал повторень: посилання на картку й колоду, оцінка 1–4, напрямок, стани до/після", () => {
    const review = (mutate: (r: Record<string, unknown>) => void) =>
      broken((b) => mutate((b.reviews as Record<string, unknown>[])[0]!));
    expect(codeOf(review((r) => (r.cardId = "nope")))).toBe("invalid_data");
    expect(codeOf(review((r) => (r.deckId = "nope")))).toBe("invalid_data");
    expect(codeOf(review((r) => (r.grade = 5)))).toBe("invalid_data");
    expect(codeOf(review((r) => (r.grade = 0)))).toBe("invalid_data");
    expect(codeOf(review((r) => (r.direction = "both")))).toBe("invalid_data");
    expect(codeOf(review((r) => (r.reviewedAt = "вчора")))).toBe("invalid_data");
    expect(codeOf(review((r) => delete r.before))).toBe("invalid_data");
    expect(codeOf(review((r) => (r.after = { state: "review" })))).toBe("invalid_data");
    expect(codeOf(broken((b) => delete b.reviews))).toBe("invalid_data");
    expect(codeOf(broken((b) => (b.reviews as unknown[]).push({ ...(b.reviews as unknown[])[0] as object })))).toBe("invalid_data");
  });
});

describe("parseBackup — файли старого формату v1", () => {
  const now = new Date(2026, 5, 20, 12);

  it("перетворюються на v2: прогрес через fromLegacyLevel, журнал порожній", () => {
    const parsed = parseBackup(legacyFile(), now);
    expect(parsed.version).toBe(2);
    expect(parsed.reviews).toEqual([]);
    const [c1, c2] = parsed.cards;
    expect(c1!.progress.forward).toEqual(fromLegacyLevel(3, ISO, now));
    expect(levelOf(c1!.progress.forward)).toBe(3);
    expect(c1!.progress.reverse).toEqual(emptyFsrsProgress());
    expect(levelOf(c2!.progress.forward)).toBe(2);
    expect(c2!.progress.reverse).toEqual(fromLegacyLevel(1, ISO, now));
  });

  it("зіпсований прогрес v1 → invalid_data; невідома версія → unsupported_version", () => {
    const bad = JSON.parse(legacyFile());
    bad.cards[0].progress.forward = { level: 4, lastShownAt: null };
    expect(codeOf(JSON.stringify(bad))).toBe("invalid_data");
    expect(codeOf(JSON.stringify({ ...JSON.parse(legacyFile()), version: 3 }))).toBe("unsupported_version");
    expect(codeOf(JSON.stringify({ ...JSON.parse(legacyFile()), version: "1" }))).toBe("invalid_data");
  });
});

describe("parseBackup + репозиторій", () => {
  const opened: LingomotDB[] = [];
  afterEach(() => {
    while (opened.length) opened.pop()?.close();
  });

  it("експорт → JSON → parseBackup → імпорт у нову базу відновлює дані", async () => {
    const dbA = new LingomotDB("backup-a");
    const dbB = new LingomotDB("backup-b");
    opened.push(dbA, dbB);
    const a = new DexieRepository(dbA);
    const deck = await a.createDeckWithCards({ title: "A", language: "en" }, [
      { term: "run", translation: "бігти", level: 2, lastShownAt: ISO },
      { term: "run", translation: "бігти" },
    ]);
    const file = JSON.stringify(await a.exportAll());

    const b = new DexieRepository(dbB);
    await b.importAll(parseBackup(file));
    expect(await b.listDecks()).toEqual(await a.listDecks());
    expect(await b.listCards(deck.id)).toHaveLength(2);
    expect(await b.listCards(deck.id)).toEqual(await a.listCards(deck.id));
  });
});