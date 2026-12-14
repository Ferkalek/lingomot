import { expect, test, type Page } from "@playwright/test";
import { t } from "../lib/i18n";
import { createDeckWithWords, runSession, WORDS } from "./helpers";

test("колода → слова → сесії в обох напрямках → перезавантаження: дані на місці, напрямки незалежні", async ({ page }) => {
  const deckId = await createDeckWithWords(page, "Англійська");

  // Слова видно на сторінці колоди
  await page.goto(`/deck?id=${deckId}`);
  for (const [term, translation] of WORDS) {
    await expect(page.getByText(term, { exact: true }).first()).toBeVisible();
    await expect(page.getByText(translation, { exact: true }).first()).toBeVisible();
  }

  // Колода на головній
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Англійська", exact: true })).toBeVisible();

  await runSession(page, deckId, "forward", WORDS.length);
  await runSession(page, deckId, "reverse", WORDS.length);

  // Після перезавантаження обидва напрямки вже повторено (оцінка «Добре» збережена окремо для кожного)
  await page.reload();
  await page.goto(`/study?deck=${deckId}`);
  for (const direction of ["forward", "reverse"] as const) {
    await page.getByRole("radio", { name: t.directions[direction] }).click();
    await expect(page.getByText(t.study.setup.allDone.title)).toBeVisible();
  }
});

test("оцінка в одному напрямку не змінює інший", async ({ page }) => {
  const deckId = await createDeckWithWords(page, "Напрямки");
  await runSession(page, deckId, "forward", WORDS.length);

  await page.reload();
  await page.goto(`/study?deck=${deckId}`);
  await page.getByRole("radio", { name: t.directions.forward }).click();
  await expect(page.getByText(t.study.setup.allDone.title)).toBeVisible();
  await page.getByRole("radio", { name: t.directions.reverse }).click();
  await expect(page.getByText(t.study.setup.due.replace("{n}", String(WORDS.length)))).toBeVisible();
});

const rateGroup = (page: Page) => page.getByRole("group", { name: t.study.rateGroup });
const gradeButton = (page: Page, grade: 1 | 2 | 3 | 4) => rateGroup(page).getByRole("button", { name: new RegExp(`^${t.grades[grade]}`) });

async function startSession(page: Page, deckId: string): Promise<void> {
  await page.goto(`/study?deck=${deckId}`);
  await page.getByRole("button", { name: t.study.setup.start, exact: true }).click();
}

test("чотири кнопки оцінки з прогнозованими інтервалами; «Легко» → підсумок «Легко 1»", async ({ page }) => {
  const deckId = await createDeckWithWords(page, "Оцінки", [["run", "бігти"]]);
  await startSession(page, deckId);
  await page.getByRole("button", { name: t.study.check }).click();

  await expect(rateGroup(page).getByRole("button")).toHaveCount(4);
  // нове слово: «Не знаю» — одразу, «Важко» — 1 день
  await expect(gradeButton(page, 1)).toContainText(t.interval.now);
  await expect(gradeButton(page, 2)).toContainText(/\d/);

  await gradeButton(page, 4).click();
  await expect(page.getByText(t.study.sessionDone).first()).toBeVisible();
  await expect(page.getByText(`${t.grades[4]} 1`)).toBeVisible();
});

test("«Не знаю» лишає слово до повторення й після перезавантаження; «Добре» — прибирає", async ({ page }) => {
  const deckId = await createDeckWithWords(page, "Не знаю", [["run", "бігти"]]);
  await startSession(page, deckId);
  await page.getByRole("button", { name: t.study.check }).click();
  await gradeButton(page, 1).click();
  // картка повернулась у чергу тієї ж сесії
  await expect(page.getByText("0 / 1")).toBeVisible();

  await page.reload();
  await page.goto(`/study?deck=${deckId}`);
  await expect(page.getByText(t.study.setup.due.replace("{n}", "1"))).toBeVisible();

  await page.getByRole("button", { name: t.study.setup.start, exact: true }).click();
  await page.getByRole("button", { name: t.study.check }).click();
  await gradeButton(page, 3).click();
  await expect(page.getByText(t.study.sessionDone).first()).toBeVisible();

  await page.goto(`/study?deck=${deckId}`);
  await expect(page.getByText(t.study.setup.allDone.title)).toBeVisible();
});