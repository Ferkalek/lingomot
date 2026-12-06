/** Помилки імпорту (M4). Текст для користувача — через `describeError` і `errors.import.*`. */
export type ImportErrorCode =
  | "invalid_url" // посилання не схоже на Google Таблицю
  | "not_public" // таблиця закрита (401/403/сторінка входу)
  | "not_found" // таблиці або аркуша немає
  | "too_large" // відповідь більша за ліміт проксі
  | "upstream" // Google не відповів / збій проксі
  | "empty" // після розбору немає жодного слова
  | "offline"; // немає мережі

export const IMPORT_ERROR_CODES: readonly ImportErrorCode[] = [
  "invalid_url",
  "not_public",
  "not_found",
  "too_large",
  "upstream",
  "empty",
  "offline",
];

export class ImportError extends Error {
  readonly code: ImportErrorCode;

  constructor(code: ImportErrorCode, message?: string) {
    super(message ?? code);
    this.name = "ImportError";
    this.code = code;
  }
}

export function isImportErrorCode(value: unknown): value is ImportErrorCode {
  return typeof value === "string" && (IMPORT_ERROR_CODES as readonly string[]).includes(value);
}