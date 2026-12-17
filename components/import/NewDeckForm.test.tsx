import { emptyFsrsProgress, levelOf } from "@/lib/domain/fsrs";
import "fake-indexeddb/auto";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { getRepository } from "@/lib/storage";
import { NewDeckForm } from "./NewDeckForm";

const router = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const repo = getRepository();
const ID = "1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789";
const SHEET_URL = `https://docs.google.com/spreadsheets/d/${ID}/edit#gid=0`;

beforeEach(async () => {
  router.push.mockClear();
  await repo.importAll({ version: 2, exportedAt: new Date().toISOString(), decks: [], cards: [], reviews: [] });
});
afterEach(() => vi.unstubAllGlobals());

const title = () => screen.getByLabelText(t.deckForm.titleLabel) as HTMLInputElement;
const language = () => screen.getByLabelText(t.deckForm.languageLabel) as HTMLSelectElement;
const pickLanguage = (code: string) => fireEvent.change(language(), { target: { value: code } });
const url = () => screen.getByLabelText(t.importPage.sheet.urlLabel) as HTMLInputElement;
const textarea = () => screen.getByLabelText(t.importPage.text.label) as HTMLTextAreaElement;
const button = (name: string) => screen.getByRole("button", { name });
const pickSource = (name: string) => fireEvent.click(screen.getByRole("radio", { name }));
const type = (el: HTMLElement, value: string) => fireEvent.change(el, { target: { value } });

function stubCsv(body: string) {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(body, { status: 200, headers: { "Content-Type": "text/csv" } })));
}
function stubError(code: string, status: number) {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ error: code }, { status })));
}

describe("NewDeckForm: порожня колода", () => {
  beforeEach(() => {
    render(<NewDeckForm />);
    pickSource(t.importPage.source.empty);
  });

  it("порожня назва → помилка біля поля, колода не створюється, помилка зникає при введенні", async () => {
    expect(screen.queryByText(t.deckForm.titleRequired)).toBeNull(); // помилки немає до спроби
    fireEvent.click(button(t.importPage.submit));
    expect(screen.getByText(t.deckForm.titleRequired)).toBeTruthy();
    expect(title().getAttribute("aria-invalid")).toBe("true");
    expect(await repo.listDecks()).toHaveLength(0);
    type(title(), "A");
    expect(screen.queryByText(t.deckForm.titleRequired)).toBeNull();
  });

  it("назва з самих пробілів — теж порожня", () => {
    type(title(), "   ");
    fireEvent.click(button(t.importPage.submit));
    expect(screen.getByText(t.deckForm.titleRequired)).toBeTruthy();
  });

  it("створює колоду з обрізаною назвою й мовою та відкриває її", async () => {
    type(title(), "  IT & Tech ");
    pickLanguage("en");
    fireEvent.click(button(t.importPage.submit));
    await waitFor(() => expect(router.push).toHaveBeenCalled());
    const decks = await repo.listDecks();
    expect(decks).toHaveLength(1);
    expect(router.push).toHaveBeenCalledWith(`/deck?id=${decks[0]!.id}`);
    expect(decks[0]).toMatchObject({ title: "IT & Tech", language: "en" });
  });

  it("мова обов'язкова: без вибору — помилка біля поля, колода не створюється; помилка зникає при виборі", async () => {
    type(title(), "Без мови");
    expect(screen.queryByText(t.deckForm.languageRequired)).toBeNull(); // помилки немає до спроби
    fireEvent.click(button(t.importPage.submit));
    expect(screen.getByText(t.deckForm.languageRequired)).toBeTruthy();
    expect(language().getAttribute("aria-invalid")).toBe("true");
    expect(title().getAttribute("aria-invalid")).toBeNull();
    expect(await repo.listDecks()).toHaveLength(0);
    pickLanguage("pl");
    expect(screen.queryByText(t.deckForm.languageRequired)).toBeNull();
  });

  it("порожні назва й мова — обидві помилки одразу", () => {
    fireEvent.click(button(t.importPage.submit));
    expect(screen.getByText(t.deckForm.titleRequired)).toBeTruthy();
    expect(screen.getByText(t.deckForm.languageRequired)).toBeTruthy();
  });

  it("список мов: плейсхолдер + коди; підпис містить назву й код", () => {
    const options = Array.from(language().options);
    expect(options[0]?.value).toBe("");
    expect(options[0]?.textContent).toBe(t.deckForm.languagePlaceholder);
    expect(options.find((o) => o.value === "en")?.textContent).toBe("Англійська (en)");
    expect(options.length).toBeGreaterThan(20);
  });

  it("дублікат назви (без урахування регістру) → помилка біля поля, без переходу", async () => {
    await repo.createDeck({ title: "Words" });
    type(title(), "words");
    pickLanguage("en");
    fireEvent.click(button(t.importPage.submit));
    await waitFor(() => expect(screen.getByText(t.errors.repository.duplicate_title)).toBeTruthy());
    expect(title().getAttribute("aria-invalid")).toBe("true");
    expect(router.push).not.toHaveBeenCalled();
    expect(await repo.listDecks()).toHaveLength(1);
  });

});

