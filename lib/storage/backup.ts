import type { Card, CardState, Deck, Direction, Grade, Progress, ReviewLog } from "../domain/types";
import { normalizeLegacyLanguage } from "../domain/languages";
import { migrateLegacyProgress } from "./legacy";

/**
 * Формат резервної копії (JSON). Версіонований: зміна формату = нова версія.
 * v2 (M8, ADR-039): прогрес — стан повторення, є журнал повторень. Файли v1 (`level` + `lastShownAt`)
 * приймаються й перетворюються при розборі; експорт завжди v2.
 */
export interface BackupV2 {
  version: 2;
  /** ISO UTC. */
  exportedAt: string;
  decks: Deck[];
  cards: Card[];
  reviews: ReviewLog[];
}

export type BackupErrorCode = "invalid_json" | "unsupported_version" | "invalid_data";

/** Помилка розбору файлу копії. `code` — для тексту в інтерфейсі, `message` — для розробника (де саме). */
export class BackupError extends Error {
  readonly code: BackupErrorCode;

  constructor(code: BackupErrorCode, message: string) {
    super(message);
    this.name = "BackupError";
    this.code = code;
  }
}

function fail(code: BackupErrorCode, message: string): never {
  throw new BackupError(code, message);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function record(value: unknown, path: string): Record<string, unknown> {
  if (!isRecord(value)) fail("invalid_data", `${path}: expected object`);
  return value;
}

function array(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) fail("invalid_data", `${path}: expected array`);
  return value;
}

function nonEmptyString(obj: Record<string, unknown>, key: string, path: string): string {
  const value = obj[key];
  if (typeof value !== "string" || value === "") fail("invalid_data", `${path}.${key}: expected non-empty string`);
  return value;
}

function text(obj: Record<string, unknown>, key: string, path: string): string {
  const value = obj[key];
  if (typeof value !== "string") fail("invalid_data", `${path}.${key}: expected string`);
  return value;
}

function isoDate(value: unknown, path: string): string {
  if (typeof value !== "string" || Number.isNaN(Date.parse(value))) fail("invalid_data", `${path}: expected date string`);
  return value;
}

const CARD_STATES: readonly CardState[] = ["new", "learning", "review", "relearning"];
const DIRECTIONS: readonly Direction[] = ["forward", "reverse"];

function nonNegativeNumber(obj: Record<string, unknown>, key: string, path: string, integer = false): number {
  const value = obj[key];
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || (integer && !Number.isInteger(value))) {
    fail("invalid_data", `${path}.${key}: expected ${integer ? "non-negative integer" : "non-negative number"}`);
  }
  return value;
}

function nullableDate(obj: Record<string, unknown>, key: string, path: string): string | null {
  const value = obj[key];
  return value === null ? null : isoDate(value, `${path}.${key}`);
}

/** Прогрес у форматі v2 (стан повторення). */
function parseProgress(value: unknown, path: string): Progress {
  const obj = record(value, path);
  const state = obj.state;
  if (typeof state !== "string" || !CARD_STATES.includes(state as CardState)) {
    fail("invalid_data", `${path}.state: expected one of ${CARD_STATES.join(", ")}`);
  }
  return {
    lastShownAt: nullableDate(obj, "lastShownAt", path),
    due: nullableDate(obj, "due", path),
    stability: nonNegativeNumber(obj, "stability", path),
    difficulty: nonNegativeNumber(obj, "difficulty", path),
    state: state as CardState,
    reps: nonNegativeNumber(obj, "reps", path, true),
    lapses: nonNegativeNumber(obj, "lapses", path, true),
  };
}

/** Прогрес у форматі v1 (`level` 1–3 + `lastShownAt`) → стан повторення (ADR-039, п. 4). */
function parseLegacyProgress(value: unknown, path: string, now: Date): Progress {
  const obj = record(value, path);
  const level = obj.level;
  if (level !== 1 && level !== 2 && level !== 3) fail("invalid_data", `${path}.level: expected 1, 2 or 3`);
  const shown = obj.lastShownAt;
  return migrateLegacyProgress({ level, lastShownAt: shown === null ? null : isoDate(shown, `${path}.lastShownAt`) }, now);
}

const titleKey = (title: string): string => title.trim().toLocaleLowerCase();

/**
 * Розбір і перевірка файлу резервної копії перед `Repository.importAll`.
 * Перевіряє структуру, версію й цілісність: унікальні id, унікальні назви колод (без урахування регістру),
 * кожна картка посилається на колоду з файлу, кожен запис журналу — на картку з файлу. Зайві поля відкидаються.
 * Файл v1 перетворюється на v2 (журнал порожній); `now` — момент перетворення (для «до повторення» рівня 1). Кидає `BackupError`.
 */
