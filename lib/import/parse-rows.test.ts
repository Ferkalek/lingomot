import { describe, expect, it } from "vitest";
import { parseRows, parseSheetDate } from "./parse-rows";

function local(iso: string | null | undefined) {
  if (!iso) return null;
  const d = new Date(iso);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()];
}

describe("parseSheetDate", () => {
  it("три формати → той самий локальний день", () => {
    expect(local(parseSheetDate("2026-03-05"))).toEqual([2026, 3, 5]);
    expect(local(parseSheetDate("05.03.2026"))).toEqual([2026, 3, 5]);
    expect(local(parseSheetDate("5/3/2026"))).toEqual([2026, 3, 5]);
  });
  it("неіснуюча й нерозпізнана дата → null", () => {
    expect(parseSheetDate("31.02.2026")).toBeNull();
    expect(parseSheetDate("2026/03/05")).toBeNull();
    expect(parseSheetDate("вчора")).toBeNull();
    expect(parseSheetDate("5.3/2026")).toBeNull();
  });
});

describe("parseRows", () => {
  it("дві колонки — валідна таблиця; пробіли обрізаються", () => {
    const r = parseRows([[" run ", " бігти "], ["cat", "кіт"]]);
    expect(r.rows).toEqual([{ term: "run", translation: "бігти" }, { term: "cat", translation: "кіт" }]);
    expect(r).toMatchObject({ skipped: 0, levelFixes: 0, dateFixes: 0 });
  });
  it("заголовок пропускається (укр. і англ.), одного збігу замало", () => {
    expect(parseRows([["Слово", "Переклад"], ["a", "б"]]).rows).toHaveLength(1);
    expect(parseRows([["Word", "Translation", "Level"], ["a", "б"]]).rows).toHaveLength(1);
    expect(parseRows([["word", "слово"]]).rows).toEqual([{ term: "word", translation: "слово" }]);
    expect(parseRows([["переклад", "translation"]]).rows).toHaveLength(1);
  });
  it("заголовок лише в першому рядку", () => {
    expect(parseRows([["a", "б"], ["слово", "переклад"]]).rows).toHaveLength(2);
  });
  it("порожні рядки й рядки без A або B рахуються в «пропущено»", () => {
    const r = parseRows([["a", "б"], [""], ["x", ""], ["", "y"], ["  ", "  "]]);
    expect(r.rows).toHaveLength(1);
    expect(r.skipped).toBe(4);
  });
  it("дублікати не видаляються (ADR-019)", () => {
    expect(parseRows([["a", "б"], ["a", "б"]]).rows).toHaveLength(2);
  });
  it("рівень: 1–3 беруться, порожній — без позначки, інше → 1 з лічильником", () => {
    const r = parseRows([["a", "1", "3"], ["b", "2", ""], ["c", "3", "5"], ["d", "4", "abc"], ["e", "5", "2"]].map(([a, b, c]) => [a!, b!, c!]));
    expect(r.rows.map((x) => x.level)).toEqual([3, undefined, undefined, undefined, 2]);
    expect(r.levelFixes).toBe(2);
  });
  it("дата: розпізнана → lastShownAt, нерозпізнана → без неї + лічильник", () => {
    const r = parseRows([["a", "б", "2", "03.04.2026"], ["c", "д", "", "колись"]]);
    expect(local(r.rows[0]?.lastShownAt)).toEqual([2026, 4, 3]);
    expect(r.rows[0]?.level).toBe(2);
    expect(r.rows[1]?.lastShownAt).toBeUndefined();
    expect(r.dateFixes).toBe(1);
  });
  it("колонки E+ ігноруються; порожній вхід", () => {
    expect(parseRows([["a", "б", "", "", "зайве"]]).rows).toEqual([{ term: "a", translation: "б" }]);
    expect(parseRows([])).toEqual({ rows: [], skipped: 0, levelFixes: 0, dateFixes: 0 });
  });
});