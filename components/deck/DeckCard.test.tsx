import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Card, Deck, Level } from "@/lib/domain/types";
import { t } from "@/lib/i18n";
import { DeckCard } from "./DeckCard";
import { fromLegacyLevel } from "@/lib/domain/fsrs";

const deck: Deck = { id: "d 1", title: "IT & Tech", createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" };

function card(forward: Level, reverse: Level = 1): Card {
  return {
    id: `c${Math.random()}`,
    deckId: deck.id,
    term: "a",
    translation: "b",
    progress: { forward: fromLegacyLevel(forward, "2026-12-01T10:00:00.000Z", new Date(2026, 11, 2, 12)), reverse: fromLegacyLevel(reverse, "2026-12-01T10:00:00.000Z", new Date(2026, 11, 2, 12)) },
    createdAt: deck.createdAt,
    updatedAt: deck.createdAt,
  };
}

describe("DeckCard", () => {
  it("назва — посилання на сторінку колоди, «Почати вчити» веде в тренажер з передвибраною колодою", () => {
    render(<DeckCard deck={deck} cards={[card(1)]} />);
    expect(screen.getByRole("link", { name: deck.title }).getAttribute("href")).toBe("/deck?id=d%201");
    expect(screen.getByRole("link", { name: t.decks.startStudy }).getAttribute("href")).toBe("/study?deck=d%201");
  });

  it("іконка «Перегляд» у куті веде на сторінку колоди", () => {
    render(<DeckCard deck={deck} cards={[card(1)]} />);
    const view = screen.getByRole("link", { name: `${t.decks.view}: ${deck.title}` });
    expect(view.getAttribute("href")).toBe("/deck?id=d%201");
  });

  it("кількість слів за правилами множини", () => {
    const { rerender } = render(<DeckCard deck={deck} cards={[card(1)]} />);
    expect(screen.getByText("1 слово")).toBeTruthy();
    rerender(<DeckCard deck={deck} cards={[card(1), card(1), card(1)]} />);
    expect(screen.getByText("3 слова")).toBeTruthy();
    rerender(<DeckCard deck={deck} cards={Array.from({ length: 5 }, () => card(1))} />);
    expect(screen.getByText("5 слів")).toBeTruthy();
  });

  it("розподіл за рівнями — окремим рядком для кожного напрямку", () => {
    render(<DeckCard deck={deck} cards={[card(1, 3), card(3, 1), card(3, 1)]} />);
    const forward = screen.getByRole("group", { name: t.directions.forward });
    const reverse = screen.getByRole("group", { name: t.directions.reverse });
    expect(within(forward).getByText(`${t.levels[1]} 1`)).toBeTruthy();
    expect(within(forward).getByText(`${t.levels[2]} 0`)).toBeTruthy();
    expect(within(forward).getByText(`${t.levels[3]} 2`)).toBeTruthy();
    expect(within(reverse).getByText(`${t.levels[1]} 2`)).toBeTruthy();
    expect(within(reverse).getByText(`${t.levels[2]} 0`)).toBeTruthy();
    expect(within(reverse).getByText(`${t.levels[3]} 1`)).toBeTruthy();
  });

  it("без слів: «Слів ще немає» і без розподілу", () => {
    render(<DeckCard deck={deck} cards={[]} />);
    expect(screen.getByText(t.decks.noWords)).toBeTruthy();
    expect(screen.queryByRole("group", { name: t.directions.forward })).toBeNull();
  });

  it("поки слова завантажуються — без кількості й розподілу, кнопки є", () => {
    render(<DeckCard deck={deck} cards={undefined} />);
    expect(screen.queryByText(t.decks.noWords)).toBeNull();
    expect(screen.getByRole("link", { name: t.decks.startStudy })).toBeTruthy();
  });

  it("рівень заголовка 2 за замовчуванням, 3 — у групі", () => {
    const { rerender } = render(<DeckCard deck={deck} cards={[]} />);
    expect(screen.getByRole("heading", { level: 2, name: deck.title })).toBeTruthy();
    rerender(<DeckCard deck={deck} cards={[]} headingLevel={3} />);
    expect(screen.getByRole("heading", { level: 3, name: deck.title })).toBeTruthy();
  });

  it("розподіл: напрям окремим рядком, під ним compact-чіпи в одному ряду", () => {
    render(<DeckCard deck={deck} cards={[card(1)]} />);
    const forward = screen.getByRole("group", { name: t.directions.forward });
    const label = within(forward).getByText(t.directions.forward);
    const chips = within(forward).getByText(`${t.levels[1]} 1`).closest("span") as HTMLElement;
    expect(chips.className).toContain("py-0");
    expect(chips.parentElement).toBe(forward.lastElementChild);
    expect(label.parentElement).toBe(forward);
  });
});