export function parseBackup(source: string, now: Date = new Date()): BackupV2 {
  let data: unknown;
  try {
    data = JSON.parse(source);
  } catch {
    fail("invalid_json", "file is not valid JSON");
  }
  const root = record(data, "root");

  const version = root.version;
  if (typeof version === "number" && version !== 1 && version !== 2) fail("unsupported_version", `version ${version} is not supported`);
  if (version !== 1 && version !== 2) fail("invalid_data", "version: expected 1 or 2");

  const exportedAt = isoDate(root.exportedAt, "exportedAt");

  const deckIds = new Set<string>();
  const titles = new Set<string>();
  const decks = array(root.decks, "decks").map((item, i): Deck => {
    const path = `decks[${i}]`;
    const obj = record(item, path);
    const id = nonEmptyString(obj, "id", path);
    const title = text(obj, "title", path);
    if (deckIds.has(id)) fail("invalid_data", `${path}.id: duplicate id`);
    if (titles.has(titleKey(title))) fail("invalid_data", `${path}.title: duplicate title`);
    deckIds.add(id);
    titles.add(titleKey(title));
    const deck: Deck = {
      id,
      title,
      createdAt: isoDate(obj.createdAt, `${path}.createdAt`),
      updatedAt: isoDate(obj.updatedAt, `${path}.updatedAt`),
    };
    if (obj.language !== undefined) {
      if (typeof obj.language !== "string") fail("invalid_data", `${path}.language: expected string`);
      if (obj.language.trim() !== "") deck.language = normalizeLegacyLanguage(obj.language); // копії до ADR-034: текст → код
    }
    return deck;
  });

  const readProgress = (value: unknown, path: string): Progress =>
    version === 1 ? parseLegacyProgress(value, path, now) : parseProgress(value, path);

  const cardIds = new Set<string>();
  const cards = array(root.cards, "cards").map((item, i): Card => {
    const path = `cards[${i}]`;
    const obj = record(item, path);
    const id = nonEmptyString(obj, "id", path);
    const deckId = nonEmptyString(obj, "deckId", path);
    if (cardIds.has(id)) fail("invalid_data", `${path}.id: duplicate id`);
    if (!deckIds.has(deckId)) fail("invalid_data", `${path}.deckId: unknown deck`);
    cardIds.add(id);
    const progress = record(obj.progress, `${path}.progress`);
    return {
      id,
      deckId,
      term: text(obj, "term", path),
      translation: text(obj, "translation", path),
      progress: {
        forward: readProgress(progress.forward, `${path}.progress.forward`),
        reverse: readProgress(progress.reverse, `${path}.progress.reverse`),
      },
      createdAt: isoDate(obj.createdAt, `${path}.createdAt`),
      updatedAt: isoDate(obj.updatedAt, `${path}.updatedAt`),
    };
  });

  const reviewIds = new Set<string>();
  const reviews = version === 1 ? [] : array(root.reviews, "reviews").map((item, i): ReviewLog => {
    const path = `reviews[${i}]`;
    const obj = record(item, path);
    const id = nonEmptyString(obj, "id", path);
    const cardId = nonEmptyString(obj, "cardId", path);
    const deckId = nonEmptyString(obj, "deckId", path);
    if (reviewIds.has(id)) fail("invalid_data", `${path}.id: duplicate id`);
    if (!cardIds.has(cardId)) fail("invalid_data", `${path}.cardId: unknown card`);
    if (!deckIds.has(deckId)) fail("invalid_data", `${path}.deckId: unknown deck`);
    reviewIds.add(id);
    const direction = obj.direction;
    if (typeof direction !== "string" || !DIRECTIONS.includes(direction as Direction)) {
      fail("invalid_data", `${path}.direction: expected forward or reverse`);
    }
    const grade = obj.grade;
    if (grade !== 1 && grade !== 2 && grade !== 3 && grade !== 4) fail("invalid_data", `${path}.grade: expected 1, 2, 3 or 4`);
    return {
      id,
      cardId,
      deckId,
      direction: direction as Direction,
      grade: grade satisfies Grade,
      reviewedAt: isoDate(obj.reviewedAt, `${path}.reviewedAt`),
      before: parseProgress(obj.before, `${path}.before`),
      after: parseProgress(obj.after, `${path}.after`),
    };
  });

  return { version: 2, exportedAt, decks, cards, reviews };
}