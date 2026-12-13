import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Card } from "@/lib/domain/types";
import { t } from "@/lib/i18n";
import { RepositoryError } from "@/lib/storage/repository";
import { WordList } from "./WordList";
import { emptyFsrsProgress, fromLegacyLevel } from "@/lib/domain/fsrs";

const now = new Date(2026, 11, 4, 12);

function card(id: string, term: string, translation: string, forward = 1, shown: Date | null = null): Card {
  return {
    id,
    deckId: "d",
    term,
    translation,
    progress: {
      forward: fromLegacyLevel(forward as 1 | 2 | 3, shown ? shown.toISOString() : null, new Date(2026, 11, 4, 12)),
      reverse: emptyFsrsProgress(),
    },
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}

const cards = [card("b", "run", "бігти", 3, new Date(2026, 11, 1, 10)), card("a", "apple", "яблуко")];
const list = () => screen.getByRole("list");

function setup(overrides: Partial<Parameters<typeof WordList>[0]> = {}) {
  const onSave = vi.fn().mockResolvedValue(undefined);
  const onDelete = vi.fn().mockResolvedValue(undefined);
  render(<WordList cards={cards} now={now} onSave={onSave} onDelete={onDelete} {...overrides} />);
  return { onSave, onDelete };
}

describe("WordList", () => {
  it("слова за алфавітом; у рядку — рівні й дата показу для обох напрямків", () => {
    setup();
    const items = within(list()).getAllByRole("listitem");
    expect(items.map((li) => li.querySelector("p")?.textContent)).toEqual(["apple", "run"]);
    const run = items[1]!;
    expect(within(run).getByText(`${t.directions.forward}:`)).toBeTruthy();
    expect(within(run).getByText(`${t.directions.reverse}:`)).toBeTruthy();
    expect(within(run).getByText(t.levels[3])).toBeTruthy();
    expect(within(run).getByText("3 дні тому")).toBeTruthy();
    expect(within(run).getByText(t.shown.never)).toBeTruthy();
  });

  it("шапка стовпців (від 768 px) прихована від екранних читачів, підписи напрямків лишаються в рядках", () => {
    const { container } = render(<WordList cards={cards} now={now} onSave={vi.fn()} onDelete={vi.fn()} />);
    const header = container.querySelector('[aria-hidden="true"]') as HTMLElement;
    expect(header.textContent).toContain(t.deckPage.columns.term);
    expect(header.textContent).toContain(t.directions.reverse);
    expect(within(list()).getAllByText(`${t.directions.forward}:`)).toHaveLength(2);
  });

  it("редагування: поля з поточними значеннями, збереження обрізає пробіли й закриває редактор", async () => {
    const { onSave } = setup();
    fireEvent.click(within(list()).getByRole("button", { name: `${t.wordActions.edit}: apple` }));
    const term = screen.getByLabelText(t.word.termLabel) as HTMLInputElement;
    expect(term.value).toBe("apple");
    expect(document.activeElement).toBe(term);
    fireEvent.change(term, { target: { value: "  pear " } });
    fireEvent.click(screen.getByRole("button", { name: t.word.save }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(cards[1], "pear", "яблуко"));
    await waitFor(() => expect(screen.queryByLabelText(t.word.termLabel)).toBeNull());
  });

  it("порожнє поле → помилка біля поля, збереження не викликається", () => {
    const { onSave } = setup();
    fireEvent.click(within(list()).getByRole("button", { name: `${t.wordActions.edit}: apple` }));
    fireEvent.change(screen.getByLabelText(t.word.translationLabel), { target: { value: "  " } });
    fireEvent.click(screen.getByRole("button", { name: t.word.save }));
    expect(screen.getByText(t.word.required)).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText(t.word.translationLabel));
    expect(onSave).not.toHaveBeenCalled();
  });

  it("скасування закриває редактор без збереження", () => {
    const { onSave } = setup();
    fireEvent.click(within(list()).getByRole("button", { name: `${t.wordActions.edit}: apple` }));
    fireEvent.click(screen.getByRole("button", { name: t.common.cancel }));
    expect(screen.queryByLabelText(t.word.termLabel)).toBeNull();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("помилка збереження показується в редакторі, який лишається відкритим", async () => {
    setup({ onSave: vi.fn().mockRejectedValue(new RepositoryError("not_found")) });
    fireEvent.click(within(list()).getByRole("button", { name: `${t.wordActions.edit}: apple` }));
    fireEvent.click(screen.getByRole("button", { name: t.word.save }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain(t.errors.repository.not_found));
    expect(screen.getByLabelText(t.word.termLabel)).toBeTruthy();
  });

  it("редагується лише одне слово за раз, решта залишаються звичайними", () => {
    setup();
    fireEvent.click(within(list()).getByRole("button", { name: `${t.wordActions.edit}: apple` }));
    expect(screen.getAllByLabelText(t.word.termLabel)).toHaveLength(1);
    fireEvent.click(within(list()).getByRole("button", { name: `${t.wordActions.edit}: run` }));
    expect(screen.getAllByLabelText(t.word.termLabel)).toHaveLength(1);
    expect((screen.getByLabelText(t.word.termLabel) as HTMLInputElement).value).toBe("run");
  });

  it("видалення: діалог підтвердження з назвою слова; скасування нічого не видаляє", () => {
    const { onDelete } = setup();
    fireEvent.click(within(list()).getByRole("button", { name: `${t.wordActions.delete}: run` }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: t.wordActions.deleteTitle })).toBeTruthy();
    expect(dialog.textContent).toContain("«run»");
    fireEvent.click(within(dialog).getByRole("button", { name: t.common.cancel }));
    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("підтвердження викликає onDelete для цього слова", async () => {
    const { onDelete } = setup();
    fireEvent.click(within(list()).getByRole("button", { name: `${t.wordActions.delete}: run` }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: t.wordActions.delete }));
    await waitFor(() => expect(onDelete).toHaveBeenCalledWith(cards[0]));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("помилка видалення показується над списком", async () => {
    setup({ onDelete: vi.fn().mockRejectedValue(new Error("boom")) });
    fireEvent.click(within(list()).getByRole("button", { name: `${t.wordActions.delete}: run` }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: t.wordActions.delete }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain(t.errors.generic));
  });
});