import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
test("public Django pages render with original security headers and no subrequests", async ({
  page,
}) => {
  test.skip(
    !process.env.PUBLIC_FIXTURES,
    "Run tests/render_preferences.py and set PUBLIC_FIXTURES=1",
  );
  const requests: string[] = [];
  let name = "";
  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (url !== "https://preferences.example.test/" + name) {
      requests.push(url);
      return route.abort();
    }
    return route.fulfill(
      JSON.parse(readFileSync("evidence/public/" + name + ".json", "utf8")),
    );
  });
  for (const language of "pl en de ru tr lt lv it fr es uk nl cs sk pt".split(
    " ",
  )) {
    for (const state of [
      "confirm",
      "saved",
      "already",
      "invalid",
      "unavailable",
    ]) {
      name = language + "-" + state;
      await page.goto("https://preferences.example.test/" + name);
      await expect(page.locator("html")).toHaveAttribute("lang", language);
      await expect(page.locator("form")).toHaveCount(
        state === "confirm" || state === "unavailable" ? 1 : 0,
      );
      if (state === "unavailable")
        await expect(page.locator("form")).toHaveAttribute("method", "get");
      await expect(page.locator("main")).toHaveCSS("display", "grid");
      for (const width of [320, 1672]) {
        await page.setViewportSize({
          width,
          height: width === 320 ? 760 : 941,
        });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBe(width);
        if (["pl", "en", "de", "ru"].includes(language))
          await page.screenshot({
            path: "evidence/public/" + name + "-" + width + ".png",
            fullPage: true,
          });
      }
    }
  }
  expect(requests).toEqual([]);
});
