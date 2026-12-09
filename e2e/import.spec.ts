import { expect, test } from "@playwright/test";
import { t } from "../lib/i18n";
import { pickLanguage } from "./helpers";

// page.route не бачить запитів, які пройшли через service worker, тож тут він вимкнений
test.use({ serviceWorkers: "block" });

const SHEET_URL = "https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789/edit#gid=0";

test("Google Таблиця: завантаження → перегляд → підтвердження → колода зі словами", async ({ page }) => {
  await page.route("**/api/import-sheet", (route) =>
    route.fulfill({
      status: 200,
      contentType: "text/csv; charset=utf-8",
      body: "Слово,Переклад,Рівень\nrun,бігти,3\ncat,кіт\n",
    }),
  );
  await page.goto("/import");
  await page.getByLabel(t.deckForm.titleLabel).fill("З таблиці");
  await pickLanguage(page);
  await page.getByLabel(t.importPage.sheet.urlLabel).fill(SHEET_URL);
  await page.getByRole("button", { name: t.importPage.sheet.load }).click();

  await expect(page.getByText("Розпізнано: 2")).toBeVisible();
  await page.getByRole("button", { name: t.importPage.confirm }).click();
  await page.waitForURL(/\/deck\?id=/);
  await expect(page.getByText("run", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("кіт", { exact: true }).first()).toBeVisible();
});

test("закрита таблиця → зрозуміла помилка, колода не створюється", async ({ page }) => {
  await page.route("**/api/import-sheet", (route) => route.fulfill({ status: 403, json: { error: "not_public" } }));
  await page.goto("/import");
  await page.getByLabel(t.deckForm.titleLabel).fill("Закрита");
  await page.getByLabel(t.importPage.sheet.urlLabel).fill(SHEET_URL);
  await page.getByRole("button", { name: t.importPage.sheet.load }).click();

  await expect(page.getByText(t.errors.import.not_public)).toBeVisible();
  await expect(page).toHaveURL(/\/import$/);
});

test("текст: рядок без роздільника блокує підтвердження, поки його не виправлено", async ({ page }) => {
  await page.goto("/import");
  await page.getByRole("radio", { name: t.importPage.source.text }).click();
  await page.getByLabel(t.deckForm.titleLabel).fill("Фрази");
  await pickLanguage(page, "pl");
  await page.getByLabel(t.importPage.text.label).fill("to run — бігти\nпросто слово");
  await page.getByRole("button", { name: t.importPage.text.parse }).click();

  await expect(page.getByText("1 рядок потребує виправлення")).toBeVisible();
  await expect(page.getByRole("button", { name: t.importPage.confirm })).toHaveAttribute("aria-disabled", "true");

  await page.getByLabel("Переклад, 2").fill("просте слово");
  await expect(page.getByRole("button", { name: t.importPage.confirm })).not.toHaveAttribute("aria-disabled", "true");
  await page.getByRole("button", { name: t.importPage.confirm }).click();
  await page.waitForURL(/\/deck\?id=/);
  await expect(page.getByText("просто слово", { exact: true }).first()).toBeVisible();
});