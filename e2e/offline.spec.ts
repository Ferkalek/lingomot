import { expect, test } from "@playwright/test";
import { t } from "../lib/i18n";
import { addWords, createDeckWithWords, pickLanguage, runSession, waitForServiceWorker, WORDS } from "./helpers";

const SHEET_URL = "https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789/edit#gid=0";

test("без мережі: застосунок відкривається, працюють колоди, слова й тренування; імпорт з таблиці дає зрозумілу помилку", async ({ page, context }) => {
  const deckId = await createDeckWithWords(page, "Без мережі");
  await page.goto("/");
  await waitForServiceWorker(page);

  await context.setOffline(true);

  // Відкриття застосунку з кешу + індикатор в шапці
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Без мережі", exact: true })).toBeVisible();
  await expect(page.getByText(t.header.offline, { exact: true })).toBeVisible();

  // Сторінка колоди з параметром (та сама закешована оболонка)
  await page.goto(`/deck?id=${deckId}`);
  await expect(page.getByText(WORDS[0][0], { exact: true }).first()).toBeVisible();

  // Додавання слова й тренування без мережі
  await addWords(page, deckId, [["dog", "пес"]]);
  await runSession(page, deckId, "forward", WORDS.length + 1);

  // Імпорт з таблиці без мережі — зрозуміла помилка, а не збій
  await page.goto("/import");
  await page.getByLabel(t.importPage.sheet.urlLabel).fill(SHEET_URL);
  await page.getByRole("button", { name: t.importPage.sheet.load }).click();
  await expect(page.getByText(t.errors.import.offline)).toBeVisible();

  // Мережа повернулась: дані на місці
  await context.setOffline(false);
  await page.goto(`/deck?id=${deckId}`);
  await expect(page.getByText("dog", { exact: true }).first()).toBeVisible();
});

test("імпорт з тексту й порожня колода працюють без мережі", async ({ page, context }) => {
  await page.goto("/import");
  await waitForServiceWorker(page);
  await context.setOffline(true);

  await page.goto("/import");
  await page.getByRole("radio", { name: t.importPage.source.text }).click();
  await page.getByLabel(t.deckForm.titleLabel).fill("З тексту");
  await pickLanguage(page, "de");
  await page.getByLabel(t.importPage.text.label).fill("to run — бігти\nwell-known - відомий");
  await page.getByRole("button", { name: t.importPage.text.parse }).click();
  await expect(page.getByText("Розпізнано: 2")).toBeVisible();
  await page.getByRole("button", { name: t.importPage.confirm }).click();
  await page.waitForURL(/\/deck\?id=/);
  await expect(page.getByText("to run", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("well-known", { exact: true }).first()).toBeVisible();
});