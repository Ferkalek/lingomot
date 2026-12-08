import { expect, test } from "@playwright/test";
import { waitForServiceWorker } from "./helpers";

test("service worker встановлюється й керує сторінкою; manifest доступний", async ({ page, request }) => {
  await page.goto("/");
  await waitForServiceWorker(page);

  const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
  expect(new URL(scope).pathname).toBe("/");

  const manifest = await request.get("/manifest.webmanifest");
  expect(manifest.ok()).toBe(true);
  expect(await manifest.json()).toMatchObject({ name: "Lingomot", display: "standalone", start_url: "/" });
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/manifest.webmanifest");
});