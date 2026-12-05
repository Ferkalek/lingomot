import { describe, expect, it } from "vitest";
import { groupDecks } from "./decks";
import type { Deck } from "./types";

function deck(title: string, language?: string): Deck {
  return { id: title, title, language, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" };
}
const titles = (g: { decks: Deck[] }) => g.decks.map((d) => d.title);

describe("groupDecks", () => {
  it("порожній вхід → []", () => {
    expect(groupDecks([], "uk")).toEqual([]);
  });

  it("усі колоди без мови → одна група без заголовка, за назвою", () => {
    const out = groupDecks([deck("Б"), deck("А")], "uk");
    expect(out).toHaveLength(1);
    expect(out[0]?.language).toBeNull();
    expect(titles(out[0]!)).toEqual(["А", "Б"]);
  });

  it("усі колоди однієї мови → плоский список без заголовка", () => {
    const out = groupDecks([deck("B", "англійська"), deck("A", "Англійська ")], "uk");
    expect(out).toHaveLength(1);
    expect(out[0]?.language).toBeNull();
    expect(titles(out[0]!)).toEqual(["A", "B"]);
  });

  it("одна мова + колоди без мови → теж плоский список (потрібно ≥ 2 мов)", () => {
    const out = groupDecks([deck("Z", "англійська"), deck("A")], "uk");
    expect(out).toHaveLength(1);
    expect(out[0]?.language).toBeNull();
    expect(titles(out[0]!)).toEqual(["A", "Z"]);
  });

  it("регістр і пробіли не створюють різних груп; заголовок — написання першої колоди", () => {
    const out = groupDecks(
      [deck("D1", "  Англійська "), deck("D2", "англійська"), deck("D3", "Польська")],
      "uk",
    );
    expect(out.map((g) => g.language)).toEqual(["Англійська", "Польська"]);
    expect(titles(out[0]!)).toEqual(["D1", "D2"]);
  });

  it("подвійні пробіли всередині мови згортаються", () => {
    const out = groupDecks([deck("A", "нова  грецька"), deck("B", "Нова грецька"), deck("C", "польська")], "uk");
    expect(out.map((g) => g.language)).toEqual(["нова грецька", "польська"]);
  });

  it("≥ 2 мов: групи за мовою, колоди за назвою, «Без мови» (null) останньою", () => {
    const out = groupDecks(
      [deck("Без1"), deck("Z", "українська"), deck("Y", "англійська"), deck("B", "англійська"), deck("Без0")],
      "uk",
    );
    expect(out.map((g) => g.language)).toEqual(["англійська", "українська", null]);
    expect(titles(out[0]!)).toEqual(["B", "Y"]);
    expect(titles(out[2]!)).toEqual(["Без0", "Без1"]);
  });

  it("порожній або пробільний language = без мови", () => {
    const out = groupDecks([deck("A", "   "), deck("B", ""), deck("C", "en"), deck("D", "pl")], "en");
    expect(out.map((g) => g.language)).toEqual(["en", "pl", null]);
    expect(titles(out[2]!)).toEqual(["A", "B"]);
  });

  it("не мутує вхідний масив і колоди", () => {
    const input = [deck("B", "en"), deck("A", "pl")];
    const snapshot = JSON.stringify(input);
    groupDecks(input, "en");
    expect(JSON.stringify(input)).toBe(snapshot);
  });
});
