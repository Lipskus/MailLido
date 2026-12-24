import config from "./playwright.config";
import { defineConfig } from "@playwright/test";
export default defineConfig({
  ...config,
  testIgnore: [],
  testMatch: "**/product.spec.ts",
  workers: 1,
});
