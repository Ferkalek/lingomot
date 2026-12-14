import { emptyFsrsProgress, levelOf } from "@/lib/domain/fsrs";
import "fake-indexeddb/auto";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { getRepository } from "@/lib/storage";
import { readStudyPrefs, STUDY_PREFS_KEY } from "@/lib/storage/study-prefs";
import StudyPage from "./page";

const nav = vi.hoisted(() => ({ params: new URLSearchParams() }));
vi.mock("next/navigation", () => ({ useSearchParams: () => nav.params }));

const repo = getRepository();
const due = (n: number) => t.study.setup.due.replace("{n}", String(n));

beforeEach(async () => {
  nav.params = new URLSearchParams();
  window.localStorage.removeItem(STUDY_PREFS_KEY);
  await repo.importAll({ version: 2, exportedAt: new Date().toISOString(), decks: [], cards: [], reviews: [] });
});

async function deckWith(title: string, words: Array<[string, string]>) {
  const deck = await repo.createDeck({ title });
  const cards = [];
  for (const [term, translation] of words) cards.push(await repo.addCard({ deckId: deck.id, term, translation }));
  return { deck, cards };
}

describe("/study", () => {
  it("завантаження → «Спершу створіть колоду» з дією на /import", async () => {
    render(<StudyPage />);
    expect(screen.getByRole("status").textContent).toBe(t.common.loading);
    await waitFor(() => expect(screen.getByRole("heading", { name: t.study.setup.noDecks.title })).toBeTruthy());
    expect(screen.getByRole("heading", { level: 1, name: t.study.pageTitle })).toBeTruthy();
    expect(screen.getByRole("link", { name: t.decks.empty.action }).getAttribute("href")).toBe("/import");
  });

  it("за замовчуванням перша колода за назвою; рахує «до повторення»", async () => {
    await deckWith("Б", [["b", "б"]]);
    await deckWith("А", [["a1", "а1"], ["a2", "а2"]]);
    render(<StudyPage />);
    await waitFor(() => expect(screen.getByText(due(2))).toBeTruthy());
    expect((screen.getByLabelText(t.study.setup.deckLabel) as HTMLSelectElement).value).toBe((await repo.listDecks()).find((d) => d.title === "А")?.id);
  });

  it("?deck= передвибирає колоду", async () => {
    await deckWith("А", [["a", "а"]]);
    const { deck } = await deckWith("Б", [["b1", "б1"], ["b2", "б2"], ["b3", "б3"]]);
    nav.params = new URLSearchParams({ deck: deck.id });
    render(<StudyPage />);
    await waitFor(() => expect(screen.getByText(due(3))).toBeTruthy());
  });

  it("без ?deck= береться остання колода й напрямок із lf.study", async () => {
    await deckWith("А", [["a", "а"]]);
    const { deck, cards } = await deckWith("Б", [["b", "б"]]);
    await repo.rateCard(cards[0]!.id, "forward", 3, new Date());
    window.localStorage.setItem(STUDY_PREFS_KEY, JSON.stringify({ deckId: deck.id, direction: "reverse" }));
    render(<StudyPage />);
    await waitFor(() => expect(screen.getByText(due(1))).toBeTruthy());
    expect(screen.getByRole("radio", { name: t.directions.reverse }).getAttribute("aria-checked")).toBe("true");
  });

  it("невідома колода в налаштуваннях → перша за назвою", async () => {
    await deckWith("А", [["a", "а"]]);
    window.localStorage.setItem(STUDY_PREFS_KEY, JSON.stringify({ deckId: "gone", direction: "forward" }));
    render(<StudyPage />);
    await waitFor(() => expect(screen.getByText(due(1))).toBeTruthy());
  });

  it("зміна напрямку перераховує N і запам'ятовується", async () => {
    const { deck, cards } = await deckWith("А", [["a", "а"]]);
    await repo.rateCard(cards[0]!.id, "forward", 3, new Date());
    render(<StudyPage />);
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain(t.study.setup.allDone.title));
    fireEvent.click(screen.getByRole("radio", { name: t.directions.reverse }));
    await waitFor(() => expect(screen.getByText(due(1))).toBeTruthy());
    expect(readStudyPrefs()).toEqual({ deckId: deck.id, direction: "reverse" });
  });

  it("порожня колода → «У колоді ще немає слів»", async () => {
    await repo.createDeck({ title: "А" });
    render(<StudyPage />);
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain(t.study.setup.emptyDeck.title));
  });

  it("сесія: «Почати» → перевірка → оцінка зберігається окремо для напрямку → «Вийти» → «все повторено»", async () => {
    const { deck, cards } = await deckWith("А", [["a", "а"]]);
    render(<StudyPage />);
    await waitFor(() => expect(screen.getByText(due(1))).toBeTruthy());
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: t.study.setup.start }));
    });
    expect(screen.getByRole("heading", { level: 1, name: "А" })).toBeTruthy();
    expect(readStudyPrefs()).toEqual({ deckId: deck.id, direction: "forward" });
    expect(screen.getByText("0 / 1")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: t.study.check }));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${t.grades[3]}`) }));
    });
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain(t.study.sessionDone));

    const saved = (await repo.listCards(deck.id)).find((c) => c.id === cards[0]!.id)!;
    expect(levelOf(saved.progress.forward)).toBe(2);
    expect(saved.progress.forward.state).toBe("review");
    expect(saved.progress.forward.lastShownAt).not.toBeNull();
    expect(saved.progress.reverse).toEqual(emptyFsrsProgress());

    fireEvent.click(screen.getAllByRole("button", { name: t.study.exit })[0]!);
    expect(screen.getByRole("heading", { level: 1, name: t.study.pageTitle })).toBeTruthy();
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain(t.study.setup.allDone.title));
  });
});