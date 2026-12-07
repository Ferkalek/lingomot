import { describe, expect, it } from "vitest";
import { countInvalidRows, isRowInvalid, toEditableRows, toParsedRows } from "./rows";

describe("rows", () => {
  it("toEditableRows: унікальні id, решта полів збережена", () => {
    const rows = toEditableRows([{ term: "a", translation: "б", level: 2, lastShownAt: "2026-01-01T10:00:00.000Z" }, { term: "c", translation: "д" }]);
    expect(rows.map((r) => r.id)).toEqual(["row-0", "row-1"]);
    expect(rows[0]).toMatchObject({ level: 2, lastShownAt: "2026-01-01T10:00:00.000Z" });
  });

  it("isRowInvalid / countInvalidRows: порожнє або лише пробіли", () => {
    expect(isRowInvalid({ term: "a", translation: "б" })).toBe(false);
    expect(isRowInvalid({ term: "a", translation: "" })).toBe(true);
    expect(isRowInvalid({ term: "  ", translation: "б" })).toBe(true);
    const rows = toEditableRows([{ term: "a", translation: "" }, { term: "b", translation: "в" }, { term: "", translation: "" }]);
    expect(countInvalidRows(rows)).toBe(2);
    expect(countInvalidRows([])).toBe(0);
  });

  it("toParsedRows: без id, текст обрізано, необов'язкові поля лише коли є", () => {
    const parsed = toParsedRows([
      { id: "x", term: " a ", translation: " б ", level: 3 },
      { id: "y", term: "c", translation: "д" },
    ]);
    expect(parsed).toEqual([{ term: "a", translation: "б", level: 3 }, { term: "c", translation: "д" }]);
    expect(parsed[1]).not.toHaveProperty("id");
    expect(parsed[1]).not.toHaveProperty("level");
  });
});