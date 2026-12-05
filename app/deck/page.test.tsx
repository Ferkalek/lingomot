import "fake-indexeddb/auto";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { getRepository } from "@/lib/storage";
import DeckPage from "./page";

const nav = vi.hoisted(() => ({ params: new URLSearchParams() }));
vi.mock("next/navigation", () => ({ useSearchParams: () => nav.params }));

const repo = getRepository();

beforeEach(async () => {
  nav.params = new URLSearchParams();
  await repo.importAll({ version: 1, exportedAt: new Date().toISOString(), decks: [], cards: [] });
});

async function seed() {
  const deck = await repo.createDeck({ title: "IT & Tech", language: "англійська" });
  await repo.addCard({ deckId: deck.id, term: "run", translation: "бігти" });
  await repo.addCard({ deckId: deck.id, term: "apple", translation: "яблуко" });
  nav.params = new URLSearchParams({ id: deck.id });
  return deck;
}

describe("/deck", () => {
  it("завантаження → слова колоди, заголовок, мова й кількість, посилання", async () => {
    const deck = await seed();
    render(<DeckPage />);
    expect(screen.getByRole("status").textContent).toBe(t.common.loading);
    await waitFor(() => expect(screen.getByRole("heading", { level: 1, name: "IT & Tech" })).toBeTruthy());
    await waitFor(() => expect(screen.getByText("англійська · 2 слова")).toBeTruthy());
    expect(screen.getByRole("link", { name: t.deckPage.allDecks }).getAttribute("href")).toBe("/");
    expect(screen.getByRole("link", { name: t.deckPage.addWord }).getAttribute("href")).toBe(`/add?deck=${deck.id}`);
    expect(within(screen.getByRole("list")).getByText("яблуко")).toBeTruthy();
  });

  it("немає id або такої колоди → «Колоду не знайдено» з поверненням до списку", async () => {
    render(<DeckPage />);
    await waitFor(() => expect(screen.getByRole("heading", { name: t.deckPage.notFound.title })).toBeTruthy());
    expect(screen.getByRole("link", { name: t.deckPage.allDecks }).getAttribute("href")).toBe("/");
    nav.params = new URLSearchParams({ id: "nope" });
  });

  it("порожня колода → порожній стан із дією «Додати слово»", async () => {
    const deck = await repo.createDeck({ title: "Порожня" });
    nav.params = new URLSearchParams({ id: deck.id });
    render(<DeckPage />);
    await waitFor(() => expect(screen.getByRole("heading", { name: t.deckPage.empty.title })).toBeTruthy());
    expect(screen.getAllByRole("link", { name: t.deckPage.addWord })).toHaveLength(2);
  });

  it("редагування слова зберігається в сховищі й оновлює список", async () => {
    const deck = await seed();
    render(<DeckPage />);
    await waitFor(() => expect(screen.getByRole("list")).toBeTruthy());
    fireEvent.click(within(screen.getByRole("list")).getByRole("button", { name: `${t.wordActions.edit}: apple` }));
    fireEvent.change(screen.getByLabelText(t.word.termLabel), { target: { value: "pear" } });
    fireEvent.change(screen.getByLabelText(t.word.translationLabel), { target: { value: "груша" } });
    fireEvent.click(screen.getByRole("button", { name: t.word.save }));
    await waitFor(() => expect(within(screen.getByRole("list")).getByText("груша")).toBeTruthy());
    const saved = await repo.listCards(deck.id);
    expect(saved.map((c) => c.term).sort()).toEqual(["pear", "run"]);
    // прогрес не змінюється редагуванням
    expect(saved.find((c) => c.term === "pear")?.progress.forward.level).toBe(1);
  });

  it("видалення слова після підтвердження прибирає його зі сховища; решта лишається", async () => {
    const deck = await seed();
    render(<DeckPage />);
    await waitFor(() => expect(screen.getByRole("list")).toBeTruthy());
    fireEvent.click(within(screen.getByRole("list")).getByRole("button", { name: `${t.wordActions.delete}: run` }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: t.wordActions.delete }));
    await waitFor(() => expect(within(screen.getByRole("list")).queryByText("бігти")).toBeNull());
    expect((await repo.listCards(deck.id)).map((c) => c.term)).toEqual(["apple"]);
  });

  it("видалення останнього слова → порожній стан колоди", async () => {
    const deck = await repo.createDeck({ title: "Одне" });
    await repo.addCard({ deckId: deck.id, term: "a", translation: "b" });
    nav.params = new URLSearchParams({ id: deck.id });
    render(<DeckPage />);
    await waitFor(() => expect(screen.getByRole("list")).toBeTruthy());
    fireEvent.click(within(screen.getByRole("list")).getByRole("button", { name: `${t.wordActions.delete}: a` }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: t.wordActions.delete }));
    await waitFor(() => expect(screen.getByRole("heading", { name: t.deckPage.empty.title })).toBeTruthy());
  });
});