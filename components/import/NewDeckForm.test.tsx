import "fake-indexeddb/auto";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { getRepository } from "@/lib/storage";
import { NewDeckForm } from "./NewDeckForm";

const router = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const repo = getRepository();

beforeEach(async () => {
  router.push.mockClear();
  await repo.importAll({ version: 1, exportedAt: new Date().toISOString(), decks: [], cards: [] });
});

const title = () => screen.getByLabelText(t.importPage.titleLabel) as HTMLInputElement;
const language = () => screen.getByLabelText(t.importPage.languageLabel) as HTMLInputElement;
const submit = () => fireEvent.click(screen.getByRole("button", { name: t.importPage.submit }));

describe("NewDeckForm", () => {
  it("порожня назва → помилка біля поля, колода не створюється, помилка зникає при введенні", async () => {
    render(<NewDeckForm />);
    expect(screen.queryByText(t.importPage.titleRequired)).toBeNull(); // помилки немає до спроби
    submit();
    expect(screen.getByText(t.importPage.titleRequired)).toBeTruthy();
    expect(title().getAttribute("aria-invalid")).toBe("true");
    expect(await repo.listDecks()).toHaveLength(0);
    fireEvent.change(title(), { target: { value: "A" } });
    expect(screen.queryByText(t.importPage.titleRequired)).toBeNull();
  });

  it("назва з самих пробілів — теж порожня", () => {
    render(<NewDeckForm />);
    fireEvent.change(title(), { target: { value: "   " } });
    submit();
    expect(screen.getByText(t.importPage.titleRequired)).toBeTruthy();
  });

  it("створює колоду з обрізаною назвою й мовою та відкриває її", async () => {
    render(<NewDeckForm />);
    fireEvent.change(title(), { target: { value: "  IT & Tech " } });
    fireEvent.change(language(), { target: { value: " англійська " } });
    submit();
    await waitFor(() => expect(router.push).toHaveBeenCalled());
    const decks = await repo.listDecks();
    expect(decks).toHaveLength(1);
    expect(router.push).toHaveBeenCalledWith(`/deck?id=${decks[0]!.id}`);
    expect(decks[0]).toMatchObject({ title: "IT & Tech", language: "англійська" });
  });

  it("мова необов'язкова", async () => {
    render(<NewDeckForm />);
    fireEvent.change(title(), { target: { value: "Без мови" } });
    submit();
    await waitFor(() => expect(router.push).toHaveBeenCalled());
    expect((await repo.listDecks())[0]?.language).toBeUndefined();
  });

  it("дублікат назви (без урахування регістру) → помилка біля поля, без переходу", async () => {
    await repo.createDeck({ title: "Words" });
    render(<NewDeckForm />);
    fireEvent.change(title(), { target: { value: "words" } });
    submit();
    await waitFor(() => expect(screen.getByText(t.errors.repository.duplicate_title)).toBeTruthy());
    expect(title().getAttribute("aria-invalid")).toBe("true");
    expect(router.push).not.toHaveBeenCalled();
    expect(await repo.listDecks()).toHaveLength(1);
  });

  it("мова обмежена 40 символами", () => {
    render(<NewDeckForm />);
    expect(language().maxLength).toBe(40);
  });
});