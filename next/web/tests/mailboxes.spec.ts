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
  const signature = page.getByLabel("Stopka", { exact: true });
  await signature.click();
  await signature.press("Control+a");
  await page.keyboard.insertText("Vertrieb");
  await signature.press("Control+a");
  await page.getByRole("button", { name: "Pogrubienie" }).click();
  await expect(signature.locator("strong")).toHaveText("Vertrieb");
  await expect(page.locator("pre strong")).toHaveText("Vertrieb");
  await page.getByText("Zapisz zmiany").click();
  await page.goto("/editor");
  await page.getByText("DE", { exact: true }).click();
  await expect(page.locator("pre strong")).toHaveText("Vertrieb");
});

test("company roles and secondary links survive changing primary", async ({
  page,
}) => {
  await page.goto("/affiliation");
  const role = page.getByLabel("Rola · Keller & Partner");
  await role.fill("Zakupy");
  await page.getByRole("radio", { name: "Keller & Partner" }).check();
  await page.getByText("Zapisz zmiany", { exact: true }).click();
  await page.reload();
  await expect(role).toHaveValue("Zakupy");
  await expect(
    page.getByRole("radio", { name: "Keller & Partner" }),
  ).toBeChecked();
  await page.goto("/companies");
  const company = page.getByRole("combobox", { name: "Firma" });
  await company.selectOption("Northline");
  await expect(page.locator("aside")).toContainText("Anna Nowak");
  await company.selectOption("Keller & Partner");
  await expect(page.locator("aside")).toContainText("Zakupy");
});

test("segment preview and campaign audience agree after reload", async ({
  page,
}) => {
  await page.goto("/segments");
  await page.getByText("Nowy segment", { exact: true }).click();
  await page.getByLabel("Nazwa", { exact: true }).fill("NL plus DE");
  await page.getByRole("combobox", { name: "Pole" }).selectOption("Kraj");
  await page.getByLabel("Wartość").fill("NL");
  await page.getByText("Dodaj grupę LUB").click();
  await page.getByLabel("Wartość").last().fill("DE");
  await expect(page.getByText("Podgląd kontaktów (3)")).toBeVisible();
  await page.getByText("Użyj w kampanii").click();
  await expect(page).toHaveURL(/audience$/);
  await page.reload();
  await expect(page.locator("aside")).toContainText("Jan de Vries");
  await expect(page.locator("aside")).toContainText("Michael Keller");
  await expect(page.locator("aside")).toContainText("Thomas Berger");
  await expect(page.locator("aside")).not.toContainText("Anna Nowak");
});

test("removing a segment detaches the campaign without deleting contacts", async ({
  page,
}) => {
  await page.goto("/segments");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.getByLabel("Nazwa", { exact: true }).fill("Renamed");
  await click("Zapisz segment");
  await page.goto("/audience");
  await expect(page.getByLabel("Segment · Renamed")).toBeChecked();
  await page.goto("/segments");
  await click("Usuń segment");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Usuń segment" })
    .click();
  await page.goto("/audience");
  await expect(page.getByLabel("Segment · Nie wybrano")).not.toBeChecked();
  await page.goto("/contacts");
  await expect(page.locator("main")).toContainText("Michael Keller");
});
