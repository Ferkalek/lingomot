import type { Card, Deck, Level, Progress } from "../domain/types";
import { normalizeLegacyLanguage } from "../domain/languages";

/** Формат резервної копії (JSON). Версіонований: зміна формату = нова версія. */
export interface BackupV1 {
  version: 1;
  /** ISO UTC. */
  exportedAt: string;
  decks: Deck[];
  cards: Card[];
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

function parseProgress(value: unknown, path: string): Progress {
  const obj = record(value, path);
  const level = obj.level;
  if (level !== 1 && level !== 2 && level !== 3) fail("invalid_data", `${path}.level: expected 1, 2 or 3`);
  const shown = obj.lastShownAt;
  return {
    level: level satisfies Level,
    lastShownAt: shown === null ? null : isoDate(shown, `${path}.lastShownAt`),
  };
}

const titleKey = (title: string): string => title.trim().toLocaleLowerCase();

/**
 * Розбір і перевірка файлу резервної копії перед `Repository.importAll`.
 * Перевіряє структуру, версію й цілісність: унікальні id, унікальні назви колод (без урахування регістру),
 * кожна картка посилається на колоду з файлу. Зайві поля відкидаються. Кидає `BackupError`.
 */
export function parseBackup(source: string): BackupV1 {
  let data: unknown;
  try {
    data = JSON.parse(source);
  } catch {
    fail("invalid_json", "file is not valid JSON");
  }
  const root = record(data, "root");

  const version = root.version;
  if (typeof version === "number" && version !== 1) fail("unsupported_version", `version ${version} is not supported`);
  if (version !== 1) fail("invalid_data", "version: expected 1");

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
        forward: parseProgress(progress.forward, `${path}.progress.forward`),
        reverse: parseProgress(progress.reverse, `${path}.progress.reverse`),
      },
      createdAt: isoDate(obj.createdAt, `${path}.createdAt`),
      updatedAt: isoDate(obj.updatedAt, `${path}.updatedAt`),
    };
  });

  return { version: 1, exportedAt, decks, cards };
}