describe("NewDeckForm: джерела", () => {
  it("за замовчуванням — Google Таблиця; перемикач показує поля потрібного джерела", () => {
    render(<NewDeckForm />);
    expect(url()).toBeTruthy();
    expect(screen.queryByLabelText(t.importPage.text.label)).toBeNull();
    expect(button(t.importPage.sheet.load).className).toContain("bg-primary");
    pickSource(t.importPage.source.text);
    expect(textarea()).toBeTruthy();
    expect(screen.queryByLabelText(t.importPage.sheet.urlLabel)).toBeNull();
    expect(button(t.importPage.text.parse).className).toContain("bg-primary");
    pickSource(t.importPage.source.empty);
    expect(button(t.importPage.submit)).toBeTruthy();
  });
});

describe("NewDeckForm: Google Таблиця", () => {
  it("невалідне посилання → помилка біля поля, без запиту", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    render(<NewDeckForm />);
    type(url(), "нісенітниця");
    fireEvent.click(button(t.importPage.sheet.load));
    await waitFor(() => expect(screen.getByText(t.errors.import.invalid_url)).toBeTruthy());
    expect(url().getAttribute("aria-invalid")).toBe("true");
    expect(f).not.toHaveBeenCalled();
    type(url(), "x");
    expect(screen.queryByText(t.errors.import.invalid_url)).toBeNull();
  });

  it("порожнє посилання — теж помилка біля поля", async () => {
    render(<NewDeckForm />);
    fireEvent.click(button(t.importPage.sheet.load));
    await waitFor(() => expect(screen.getByText(t.errors.import.invalid_url)).toBeTruthy());
  });

  it("закрита таблиця → сповіщення про помилку, перегляду немає", async () => {
    stubError("not_public", 403);
    render(<NewDeckForm />);
    type(url(), SHEET_URL);
    fireEvent.click(button(t.importPage.sheet.load));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain(t.errors.import.not_public));
    expect(screen.queryByText(t.importPage.preview.title)).toBeNull();
  });

  it("порожня таблиця → «У таблиці немає слів»", async () => {
    stubCsv("Слово,Переклад\n");
    render(<NewDeckForm />);
    type(url(), SHEET_URL);
    fireEvent.click(button(t.importPage.sheet.load));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain(t.errors.import.empty));
  });

  it("немає мережі → «Для імпорту потрібен інтернет»", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("Failed to fetch"); }));
    render(<NewDeckForm />);
    type(url(), SHEET_URL);
    fireEvent.click(button(t.importPage.sheet.load));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain(t.errors.import.offline));
  });

  it("успіх: перегляд, лічильники виправлень, primary «Підтвердити», «Завантажити» стає secondary; колода зі словами й рівнями", async () => {
    stubCsv("Слово,Переклад,Рівень,Дата\nrun,бігти,3,05.03.2026\ncat,кіт,9,не дата\n,порожнє\n");
    render(<NewDeckForm />);
    type(title(), "Англійська");
    pickLanguage("en");
    type(url(), SHEET_URL);
    fireEvent.click(button(t.importPage.sheet.load));
    await waitFor(() => expect(screen.getByText("Розпізнано: 2")).toBeTruthy());
    expect(document.activeElement).toBe(screen.getByRole("heading", { name: t.importPage.preview.title }));
    expect(screen.getByText("Пропущено рядків без слова або перекладу: 1")).toBeTruthy();
    expect(screen.getByText("Рівень замінено на 1: 1")).toBeTruthy();
    expect(screen.getByText("Дату не розпізнано: 1")).toBeTruthy();
    expect(button(t.importPage.confirm).className).toContain("bg-primary");
    expect(t.importPage.confirm).toBe("Зберегти");
    expect(screen.queryByRole("button", { name: t.importPage.sheet.load })).toBeNull(); // над списком слів кнопки «Завантажити» вже немає

    fireEvent.click(button(t.importPage.confirm));
    await waitFor(() => expect(router.push).toHaveBeenCalled());
    const [deck] = await repo.listDecks();
    const cards = (await repo.listCards(deck!.id)).sort((a, b) => a.term.localeCompare(b.term));
    expect(cards.map((c) => [c.term, c.translation, levelOf(c.progress.forward)])).toEqual([["cat", "кіт", 1], ["run", "бігти", 3]]);
    expect(cards[1]!.progress.forward.lastShownAt).not.toBeNull();
    expect(cards[0]!.progress.forward.lastShownAt).toBeNull();
    expect(cards[1]!.progress.reverse).toEqual(emptyFsrsProgress());
    expect(router.push).toHaveBeenCalledWith(`/deck?id=${deck!.id}`);
  });

  it("зміна посилання скидає перегляд, і «Завантажити» повертається", async () => {
    stubCsv("a,б\n");
    render(<NewDeckForm />);
    type(url(), SHEET_URL);
    fireEvent.click(button(t.importPage.sheet.load));
    await waitFor(() => expect(screen.getByText("Розпізнано: 1")).toBeTruthy());
    type(url(), SHEET_URL + "&x=1");
    expect(screen.queryByText("Розпізнано: 1")).toBeNull();
    expect(screen.queryByRole("button", { name: t.importPage.confirm })).toBeNull();
    stubCsv("a,б\nc,д\ne,ж\n");
    fireEvent.click(button(t.importPage.sheet.load));
    await waitFor(() => expect(screen.getByText("Розпізнано: 3")).toBeTruthy());
  });

  it("Enter у полі після розбору нічого не робить (збереження — лише кнопкою)", async () => {
    stubCsv("a,б\n");
    render(<NewDeckForm />);
    type(title(), "T");
    pickLanguage("en");
    type(url(), SHEET_URL);
    fireEvent.click(button(t.importPage.sheet.load));
    await waitFor(() => expect(screen.getByText("Розпізнано: 1")).toBeTruthy());
    fireEvent.submit(title().closest("form") as HTMLFormElement);
    expect(await repo.listDecks()).toHaveLength(0);
    expect(router.push).not.toHaveBeenCalled();
  });
});

