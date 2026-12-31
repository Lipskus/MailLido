import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const click = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true }).click({ timeout: 4000 });
test("campaign approval and public suppression", async ({ page: p }) => {
  await p.goto("/review");
  const approve = p.getByRole("button", { name: "Zatwierdź i zaplanuj" });
  await expect(approve).toBeDisabled();
  await click(p, "Dodaj wersję DE");
  await p.getByLabel("Treść wiadomości").click();
  await p.getByLabel("Treść wiadomości").press("Control+a");
  await p.keyboard.insertText("Hallo {{firma}}");
  await expect(p.getByText("Hallo Northline")).toBeVisible();
  await p.reload();
  await expect(p.getByLabel("Treść wiadomości")).toHaveText("Hallo {{firma}}");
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
  await p.getByLabel("Dodaj załącznik").setInputFiles({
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

test("owner mode is a choice, not a submit; credentials stay out of storage", async ({
  page: p,
}) => {
  await p.goto("/welcome");
  await p.getByLabel("Nazwa właściciela").fill("Iga Test");
  await p.getByLabel("E-mail").fill("iga@example.org");
  await p.getByLabel("Hasło", { exact: true }).fill("TestPass123456");
  await click(p, "Demo");
  await expect(p).toHaveURL(/welcome/);
  await click(p, "Utwórz konto właściciela");
  await expect(p).toHaveURL(/today/);
  await expect(p.locator("header")).toContainText("Iga");
  expect(await p.evaluate(() => JSON.stringify(sessionStorage))).not.toContain(
    "TestPass123456",
  );
});
test("private notes do not cross contacts", async ({ page: p }) => {
  await p.goto("/person");
  await click(p, "Dodaj notatkę");
  await p.getByLabel("Treść").fill("Tylko dla Anny");
  await click(p, "Zapisz");
  await expect(p.locator("main")).toContainText("Tylko dla Anny");
  await p.goto("/contacts");
  await click(p, "Michael Keller");
  await expect(p.locator("main")).not.toContainText("Tylko dla Anny");
});
test("calendar keeps dates and times independent across years", async ({
  page: p,
}) => {
  for (const [date, title] of [
    ["2025-01-21", "Pierwsza próba"],
    ["2026-01-21", "Druga próba"],
  ]) {
    await p.goto("/task");
    await p.getByLabel("Tytuł").fill(title);
    await p.getByLabel("Termin").fill(date);
    await click(p, "Utwórz zadanie");
    await expect(p.locator("aside")).toContainText(title);
  }
  await expect(p.locator("aside")).not.toContainText("Pierwsza próba");
  await click(p, "Dziś");
  await expect(p.locator("aside")).toContainText("Pierwsza próba");
  await expect(p.locator("aside")).not.toContainText("Druga próba");
});
test("retry cannot change public service health", async ({ page: p }) => {
  await p.goto("/public-services");
  await p.getByLabel("Dostępność usługi demo").uncheck();
  await p.goto("/unsubscribe");
  await click(p, "Potwierdzam rezygnację");
  await click(p, "Spróbuj ponownie");
  await expect(p).toHaveURL(/temporary-error/);
  expect(await p.evaluate(() => sessionStorage.getItem("opted"))).toBeNull();
});
test("TLS check invalidates when demo token changes", async ({ page: p }) => {
  await p.goto("/certificates");
  const verify = p.getByRole("button", { name: "Sprawdź konfigurację" });
  await expect(verify).toBeDisabled();
  const token = p.getByLabel(/Token demo/);
  await token.fill("fake");
  await verify.click();
  await expect(p.getByText(/Symulacja zakończona/)).toBeVisible();
  await token.fill("");
  await expect(verify).toBeDisabled();
  await expect(p.getByText(/Symulacja zakończona/)).toHaveCount(0);
});

test("CSV mapping and correction survive reload; skip duplicate and keep source columns", async ({
  page: p,
}) => {
  await p.goto("/import");
  await p.getByLabel("Wybierz plik").setInputFiles({
    name: "lista.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      'Name;Company;Email;Kod\n"Jan; Test";Acme;a@example.org;Q1\nEwa Test;Beta;blad;Q2\nEwa Kopia;Beta;a@example.org;Q3',
    ),
  });
  await expect(p.getByText("lista.csv")).toBeVisible();
  await click(p, "Dalej: podgląd");
  await click(p, "Dalej: import");
  const address = await p.getByLabel("Adres 3").elementHandle();
  await click(p, "Popraw błędy");
  await p.getByLabel("Adres 3").fill("temporary@example.org");
  await expect(p.locator('main[data-view="59"]')).toBeVisible();
  expect(await address.evaluate((field) => field.isConnected)).toBe(true);
  await expect(p.getByLabel("Adres 3")).toHaveValue("temporary@example.org");
  await p.reload();
  await expect(p.getByLabel("Adres 3")).toHaveValue("temporary@example.org");
  await p.getByLabel("Adres 3").fill("ewa@example.org");
  await p.reload();
  await expect(p.getByLabel("Adres 3")).toHaveValue("ewa@example.org");
  await p.getByLabel("Pomiń 4").check();
  await click(p, "Wznów import");
  await expect(p.locator("main")).not.toContainText("Ewa Kopia");
  await click(p, "Ewa Test");
  await expect(p.locator("main")).toContainText("ewa@example.org");
  expect(await p.evaluate(() => JSON.stringify(sessionStorage))).toContain(
    "Q2",
  );
});

test("XLSX reads the first sheet; malformed replacement cannot submit stale rows", async ({
  page: p,
}) => {
  await p.goto("/import");
  const input = p.getByLabel("Wybierz plik");
  const file = {
    name: "lista.xlsx",
    mimeType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  };
  const { execFileSync } = await import("node:child_process");
  const buffer = execFileSync("python3", [
    "-c",
    `
import io,zipfile,sys
out=io.BytesIO()
with zipfile.ZipFile(out,"w") as z:
 z.writestr("xl/workbook.xml",'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Kontakty" sheetId="1" r:id="rId1"/></sheets></workbook>')
 z.writestr("xl/_rels/workbook.xml.rels",'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>')
 z.writestr("xl/worksheets/sheet1.xml",'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Email</t></is></c></row><row r="2"><c r="A2" t="inlineStr"><is><t>xlsx@example.org</t></is></c></row></sheetData></worksheet>')
sys.stdout.buffer.write(out.getvalue())
`,
  ]);
  await input.setInputFiles({ ...file, buffer });
  await expect(p.getByText("xlsx@example.org")).toBeVisible();
  await input.setInputFiles({ ...file, buffer: Buffer.from("broken") });
  await expect(p.getByText(/Nie udało się odczytać/)).toBeVisible();
  await expect(
    p.getByRole("button", { name: "Dalej: podgląd" }),
  ).toBeDisabled();
});

test("campaign cloning preserves original and isolates follow-up drafts", async ({
  page: p,
}) => {
  await p.goto("/editor");
  const body = p.getByLabel("Treść wiadomości");
  await body.click();
  await body.press("Control+a");
  await p.keyboard.insertText("Tekst oryginalny");
  await click(p, "2 · Po 3 dniach");
  await body.click();
  await body.press("Control+a");
  await p.keyboard.insertText("Przypomnienie oryginalne");
  await p.goto("/campaigns");
  const original = p
    .getByRole("row")
    .filter({ hasText: "Partnerzy DACH" })
    .first();
  await original.getByRole("button", { name: "Klonuj" }).click();
  await p.getByLabel("Nazwa", { exact: true }).fill("Kopia testowa");
  await p
    .getByRole("dialog")
    .getByRole("button", { name: "Klonuj", exact: true })
    .click();
  await click(p, "Dalej: Treść →");
  await expect(body).toHaveText("Tekst oryginalny");
  await body.click();
  await body.press("Control+a");
  await p.keyboard.insertText("Treść kopii");
  await click(p, "2 · Po 3 dniach");
  await expect(body).toHaveText("Przypomnienie oryginalne");
  await body.click();
  await body.press("Control+a");
  await p.keyboard.insertText("Przypomnienie kopii");
  await p.goto("/campaigns");
  await click(p, "Partnerzy DACH");
  await click(p, "Dalej: Treść →");
  await expect(body).toHaveText("Tekst oryginalny");
  await click(p, "2 · Po 3 dniach");
  await expect(body).toHaveText("Przypomnienie oryginalne");
  await p.goto("/campaigns");
  await click(p, "Kopia testowa");
  await click(p, "Dalej: Treść →");
  await p.reload();
  await expect(body).toHaveText("Treść kopii");
});

test("empty organization is restored after a separate demo", async ({
  page: p,
}) => {
  await p.goto("/welcome");
  await p.getByLabel("Nazwa właściciela").fill("Iga");
  await p.getByLabel("E-mail").fill("iga@example.org");
  await p.getByLabel("Hasło", { exact: true }).fill("TestPass123456");
  await click(p, "Utwórz konto właściciela");
  await expect(p).toHaveURL(/setup/);
  await p.goto("/contacts");
  await expect(p.locator("main")).not.toContainText("Anna Nowak");
  await p.goto("/setup");
  await click(p, "Włącz demo");
  await p.goto("/contacts");
  await expect(p.locator("main")).toContainText("Anna Nowak");
  await click(p, "Adam");
  await click(p, "Wróć do swojej przestrzeni");
  await expect(p.locator("header")).toContainText("Iga");
  await p.goto("/contacts");
  await expect(p.locator("main")).not.toContainText("Anna Nowak");
});

test("moving one deal updates its lane and preserves other deals", async ({
  page: p,
}) => {
  await p.goto("/pipeline");
  await click(p, "Nowa szansa");
  await p.getByLabel("Firma", { exact: true }).fill("Delta Pilot");
  await p.getByLabel("Wartość", { exact: true }).fill("6100");
  await click(p, "Zapisz");
  await click(p, "Delta Pilot");
  await click(p, "Negocjacje");
  await click(p, "← Wróć do sprzedaży");
  await p.reload();
  await expect(
    p.locator(".lane").filter({ hasText: "Negocjacje" }),
  ).toContainText("Delta Pilot");
  await click(p, "Lista");
  await expect(p.locator("tbody tr")).toHaveCount(16);
});

test("quarantine blocks early release and supports cancel before removal", async ({
  page: p,
}) => {
  await p.goto("/quarantine");
  const release = p.getByRole("button", { name: "Zwolnij z kwarantanny" });
  await expect(release).toBeDisabled();
  await click(p, "Ponów skanowanie");
  await release.click();
  await click(p, "Zwolnij");
  await expect(p.locator("main")).toContainText("Zwolniono");
  await click(p, "Usuń plik");
  await p.keyboard.press("Escape");
  await expect(p.locator("main")).toContainText("oferta.zip");
  await click(p, "Usuń plik");
  await click(p, "Usuń");
  await click(p, "Wróć do wątku");
  await expect(p.locator("main")).not.toContainText("oferta.zip");
});
