import { emptyFsrsProgress } from "@/lib/domain/fsrs";
import "fake-indexeddb/auto";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { getRepository } from "@/lib/storage";
import DeckPage from "./page";

const nav = vi.hoisted(() => ({ params: new URLSearchParams(), push: vi.fn() }));
vi.mock("next/navigation", () => ({ useSearchParams: () => nav.params, useRouter: () => ({ push: nav.push }) }));

const repo = getRepository();

beforeEach(async () => {
  nav.params = new URLSearchParams();
  nav.push.mockClear();
  await repo.importAll({ version: 2, exportedAt: new Date().toISOString(), decks: [], cards: [], reviews: [] });
});

async function seed() {
  const deck = await repo.createDeck({ title: "IT & Tech", language: "en" });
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
    await waitFor(() => expect(screen.getByText("Англійська · 2 слова")).toBeTruthy());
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
    expect(saved.find((c) => c.term === "pear")?.progress.forward).toEqual(emptyFsrsProgress());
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

  describe("колода: перейменування, мова, видалення", () => {
    const editButton = () => screen.getByRole("button", { name: t.deckPage.editDeck });
    const deleteButton = () => screen.getByRole("button", { name: t.deckPage.deleteDeck });
    const titleField = () => screen.getByLabelText(t.deckForm.titleLabel) as HTMLInputElement;
    const languageField = () => screen.getByLabelText(t.deckForm.languageLabel) as HTMLSelectElement;
    const save = () => fireEvent.click(screen.getByRole("button", { name: t.deckPage.save }));

    it("редактор показує поточні значення; збереження оновлює заголовок і зберігає в сховищі", async () => {
      const deck = await seed();
      render(<DeckPage />);
      await waitFor(() => expect(screen.getByRole("list")).toBeTruthy());
      fireEvent.click(editButton());
      expect(titleField().value).toBe("IT & Tech");
      expect(languageField().value).toBe("en");
      expect(document.activeElement).toBe(titleField());
      fireEvent.change(titleField(), { target: { value: "  Words " } });
      fireEvent.change(languageField(), { target: { value: "pl" } });
      save();
      await waitFor(() => expect(screen.getByRole("heading", { level: 1, name: "Words" })).toBeTruthy());
      expect(screen.queryByLabelText(t.deckForm.titleLabel)).toBeNull();
      expect(await repo.getDeck(deck.id)).toMatchObject({ title: "Words", language: "pl" });
      await waitFor(() => expect(screen.getByText("Польська · 2 слова")).toBeTruthy());
    });

    it("мова обов'язкова: «Оберіть мову» → помилка біля поля, без збереження", async () => {
      const deck = await seed();
      render(<DeckPage />);
      await waitFor(() => expect(screen.getByRole("list")).toBeTruthy());
      fireEvent.click(editButton());
      fireEvent.change(languageField(), { target: { value: "" } });
      save();
      expect(screen.getByText(t.deckForm.languageRequired)).toBeTruthy();
      expect(languageField().getAttribute("aria-invalid")).toBe("true");
      expect((await repo.getDeck(deck.id))?.language).toBe("en");
      fireEvent.change(languageField(), { target: { value: "de" } });
      expect(screen.queryByText(t.deckForm.languageRequired)).toBeNull();
    });

    it("стара колода з довільним текстом мови: у списку «Оберіть мову», зберегти без вибору не можна", async () => {
      const old = await repo.createDeck({ title: "Стара", language: "клінгонська" });
      nav.params = new URLSearchParams({ id: old.id });
      render(<DeckPage />);
      await waitFor(() => expect(screen.getByText(/клінгонська/)).toBeTruthy());
      fireEvent.click(editButton());
      expect(languageField().value).toBe("");
      save();
      expect(screen.getByText(t.deckForm.languageRequired)).toBeTruthy();
      expect((await repo.getDeck(old.id))?.language).toBe("клінгонська");
    });

    it("слово має `lang` мови колоди", async () => {
      await seed();
      render(<DeckPage />);
      await waitFor(() => expect(screen.getByRole("list")).toBeTruthy());
      expect(screen.getByText("run").getAttribute("lang")).toBe("en");
      expect(screen.getByText("бігти").getAttribute("lang")).toBeNull();
    });

    it("порожня назва → помилка біля поля, без збереження", async () => {
      const deck = await seed();
      render(<DeckPage />);
      await waitFor(() => expect(screen.getByRole("list")).toBeTruthy());
      fireEvent.click(editButton());
      fireEvent.change(titleField(), { target: { value: "  " } });
      save();
      expect(screen.getByText(t.deckForm.titleRequired)).toBeTruthy();
      expect((await repo.getDeck(deck.id))?.title).toBe("IT & Tech");
    });

    it("назва, що вже є в іншої колоди → помилка біля поля; своя назва без змін — дозволена", async () => {
      await repo.createDeck({ title: "Words" });
      const deck = await seed();
      render(<DeckPage />);
      await waitFor(() => expect(screen.getByRole("list")).toBeTruthy());
      fireEvent.click(editButton());
      fireEvent.change(titleField(), { target: { value: "words" } });
      save();
      await waitFor(() => expect(screen.getByText(t.errors.repository.duplicate_title)).toBeTruthy());
      expect(titleField().getAttribute("aria-invalid")).toBe("true");
      fireEvent.change(titleField(), { target: { value: "IT & Tech" } });
      save();
      await waitFor(() => expect(screen.queryByLabelText(t.deckForm.titleLabel)).toBeNull());
      expect((await repo.getDeck(deck.id))?.title).toBe("IT & Tech");
    });

    it("скасування закриває редактор без змін", async () => {
      await seed();
      render(<DeckPage />);
      await waitFor(() => expect(screen.getByRole("list")).toBeTruthy());
      fireEvent.click(editButton());
      fireEvent.change(titleField(), { target: { value: "Інша" } });
      fireEvent.click(screen.getByRole("button", { name: t.common.cancel }));
      expect(screen.queryByLabelText(t.deckForm.titleLabel)).toBeNull();
      expect(screen.getByRole("heading", { level: 1, name: "IT & Tech" })).toBeTruthy();
    });

    it("видалення колоди: діалог з назвою й кількістю слів; скасування нічого не видаляє", async () => {
      const deck = await seed();
      render(<DeckPage />);
      await waitFor(() => expect(screen.getByRole("list")).toBeTruthy());
      fireEvent.click(deleteButton());
      const dialog = screen.getByRole("dialog");
      expect(within(dialog).getByRole("heading").textContent).toBe("Видалити колоду «IT & Tech»?");
      expect(dialog.textContent).toContain("Разом із нею буде видалено 2 слова.");
      expect(dialog.textContent).toContain(t.deckPage.delete.note);
      fireEvent.click(within(dialog).getByRole("button", { name: t.common.cancel }));
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(await repo.getDeck(deck.id)).toBeDefined();
      expect(nav.push).not.toHaveBeenCalled();
    });

    it("підтвердження видаляє колоду разом зі словами й веде на головну", async () => {
      const deck = await seed();
      const other = await repo.createDeck({ title: "Інша" });
      await repo.addCard({ deckId: other.id, term: "x", translation: "y" });
      render(<DeckPage />);
      await waitFor(() => expect(screen.getByRole("list")).toBeTruthy());
      fireEvent.click(deleteButton());
      fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: t.deckPage.deleteDeck }));
      await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/"));
      expect(await repo.getDeck(deck.id)).toBeUndefined();
      expect(await repo.listCards(deck.id)).toHaveLength(0);
      expect(await repo.listCards(other.id)).toHaveLength(1); // чужа колода не зачеплена
      expect(screen.queryByRole("heading", { name: t.deckPage.notFound.title })).toBeNull();
    });

    it("порожня колода: у діалозі «Колода порожня»", async () => {
      const deck = await repo.createDeck({ title: "Порожня" });
      nav.params = new URLSearchParams({ id: deck.id });
      render(<DeckPage />);
      await waitFor(() => expect(screen.getByRole("heading", { name: t.deckPage.empty.title })).toBeTruthy());
      fireEvent.click(deleteButton());
      expect(screen.getByRole("dialog").textContent).toContain(t.deckPage.delete.empty);
    });
  });
});