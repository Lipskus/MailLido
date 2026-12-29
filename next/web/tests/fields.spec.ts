import { test, expect, type Page } from "@playwright/test";
async function priority(page: Page, value: string) {
  await page.getByText("Edytuj pola", { exact: true }).click();
  await page.getByLabel("Priorytet").selectOption(value);
  await page.getByText("Zapisz pola").click();
  await expect(page.locator("main")).toContainText(value);
}
test("field draft, validation and used options", async ({ page }) => {
  await page.goto("/person");
  await priority(page, "Wysoki");
  await page.goto("/fields");
  await page.locator("main input").first().fill("Zmiana");
  await page.getByText("Anuluj", { exact: true }).click();
  await expect(page.locator("main input").first()).toHaveValue("Priorytet");
  const options = page.getByLabel("Opcje (przecinek)");
  await options.fill("Niski");
  await expect(options).toBeFocused();
  await expect(options).toHaveValue("Niski");
  await expect(page.getByRole("textbox", { name: "Nazwa pola" })).toHaveValue("Priorytet");
  await page.getByText("Zapisz zmiany").click();
  await expect(page.locator("main")).toContainText("Pole jest używane");
  await page.getByText("Dodaj pole własne").click();
  await page.locator("main input").first().fill("priorytet");
  await page.getByText("Zapisz zmiany").click();
  await expect(page.locator("main")).toContainText("unikalną nazwę");
  await page.locator("main input").first().fill("Numer sprawy");
  await page.getByRole("combobox", { name: "Typ pola" }).selectOption("Liczba");
  await page.getByText("Zapisz zmiany").click();
  await page.goto("/person");
  await page.getByText("Edytuj pola").click();
  await page.getByLabel("Numer sprawy").fill("abc");
  await page.getByText("Zapisz pola").click();
  await expect(page.locator("main")).toContainText("Nieprawidłowa wartość");
  await page.getByLabel("Numer sprawy").fill("25347");
  await page.getByText("Zapisz pola").click();
  await page.reload();
  await expect(page.locator("main")).toContainText("25347");
});
test("conflicting field values require an explicit merge choice", async ({
  page,
}) => {
  await page.goto("/person");
  await priority(page, "Wysoki");
  await page.goto("/contacts");
  await page.getByText("Michael Keller", { exact: true }).first().click();
  await priority(page, "Niski");
  await page.goto("/merge");
  const merge = page.getByRole("button", {
    name: "Scal kontakty",
    exact: true,
  });
  await expect(merge).toBeDisabled();
  await page.getByLabel("Priorytet").selectOption("Wysoki");
  await merge.click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Scal", exact: true })
    .click();
  await expect(page).toHaveURL(/person/);
  await expect(page.locator("main")).toContainText("Wysoki");
});
