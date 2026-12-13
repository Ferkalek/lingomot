import "fake-indexeddb/auto";
import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import type { Deck } from "@/lib/domain/types";
import { t } from "@/lib/i18n";
import { getRepository } from "@/lib/storage";
import { DeckList } from "./DeckList";

const repo = getRepository();

function deck(title: string, language?: string): Deck {
  return { id: `id-${title}`, title, language, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" };
}
const headings = () => screen.queryAllByRole("heading", { level: 2 }).map((h) => h.textContent);

beforeEach(async () => {
  await repo.importAll({ version: 2, exportedAt: new Date().toISOString(), decks: [], cards: [], reviews: [] });
});

describe("DeckList", () => {
  it("одна мова або без мови → плоский список без заголовків груп, за назвою", () => {
    render(<DeckList decks={[deck("Б", "англійська"), deck("А", "Англійська ")]} />);
    expect(headings()).toEqual(["А", "Б"]);
  });

  it("≥ 2 мов → групи із заголовками, «Без мови» останньою; колоди — h3", () => {
    render(<DeckList decks={[deck("Z"), deck("B", "польська"), deck("A", "англійська")]} />);
    expect(headings()).toEqual(["англійська", "польська", t.decks.noLanguage]);
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["A", "B", "Z"]);
  });

  it("підтягує кількість слів кожної колоди зі сховища", async () => {
    const saved = await repo.createDeck({ title: "Реальна" });
    await repo.addCard({ deckId: saved.id, term: "run", translation: "бігти" });
    render(<DeckList decks={[saved]} />);
    await waitFor(() => expect(screen.getByText("1 слово")).toBeTruthy());
  });

  it("коди мов: заголовки груп — назви мов (ADR-034), а не коди", () => {
    render(<DeckList decks={[deck("Б", "pl"), deck("А", "en")]} />);
    expect(headings()).toEqual(["Англійська", "Польська"]);
  });
});