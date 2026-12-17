import "fake-indexeddb/auto";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { t } from "@/lib/i18n";
import { getRepository } from "@/lib/storage";
import type { Deck } from "@/lib/domain/types";
import { AddWordForm } from "./AddWordForm";

const repo = getRepository();
let decks: Deck[];

beforeEach(async () => {
  await repo.importAll({ version: 2, exportedAt: new Date().toISOString(), decks: [], cards: [], reviews: [] });
  decks = [await repo.createDeck({ title: "Англійська" }), await repo.createDeck({ title: "Польська" })];
});

const term = () => screen.getByLabelText(t.addPage.termLabel) as HTMLInputElement;
const translation = () => screen.getByLabelText(t.addPage.translationLabel) as HTMLInputElement;
const deckSelect = () => screen.getByLabelText(t.addPage.deckLabel) as HTMLSelectElement;
const submit = () => fireEvent.click(screen.getByRole("button", { name: t.addPage.submit }));
const fill = (a: string, b: string) => {
  fireEvent.change(term(), { target: { value: a } });
  fireEvent.change(translation(), { target: { value: b } });
};

describe("AddWordForm", () => {
  it("за замовчуванням — перша колода; повідомлення про успіх немає до збереження", () => {
    render(<AddWordForm decks={decks} />);
    expect(deckSelect().value).toBe(decks[0]!.id);
    expect(screen.queryByText(t.addPage.saved)).toBeNull();
  });

  it("показує кількість слів у колоді й оновлює її після збереження", async () => {
    render(<AddWordForm decks={decks} />);
    await waitFor(() => expect(screen.getByText(`${t.addPage.inDeck} 0 слів`)).toBeTruthy());
    fill("run", "бігти");
    submit();
    await waitFor(() => expect(screen.getByText(`${t.addPage.inDeck} 1 слово`)).toBeTruthy());
  });

  it("порожні поля → помилки біля полів лише після спроби, фокус на першому порожньому, слово не зберігається", async () => {
    render(<AddWordForm decks={decks} />);
    expect(screen.queryByText(t.addPage.required)).toBeNull();
    submit();
    expect(screen.getAllByText(t.addPage.required)).toHaveLength(2);
    expect(term().getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(term());
    expect(await repo.listCards(decks[0]!.id)).toHaveLength(0);

    fill("run", "   ");
    submit();
    expect(screen.getAllByText(t.addPage.required)).toHaveLength(1);
    expect(document.activeElement).toBe(translation());
    fireEvent.change(translation(), { target: { value: "бігти" } });
    expect(screen.queryByText(t.addPage.required)).toBeNull();
  });

  it("зберігає обрізане слово в обрану колоду, показує успіх, очищає форму й повертає фокус на слово", async () => {
    render(<AddWordForm decks={decks} />);
    fireEvent.change(deckSelect(), { target: { value: decks[1]!.id } });
    fill("  zjeść ", " з'їсти ");
    submit();
    await waitFor(() => expect(screen.getByText(t.addPage.saved)).toBeTruthy());
    expect(screen.getByRole("status").textContent).toContain(t.addPage.saved);
    expect(term().value).toBe("");
    expect(translation().value).toBe("");
    expect(document.activeElement).toBe(term());
    expect(deckSelect().value).toBe(decks[1]!.id); // колода лишається для наступного слова
    const saved = await repo.listCards(decks[1]!.id);
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ term: "zjeść", translation: "з'їсти" });
    expect(await repo.listCards(decks[0]!.id)).toHaveLength(0);
  });

  it("дубль слова дозволений без попередження", async () => {
    render(<AddWordForm decks={decks} />);
    fill("run", "бігти");
    submit();
    await waitFor(() => expect(screen.getByText(t.addPage.saved)).toBeTruthy());
    fill("run", "бігти");
    submit();
    await waitFor(async () => expect(await repo.listCards(decks[0]!.id)).toHaveLength(2));
  });

  it("повідомлення про успіх закривається кнопкою", async () => {
    render(<AddWordForm decks={decks} />);
    fill("a", "b");
    submit();
    await waitFor(() => expect(screen.getByText(t.addPage.saved)).toBeTruthy());
    fireEvent.click(screen.getByRole("button", { name: t.common.close }));
    expect(screen.queryByText(t.addPage.saved)).toBeNull();
  });

  it("повідомлення про успіх зникає саме (автозакриття)", async () => {
    render(<AddWordForm decks={decks} autoCloseMs={50} />);
    fill("a", "b");
    submit();
    await waitFor(() => expect(screen.getByText(t.addPage.saved)).toBeTruthy());
    await waitFor(() => expect(screen.queryByText(t.addPage.saved)).toBeNull());
  });

  it("колоду видалено після відкриття форми → помилка «не знайдено», успіху немає", async () => {
    render(<AddWordForm decks={decks} />);
    await repo.deleteDeck(decks[0]!.id);
    fill("a", "b");
    submit();
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain(t.errors.repository.not_found));
    expect(screen.queryByText(t.addPage.saved)).toBeNull();
  });

  it("обрана колода зникла зі списку → вибирається перша з наявних", () => {
    const { rerender } = render(<AddWordForm decks={decks} />);
    fireEvent.change(deckSelect(), { target: { value: decks[1]!.id } });
    rerender(<AddWordForm decks={[decks[0]!]} />);
    expect(deckSelect().value).toBe(decks[0]!.id);
  });

  it("initialDeckId передвибирає колоду; невідомий id → перша", () => {
    const { unmount } = render(<AddWordForm decks={decks} initialDeckId={decks[1]!.id} />);
    expect(deckSelect().value).toBe(decks[1]!.id);
    unmount();
    render(<AddWordForm decks={decks} initialDeckId="nope" />);
    expect(deckSelect().value).toBe(decks[0]!.id);
  });
});