describe("NewDeckForm: текст", () => {
  beforeEach(() => {
    render(<NewDeckForm />);
    pickSource(t.importPage.source.text);
  });

  it("порожній текст → помилка біля поля", () => {
    fireEvent.click(button(t.importPage.text.parse));
    expect(screen.getByText(t.importPage.text.empty)).toBeTruthy();
    expect(textarea().getAttribute("aria-invalid")).toBe("true");
  });

  it("рядок без роздільника блокує підтвердження, поки його не виправлено або не видалено", async () => {
    type(title(), "Фрази");
    pickLanguage("pl");
    type(textarea(), "to run — бігти\nпросто слово");
    fireEvent.click(button(t.importPage.text.parse));
    expect(screen.queryByRole("button", { name: t.importPage.text.parse })).toBeNull();
    expect(screen.getByText("Розпізнано: 2")).toBeTruthy();
    expect(screen.getByText("1 рядок потребує виправлення")).toBeTruthy();

    const confirm = button(t.importPage.confirm);
    expect(confirm.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(confirm);
    expect(await repo.listDecks()).toHaveLength(0);

    type(screen.getByLabelText("Переклад, 2"), "просте слово");
    expect(button(t.importPage.confirm).getAttribute("aria-disabled")).toBeNull();
    fireEvent.click(button(t.importPage.confirm));
    await waitFor(() => expect(router.push).toHaveBeenCalled());
    const [deck] = await repo.listDecks();
    expect((await repo.listCards(deck!.id)).map((c) => c.term).sort()).toEqual(["to run", "просто слово"]);
  });

  it("видалений рядок не потрапляє в колоду", async () => {
    type(title(), "Фрази");
    pickLanguage("pl");
    type(textarea(), "a — б\nc — д");
    fireEvent.click(button(t.importPage.text.parse));
    fireEvent.click(screen.getByRole("button", { name: "Видалити рядок 1" }));
    fireEvent.click(button(t.importPage.confirm));
    await waitFor(() => expect(router.push).toHaveBeenCalled());
    const [deck] = await repo.listDecks();
    expect((await repo.listCards(deck!.id)).map((c) => c.term)).toEqual(["c"]);
  });

  it("усі рядки видалено → підтвердження неактивне", () => {
    type(title(), "Фрази");
    pickLanguage("pl");
    type(textarea(), "a — б");
    fireEvent.click(button(t.importPage.text.parse));
    fireEvent.click(screen.getByRole("button", { name: "Видалити рядок 1" }));
    expect(button(t.importPage.confirm).getAttribute("aria-disabled")).toBe("true");
  });

  it("підтвердження без назви → помилка біля поля назви, колода не створюється", async () => {
    type(textarea(), "a — б");
    fireEvent.click(button(t.importPage.text.parse));
    fireEvent.click(button(t.importPage.confirm));
    expect(screen.getByText(t.deckForm.titleRequired)).toBeTruthy();
    expect(await repo.listDecks()).toHaveLength(0);
  });

  it("дублікат назви при підтвердженні → помилка біля поля, перегляд лишається", async () => {
    await repo.createDeck({ title: "Words" });
    type(title(), "words");
    pickLanguage("en");
    type(textarea(), "a — б");
    fireEvent.click(button(t.importPage.text.parse));
    fireEvent.click(button(t.importPage.confirm));
    await waitFor(() => expect(screen.getByText(t.errors.repository.duplicate_title)).toBeTruthy());
    expect(screen.getByText("Розпізнано: 1")).toBeTruthy();
    expect(router.push).not.toHaveBeenCalled();
  });

  it("зміна джерела прибирає перегляд", () => {
    type(textarea(), "a — б");
    fireEvent.click(button(t.importPage.text.parse));
    expect(screen.getByText("Розпізнано: 1")).toBeTruthy();
    pickSource(t.importPage.source.sheet);
    expect(screen.queryByText("Розпізнано: 1")).toBeNull();
    pickSource(t.importPage.source.text);
    expect(screen.queryByText("Розпізнано: 1")).toBeNull();
  });
});