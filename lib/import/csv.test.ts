import { describe, expect, it } from "vitest";
import { parseCsv } from "./csv";

describe("parseCsv", () => {
  it("прості записи, LF і CRLF, кінцевий перенос", () => {
    expect(parseCsv("a,b\nc,d\n")).toEqual([["a", "b"], ["c", "d"]]);
    expect(parseCsv("a,b\r\nc,d\r\n")).toEqual([["a", "b"], ["c", "d"]]);
  });
  it("порожні комірки й порожній рядок посеред", () => {
    expect(parseCsv("a,,c\n\nd,e,")).toEqual([["a", "", "c"], [""], ["d", "e", ""]]);
  });
  it("лапки: кома, подвоєні лапки, перенос усередині", () => {
    expect(parseCsv('"a, b","he said ""hi""","line1\nline2"')).toEqual([["a, b", 'he said "hi"', "line1\nline2"]]);
  });
  it("BOM на початку ігнорується", () => {
    expect(parseCsv("\uFEFFслово,переклад")).toEqual([["слово", "переклад"]]);
  });
  it("порожній вхід → без записів", () => {
    expect(parseCsv("")).toEqual([]);
    expect(parseCsv("\n")).toEqual([[""]]);
  });
  it("останній запис без переносу", () => {
    expect(parseCsv("a,b")).toEqual([["a", "b"]]);
  });
  it("лапки посеред незаквоченого поля — звичайний символ", () => {
    expect(parseCsv('5" pipe,труба')).toEqual([['5" pipe', "труба"]]);
  });
});