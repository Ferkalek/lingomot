import { parseCsv } from "./csv";
import { ImportError, isImportErrorCode } from "./errors";
import { parseRows, type ParseRowsResult } from "./parse-rows";
import { parseSheetUrl, type SheetRef } from "./parse-sheet-url";

type FetchLike = typeof fetch;

/** `POST /api/import-sheet` → текст CSV. Єдине місце, де застосунок ходить у мережу (AGENTS.md). */
export async function fetchSheetCsv(ref: SheetRef, fetchImpl: FetchLike = fetch): Promise<string> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) throw new ImportError("offline");

  let response: Response;
  try {
    response = await fetchImpl("/api/import-sheet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ref),
    });
  } catch {
    throw new ImportError("offline");
  }

  if (!response.ok) {
    let code: unknown;
    try {
      code = ((await response.json()) as { error?: unknown }).error;
    } catch {
      code = undefined;
    }
    throw new ImportError(isImportErrorCode(code) ? code : "upstream");
  }
  return response.text();
}

/** Посилання → рядки для перегляду. Порожній результат — `ImportError("empty")`. */
export async function loadSheet(url: string, fetchImpl: FetchLike = fetch): Promise<ParseRowsResult> {
  const ref = parseSheetUrl(url);
  const csv = await fetchSheetCsv(ref, fetchImpl);
  const result = parseRows(parseCsv(csv));
  if (result.rows.length === 0) throw new ImportError("empty");
  return result;
}