import { describe, expect, it } from "vitest";
import type { Card } from "./types";
import { sortWords } from "./words";
import { emptyFsrsProgress } from "./fsrs";

function card(id: string, term: string, translation = "x"): Card {
  const progress = emptyFsrsProgress();
  return { id, deckId: "d", term, translation, progress: { forward: progress, reverse: progress }, createdAt: "", updatedAt: "" };
}

describe("sortWords", () => {
  it("за алфавітом без урахування регістру; дублікати поруч", () => {
    const sorted = sortWords([card("1", "run", "б"), card("2", "Apple"), card("3", "run", "а"), card("4", "banana")], "uk");
    expect(sorted.map((c) => c.id)).toEqual(["2", "4", "3", "1"]); // однакові слова — за перекладом
  });

  it("не змінює вхідний масив", () => {
    const input = [card("1", "b"), card("2", "a")];
    sortWords(input, "uk");
    expect(input.map((c) => c.id)).toEqual(["1", "2"]);
  });

  it("повністю однакові слова — стабільно за id", () => {
    expect(sortWords([card("b", "x"), card("a", "x")], "uk").map((c) => c.id)).toEqual(["a", "b"]);
  });
});