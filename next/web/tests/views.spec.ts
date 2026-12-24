import { test, expect } from "@playwright/test";
import { routes } from "../src/data";
import { mkdirSync, writeFileSync } from "node:fs";
test("60 direct routes: desktop and phone, no page overflow or external calls", async ({
  page,
}) => {
  test.setTimeout(480000);
  const errors: string[] = [];
  const dir = "evidence";
  mkdirSync(dir, { recursive: true });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/*", (r) => {
    if (new URL(r.request().url()).hostname !== "127.0.0.1") {
      errors.push(r.request().url());
      return r.abort();
    }
    return r.continue();
  });
  expect(new Set(routes).size).toBe(60);
  const info = [];
  for (const [i, r] of routes.entries()) {
    const id = String(i + 1).padStart(2, "0");
    await page.setViewportSize(
      i === 25 ? { width: 390, height: 844 } : { width: 1672, height: 941 },
    );
    await page.goto("/" + r);
    await page.locator("main").waitFor({ timeout: 8000 });
    await page.evaluate(() => document.fonts.ready);
    const probe = () =>
      page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        client: innerWidth,
        height: document.documentElement.scrollHeight,
        broken: [...document.images].some((x) => !x.naturalWidth),
        title: document.title,
        actions: document.querySelectorAll("main button").length,
        empty: !document.querySelector("main")?.textContent?.trim(),
      }));
    const a = await probe();
    await page.screenshot({ path: dir + "/" + id + ".png", fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    const b = await probe();
    await page.screenshot({
      path: dir + "/phone-" + id + ".png",
      fullPage: true,
    });
    const layouts = [];
    for (const width of [320, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: width > 1024 ? 941 : 844 });
      const result = await probe();
      if (result.width > width)
        errors.push(id + " " + width + " -> " + result.width);
      layouts.push(result);
    }
    if (layouts.some((t) => t.width > t.client))
      console.log("Overflow", errors.slice(-3));
    if (a.width > a.client || b.width > b.client || a.broken || a.empty)
      errors.push(id + ": " + JSON.stringify([a, b]));
    info.push({
      id,
      r,
      a,
      b,
      layouts,
      commit: process.env.GITHUB_SHA ?? "local",
    });
    console.log(id, r, a.height, b.width);
  }
  writeFileSync(dir + "/views.json", JSON.stringify(info, null, 2));
  expect(errors).toEqual([]);
});
