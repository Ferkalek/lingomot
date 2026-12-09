import { expect, type Page } from "@playwright/test";
import { t } from "../lib/i18n";

export type WordPair = readonly [term: string, translation: string];

export const WORDS: readonly WordPair[] = [
  ["run", "бігти"],
  ["cat", "кіт"],
];

/** Обирає мову слів колоди (обов'язкове поле, ADR-034). */
export async function pickLanguage(page: Page, code = "en"): Promise<void> {
  await page.getByLabel(t.deckForm.languageLabel).selectOption(code);
}

/** Створює порожню колоду через `/import` і повертає її id. */
export async function createDeck(page: Page, title: string): Promise<string> {
  await page.goto("/import");
  await page.getByRole("radio", { name: t.importPage.source.empty }).click();
  await page.getByLabel(t.deckForm.titleLabel).fill(title);
  await pickLanguage(page);
  await page.getByRole("button", { name: t.importPage.submit }).click();
  await page.waitForURL(/\/deck\?id=/);
  const id = new URL(page.url()).searchParams.get("id");
  if (!id) throw new Error("Після створення колоди в адресі немає id");
  return id;
}

/** Додає слова через `/add?deck=<id>` (швидке додавання: форма очищується після кожного збереження). */
export async function addWords(page: Page, deckId: string, words: readonly WordPair[]): Promise<void> {
  await page.goto(`/add?deck=${deckId}`);
  const term = page.getByLabel(t.addPage.termLabel);
  const translation = page.getByLabel(t.addPage.translationLabel);
  for (const [word, meaning] of words) {
    await term.fill(word);
    await translation.fill(meaning);
    await page.getByRole("button", { name: t.addPage.submit }).click();
    await expect(page.getByText(t.addPage.saved).first()).toBeVisible();
    await expect(term).toHaveValue("");
  }
}

export async function createDeckWithWords(page: Page, title: string, words: readonly WordPair[] = WORDS): Promise<string> {
  const id = await createDeck(page, title);
  await addWords(page, id, words);
  return id;
}

/** Проходить сесію до підсумку: кожне слово → «Перевірити» → «Добре». */
export async function runSession(page: Page, deckId: string, direction: "forward" | "reverse", words: number): Promise<void> {
  await page.goto(`/study?deck=${deckId}`);
  await page.getByRole("radio", { name: t.directions[direction] }).click();
  await page.getByRole("button", { name: t.study.setup.start, exact: true }).click();
  for (let i = 0; i < words; i++) {
    await page.getByRole("button", { name: t.study.check }).click();
    await page.getByRole("group", { name: t.study.rateGroup }).getByRole("button", { name: /^Добре/ }).click();
  }
  await expect(page.getByText(t.study.sessionDone).first()).toBeVisible();
}

/** Чекає, поки service worker встановиться (precache) й почне керувати сторінкою. */
export async function waitForServiceWorker(page: Page): Promise<void> {
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
}