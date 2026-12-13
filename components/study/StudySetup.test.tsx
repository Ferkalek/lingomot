import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Card, Deck } from "@/lib/domain/types";
import { t } from "@/lib/i18n";
import { StudySetup } from "./StudySetup";
import { emptyFsrsProgress, fromLegacyLevel } from "@/lib/domain/fsrs";

const iso = "2026-12-05T10:00:00.000Z";
const now = new Date("2026-12-05T12:00:00.000Z");
const decks: Deck[] = [
  { id: "a", title: "А", createdAt: iso, updatedAt: iso },
  { id: "b", title: "Б", createdAt: iso, updatedAt: iso },
];

function word(id: string, forward: Card["progress"]["forward"], reverse = emptyFsrsProgress()): Card {
  return { id, deckId: "a", term: id, translation: id, progress: { forward, reverse }, createdAt: iso, updatedAt: iso };
}
const fresh = emptyFsrsProgress();
const doneToday = fromLegacyLevel(3, iso, new Date(iso));

function setup(cards: Card[] | undefined, extra: Partial<React.ComponentProps<typeof StudySetup>> = {}) {
  const props = {
    decks,
    deckId: "a",
    onDeckChange: vi.fn(),
    direction: "forward" as const,
    onDirectionChange: vi.fn(),
    onStart: vi.fn(),
    cards,
    now,
    ...extra,
  };
  render(<StudySetup {...props} />);
  return props;
}

describe("StudySetup", () => {
  it("показує колоди й обидва напрямки", () => {
    setup([word("x", fresh)]);
    const options = Array.from((screen.getByLabelText(t.study.setup.deckLabel) as HTMLSelectElement).options).map((o) => o.textContent);
    expect(options).toEqual(["А", "Б"]);
    expect(screen.getByRole("radio", { name: t.directions.forward }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("radio", { name: t.directions.reverse }).getAttribute("aria-checked")).toBe("false");
  });

  it("є що повторювати: «До повторення: N» і «Почати» викликає onStart", () => {
    const props = setup([word("x", fresh), word("y", fresh), word("z", doneToday)]);
    expect(screen.getByText(t.study.setup.due.replace("{n}", "2"))).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: t.study.setup.start }));
    expect(props.onStart).toHaveBeenCalledTimes(1);
  });

  it("напрямки рахуються окремо", () => {
    setup([word("x", doneToday, fresh)], { direction: "reverse" });
    expect(screen.getByText(t.study.setup.due.replace("{n}", "1"))).toBeTruthy();
  });

  it("на сьогодні все повторено: сповіщення без кнопки «Почати»", () => {
    setup([word("x", doneToday)]);
    expect(screen.getByRole("status").textContent).toContain(t.study.setup.allDone.title);
    expect(screen.queryByRole("button", { name: t.study.setup.start })).toBeNull();
    expect(screen.queryByText(/До повторення/)).toBeNull();
  });

  it("колода без слів: сповіщення й посилання «Додати слово» на /add?deck=", () => {
    setup([]);
    expect(screen.getByRole("status").textContent).toContain(t.study.setup.emptyDeck.title);
    expect(screen.getByRole("link", { name: t.study.setup.emptyDeck.action }).getAttribute("href")).toBe("/add?deck=a");
    expect(screen.queryByRole("button", { name: t.study.setup.start })).toBeNull();
  });

  it("завантаження: «Почати» неактивна й не спрацьовує", () => {
    const props = setup(undefined);
    const button = screen.getByRole("button", { name: t.study.setup.start });
    expect(button.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(button);
    expect(props.onStart).not.toHaveBeenCalled();
  });

  it("зміна колоди й напрямку викликає обробники", () => {
    const props = setup([word("x", fresh)]);
    fireEvent.change(screen.getByLabelText(t.study.setup.deckLabel), { target: { value: "b" } });
    expect(props.onDeckChange).toHaveBeenCalledWith("b");
    fireEvent.click(screen.getByRole("radio", { name: t.directions.reverse }));
    expect(props.onDirectionChange).toHaveBeenCalledWith("reverse");
  });
});