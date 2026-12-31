import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  workers: 1,
  reporter: [["dot"], ["./variant-reporter.mjs"]],
  timeout: 180000,
  use: {
    baseURL: "http://127.0.0.1:4179",
    viewport: { width: 1672, height: 941 },
    launchOptions: { executablePath: process.env.CHROMIUM },
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4179",
    url: "http://127.0.0.1:4179",
    reuseExistingServer: false,
  },
});
