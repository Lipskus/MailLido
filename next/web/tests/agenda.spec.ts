import { test, expect } from "@playwright/test";
test("briefing respects the calendar date and completion", async ({ page }) => {
  await page.goto("/calendar");
  await page.getByRole("button", { name: "→", exact: true }).click();
  await page.getByText("Dodaj wydarzenie").click();
  await expect(page.getByLabel("Termin")).toHaveValue("2025-02-01");
  await page.getByLabel("Tytuł").fill("Lutowa rozmowa");
  await page.getByText("Utwórz zadanie").click();
  await expect(page.locator("aside")).toContainText("Lutowa rozmowa");
  await page.goto("/today");
  await expect(page.locator("main")).not.toContainText("Lutowa rozmowa");
  await page.getByText("Zobacz kalendarz", { exact: false }).click();
  await expect(page.locator("aside")).toContainText("Spotkanie z Northline");
  await page.locator("aside").getByText("Spotkanie z Northline").click();
  await page.getByText("Ukończone", { exact: true }).click();
  await expect(page.locator("aside")).toContainText("Spotkanie z Northline");
  await page.goto("/today");
  await expect(page.locator("main")).not.toContainText("Spotkanie z Northline");
});
test("first task in an empty workspace has a local date and no demo owner", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(2027, 2, 15, 12));
  await page.goto("/welcome");
  await page.getByLabel("Nazwa właściciela").fill("Iga");
  await page.getByLabel("E-mail").fill("iga@example.org");
  await page.getByLabel("Hasło", { exact: true }).fill("TestPass123456");
  await page.getByText("Utwórz konto właściciela").click();
  await expect(page).toHaveURL(/setup/);
  await page.goto("/task");
  await expect(page.getByLabel("Termin")).toHaveValue("2027-03-15");
  await expect(page.getByLabel("Tytuł")).toHaveValue("");
  await page.getByLabel("Tytuł").fill("Moje zadanie");
  await page.getByText("Utwórz zadanie").click();
  await expect(page.locator("aside")).toContainText("Iga");
  await page.goto("/today");
  await expect(page.locator("main")).toContainText("Moje zadanie");
  await expect(page.locator("main")).not.toContainText("Northline");
});
