import "fake-indexeddb/auto";
import { act, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { t } from "@/lib/i18n";
import { getRepository } from "@/lib/storage";
import DecksPage from "./page";

const repo = getRepository();

beforeEach(async () => {
  await repo.importAll({ version: 2, exportedAt: new Date().toISOString(), decks: [], cards: [], reviews: [] });
});

describe("Колоди (головна)", () => {
  it("спершу завантаження, потім порожній стан із діями й трьома кроками", async () => {
    render(<DecksPage />);
    expect(screen.getByRole("status").textContent).toBe(t.common.loading);
    await waitFor(() => expect(screen.getByRole("heading", { name: t.decks.empty.title })).toBeTruthy());
    expect(screen.getByRole("heading", { level: 1, name: t.nav.decks })).toBeTruthy();
    expect(screen.getByRole("link", { name: t.decks.empty.action }).getAttribute("href")).toBe("/import");
    expect(screen.getAllByRole("listitem")).toHaveLength(t.decks.empty.steps.length);
    expect(screen.queryByRole("link", { name: t.decks.newDeck })).toBeNull();
  });

  it("є колоди → список і кнопка «Нова колода»; порожнього стану немає", async () => {
    const deck = await repo.createDeck({ title: "IT & Tech" });
    await repo.addCard({ deckId: deck.id, term: "run", translation: "бігти" });
    render(<DecksPage />);
    await waitFor(() => expect(screen.getByRole("heading", { name: "IT & Tech" })).toBeTruthy());
    await waitFor(() => expect(screen.getByText("1 слово")).toBeTruthy());
    expect(screen.getByRole("link", { name: t.decks.newDeck }).getAttribute("href")).toBe("/import");
    expect(screen.queryByRole("heading", { name: t.decks.empty.title })).toBeNull();
  });

  it("список оновлюється сам після створення колоди", async () => {
    render(<DecksPage />);
    await waitFor(() => expect(screen.getByRole("heading", { name: t.decks.empty.title })).toBeTruthy());
    await act(async () => {
      await repo.createDeck({ title: "Нова" });
    });
    await waitFor(() => expect(screen.getByRole("heading", { name: "Нова" })).toBeTruthy());
  });
});