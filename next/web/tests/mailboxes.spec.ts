import { test, expect } from "@playwright/test";
test("adding and editing keeps other accounts and pending secrets isolated", async ({
  page,
}) => {
  await page.goto("/mailboxes");
  const rows = page.locator("tbody tr");
  await expect(rows).toHaveCount(5);
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Dodaj skrzynkę");
  const address = page.getByLabel("Adres skrzynki");
  await address.fill("HELLO@maillido.example");
  await expect(page.getByText("Adres jest już przypisany.")).toBeVisible();
  await expect(page.getByText("Zapisz jako nieaktywną")).toBeDisabled();
  await address.fill("new@example.test");
  await page.getByLabel("Port SMTP").fill("70000");
  await click("Testuj połączenie SMTP");
  await expect(page.getByText(/1–65535/)).toBeVisible();
  await page.getByLabel("Port SMTP").fill("587");
  await click("Testuj połączenie SMTP");
  await page.getByLabel("Hasło IMAP", { exact: true }).fill("only-in-memory");
  await click("Testuj połączenie IMAP");
  await click("Zapisz i aktywuj");
  await expect(rows).toHaveCount(6);
  const added = rows.filter({ hasText: "new@example.test" });
  await expect(added).toContainText("Aktywna");
  await added.getByText("Przetestuj").click();
  await page.getByLabel("Serwer IMAP").fill("invalid host");
  await click("Testuj połączenie IMAP");
  await expect(page.getByText("Sprawdź nazwę serwera.")).toBeVisible();
  await click("Anuluj");
  await page.reload();
  await expect(added).toContainText("Aktywna");
  const stored = await page.evaluate(() => JSON.stringify(sessionStorage));
  expect(stored).not.toContain("only-in-memory");
  expect(stored).not.toContain("invalid host");
});
test("sender signature fallback, validation and campaign preview", async ({
  page,
}) => {
  await page.goto("/sender");
  const sender = page.getByLabel("Nazwa nadawcy");
  await sender.fill("");
  await expect(page.getByText("Zapisz zmiany")).toBeDisabled();
  await sender.fill("Team");
  await page.getByText("DE", { exact: true }).click();
  await expect(page.getByText("Dziedziczy PL")).toBeVisible();
  await page.getByLabel("Stopka", { exact: true }).fill("**Vertrieb**");
  await expect(page.locator("pre strong")).toHaveText("Vertrieb");
  await page.getByText("Zapisz zmiany").click();
  await page.goto("/editor");
  await page.getByText("DE", { exact: true }).click();
  await expect(page.locator("pre strong")).toHaveText("Vertrieb");
});
