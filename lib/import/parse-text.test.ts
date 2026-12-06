import { describe, expect, it } from "vitest";
import { detectSeparator, parseText } from "./parse-text";

const pair = (term: string, translation: string) => ({ term, translation });

describe("parseText", () => {
  it.each([
    ["тире", "to run — бігти", pair("to run", "бігти")],
    ["коротке тире без пробілів", "run–бігти", pair("run", "бігти")],
    ["дефіс з пробілами", "to run - бігти", pair("to run", "бігти")],
    ["крапка з комою", "to run; бігти", pair("to run", "бігти")],
    ["двокрапка", "to run: бігти", pair("to run", "бігти")],
    ["кілька пробілів", "to run    бігти", pair("to run", "бігти")],
    ["табуляція", "to run\tбігти", pair("to run", "бігти")],
  ])("роздільник: %s", (_name, line, expected) => {
    expect(parseText(line)).toEqual([expected]);
  });

  it("дефіс усередині слова — не роздільник", () => {
    expect(parseText("well-known - відомий")).toEqual([pair("well-known", "відомий")]);
    expect(parseText("well-known")).toEqual([pair("well-known", "")]);
  });

  it("ділить по першому входженню домінантного роздільника", () => {
    expect(parseText("a — b — c")).toEqual([pair("a", "b — c")]);
  });

  it("домінантний вид по всьому тексту; рядок без нього — перший наявний за пріоритетом", () => {
    const text = "a - б\nc - д\ne: ж: з";
    expect(detectSeparator(["a - б", "c - д", "e: ж: з"])).toBe("dash");
    expect(parseText(text)).toEqual([pair("a", "б"), pair("c", "д"), pair("e", "ж: з")]);
  });

  it("при рівності — за пріоритетом: табуляція › тире › ; › : › пробіли", () => {
    expect(detectSeparator(["a\tb", "c — d"])).toBe("tab");
    expect(detectSeparator(["a — b", "c; d"])).toBe("dash");
    expect(detectSeparator(["a; b", "c: d"])).toBe("semicolon");
    expect(detectSeparator(["a: b", "c    d"])).toBe("colon");
  });

  it("домінантний лише за кількістю рядків", () => {
    expect(detectSeparator(["a; b", "c; d", "e — f"])).toBe("semicolon");
  });

  it("CRLF, порожні рядки й пробіли по краях", () => {
    expect(parseText("  a — б \r\n\r\n   \r\nc — д\r\n")).toEqual([pair("a", "б"), pair("c", "д")]);
  });

  it("рядок без роздільника: у слові весь рядок, переклад порожній", () => {
    expect(parseText("a — б\nпросто слово")).toEqual([pair("a", "б"), pair("просто слово", "")]);
  });

  it("порожній текст → []", () => {
    expect(parseText("")).toEqual([]);
    expect(parseText("  \n \n")).toEqual([]);
    expect(detectSeparator([])).toBeNull();
  });

  it("вставка з таблиці з трьома колонками ділиться по першій табуляції", () => {
    expect(parseText("a\tб\t2")).toEqual([pair("a", "б\t2")]);
  });
});