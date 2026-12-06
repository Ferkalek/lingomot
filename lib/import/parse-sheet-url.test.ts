import { describe, expect, it } from "vitest";
import { ImportError } from "./errors";
import { parseSheetUrl } from "./parse-sheet-url";

const ID = "1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789";

describe("parseSheetUrl", () => {
  it("посилання з #gid", () => {
    expect(parseSheetUrl(`https://docs.google.com/spreadsheets/d/${ID}/edit#gid=123`)).toEqual({ sheetId: ID, gid: "123" });
  });
  it("gid у query і разом з usp", () => {
    expect(parseSheetUrl(`https://docs.google.com/spreadsheets/d/${ID}/edit?usp=sharing&gid=7`)).toEqual({ sheetId: ID, gid: "7" });
    expect(parseSheetUrl(`https://docs.google.com/spreadsheets/d/${ID}/edit?gid=5#gid=9`)).toEqual({ sheetId: ID, gid: "9" });
  });
  it("без gid → лише sheetId; пробіли по краях обрізаються", () => {
    expect(parseSheetUrl(`  https://docs.google.com/spreadsheets/d/${ID}/edit  `)).toEqual({ sheetId: ID });
    expect(parseSheetUrl(`https://docs.google.com/spreadsheets/d/${ID}`)).toEqual({ sheetId: ID });
  });
  it("нечисловий gid відкидається", () => {
    expect(parseSheetUrl(`https://docs.google.com/spreadsheets/d/${ID}/edit#gid=abc`)).toEqual({ sheetId: ID });
  });
  it.each([
    "",
    "привіт",
    "docs.google.com/spreadsheets/d/" + ID,
    `http://docs.google.com/spreadsheets/d/${ID}/edit`,
    `https://example.com/spreadsheets/d/${ID}/edit`,
    `https://docs.google.com.evil.test/spreadsheets/d/${ID}/edit`,
    "https://docs.google.com/spreadsheets/d/short/edit",
    `https://docs.google.com/document/d/${ID}/edit`,
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ_publishedtokenpublishedtoken/pubhtml",
  ])("невалідне: %s", (input) => {
    expect(() => parseSheetUrl(input)).toThrow(ImportError);
    try {
      parseSheetUrl(input);
    } catch (error) {
      expect((error as ImportError).code).toBe("invalid_url");
    }
  });
});