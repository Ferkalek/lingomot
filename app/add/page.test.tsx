import "fake-indexeddb/auto";
import { act, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { getRepository } from "@/lib/storage";
import AddPage from "./page";

const nav = vi.hoisted(() => ({ params: new URLSearchParams() }));
vi.mock("next/navigation", () => ({ useSearchParams: () => nav.params }));

const repo = getRepository();

beforeEach(async () => {
  nav.params = new URLSearchParams();
  await repo.importAll({ version: 2, exportedAt: new Date().toISOString(), decks: [], cards: [], reviews: [] });
});

describe("/add", () => {
  it("завантаження → «спершу створіть колоду» з дією на /import", async () => {
    render(<AddPage />);
    expect(screen.getByRole("status").textContent).toBe(t.common.loading);
    await waitFor(() => expect(screen.getByRole("heading", { name: t.addPage.noDecks.title })).toBeTruthy());
    expect(screen.getByRole("heading", { level: 1, name: t.addPage.title })).toBeTruthy();
    expect(screen.getByRole("link", { name: t.decks.empty.action }).getAttribute("href")).toBe("/import");
    expect(screen.queryByLabelText(t.addPage.termLabel)).toBeNull();
  });

  it("є колоди → форма з колодами за назвою", async () => {
    await repo.createDeck({ title: "Б" });
    await repo.createDeck({ title: "А" });
    render(<AddPage />);
    await waitFor(() => expect(screen.getByLabelText(t.addPage.termLabel)).toBeTruthy());
    const options = Array.from((screen.getByLabelText(t.addPage.deckLabel) as HTMLSelectElement).options).map((o) => o.textContent);
    expect(options).toEqual(["А", "Б"]);
  });

  it("порожній стан замінюється формою, коли з'являється колода", async () => {
    render(<AddPage />);
    await waitFor(() => expect(screen.getByRole("heading", { name: t.addPage.noDecks.title })).toBeTruthy());
    await act(async () => {
      await repo.createDeck({ title: "Нова" });
    });
    await waitFor(() => expect(screen.getByLabelText(t.addPage.termLabel)).toBeTruthy());
  });

  it("?deck=<id> передвибирає колоду", async () => {
    await repo.createDeck({ title: "А" });
    const second = await repo.createDeck({ title: "Б" });
    nav.params = new URLSearchParams({ deck: second.id });
    render(<AddPage />);
    await waitFor(() => expect(screen.getByLabelText(t.addPage.termLabel)).toBeTruthy());
    expect((screen.getByLabelText(t.addPage.deckLabel) as HTMLSelectElement).value).toBe(second.id);
  });
});