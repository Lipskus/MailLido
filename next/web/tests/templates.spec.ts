import { test, expect } from "@playwright/test";
test("version selection replaces only the selected follow-up after confirmation", async ({
  page,
}) => {
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.goto("/editor");
  const input = page.getByRole("textbox", { name: "Treść wiadomości" });
  const before = await input.innerText();
  await click("2 · Po 3 dniach");
  await click("Szablony");
  await click("Nowy szablon");
  await page.getByLabel("Nazwa szablonu").fill("Ponowienie");
  await page.getByLabel("Temat szablonu").fill("Temat nowy");
  await input.click();
  await page.keyboard.insertText("Pierwsza treść");
  await click("Zapisz wersję");
  await click("Nowa wersja");
  await input.click();
  await input.press("Control+a");
  await page.keyboard.insertText("Druga treść");
  await click("Zapisz wersję");
  await page.reload();
  await click("Ponowienie");
  await expect(page.locator("pre")).toContainText("Druga treść");
  await page.getByLabel("Historia wersji").selectOption("v1");
  await expect(page.locator("pre")).toContainText("Pierwsza treść");
  await click("Użyj szablonu");
  await click("Zastosuj");
  await expect(input).toHaveText("Pierwsza treść");
  await expect(page.getByLabel("Temat", { exact: true })).toHaveValue(
    "Temat nowy",
  );
  await click("1 · Pierwsza wiadomość");
  expect(await input.innerText()).toBe(before);
});
