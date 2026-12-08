import { expect, test } from "@playwright/test";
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