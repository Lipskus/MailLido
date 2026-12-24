import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("selection, recipient fields and literal HTML survive reload", async ({
  page,
}) => {
  await page.goto("/editor");
  const body = page.getByLabel("Treść wiadomości");
  await body.fill("Hej <img src=x>");
  await body.evaluate((t: HTMLTextAreaElement) => t.setSelectionRange(0, 3));
  await page.getByRole("button", { name: "Pogrubienie" }).click();
  await expect(page.locator("pre strong")).toHaveText("Hej");
  await body.evaluate((t: HTMLTextAreaElement) => t.setSelectionRange(8, 8));
  await page.getByText("{{firma}}", { exact: true }).click();
  await page.reload();
  await expect(body).toHaveValue("**Hej** {{firma}}<img src=x>");
  const preview = page.getByLabel("Podgląd treści");
  await expect(preview).toContainText("Hej Northline<img src=x>");
  await expect(preview.locator("img")).toHaveCount(0);
});
test("daily reports reconcile filtered table and CSV", async ({ page }) => {
  await page.goto("/reports");
  const bars = page.locator(".chart button");
  await expect(bars).toHaveCount(30);
  await page.getByText("7 dni", { exact: true }).click();
  await expect(bars).toHaveCount(7);
  await page
    .getByRole("combobox", { name: "Kampania" })
    .selectOption("Targi Hannover");
  const replies = page.locator(".stats strong").nth(2);
  await expect(replies).toHaveText(
    String((await bars.allTextContents()).reduce((a, v) => a + Number(v), 0)),
  );
  await bars.first().click();
  await expect(replies).toHaveText(await bars.first().innerText());
  const d = page.waitForEvent("download");
  await page.getByText("Eksportuj raport").click();
  const lines = (await readFile(await (await d).path(), "utf8")).split("\n");
  expect(lines).toHaveLength(2);
  expect(lines[1].replaceAll('"', "").split(";")).toEqual([
    "2025-01-15",
    "Targi Hannover",
    ...(await page.locator("tbody tr td:not(:first-child)").allTextContents()),
  ]);
});
test("draft folder restores forward and reply independently", async ({
  page,
}) => {
  await page.goto("/inbox");
  const body = page.getByLabel("Treść wiadomości");
  await body.fill("Prywatna odpowiedź");
  await page.getByText("Przekaż dalej", { exact: true }).click();
  await expect(body).toHaveValue("");
  await body.fill("Przekazany tekst");
  await page.getByLabel("Do", { exact: true }).fill("demo@example.test");
  await page.getByRole("button", { name: /Wersje robocze/ }).click();
  await page.reload();
  await page
    .getByRole("button", { name: /Przekaż ·/ })
    .first()
    .click();
  await expect(body).toHaveValue("Przekazany tekst");
  await page.getByRole("button", { name: "Wyślij", exact: true }).click();
  await expect(body).toHaveValue("Prywatna odpowiedź");
  await page.getByText("Przekaż dalej", { exact: true }).click();
  await expect(page.getByLabel("Do", { exact: true })).toHaveValue("");
});

import { languages, navigation } from "../src/navigation";
import { routes } from "../src/data";
test("navigation translations survive reload without changing campaign language", async ({
  page,
}) => {
  await page.goto("/preferences");
  for (const lang of languages) {
    const { pages, code } = navigation(lang);
    expect(pages).toHaveLength(routes.length);
    expect(pages.every(Boolean)).toBeTruthy();
    await page.getByLabel("Język nawigacji").selectOption(lang);
    await expect(page.locator("nav")).toHaveAttribute("lang", code);
    await page.reload();
    await expect(page).toHaveTitle(pages[26] + " · MailLido");
    for (const width of [320, 1025, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
  }
});

test("all four default campaign steps expose their actions at reference size", async ({
  page,
}) => {
  for (const route of ["audience", "editor", "schedule", "review"]) {
    await page.goto("/" + route);
    await page.locator(".footer").waitFor();
    await page.evaluate(() => document.fonts.ready);
    const actions = page.locator(".footer button");
    await expect(actions).toHaveCount(3);
    for (const action of await actions.all()) {
      await expect(action).toBeInViewport({ ratio: 1 });
      expect(
        await action.evaluate((e) => {
          const rect = e.getBoundingClientRect();
          return e.contains(
            document.elementFromPoint(rect.right - 5, rect.bottom - 5),
          );
        }),
      ).toBe(true);
    }
  }
});

test("unsupported language stops import and repair persists", async ({
  page,
}) => {
  await page.goto("/import");
  await page
    .getByLabel("Wybierz plik")
    .setInputFiles({
      name: "lang.csv",
      mimeType: "text/csv",
      buffer: Buffer.from("Name;Email;Language\nDemo;demo@example.test;xx"),
    });
  await page.getByText("lang.csv").waitFor();
  for (const label of ["Dalej: podgląd", "Dalej: import", "Popraw błędy"])
    await page.getByText(label, { exact: true }).click();
  const resume = page.getByText("Wznów import", { exact: true });
  await expect(resume).toBeDisabled();
  await page.getByLabel("Język 2").fill("de");
  await page.reload();
  await resume.click();
  await expect(page).toHaveURL(/contacts$/);
  expect(
    await page.evaluate(() =>
      JSON.parse(sessionStorage.getItem("maillido-r2-demo-5")!).languages.at(
        -1,
      ),
    ),
  ).toBe("DE");
});
