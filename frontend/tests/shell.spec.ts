import { auditAccessibility } from "./accessibility";
import { execFileSync } from "node:child_process";
import { test, expect } from "@playwright/test";

test("login, settings, theme and logout against the private API", async ({
  page,
}, testInfo) => {
  test.setTimeout(240_000);
  await page.goto("/");
  await expect(page.getByLabel("Nazwa użytkownika")).toBeVisible();
  await auditAccessibility(page, testInfo, "login");
  await page.getByLabel("Nazwa użytkownika").fill("browser-owner");
  await page
    .getByLabel("Hasło", { exact: true })
    .fill("browser-test-password-only");
  await page.getByRole("button", { name: "Zaloguj się", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Dzisiaj", exact: true }),
  ).toBeVisible();
  let invitationRequests = 0;
  await page.route("**/api/v1/team/invitations/", (route) => {
    invitationRequests++;
    return route.fulfill({
      status: 403,
      json: {
        error: { code: "recent_authentication_required" },
      },
    });
  });
  await page.getByRole("link", { name: "Ustawienia", exact: true }).click();
  await page.getByRole("button", { name: "Zespół", exact: true }).click();
  await expect.poll(() => invitationRequests).toBe(1);
  await expect(
    page.getByText("Lista zaproszeń jest niedostępna.", { exact: false }),
  ).toBeVisible();
  await page.waitForTimeout(1000);
  expect(invitationRequests).toBe(1);
  await page.unroute("**/api/v1/team/invitations/");
  await page
    .getByRole("button", { name: "Bezpieczeństwo konta", exact: true })
    .click();
  await expect(
    page.getByText("2FA jest wyłączone — konfiguracja jest opcjonalna.", {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByLabel("Nowy kod MFA", { exact: true })).toHaveCount(0);
  await page
    .getByLabel("Aktualne hasło", { exact: true })
    .fill("browser-test-password-only");
  await page
    .getByRole("button", { name: "Potwierdź tożsamość", exact: true })
    .click();
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Tożsamość potwierdzona na 5 minut." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Włącz MFA", exact: true }).click();
  await page
    .getByRole("button", { name: "Anuluj konfigurację", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Bezpieczeństwo konta", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Włącz MFA", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Weryfikacja dwuetapowa" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Skonfiguruj MFA" }).click();
  const secret = await page.getByLabel("Klucz konfiguracji").inputValue();
  const token = execFileSync(
    "../backend/.venv/bin/python",
    ["-c", "import pyotp,sys; print(pyotp.TOTP(sys.argv[1]).now())", secret],
    { encoding: "utf8" },
  ).trim();
  await page.getByLabel("Kod jednorazowy").fill(token);
  const [verification] = await Promise.all([
    page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === "/api/v1/auth/mfa/verify/" &&
        response.request().method() === "POST",
      { timeout: 30_000 },
    ),
    page.getByRole("button", { name: "Potwierdź kod", exact: true }).click(),
  ]);
  expect(verification.status()).toBe(200);
  await expect(
    page.getByRole("heading", { name: "Zapisz kody odzyskiwania" }),
  ).toBeVisible();
  const recoveryCode = (await page
    .locator(".recovery-codes li")
    .first()
    .textContent())!;
  await page
    .getByRole("button", { name: "Kody zapisane — przejdź dalej" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Ustawienia", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Ustawienia", exact: true }).click();
  await page
    .getByRole("button", { name: "Pierwsze uruchomienie", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Pierwsze uruchomienie", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Kontrola zewnętrzna:", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Ogólne", exact: true }).click();
  await page.getByLabel("Nazwa przestrzeni").fill("Testowy zespół MailLido");
  await page.getByRole("button", { name: "Zapisz zmiany" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Zapisano" }),
  ).toContainText("Zapisano");
  await page.getByRole("link", { name: "Skrzynki", exact: true }).click();
  await page
    .getByRole("button", { name: "Dodaj skrzynkę", exact: true })
    .click();
  const mailboxName = `Browser fixture ${Date.now()}`;
  await page.getByLabel("Nazwa skrzynki", { exact: true }).fill(mailboxName);
  await page.getByLabel("Adres e-mail skrzynki").fill("browser@example.test");
  await page.getByRole("button", { name: "Dalej", exact: true }).click();
  for (const protocol of ["SMTP", "IMAP"]) {
    await page
      .getByLabel(`Serwer ${protocol}`, { exact: true })
      .fill("localhost");
    await page.getByLabel(`Login ${protocol}`, { exact: true }).fill("fixture");
    await page
      .getByLabel(`Hasło ${protocol}`, { exact: true })
      .fill("test-only-password");
  }
  await page.getByRole("button", { name: "Dalej", exact: true }).click();
  await page.getByRole("button", { name: "Testuj SMTP", exact: true }).click();
  await expect(
    page
      .locator(".mailbox-form")
      .getByText("Ten serwer wymaga zgody administratora hosta."),
  ).toBeVisible();
  for (const width of [320, 390, 1024, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  }
  await page.route("**/api/v1/mailboxes/", async (route) => {
    if (route.request().method() === "POST")
      await route.fulfill({
        status: 400,
        json: { error: { code: "invalid_request" } },
      });
    else await route.continue();
  });
  await page
    .getByRole("button", { name: "Zapisz skrzynkę", exact: true })
    .click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "Nie udało się zapisać skrzynki",
  );
  await expect(page.locator(".test-summary h3").first()).toHaveText(
    mailboxName,
  );
  await page.unroute("**/api/v1/mailboxes/");
  await page
    .getByRole("button", { name: "Zapisz skrzynkę", exact: true })
    .click();
  const mailbox = page.getByRole("article").filter({ hasText: mailboxName });
  await expect(mailbox.getByText("Wymaga sprawdzenia")).toBeVisible();
  await mailbox.getByRole("button", { name: "Ponów test SMTP" }).click();
  await expect(
    mailbox.getByText("Ten serwer wymaga zgody administratora hosta."),
  ).toBeVisible();
  await expect(mailbox.getByText("Wymaga sprawdzenia")).toBeVisible();
  await page.getByRole("link", { name: "Ustawienia", exact: true }).click();
  await page.getByRole("link", { name: "Skrzynki", exact: true }).click();
  await mailbox
    .getByRole("button", { name: "Edytuj skrzynkę", exact: true })
    .click();
  await expect(page.getByLabel("Hasło SMTP", { exact: true })).toHaveValue("");
  await page.getByLabel("Dzienny limit skrzynki").fill("25");
  await page
    .getByRole("button", { name: "Zapisz skrzynkę", exact: true })
    .click();
  await expect(mailbox.getByText("Wymaga sprawdzenia")).toBeVisible();
  await mailbox
    .getByRole("button", { name: "Stopki i dostęp", exact: true })
    .click();
  await mailbox
    .getByRole("button", { name: "Dodaj stopkę językową", exact: true })
    .click();
  await mailbox
    .getByLabel("Nazwa nadawcy", { exact: true })
    .fill("MailLido team");
  await mailbox
    .getByLabel("Treść stopki", { exact: true })
    .fill("Pozdrawiamy, zespół MailLido");
  await mailbox
    .getByRole("button", { name: "Zapisz stopki", exact: true })
    .click();
  await expect(
    mailbox.getByText(
      "Stopki zapisane. Gotowe wiadomości zachowują poprzednią treść.",
    ),
  ).toBeVisible();
  await expect(
    mailbox.getByLabel("Uprawnienia skrzynki browser-owner"),
  ).toHaveValue("send");
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Kontakty", exact: true }).click();
  await page
    .getByRole("button", { name: "Dodaj kontakt", exact: true })
    .click();
  const contactEmail = `browser-${Date.now()}@example.test`;
  await page.getByLabel("E-mail kontaktu").fill(contactEmail);
  await page.getByLabel("Nazwa kontaktu").fill("Browser contact");
  await page.getByLabel("Preferowany język").selectOption("de");
  await page
    .getByRole("button", { name: "Zapisz kontakt", exact: true })
    .click();
  await page.getByLabel("Szukaj kontaktów").fill(contactEmail);
  let contactRow = page.getByRole("row").filter({ hasText: contactEmail });
  await expect(contactRow).toContainText("DE");
  await contactRow
    .getByRole("button", { name: "Browser contact", exact: true })
    .click();
  const card = page.getByRole("region", {
    name: "Karta kontaktu",
    exact: true,
  });
  await card.getByLabel("Firma", { exact: true }).fill("Browser Company");
  await card
    .getByLabel("Tagi oddzielone przecinkami")
    .fill("priority, browser");
  await card
    .getByRole("button", { name: "Zapisz kontakt", exact: true })
    .click();
  await expect(card.getByRole("status")).toHaveText("Kontakt zapisany.");
  await card.getByLabel("Nowa notatka").fill("Shared browser contact note");
  await card
    .getByRole("button", { name: "Dodaj notatkę", exact: true })
    .click();
  await expect(
    card.getByText("Shared browser contact note", { exact: true }),
  ).toBeVisible();
  await card
    .getByRole("button", { name: "Zamknij kartę", exact: true })
    .click();
  await page.getByLabel("Filtr tagów").selectOption("priority");
  await expect(contactRow).toBeVisible();
  await page.getByLabel("Filtr tagów").selectOption("");

  await contactRow
    .getByRole("button", { name: "Archiwizuj", exact: true })
    .click();
  await expect(contactRow).toHaveCount(0);
  await page.getByLabel("Widok kontaktów").selectOption("archived");
  contactRow = page.getByRole("row").filter({ hasText: contactEmail });
  await contactRow
    .getByRole("button", { name: "Przywróć", exact: true })
    .click();
  await page.getByLabel("Widok kontaktów").selectOption("active");
  await expect(contactRow).toBeVisible();
  await page
    .getByRole("button", { name: "Import CSV / XLSX", exact: true })
    .click();
  await page.getByLabel("Plik CSV / XLSX").setInputFiles({
    name: "contacts.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      `Adres,Nazwa,Jezyk\nimport-${Date.now()}@example.test,Imported,pl\n`,
    ),
  });
  await page
    .getByRole("combobox", { name: "Kolumna: email", exact: true })
    .selectOption("Adres");
  await page
    .getByRole("combobox", { name: "Kolumna: name", exact: true })
    .selectOption("Nazwa");
  await page
    .getByRole("combobox", { name: "Kolumna: language", exact: true })
    .selectOption("Jezyk");
  await page
    .getByRole("button", { name: "Sprawdź import", exact: true })
    .click();
  await expect(
    page.getByText("Poprawne wiersze: 1; Błędy: 0", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Zatwierdź import", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "Dodano: 1" }),
  ).toBeVisible();
  for (const mode of ["resume", "cancel"]) {
    const stamp = Date.now();
    await page.getByLabel("Plik CSV / XLSX").setInputFiles({
      name: `${mode}.csv`,
      mimeType: "text/csv",
      buffer: Buffer.from(
        "email,name,language\n" +
          Array.from(
            { length: 105 },
            (_, n) => `${mode}-${stamp}-${n}@example.test,ZZ ${mode} ${n},pl`,
          ).join("\n"),
      ),
    });
    await expect(
      page.getByRole("combobox", { name: "Kolumna: email", exact: true }),
    ).toHaveValue("email");
    await page
      .getByRole("button", { name: "Sprawdź import", exact: true })
      .click();
    await expect(
      page.getByText("Poprawne wiersze: 105; Błędy: 0", { exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Zatwierdź import", exact: true })
      .click();
    const imports = page.getByRole("region", {
      name: "Niedokończone importy",
      exact: true,
    });
    await expect(imports).toContainText("100 / 105");
    await page.reload();
    await expect(imports).toContainText("100 / 105");
    if (mode === "resume") {
      await imports
        .getByRole("button", { name: "Kontynuuj import", exact: true })
        .click();
    } else {
      page.once("dialog", (dialog) => dialog.accept());
      await imports
        .getByRole("button", { name: "Anuluj pozostałe wiersze", exact: true })
        .click();
    }
    await expect(imports).toContainText("Brak niedokończonych importów.");
  }
  for (const width of [320, 390, 1024, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  }
  await page.getByRole("link", { name: "Ustawienia", exact: true }).click();
  await page.getByRole("link", { name: "Kampanie", exact: true }).click();
  await page
    .getByRole("button", { name: "Nowa kampania", exact: true })
    .click();
  const campaignName = `Browser campaign ${Date.now()}`;
  await page.getByLabel("Nazwa kampanii").fill(campaignName);
  await page
    .getByLabel("Skrzynka nadawcza")
    .selectOption({ label: `${mailboxName} — Wymaga sprawdzenia` });
  await page
    .getByLabel("Cel wiadomości", { exact: true })
    .selectOption("marketing");
  await expect(
    page.getByLabel("Śledź otwarcia i kliknięcia (opcjonalne)", {
      exact: false,
    }),
  ).not.toBeChecked();
  await page
    .getByLabel("Śledź otwarcia i kliknięcia (opcjonalne)", { exact: false })
    .check();
  await page
    .getByLabel("Cel wiadomości", { exact: true })
    .selectOption("correspondence");
  await page.getByLabel("Dobór języka").selectOption("fixed");
  await page
    .getByRole("combobox", { name: "Język kampanii", exact: true })
    .selectOption("pl");
  await page.getByRole("checkbox", { name: new RegExp(contactEmail) }).check();
  await page.getByRole("button", { name: "Dalej", exact: true }).click();
  await page.getByLabel("Temat wiadomości").fill("Witaj {{name}}");
  await page
    .getByLabel("Treść wiadomości", { exact: true })
    .fill("To jest zwykła wiadomość dla {{name}}.");

  await page
    .getByRole("button", { name: "Zapisz szkic kampanii", exact: true })
    .click();
  const campaignCard = page
    .getByRole("article")
    .filter({ hasText: campaignName });
  await expect(
    campaignCard.getByText("Szkic · Odbiorcy: 1", { exact: true }),
  ).toBeVisible();
  await campaignCard
    .getByText("Test zapisanej kampanii", { exact: true })
    .click();
  await campaignCard
    .getByLabel("Adres odbiorcy testu kampanii", { exact: true })
    .fill("browser@example.test");
  await expect(
    campaignCard.getByLabel("Wariant języka testu", { exact: true }),
  ).toHaveValue("pl");
  page.once("dialog", (dialog) => dialog.accept());
  await campaignCard
    .getByRole("button", { name: "Wyślij test kampanii", exact: true })
    .click();
  await expect(campaignCard.getByRole("status")).toContainText(
    "Test zablokowany.",
  );
  await expect(
    campaignCard.getByText("Szkic · Odbiorcy: 1", { exact: true }),
  ).toBeVisible();
  await campaignCard
    .getByText("Test zapisanej kampanii", { exact: true })
    .click();
  await campaignCard
    .getByRole("button", { name: "Edytuj szkic", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Edycja szkicu", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "3 Harmonogram", exact: true })
    .click();
  await page.getByLabel("Limit dzienny", { exact: true }).fill("15");
  await page
    .getByRole("button", { name: "Zapisz szkic kampanii", exact: true })
    .click();
  await campaignCard
    .getByRole("button", { name: "Podgląd wiadomości", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Witaj Browser contact" }),
  ).toBeVisible();
  await campaignCard
    .getByRole("button", { name: "Przygotuj wysyłkę", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "Operacja zablokowana" }),
  ).toBeVisible();
  await expect(
    campaignCard.getByText("Szkic · Odbiorcy: 1", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Nowa kampania", exact: true })
    .click();
  await page.getByLabel("Cel wiadomości").selectOption("marketing");
  await page
    .getByRole("button", { name: "2 Treść wiadomości", exact: true })
    .click();
  await expect(
    page.getByRole("toolbar", { name: "Formatowanie wiadomości" }),
  ).toBeVisible();
  await page
    .getByRole("textbox", { name: "Treść wiadomości", exact: true })
    .fill("Wiadomość testowa edytora");
  await page.getByRole("button", { name: "Pogrubienie", exact: true }).click();
  await page.getByRole("link", { name: "Ustawienia", exact: true }).click();
  await page.getByRole("link", { name: "Rozmowy", exact: true }).click();
  await page
    .getByRole("button", { name: /Browser inbox fixture message/ })
    .click();
  await expect(
    page.getByText("Synthetic browser message.", { exact: true }),
  ).toBeVisible();
  await page
    .getByLabel("Osoba odpowiedzialna za rozmowę")
    .selectOption({ label: "browser-owner" });
  await page
    .getByRole("combobox", { name: "Przypisanie", exact: true })
    .selectOption("me");
  await expect(
    page.getByRole("button", { name: /Browser inbox fixture message/ }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Oznacz jako przeczytane", exact: true })
    .click();
  await expect(
    page.getByRole("button", {
      name: "Oznacz jako nieprzeczytane",
      exact: true,
    }),
  ).toBeVisible();
  // Keep the mutation pending after the server changes state. Navigation must
  // not reuse the previous revision while its response is still in flight.
  await page.route("**/api/v1/conversations/*/", async (route) => {
    if (
      route.request().method() === "PATCH" &&
      route.request().postDataJSON()?.state
    ) {
      const response = await route.fetch();
      await new Promise((resolve) => setTimeout(resolve, 200));
      await route.fulfill({ response });
    } else await route.continue();
  });
  await page.getByRole("button", { name: "Archiwizuj", exact: true }).click();
  await page.getByLabel("Widok rozmów").selectOption("archived");
  await page
    .getByRole("button", { name: /Browser inbox fixture message/ })
    .click();
  await page.getByRole("button", { name: "Przywróć", exact: true }).click();
  await page.getByLabel("Widok rozmów").selectOption("active");
  await page
    .getByRole("button", { name: /Browser inbox fixture message/ })
    .click();
  await page.unroute("**/api/v1/conversations/*/");
  await page
    .getByRole("button", { name: "Odpowiedz wszystkim", exact: true })
    .click();
  await expect(page.getByLabel("Odbiorca wiadomości")).toHaveValue(
    "fixture@example.test",
  );
  await expect(
    page.getByRole("textbox", { name: "Dodatkowi odbiorcy Do", exact: true }),
  ).toHaveValue("team-reply@example.test");
  await expect(
    page.getByRole("textbox", { name: "DW", exact: true }),
  ).toHaveValue("copied@example.test");
  await page
    .getByRole("textbox", { name: "UDW", exact: true })
    .fill("hidden@example.test");
  await page
    .getByLabel("Treść wiadomości", { exact: true })
    .fill("Test reply without external delivery");
  await page
    .getByRole("button", { name: "Wyślij wiadomość", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({
      hasText: "Operacja nie powiodła się lub wątek został zmieniony",
    }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Zapisz szkic wiadomości", exact: true })
    .click();
  await expect(page.getByRole("status")).toHaveText(
    "Szkic wiadomości zapisany.",
  );
  await page.getByLabel("Dodaj załącznik", { exact: true }).setInputFiles({
    name: "browser-attachment.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Private browser attachment"),
  });
  await expect(
    page.getByText("browser-attachment.txt (26 B)", { exact: false }),
  ).toBeVisible();

  await page
    .getByRole("button", { name: "Zamknij formularz", exact: true })
    .click();
  const draftsPanel = page.locator("details").filter({
    has: page.locator("summary", { hasText: "Moje szkice wiadomości" }),
  });
  await draftsPanel.locator("summary").click();
  await draftsPanel
    .getByRole("button", {
      name: "Re: Browser inbox fixture message",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("textbox", { name: "Treść wiadomości", exact: true }),
  ).toHaveValue("Test reply without external delivery");
  await expect(
    page.getByRole("textbox", { name: "UDW", exact: true }),
  ).toHaveValue("hidden@example.test");
  await expect(
    page.getByText("browser-attachment.txt (26 B)", { exact: false }),
  ).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await draftsPanel
    .getByRole("button", { name: "Usuń szkic", exact: true })
    .click();
  await expect(
    page.getByRole("textbox", { name: "Treść wiadomości", exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Przekaż tekst", exact: true })
    .click();
  await expect(
    page.getByRole("textbox", { name: "Temat wiadomości", exact: true }),
  ).toHaveValue("Fwd: Browser inbox fixture message");
  await expect(
    page.getByRole("textbox", { name: "Treść wiadomości", exact: true }),
  ).toHaveValue(/Synthetic browser message/);
  page.once("dialog", (dialog) => dialog.accept());
  await page
    .getByRole("button", { name: "Zamknij formularz", exact: true })
    .click();
  await page
    .getByRole("link", { name: "Utwórz zadanie z rozmowy", exact: true })
    .click();
  await expect(
    page.getByText("Zadanie powiązane z: Browser inbox fixture message", {
      exact: true,
    }),
  ).toBeVisible();
  const conversationTask = `Conversation task ${Date.now()}`;
  await page
    .getByLabel("Nazwa zadania", { exact: true })
    .fill(conversationTask);
  await page
    .getByLabel("Termin zadania", { exact: true })
    .fill("2020-01-01T11:00");
  await page
    .getByLabel("Opiekun nowego zadania")
    .selectOption({ label: "browser-owner" });
  const linkedResponse = page.waitForResponse(
    (response) =>
      response.url().endsWith("/tasks/") &&
      response.request().method() === "POST",
  );
  await page
    .getByRole("button", { name: "Dodaj zadanie", exact: true })
    .click();
  const linkedTask = await (await linkedResponse).json();
  expect(linkedTask.thread_id).toBeTruthy();
  expect(linkedTask.contact_id).toBeTruthy();
  execFileSync(
    "../backend/.venv/bin/python",
    [
      "manage.py",
      "shell",
      "-c",
      "from sales.reminders import materialize; materialize()",
    ],
    { cwd: "../backend", env: process.env },
  );
  await page.reload();
  await page.getByRole("button", { name: /^Przypomnienia:/ }).click();
  const reminderPanel = page.getByRole("region", {
    name: "Przypomnienia",
    exact: true,
  });
  await expect(reminderPanel).toContainText(conversationTask);
  await reminderPanel
    .getByRole("button", { name: "Przypomnij za godzinę", exact: true })
    .click();
  await expect(reminderPanel).not.toContainText(conversationTask);
  await page.getByRole("button", { name: /^Przypomnienia:/ }).click();
  const conversationTaskRow = page
    .getByRole("listitem")
    .filter({ hasText: conversationTask });
  await conversationTaskRow
    .getByRole("button", { name: "Edytuj zadanie", exact: true })
    .click();
  await page
    .getByLabel("Opiekun zadania", { exact: true })
    .selectOption({ label: "browser-owner" });
  await page
    .getByRole("button", { name: "Zapisz zadanie", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Zapisz zadanie", exact: true }),
  ).toHaveCount(0);
  await conversationTaskRow
    .getByRole("button", { name: "Zakończ zadanie", exact: true })
    .click();
  await expect(conversationTaskRow).toHaveCount(0);
  await page.getByRole("link", { name: "Ustawienia", exact: true }).click();
  await page.getByRole("link", { name: "Sprzedaż", exact: true }).click();
  await page.getByRole("button", { name: "Dodaj szansę", exact: true }).click();
  const dealName = `Browser opportunity ${Date.now()}`;
  await page.getByLabel("Nazwa szansy", { exact: true }).fill(dealName);
  await page
    .getByLabel("Kontakt szansy")
    .selectOption({ label: "Browser inbox contact" });
  await page.getByLabel("Wartość szansy").fill("125.50");
  await page.getByLabel("Zadanie kontrolne za dni (opcjonalne)").fill("2");
  await page
    .getByRole("button", { name: "Zapisz szansę", exact: true })
    .click();
  await page.getByRole("button", { name: new RegExp(dealName) }).click();
  await page.getByLabel("Zmień etap").selectOption("won");
  await page
    .getByRole("button", { name: "Zapisz zmiany szansy", exact: true })
    .click();
  await expect(page.getByLabel("Zmień etap")).toHaveValue("won");
  await page
    .getByRole("link", { name: "Utwórz zadanie dla szansy", exact: true })
    .click();
  await expect(
    page.getByText(`Zadanie powiązane z: ${dealName}`, { exact: true }),
  ).toBeVisible();
  const taskName = `Browser task ${Date.now()}`;
  await page.getByLabel("Nazwa zadania").fill(taskName);
  await page.getByLabel("Termin zadania").fill("2026-12-24T12:00");
  await page
    .getByRole("button", { name: "Dodaj zadanie", exact: true })
    .click();
  await expect(
    page.getByRole("listitem").filter({ hasText: taskName }),
  ).toBeVisible();
  const createdTasks = await page.request.get("/api/v1/tasks/");
  const linkedDealTask = (await createdTasks.json()).results.find(
    (task: { title: string }) => task.title === taskName,
  );
  expect(linkedDealTask.opportunity_id).toBeTruthy();
  const taskRow = page.getByRole("listitem").filter({ hasText: taskName });
  await taskRow
    .getByRole("button", { name: "Edytuj zadanie", exact: true })
    .click();
  const taskEditor = page.locator("form").filter({
    has: page.getByRole("heading", { name: "Edytuj zadanie", exact: true }),
  });
  await taskEditor.getByLabel("Termin zadania").fill("2026-12-25T13:00");
  await taskEditor
    .getByRole("button", { name: "Zapisz zadanie", exact: true })
    .click();
  await expect(taskEditor).toHaveCount(0);
  await taskRow.getByRole("button", { name: "Zakończ zadanie" }).click();
  await expect(taskRow).toHaveCount(0);
  await page.getByLabel("Pokaż również zakończone zadania").check();
  await taskRow
    .getByRole("button", { name: "Otwórz ponownie", exact: true })
    .click();
  await expect(
    taskRow.getByRole("button", { name: "Zakończ zadanie" }),
  ).toBeVisible();
  await taskRow.getByRole("button", { name: "Zakończ zadanie" }).click();
  await page.getByLabel("Pokaż również zakończone zadania").uncheck();
  await expect(taskRow).toHaveCount(0);
  await page.getByRole("link", { name: "Ustawienia", exact: true }).click();
  await page.getByRole("link", { name: "Raporty", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Jak czytać wyniki", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Śledzenie wyłączone — otwarcia i kliknięcia nie są zbierane.",
      { exact: true },
    ),
  ).toBeVisible();
  await page.getByRole("button", { name: "Sprzedaż", exact: true }).click();
  await expect(
    page.getByRole("row").filter({ hasText: "Wygrana" }),
  ).toContainText("EUR");
  await page.getByRole("link", { name: "Ustawienia", exact: true }).click();
  await page.getByLabel("Język interfejsu").selectOption("en");
  await expect(
    page.getByRole("heading", { name: "Settings", exact: true }),
  ).toBeVisible();
  await page.getByLabel("Interface language").selectOption("pl");
  await page.getByRole("button", { name: "Włącz ciemny motyw" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    await expect(page.getByLabel("Nazwa przestrzeni")).toBeVisible();
  }
  const modules = [
    ["today", "Dzisiaj", "Today"],
    ["contacts", "Kontakty", "Contacts"],
    ["campaigns", "Kampanie", "Campaigns"],
    ["conversations", "Rozmowy", "Conversations"],
    ["sales", "Sprzedaż", "Sales"],
    ["reports", "Raporty", "Reports"],
    ["mailboxes", "Skrzynki", "Mailboxes"],
    ["settings", "Ustawienia", "Settings"],
  ];
  for (const variant of ["light-pl", "dark-en"]) {
    await page
      .getByLabel(/Język interfejsu|Interface language/)
      .selectOption(variant === "light-pl" ? "pl" : "en");
    await page
      .getByRole("button", {
        name:
          variant === "light-pl" ? "Włącz jasny motyw" : "Switch to dark theme",
      })
      .click();
    await expect(page.locator("html")).toHaveAttribute(
      "lang",
      variant === "light-pl" ? "pl" : "en",
    );
    for (const [id, pl, en] of modules) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page
        .getByRole("navigation", {
          name: variant === "light-pl" ? "Nawigacja główna" : "Main navigation",
        })
        .getByRole("link", {
          name: variant === "light-pl" ? pl : en,
          exact: true,
        })
        .click();
      await expect(
        page
          .getByRole("heading", {
            name: variant === "light-pl" ? pl : en,
            exact: true,
          })
          .first(),
      ).toBeVisible();
      await expect(page.getByText(/^(Ładowanie|Loading)/)).toHaveCount(0);
      if (id === "contacts") {
        await expect(page.locator(".contacts-table tbody tr")).toHaveCount(25);
      }
      if (id === "campaigns")
        await expect(
          page.getByRole("article").filter({ hasText: campaignName }),
        ).toBeVisible();
      if (id === "conversations")
        await expect(
          page.getByRole("button", { name: /Browser inbox fixture message/ }),
        ).toBeVisible();
      if (id === "sales")
        await expect(
          page.getByRole("button", { name: new RegExp(dealName) }),
        ).toBeVisible();
      if (id === "reports") {
        await page
          .getByRole("button", {
            name: variant === "light-pl" ? "Sprzedaż" : "Sales",
            exact: true,
          })
          .click();
        await expect(
          page.getByRole("row").filter({ hasText: "EUR" }),
        ).toBeVisible();
      }
      if (id === "mailboxes")
        await expect(
          page.getByRole("article").filter({ hasText: mailboxName }),
        ).toBeVisible();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: testInfo.outputPath(`${id}-${variant}-desktop.png`),
        fullPage: true,
      });
      if (variant === "dark-en")
        await page.setViewportSize({ width: 390, height: 844 });
      await auditAccessibility(page, testInfo, `${id}-${variant}`);
      if (id === "reports" && variant === "dark-en") {
        const pipeline = page.getByRole("region", {
          name: "Current sales pipeline — independent of date filters",
          exact: true,
        });
        await pipeline.focus();
        await page.keyboard.press("ArrowRight");
        await expect
          .poll(() => pipeline.evaluate((element) => element.scrollLeft))
          .toBeGreaterThan(0);
      }
      for (const width of [320, 640, 1024]) {
        await page.setViewportSize({ width, height: 900 });
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBeTruthy();
      }
      await page.setViewportSize({ width: 390, height: 844 });
      expect(
        await page.locator(".contact-tools select").evaluateAll((elements) =>
          elements.every((element) => {
            const control = element.getBoundingClientRect();
            const label = element.closest("label")?.getBoundingClientRect();
            return (
              !label ||
              (control.left >= label.left - 1 &&
                control.right <= label.right + 1)
            );
          }),
        ),
      ).toBeTruthy();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: testInfo.outputPath(`${id}-${variant}-mobile.png`),
        fullPage: true,
      });
      await page
        .getByRole("link", {
          name:
            variant === "light-pl" ? "Przejdź do treści" : "Skip to content",
          exact: true,
        })
        .focus();
      await page.keyboard.press("Enter");
      await expect(page.locator("#main")).toBeFocused();
    }
  }
  await page.getByLabel("Interface language").selectOption("pl");
  await page.setViewportSize({ width: 1920, height: 900 });
  await page.screenshot({
    path: "test-results/workspace-desktop.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Otwórz menu" }).click();
  await expect(
    page
      .getByRole("navigation", { name: "Nawigacja główna" })
      .getByRole("link", { name: "Kontakty", exact: true }),
  ).toBeVisible();
  await expect(
    page.locator("#primary-navigation [aria-current=page]"),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Otwórz menu" })).toBeFocused();
  const more = page.getByRole("button", { name: "Więcej", exact: true });
  await more.click();
  await page.keyboard.press("Escape");
  await expect(more).toBeFocused();
  const reminders = page.getByRole("button", { name: /^Przypomnienia:/ });
  await reminders.click();
  await expect(
    page.getByRole("region", { name: "Przypomnienia", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(reminders).toBeFocused();
  await page.screenshot({
    path: "test-results/workspace-mobile.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Wyloguj", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Zaloguj się" }),
  ).toBeVisible();
  await page.getByLabel("Nazwa użytkownika").fill("browser-owner");
  await page
    .getByLabel("Hasło", { exact: true })
    .fill("browser-test-password-only");
  await page.getByRole("button", { name: "Zaloguj się", exact: true }).click();
  await page.getByLabel("Użyj kodu odzyskiwania").check();
  await page.getByLabel("Kod odzyskiwania", { exact: true }).fill(recoveryCode);
  await page
    .getByRole("button", { name: "Potwierdź kod", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Ustawienia", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("combobox", { name: "Sekcje ustawień", exact: true })
    .selectOption("security");
  await page
    .getByRole("button", { name: "Zakończ sesję", exact: true })
    .last()
    .click();
  await expect(
    page.getByRole("heading", { name: "Zaloguj się" }),
  ).toBeVisible();
});

test("malformed session response fails closed", async ({ page }) => {
  await page.route("**/api/v1/session/", (route) =>
    route.fulfill({ json: { username: "unexpected" } }),
  );
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Brak połączenia" }),
  ).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Nawigacja główna" }),
  ).toHaveCount(0);
});

test("tracking capsule redirects only after matching digest acknowledgement", async ({
  page,
}) => {
  const fixture = JSON.parse(
    execFileSync(
      "../backend/.venv/bin/python",
      ["../tests/tracking_browser_fixture.py"],
      { encoding: "utf8" },
    ),
  );
  let recorded = false;
  await page.route("https://tracking.example.test/**", async (route) => {
    if (route.request().method() === "POST") {
      expect(route.request().postDataJSON()).toEqual({
        digest: fixture.digest,
      });
      expect(route.request().url()).not.toContain("private-fixture");
      recorded = true;
      await route.fulfill({ json: { recorded: true } });
    } else
      await route.fulfill({ contentType: "text/html", body: fixture.html });
  });
  await page.route("https://destination.example.test/**", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<p>Destination fixture</p>",
    }),
  );
  await page.goto(
    `https://tracking.example.test/t/click/fixture/token/#${fixture.capsule}`,
  );
  await expect(page).toHaveURL(fixture.destination);
  expect(recorded).toBeTruthy();
  recorded = false;
  await page.unroute("https://tracking.example.test/**");
  await page.route("https://tracking.example.test/**", (route) =>
    route.request().method() === "POST"
      ? route.fulfill({ status: 400, json: { error: "invalid_capsule" } })
      : route.fulfill({ contentType: "text/html", body: fixture.html }),
  );
  await page.goto(
    `https://tracking.example.test/t/click/fixture/token/#${fixture.capsule}`,
  );
  await expect(page.locator("#status")).toContainText("Link unavailable");
  expect(page.url()).toContain("tracking.example.test");
});
