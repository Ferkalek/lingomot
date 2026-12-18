import { SHEET_GID_PATTERN, SHEET_ID_PATTERN } from "@/lib/import/parse-sheet-url";
import type { ImportErrorCode } from "@/lib/import/errors";
import { MAX_IMPORT_BYTES } from "@/lib/import/constants";

/** Серверний проксі до Google Таблиць (ADR-004). Будує лише URL на docs.google.com і не йде за редіректами за межі Google. */

const TIMEOUT_MS = 10_000;
const MAX_REDIRECTS = 5;

const STATUS: Record<ImportErrorCode, number> = {
  invalid_url: 400,
  not_public: 403,
  not_found: 404,
  too_large: 413,
  upstream: 502,
  empty: 422,
  offline: 502,
};

function fail(code: ImportErrorCode): Response {
  return Response.json({ error: code }, { status: STATUS[code], headers: { "Cache-Control": "no-store" } });
}

function isAllowedHost(hostname: string): boolean {
  return hostname === "docs.google.com" || hostname.endsWith(".googleusercontent.com");
}

async function readLimited(response: Response): Promise<string | null> {
  const declared = Number(response.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > MAX_IMPORT_BYTES) return null;
  if (!response.body) return "";
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_IMPORT_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const all = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    all.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8").decode(all);
}

export async function POST(request: Request): Promise<Response> {
  let sheetId: unknown;
  let gid: unknown;
  try {
    const body: unknown = await request.json();
    if (typeof body === "object" && body !== null) {
      sheetId = (body as Record<string, unknown>).sheetId;
      gid = (body as Record<string, unknown>).gid;
    }
  } catch {
    return fail("invalid_url");
  }
  if (typeof sheetId !== "string" || !SHEET_ID_PATTERN.test(sheetId)) return fail("invalid_url");
  if (gid !== undefined && (typeof gid !== "string" || !SHEET_GID_PATTERN.test(gid))) return fail("invalid_url");

  const target = new URL(`https://docs.google.com/spreadsheets/d/${sheetId}/export`);
  target.searchParams.set("format", "csv");
  if (typeof gid === "string") target.searchParams.set("gid", gid);

  let current = target;
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      const response = await fetch(current, {
        redirect: "manual",
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { Accept: "text/csv" },
        cache: "no-store",
      });

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (!location) return fail("upstream");
        const next = new URL(location, current);
        // Редірект на вхід у акаунт (accounts.google.com) = таблиця закрита
        if (next.protocol !== "https:" || !isAllowedHost(next.hostname)) return fail("not_public");
        current = next;
        continue;
      }
      if (response.status === 401 || response.status === 403) return fail("not_public");
      if (response.status === 404) return fail("not_found");
      if (!response.ok) return fail("upstream");

      const type = response.headers.get("content-type") ?? "";
      if (type.includes("text/html")) return fail("not_public"); // сторінка входу замість CSV

      const csv = await readLimited(response);
      if (csv === null) return fail("too_large");
      return new Response(csv, {
        status: 200,
        headers: { "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "no-store" },
      });
    }
    return fail("upstream"); // забагато редіректів
  } catch {
    return fail("upstream");
  }
}
