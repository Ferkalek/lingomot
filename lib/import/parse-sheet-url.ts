import { ImportError } from "./errors";

export interface SheetRef {
  sheetId: string;
  /** Ідентифікатор аркуша; немає — Google віддасть перший аркуш */
  gid?: string;
}

/** Той самий шаблон перевіряє й проксі (захист від SSRF). */
export const SHEET_ID_PATTERN = /^[A-Za-z0-9_-]{20,}$/;
export const SHEET_GID_PATTERN = /^\d{1,20}$/;

/**
 * Посилання виду `https://docs.google.com/spreadsheets/d/<ID>/edit#gid=<GID>` (також `?gid=`).
 * Невалідне → `ImportError("invalid_url")` до жодного запиту.
 */
export function parseSheetUrl(input: string): SheetRef {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    throw new ImportError("invalid_url");
  }
  if (url.protocol !== "https:" || url.hostname !== "docs.google.com") throw new ImportError("invalid_url");

  const match = /^\/spreadsheets\/d\/([^/]+)(?:\/|$)/.exec(url.pathname);
  const sheetId = match?.[1];
  // `/d/e/<токен>` — «опубліковане в інтернеті» посилання: це інший ідентифікатор, експорт за ним не працює
  if (!sheetId || sheetId === "e" || !SHEET_ID_PATTERN.test(sheetId)) throw new ImportError("invalid_url");

  const fromHash = /(?:^#|&)gid=([^&]*)/.exec(url.hash)?.[1];
  const gid = fromHash ?? url.searchParams.get("gid") ?? undefined;
  if (gid !== undefined && gid !== "" && SHEET_GID_PATTERN.test(gid)) return { sheetId, gid };
  return { sheetId };
}