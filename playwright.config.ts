import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  webServer: { command: "npm run build && npm start", url: "http://localhost:3000", reuseExistingServer: true },
  projects: [{ name: "mobile", use: { ...devices["Pixel 7"] } }],
});
