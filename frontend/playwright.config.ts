import { defineConfig } from "@playwright/test";
export default defineConfig({
  // These suites share one Django dev database; concurrency is driven inside each test.
  workers: 1,
  testDir: "./tests",
  testIgnore: "**/product.spec.ts",
  reporter: [["list"], ["html", { open: "never" }]],
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: "http://127.0.0.1:5173",
    headless: true,
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    },
  },
  webServer: {
    command: "npm run dev",
    url: "http://127.0.0.1:5173",
    reuseExistingServer: !process.env.CI,
  },
});
