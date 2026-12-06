import type { Level } from "../domain/types";
import type { ParsedRow } from "../storage/repository";

export interface ParseRowsResult {
  rows: ParsedRow[];
  /** Порожні рядки й рядки без A або B */
  skipped: number;
  /** Скільки разів C поза {1,2,3} замінено на 1 */
  levelFixes: number;
  /** Скільки разів D не розпізнано (→ «не показувалось») */
  dateFixes: number;
}

const TERM_HEADERS = new Set(["слово", "слова", "word", "term", "original", "оригінал", "фраза", "phrase", "слово/фраза", "word/phrase", "вираз", "expression"]);
const TRANSLATION_HEADERS = new Set(["переклад", "translation", "переклад/значення", "значення", "meaning"]);

function norm(value: string | undefined): string {
  return (value ?? "").trim().toLowerCase();
}

/**
 * Перший рядок — заголовок, лише коли A схожий на «слово» І B схожий на «переклад».
 * Одного збігу замало: рядок «word — слово» є звичайним записом.
 */
function isHeader(record: readonly string[]): boolean {
  return TERM_HEADERS.has(norm(record[0])) && TRANSLATION_HEADERS.has(norm(record[1]));
}

/** Локальний календарний день → ISO UTC. Полудень, щоб перехід часу й зсув пояса не змінювали день (ADR-007). */
function localNoonIso(year: number, month: number, day: number): string | null {
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null; // 31.02 тощо
  return date.toISOString();
}

/** `YYYY-MM-DD`, `DD.MM.YYYY`, `DD/MM/YYYY`; решта → `null`. */
export function parseSheetDate(value: string): string | null {
  const text = value.trim();
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text);
  if (m) return localNoonIso(Number(m[1]), Number(m[2]), Number(m[3]));
  m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(text) ?? /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text);
  if (m) return localNoonIso(Number(m[3]), Number(m[2]), Number(m[1]));
  return null;
}

function parseLevel(value: string): Level | null {
  const text = value.trim();
  return text === "1" ? 1 : text === "2" ? 2 : text === "3" ? 3 : null;
}

/** Записи CSV (колонки A–D) → рядки імпорту за правилами `00-product.md`. Дублікати не видаляються (ADR-019). */
export function parseRows(records: readonly (readonly string[])[]): ParseRowsResult {
  const rows: ParsedRow[] = [];
  let skipped = 0;
  let levelFixes = 0;
  let dateFixes = 0;

  const first = records[0];
  const body = first && isHeader(first) ? records.slice(1) : records;

  for (const record of body) {
    const term = (record[0] ?? "").trim();
    const translation = (record[1] ?? "").trim();
    if (term === "" || translation === "") {
      skipped++;
      continue;
    }
    const row: ParsedRow = { term, translation };

    const rawLevel = (record[2] ?? "").trim();
    if (rawLevel !== "") {
      const level = parseLevel(rawLevel);
      if (level === null) levelFixes++;
      else row.level = level;
    }

    const rawDate = (record[3] ?? "").trim();
    if (rawDate !== "") {
      const iso = parseSheetDate(rawDate);
      if (iso === null) dateFixes++;
      else row.lastShownAt = iso;
    }
    rows.push(row);
  }
  return { rows, skipped, levelFixes, dateFixes };
}