import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("selection, recipient fields and literal HTML survive reload", async ({
  page,
}) => {
  await page.goto("/editor");
  const body = page.getByLabel("Treść wiadomości");
  await body.click();
  await body.press("Control+a");
  await page.keyboard.insertText("Hej <img src=x>");
  const preview = page.getByLabel("Podgląd treści");
  await expect(preview).toHaveText("Hej <img src=x>");
  await body.evaluate((element: HTMLElement) => {
    const text = element.querySelector("p")!.firstChild!;
    element.focus();
    window.getSelection()!.setBaseAndExtent(text, 0, text, 3);
  });
  await expect
    .poll(() => page.evaluate(() => window.getSelection()?.toString()))
    .toBe("Hej");
  await page.getByRole("button", { name: "Pogrubienie" }).click();
  await expect(page.locator("pre strong")).toHaveText("Hej");
  await expect(body.locator("strong")).toHaveText("Hej");
  await body.evaluate((element: HTMLElement) => {
    const tail = element.querySelector("strong")!.nextSibling!;
    element.focus();
    window.getSelection()!.collapse(tail, 1);
  });
  await expect(
    page.getByRole("button", { name: "Pogrubienie" }),
  ).toHaveAttribute("aria-pressed", "false");
  await page.getByText("{{firma}}", { exact: true }).click();
  await expect(preview).toHaveText("Hej Northline<img src=x>");
  await page.reload();
  await expect(body).toHaveText("Hej {{firma}}<img src=x>");
  await expect(body.locator("strong")).toHaveText("Hej");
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
  await page.getByLabel("Wybierz plik").setInputFiles({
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

test("merge retains original blocked address even when primary changes", async ({
  page,
}) => {
  await page.goto("/merge");
  const source = page.getByLabel("Kontakt do połączenia");
  await source.selectOption({ index: 1 });
  await expect(page.locator("aside")).toContainText("Rezygnacja");
  await page
    .getByRole("combobox", { name: "Adres główny" })
    .selectOption("marta@verto.example");
  await page
    .getByRole("button", { name: "Scal kontakty", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Scal", exact: true })
    .click();
  await expect(page).toHaveURL(/person$/);
  await page.reload();
  await expect(page.locator("main")).toContainText("anna@northline.example");
  await expect(page.locator("main")).toContainText("marta@verto.example");
  await page.goto("/audience");
  await expect(page.locator("aside")).toContainText("Michael Keller");
  await expect(page.locator("aside")).not.toContainText("Anna Nowak");
  await page.goto("/exclusions");
  await expect(
    page.getByRole("row").filter({ hasText: "marta@verto.example" }),
  ).toContainText("Rezygnacja");
});

test("six code cells accept one paste and recover from an invalid code", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/verify");
  const field = page.getByLabel("Kod jednorazowy");
  await field.fill("999999");
  await field.press("Enter");
  await expect(page.getByText(/Nieprawidłowy kod/)).toBeVisible();
  await field.fill("123456");
  await expect(page.locator(".code-cells b")).toHaveText([
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
  ]);
  await field.press("Enter");
  await expect(page).toHaveURL(/today$/);
});

test("nested marks and lists stay with their language", async ({ page }) => {
  await page.goto("/editor");
  const input = page.getByRole("textbox", { name: "Treść wiadomości" });
  await input.click();
  await input.press("Control+a");
  await page.keyboard.insertText("Propozycja");
  await input.press("Control+a");
  await input.press("Control+b");
  await input.press("Control+i");
  await page.getByRole("button", { name: "Wypunktowanie" }).click();
  const preview = page.getByLabel("Podgląd treści");
  await expect(preview.locator("ul li strong em, ul li em strong")).toHaveText(
    "Propozycja",
  );
  await page.getByText("EN", { exact: true }).click();
  await expect(input).not.toContainText("Propozycja");
  await page.getByText("PL", { exact: true }).click();
  await page.reload();
  await expect(input.locator("ul li strong em, ul li em strong")).toHaveText(
    "Propozycja",
  );
  await input.click();
  await input.press("Control+a");
  await page.getByRole("button", { name: "Usuń formatowanie" }).click();
  await expect(preview.locator("strong,em,ul")).toHaveCount(0);
  await expect(preview).toContainText("Propozycja");
});
