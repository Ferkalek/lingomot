import { describe, expect, it } from "vitest";
import { countLevels, groupDecks } from "./decks";
import type { Card, Deck, Level } from "./types";
import { fromLegacyLevel } from "./fsrs";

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

function card(forward: Level, reverse: Level): Card {
  return {
    id: `${forward}${reverse}${Math.random()}`,
    deckId: "d",
    term: "a",
    translation: "b",
    progress: { forward: fromLegacyLevel(forward, "2026-12-01T10:00:00.000Z", new Date(2026, 11, 2, 12)), reverse: fromLegacyLevel(reverse, "2026-12-01T10:00:00.000Z", new Date(2026, 11, 2, 12)) },
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}

describe("countLevels", () => {
  it("порожній список → нулі", () => {
    expect(countLevels([], "forward")).toEqual({ 1: 0, 2: 0, 3: 0 });
  });

  it("рахує окремо для кожного напрямку", () => {
    const cards = [card(1, 3), card(1, 2), card(3, 3)];
    expect(countLevels(cards, "forward")).toEqual({ 1: 2, 2: 0, 3: 1 });
    expect(countLevels(cards, "reverse")).toEqual({ 1: 0, 2: 1, 3: 2 });
  });

  it("коди мов (ADR-034): групи за кодом, порядок — за назвою в мові інтерфейсу, а не за кодом", () => {
    const deck = (id: string, title: string, language?: string): Deck => ({ id, title, language, createdAt: "", updatedAt: "" });
    // «Польська» (pl) іде перед «Німецька»?  Ні: за алфавітом uk «Англійська» < «Німецька» < «Польська», хоч коди en < de < pl
    const groups = groupDecks([deck("1", "A", "pl"), deck("2", "B", "de"), deck("3", "C", "en"), deck("4", "D", "de")], "uk");
    expect(groups.map((g) => g.language)).toEqual(["en", "de", "pl"]);
    expect(groups[1]?.decks.map((d) => d.title)).toEqual(["B", "D"]);
  });
});