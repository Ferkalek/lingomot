// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_IMPORT_BYTES } from "@/lib/import/constants";
import { POST } from "./route";

const ID = "1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789";

function call(body: unknown) {
  return POST(new Request("http://localhost/api/import-sheet", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) }));
}
function stubFetch(...responses: Response[]) {
  const queue = [...responses];
  const f = vi.fn(async () => queue.shift() ?? new Response("", { status: 500 }));
  vi.stubGlobal("fetch", f);
  return f;
}
const csv = (text: string, headers: Record<string, string> = {}) =>
  new Response(text, { status: 200, headers: { "Content-Type": "text/csv", ...headers } });
async function errorOf(res: Response) {
  return ((await res.json()) as { error: string }).error;
}

afterEach(() => vi.unstubAllGlobals());

describe("POST /api/import-sheet", () => {
  it("віддає CSV і ходить лише на docs.google.com", async () => {
    const f = stubFetch(csv("a,b\n"));
    const res = await call({ sheetId: ID, gid: "12" });
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/csv");
    expect(await res.text()).toBe("a,b\n");
    const url = new URL(String((f.mock.calls[0] as unknown[])[0]));
    expect(url.origin).toBe("https://docs.google.com");
    expect(url.pathname).toBe(`/spreadsheets/d/${ID}/export`);
    expect(url.searchParams.get("format")).toBe("csv");
    expect(url.searchParams.get("gid")).toBe("12");
  });

  it.each([
    ["не JSON", "not json"],
    ["немає sheetId", {}],
    ["короткий sheetId", { sheetId: "abc" }],
    ["sheetId зі слешем (SSRF)", { sheetId: "../../etc/passwd/aaaaaaaaaaaaaaaaaaaaaaaa" }],
    ["gid не число", { sheetId: ID, gid: "1&x=2" }],
  ])("400 invalid_url: %s", async (_name, body) => {
    const f = stubFetch();
    const res = await call(body);
    expect(res.status).toBe(400);
    expect(await errorOf(res)).toBe("invalid_url");
    expect(f).not.toHaveBeenCalled();
  });

  it("редірект на вхід у акаунт → not_public", async () => {
    stubFetch(new Response(null, { status: 302, headers: { Location: "https://accounts.google.com/ServiceLogin?x=1" } }));
    const res = await call({ sheetId: ID });
    expect(res.status).toBe(403);
    expect(await errorOf(res)).toBe("not_public");
  });

  it("редірект на googleusercontent дозволений", async () => {
    const f = stubFetch(
      new Response(null, { status: 307, headers: { Location: "https://doc-0k-docs.googleusercontent.com/export/abc" } }),
      csv("x,y"),
    );
    const res = await call({ sheetId: ID });
    expect(res.status).toBe(200);
    expect(f).toHaveBeenCalledTimes(2);
  });

  it("редірект на сторонній хост → not_public, запиту туди немає", async () => {
    const f = stubFetch(new Response(null, { status: 302, headers: { Location: "https://evil.test/x" } }));
    const res = await call({ sheetId: ID });
    expect(await errorOf(res)).toBe("not_public");
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("нескінченні редіректи → upstream", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 302, headers: { Location: "https://docs.google.com/again" } })));
    expect(await errorOf(await call({ sheetId: ID }))).toBe("upstream");
  });

  it.each([
    [401, "not_public", 403],
    [403, "not_public", 403],
    [404, "not_found", 404],
    [500, "upstream", 502],
  ])("статус Google %i → %s", async (status, code, out) => {
    stubFetch(new Response("", { status }));
    const res = await call({ sheetId: ID });
    expect(res.status).toBe(out);
    expect(await errorOf(res)).toBe(code);
  });

  it("HTML замість CSV (сторінка входу) → not_public", async () => {
    stubFetch(new Response("<html>", { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }));
    expect(await errorOf(await call({ sheetId: ID }))).toBe("not_public");
  });

  it("завеликий content-length і завелике тіло → too_large", async () => {
    stubFetch(csv("x", { "Content-Length": String(MAX_IMPORT_BYTES + 1) }));
    const res = await call({ sheetId: ID });
    expect(res.status).toBe(413);
    expect(await errorOf(res)).toBe("too_large");

    stubFetch(csv("a".repeat(MAX_IMPORT_BYTES + 1)));
    expect(await errorOf(await call({ sheetId: ID }))).toBe("too_large");
  });

  it("збій мережі / таймаут → upstream", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => {
      throw new Error("network");
    }));
    expect(await errorOf(await call({ sheetId: ID }))).toBe("upstream");
  });
});
