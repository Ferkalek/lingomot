import type { ParsedRow } from "../storage/repository";

/** Рядок таблиці попереднього перегляду: `ParsedRow` + стабільний id для React-ключів і фокусу. */
export interface EditableRow extends ParsedRow {
  id: string;
}

/** Результат розбору (Google Таблиця або текст) → рядки, які можна редагувати. `level`/`lastShownAt` зберігаються. */
export function toEditableRows(rows: readonly ParsedRow[]): EditableRow[] {
  return rows.map((row, index) => ({ ...row, id: `row-${index}` }));
}

/** Рядок із порожнім словом або перекладом (після обрізання пробілів) не можна підтвердити. */
export function isRowInvalid(row: Pick<ParsedRow, "term" | "translation">): boolean {
  return row.term.trim() === "" || row.translation.trim() === "";
}

export function countInvalidRows(rows: readonly EditableRow[]): number {
  return rows.filter(isRowInvalid).length;
}

/** Рядки перегляду → вхід `createDeckWithCards`: без `id`, текст обрізано. */
export function toParsedRows(rows: readonly EditableRow[]): ParsedRow[] {
  return rows.map((row) => {
    const parsed: ParsedRow = { term: row.term.trim(), translation: row.translation.trim() };
    if (row.level !== undefined) parsed.level = row.level;
    if (row.lastShownAt !== undefined) parsed.lastShownAt = row.lastShownAt;
    return parsed;
  });
}