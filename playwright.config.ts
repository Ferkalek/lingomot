import { defineConfig, devices } from "@playwright/test";

// E2E ганяються на production-збірці: service worker працює лише там (у dev він вимкнений).
// Окремий порт 3100, щоб випадково не потрапити на `next dev` (там немає офлайну).
const PORT = 3100;

export default defineConfig({
  testDir: "e2e",
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: `http://localhost:${PORT}` },
  webServer: {
    command: `npm run build -- --webpack && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
  projects: [{ name: "mobile", use: { ...devices["Pixel 7"], locale: "uk-UA" } }],
});
