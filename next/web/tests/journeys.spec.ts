import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const click = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true }).click({ timeout: 4000 });
test("campaign approval and public suppression", async ({ page: p }) => {
  await p.goto("/review");
  const approve = p.getByRole("button", { name: "Zatwierdź i zaplanuj" });
  await expect(approve).toBeDisabled();
  await click(p, "Dodaj wersję DE");
  await p.getByLabel("Treść wiadomości").fill("Hallo {{firma}}");
  await expect(p.getByText("Hallo Northline")).toBeVisible();
  await p.reload();
  await expect(p.getByLabel("Treść wiadomości")).toHaveValue("Hallo {{firma}}");
  await click(p, "Dalej: Harmonogram →");
  await click(p, "Dalej: Sprawdzenie →");
  await click(p, "Ustaw nadawcę");
  await click(p, "Zapisz zmiany");
  await approve.click();
  await click(p, "Zaplanuj");
  await expect(p.getByRole("button", { name: "Zaplanowano" })).toBeDisabled();
  await p.goto("/unsubscribe");
  await expect(p.locator("header")).toHaveCount(0);
  await click(p, "Potwierdzam rezygnację");
  await expect(p).toHaveURL(/unsubscribed/);
  await p.goto("/unsubscribe");
  await click(p, "Potwierdzam rezygnację");
  await expect(p).toHaveURL(/already/);
  await p.goto("/audience");
  await expect(p.locator("aside")).not.toContainText("Anna Nowak");
});
test("retest before activation; invalidate credentials and check settings", async ({
  page: p,
}) => {
  await p.goto("/preferences");
  await click(p, "Skrzynki");
  await p.getByRole("button", { name: "Dodaj skrzynkę" }).click();
  const activate = p.getByRole("button", { name: "Zapisz i aktywuj" });
  await expect(activate).toBeDisabled();
  await p.getByLabel(/Hasło IMAP/).fill("demo-secret");
  await click(p, "Testuj połączenie IMAP");
  await expect(activate).toBeEnabled();
  await p.getByLabel("Port SMTP").fill("465");
  await expect(activate).toBeDisabled();
  await click(p, "Testuj połączenie SMTP");
  await activate.click();
  await expect(p).toHaveURL(/mailboxes/);
  expect(await p.evaluate(() => JSON.stringify(sessionStorage))).not.toContain(
    "demo-secret",
  );
});
test("contact filter, back, draft and reply stop", async ({ page: p }) => {
  await p.goto("/contacts");
  await p.getByRole("searchbox").fill("Northline");
  await click(p, "Anna Nowak");
  await click(p, "Dodaj notatkę");
  await p.getByLabel("Treść").fill("Test rozmowy");
  await click(p, "Zapisz");
  await p.goBack();
  await expect(p.getByRole("searchbox")).toHaveValue("Northline");
  await p.goto("/inbox");
  await p.getByLabel("Treść wiadomości").fill("Proponuję piątek");
  await p.getByLabel("Dodaj załącznik").setInputFiles({
    name: "agenda.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("demo"),
  });
  await p.reload();
  await expect(p.getByText("agenda.txt")).toBeVisible();
  await click(p, "Wyślij");
  await expect(p.getByText("Zatrzymano", { exact: true })).toBeVisible();
  await click(p, "Archiwizuj");
  await p.getByRole("button", { name: /Archiwum/ }).click();
  await p.locator(".letter").first().click();
  await click(p, "Przywróć");
});
test("keyboard and mobile retry", async ({ page: p }) => {
  await p.goto("/today");
  await click(p, "Wszystkie ekrany");
  await p.keyboard.press("Escape");
  await expect(p.locator("dialog")).not.toBeVisible();
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto("/mobile-reply");
  await click(p, "Ponów");
  await click(p, "Wyślij");
  await expect(p).toHaveURL(/inbox/);
});
test("core views accessibility", async ({ page }) => {
  for (const route of ["today", "contacts", "editor", "inbox", "login"]) {
    await page.goto("/" + route);
    await page.locator("main").waitFor();
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect
      .soft(
        report.violations
          .filter((v) => ["critical", "serious"].includes(v.impact || ""))
          .map((v) => [route, v.id, v.nodes[0].target]),
      )
      .toEqual([]);
  }
});
test("switching conversations isolates draft, files and sent text", async ({
  page: p,
}) => {
  await p.goto("/inbox");
  const body = p.getByLabel("Treść wiadomości");
  await body.fill("Tylko dla Northline");
  await p
    .getByLabel("Dodaj załącznik")
    .setInputFiles({
      name: "northline.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("demo"),
    });
  await p.locator(".letter").nth(1).click();
  await expect(body).toHaveValue("");
  await expect(p.getByText("northline.pdf")).toHaveCount(0);
  await body.fill("Dla Michaela");
  await click(p, "Wyślij");
  await p.locator(".letter").first().click();
  await expect(body).toHaveValue("Tylko dla Northline");
  await expect(p.getByText("northline.pdf")).toBeVisible();
  await expect(p.getByText("Dla Michaela")).toHaveCount(0);
});
