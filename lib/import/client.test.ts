import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchSheetCsv, loadSheet } from "./client";
import { ImportError } from "./errors";

const ID = "1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789";
const URL_OK = `https://docs.google.com/spreadsheets/d/${ID}/edit#gid=0`;

function csv(body: string) {
  return vi.fn(async () => new Response(body, { status: 200, headers: { "Content-Type": "text/csv" } })) as unknown as typeof fetch;
}
function errorResponse(code: string, status: number) {
  return vi.fn(async () => Response.json({ error: code }, { status })) as unknown as typeof fetch;
}
async function codeOf(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    return error instanceof ImportError ? error.code : "other";
  }
  return "none";
}

afterEach(() => vi.restoreAllMocks());

describe("fetchSheetCsv / loadSheet", () => {
  it("надсилає sheetId і gid на проксі", async () => {
    const f = csv("a,b");
    await fetchSheetCsv({ sheetId: ID, gid: "5" }, f);
    const [url, init] = (f as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit];
    expect(url).toBe("/api/import-sheet");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({ sheetId: ID, gid: "5" });
  });

  it("loadSheet: посилання → CSV → рядки", async () => {
    const r = await loadSheet(URL_OK, csv("Слово,Переклад\nrun,бігти\n,\n"));
    expect(r.rows).toEqual([{ term: "run", translation: "бігти" }]);
    expect(r.skipped).toBe(1);
  });

  it("невалідне посилання — без запиту", async () => {
    const f = csv("a,b");
    expect(await codeOf(loadSheet("нісенітниця", f))).toBe("invalid_url");
    expect(f).not.toHaveBeenCalled();
  });

  it("код помилки проксі → ImportError", async () => {
    expect(await codeOf(loadSheet(URL_OK, errorResponse("not_public", 403)))).toBe("not_public");
    expect(await codeOf(loadSheet(URL_OK, errorResponse("too_large", 413)))).toBe("too_large");
  });

  it("невідома відповідь проксі → upstream", async () => {
    const f = vi.fn(async () => new Response("oops", { status: 500 })) as unknown as typeof fetch;
    expect(await codeOf(loadSheet(URL_OK, f))).toBe("upstream");
  });

  it("мережева помилка fetch → offline", async () => {
    const f = vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    }) as unknown as typeof fetch;
    expect(await codeOf(loadSheet(URL_OK, f))).toBe("offline");
  });

  it("navigator.onLine === false → offline без запиту", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    const f = csv("a,b");
    expect(await codeOf(loadSheet(URL_OK, f))).toBe("offline");
    expect(f).not.toHaveBeenCalled();
  });

  it("таблиця без слів → empty", async () => {
    expect(await codeOf(loadSheet(URL_OK, csv("Слово,Переклад\n")))).toBe("empty");
  });
});