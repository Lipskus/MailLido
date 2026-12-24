import { test, expect } from "@playwright/test";
test("trash restores drafts, permanent removal clears only selected local copies", async ({
  page,
}) => {
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.goto("/inbox");
  const input = page.getByLabel("Treść wiadomości");
  await input.fill("Poufny szkic numer 31");
  await click("Do kosza");
  await input.fill("Osobny szkic numer 27");
  await page.goto("/trash");
  await expect(
    page.getByRole("button", { name: "Usuń trwale" }),
  ).toBeDisabled();
  const select = page.getByLabel("Re: Oferta – wdrożenie MailLido");
  await select.check();
  await click("Przywróć");
  await page.goto("/inbox");
  await page.locator(".letter").filter({ hasText: "Anna Nowak" }).click();
  await expect(input).toHaveValue("Poufny szkic numer 31");
  await click("Do kosza");
  await page.goto("/trash");
  await select.check();
  await click("Usuń trwale");
  await click("Usuń lokalnie");
  await page.reload();
  await expect(select).toHaveCount(0);
  const state = await page.evaluate(() => JSON.stringify(sessionStorage));
  expect(state).not.toContain("Poufny szkic numer 31");
  expect(state).toContain("Osobny szkic numer 27");
  await expect(page.getByText("Prezentacja produktu")).toBeVisible();
});
test("today opens an inbox thread even after visiting sent mail", async ({
  page,
}) => {
  await page.goto("/inbox");
  await page.getByRole("button", { name: /Wysłane/ }).click();
  await page.goto("/today");
  await page.locator(".letter").filter({ hasText: "Michael Keller" }).click();
  await expect(page.getByLabel("Treść wiadomości")).toBeVisible();
  await expect(page.locator("main")).toContainText("Czy 4 lutego pasuje");
  await page.getByText("Nowe zadanie", { exact: true }).click();
  await expect(page.locator("aside")).toContainText("Michael Keller");
  await expect(page.getByLabel("Tytuł")).toHaveValue(
    "Przygotować ofertę dla Keller & Partner",
  );
  await page.getByLabel("Tytuł").fill("Nie zapisuj tego zadania");
  await page.getByRole("button", { name: "Anuluj", exact: true }).click();
  await page.goto("/task");
  await expect(page.getByLabel("Tytuł")).not.toHaveValue(
    "Nie zapisuj tego zadania",
  );
});

test("search covers the sender company and body, including in dark mode", async ({
  page,
}) => {
  await page.goto("/dark-inbox");
  const search = page.getByRole("searchbox");
  await search.fill("Keller & Partner");
  await expect(page.locator(".letter")).toHaveCount(1);
  await page.locator(".letter").click();
  await expect(page.locator(".reading-pane h2")).toHaveText(
    "Terminy warsztatów",
  );
  await search.fill("wdrożenia na 4 lutego");
  await expect(page.locator(".letter")).toHaveCount(1);
  await expect(page.locator(".letter")).toContainText("Anna Nowak");
});

test("phone inbox switches panes and preserves the reply while navigating folders", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/inbox");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const first = page.locator(".letter").first();
  await expect(first).toBeInViewport({ ratio: 1 });
  await first.click();
  await expect(first).not.toBeVisible();
  const body = page.getByLabel("Treść wiadomości");
  await body.fill("Szkic z telefonu");
  await click("← Lista rozmów");
  await expect(body).not.toBeVisible();
  await click("Foldery");
  await page.getByRole("button", { name: /Wersje robocze/ }).click();
  await page.getByRole("button", { name: /Odpowiedź · Anna/ }).click();
  await expect(body).toHaveValue("Szkic z telefonu");
  await page.reload();
  await expect(body).toBeVisible();
  await expect(body).toHaveValue("Szkic z telefonu");
  await click("Archiwizuj");
  await expect(page.getByRole("button", { name: "Foldery" })).toBeVisible();
});
