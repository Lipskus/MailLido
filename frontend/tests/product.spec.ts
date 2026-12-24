import { execFileSync } from "node:child_process";
import { test, expect } from "@playwright/test";
import { auditAccessibility } from "./accessibility";

test("empty workspace, explicit demo, settings and P0 layouts", async ({
  page,
}, info) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const capture = async (name: string) => {
    await expect(page.getByText(/^(Ładowanie|Loading)/)).toHaveCount(0);
    if (page.viewportSize()?.width === 1672)
      await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: info.outputPath(name + ".png"),
      fullPage: false,
    });
    expect
      .soft(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name,
      )
      .toBe(true);
  };
  await page.setViewportSize({ width: 1672, height: 941 });
  await page.goto("/");
  await expect(page.getByLabel("Nazwa użytkownika")).toBeVisible();
  await capture("22-login");
  await page.getByRole("button", { name: "Pokaż hasło" }).click();
  await expect(page.locator("#login-password")).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Ukryj hasło" }).click();
  await expect(page.locator("#login-password")).toHaveAttribute(
    "type",
    "password",
  );
  await page.locator(".login summary").click();
  await capture("22-login-help");
  await page.locator(".login summary").click();
  await page.getByLabel("Nazwa użytkownika").fill("browser-owner");
  await page
    .getByLabel("Hasło", { exact: true })
    .fill("wrong-fixture-password");
  await page.getByRole("button", { name: "Zaloguj się", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Nie udało się zalogować",
  );
  await capture("22-login-error");
  await page
    .getByLabel("Hasło", { exact: true })
    .fill("browser-test-password-only");
  await page.getByRole("button", { name: "Zaloguj się", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Pierwsze uruchomienie", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".setup-banner")).toBeVisible();
  await expect(page.locator(".readiness-list li")).toHaveCount(4);
  await page.setViewportSize({ width: 1671, height: 941 });
  await page.screenshot({
    path: info.outputPath("empty-onboarding.png"),
    fullPage: false,
  });
  await auditAccessibility(page, info, "empty-onboarding");
  page.once("dialog", (dialog) => dialog.accept());
  await page
    .getByRole("button", { name: "Dodaj dane demo", exact: true })
    .click();
  await expect(
    page.getByText("Dane demonstracyjne", { exact: true }),
  ).toBeVisible();
  const reply = page
    .locator(".reply-line")
    .filter({ hasText: /Demo · Współpraca/ });
  const event = page
    .locator(".desk-event")
    .filter({ hasText: /Demo · Współpraca/ });
  await expect(reply).toBeVisible();
  await expect(event).toBeVisible();
  await expect(reply).toHaveAttribute("href", /^#conversations[?]thread=.+/);
  await expect(event).toHaveAttribute(
    "href",
    (await reply.getAttribute("href"))!,
  );
  await expect(page.locator(".reply-line")).toHaveCount(6);
  await expect(page.locator(".reply-line").first()).toContainText("Anna Nowak");
  await expect(page.locator(".desk-campaign")).toHaveCount(3);
  await expect(page.locator(".desk-event")).toHaveCount(5);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator(".planner")).toBeVisible();
  const layout = await page.evaluate(() =>
    [
      ".pulse-strip",
      ".planner",
      ".reply-line",
      ".desk-campaign",
      ".desk-event",
    ].map((selector) => {
      const { x, y, bottom } = document
        .querySelector(selector)!
        .getBoundingClientRect();
      return { x, y, bottom };
    }),
  );
  expect(Math.abs(layout[0].y - layout[1].y)).toBeLessThan(4);
  expect(layout[1].x).toBeGreaterThan(layout[0].x);
  expect(Math.max(...layout.slice(2).map((row) => row.bottom))).toBeLessThan(
    900,
  );
  await page.setViewportSize({ width: 1672, height: 941 });
  await page.screenshot({ path: info.outputPath("today-review.png") });
  await page.getByRole("link", { name: "Nowa kampania", exact: true }).click();
  await expect(page.getByLabel("Nazwa kampanii")).toBeVisible();
  await page.getByLabel("Nazwa kampanii").fill("Partnerzy DACH");
  await expect(
    page.getByLabel("Skrzynka nadawcza").locator("option"),
  ).toHaveCount(2);
  await page.getByLabel("Skrzynka nadawcza").selectOption({ index: 1 });
  await page.locator(".audience-list input").first().check();
  for (const [i, label] of [
    "06-audience",
    "07-editor",
    "08-schedule",
    "09-review",
  ].entries()) {
    await page.locator(".wizard-nav button").nth(i).click();
    await expect(page.locator(".wizard-nav [aria-current=step]")).toHaveCount(
      1,
    );
    if (i === 1) {
      await page.getByLabel("Temat wiadomości").fill("Spotkanie w Berlinie");
      await page
        .getByLabel("Treść wiadomości", { exact: true })
        .fill(
          "Dzień dobry, czy możemy porozmawiać o współpracy w regionie DACH?",
        );
      await expect(page.locator(".copy-proof")).toContainText("Berlinie");
    }
    if (i === 2)
      await expect(page.locator(".window-list .result-line")).toHaveCount(3);
    if (i === 3)
      await expect(page.locator(".server-review")).toContainText(
        "Brak dostępnych odbiorców",
      );
    await capture(label);
  }
  await page.goto("/#today");
  await page.getByRole("button", { name: /^Zadania →/ }).click();
  await expect(page.locator(".planner input[type=date]")).toBeVisible();
  await expect(page.locator(".days button").first()).toBeVisible();
  await capture("32-agenda");
  const filePromise = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Pobierz .ics", exact: true })
    .first()
    .click();
  const calendarFile = await filePromise;
  const text = (await import("node:fs")).readFileSync(
    await calendarFile.path(),
    "utf8",
  );
  expect(text).toContain("LOCATION:Demo\\, sala A\\; Szczecin");
  expect(text).toMatch(/DTSTART:\d{8}T\d{6}Z\r\nDTEND:\d{8}T\d{6}Z/);
  expect(text).not.toContain("ATTENDEE:");
  expect(
    text.split("\r\n").every((line) => Buffer.byteLength(line) <= 75),
  ).toBe(true);
  await page.locator(".days button").first().click();
  await expect(page.locator(".planner input[type=date]")).toHaveValue(/-01$/);
  await page.locator(".days button").first().click();
  await page.getByRole("button", { name: /^Dzisiaj →/ }).click();
  const demo = await page.request.get("/api/v1/system/demo/");
  expect((await demo.json()).active).toBe(true);
  for (const theme of ["light", "dark"]) {
    if (theme === "dark")
      await page
        .getByRole("button", { name: "Włącz ciemny motyw", exact: true })
        .click();
    for (const module of [
      "today",
      "contacts",
      "campaigns",
      "conversations",
      "sales",
      "reports",
      "mailboxes",
      "settings",
    ]) {
      await page.setViewportSize({ width: 1920, height: 900 });
      await page.goto(`/#${module}`);
      if (module === "conversations")
        await expect(page.locator(".thread-context")).toBeVisible();
      await expect(page.locator("main h1")).toBeVisible();
      await expect(page.getByText(/^(Ładowanie|Loading)/)).toHaveCount(0);
      for (const width of [1920, 1672, 1440, 1024, 768, 390, 320]) {
        await page.setViewportSize({
          width,
          height: width === 1672 ? 941 : 900,
        });
        expect
          .soft(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            `${module} ${theme} ${width}px overflow`,
          )
          .toBe(true);
        if (width === 1672 || width === 1920 || width === 390)
          await page.screenshot({
            path: info.outputPath(`${module}-${theme}-${width}.png`),
            fullPage: width !== 1672,
          });
      }
      await auditAccessibility(page, info, `${module}-${theme}`);
    }
  }
  await page.setViewportSize({ width: 1672, height: 941 });
  await page.getByRole("button", { name: "Włącz jasny motyw" }).click();
  for (const section of [
    "general",
    "security",
    "setup",
    "mailboxes",
    "team",
    "public",
    "storage",
    "audit",
  ]) {
    await page.goto(`/#settings?section=${section}`);
    await expect(page.locator(".settings-page")).toBeVisible();
    await expect(page.getByText(/^(Ładowanie|Loading)/)).toHaveCount(0);
    const nav = page.locator(".settings-page > .section-navigation");
    const body = page.locator(".settings-body");
    await expect(body).toBeVisible();
    expect(
      (await nav.boundingBox())!.x + (await nav.boundingBox())!.width,
    ).toBeLessThan((await body.boundingBox())!.x);
    if (section === "audit") {
      await page.locator(".audit-list tbody button").first().click();
      await expect(page.locator(".audit-info")).toContainText("UTC");
    }
    await page.screenshot({
      path: info.outputPath(`settings-${section}.png`),
      fullPage: false,
    });
    await auditAccessibility(page, info, `settings-${section}`);
  }
  await page.goto("/#contacts");
  await page.getByRole("button", { name: "Anna Nowak", exact: true }).click();
  await expect(page.locator(".record-page")).toBeVisible();
  await expect(page.getByLabel("Nowa notatka")).toBeVisible();
  await page.screenshot({
    path: info.outputPath("contact-detail.png"),
    fullPage: false,
  });
  await auditAccessibility(page, info, "contact-detail");
  await page.keyboard.press("Escape");
  await expect(page.locator(".record-page")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Anna Nowak", exact: true }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Anna Nowak", exact: true }).click();
  await page.getByRole("link", { name: "Napisz wiadomość" }).click();
  await expect(
    page.getByLabel("Odbiorca wiadomości", { exact: true }),
  ).toHaveValue("contact-1@maillido.example.test");
  await expect(page.getByLabel("Cel wiadomości")).toHaveValue("correspondence");
  await page.getByRole("button", { name: "Zamknij formularz" }).click();
  await page.goto("/#contacts");
  await page.getByRole("button", { name: "Grupy", exact: true }).click();
  await page.getByLabel("Nazwa grupy", { exact: true }).fill("Pilotaż");
  await page.getByRole("button", { name: "Utwórz grupę", exact: true }).click();
  await expect(
    page.locator(".group-desk h3").filter({ hasText: "Pilotaż · 0" }),
  ).toBeVisible();
  await page
    .locator(".section-tabs")
    .getByRole("button", { name: "Osoby", exact: true })
    .click();
  await page.locator(".contacts-table input[type=checkbox]").first().check();
  await page
    .getByRole("combobox", { name: "Grupa ręczna", exact: true })
    .selectOption({ label: "Pilotaż" });
  await page
    .getByRole("button", { name: "Dodaj do grupy", exact: true })
    .click();
  await expect(page.getByText("Dodano kontakty do grupy.")).toBeVisible();
  await page.getByRole("button", { name: "Grupy", exact: true }).click();
  await page.getByRole("button", { name: /Pilotaż/ }).click();
  await expect(
    page.locator(".group-desk h3").filter({ hasText: "Pilotaż · 1" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Usuń z grupy", exact: true }).click();
  await expect(
    page.locator(".group-desk h3").filter({ hasText: "Pilotaż · 0" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Partnerzy/ }).click();
  await expect(page.getByLabel("Filtr tagów")).toHaveValue("Partnerzy");
  await page.getByRole("button", { name: "Wykluczenia", exact: true }).click();
  await page.getByLabel("Zakres blokady", { exact: true }).selectOption("all");
  await expect(page.locator(".contacts-table tbody tr").first()).toContainText(
    "Cała wysyłka",
  );
  await expect(page.locator(".contacts-table tbody tr").first()).toContainText(
    /\d{4}/,
  );
  await page.getByLabel("Zakres blokady", { exact: true }).selectOption("");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#conversations");
  await page.getByRole("button", { name: /Demo · Współpraca/ }).click();
  await expect(page.locator(".thread-list")).toBeHidden();
  await page
    .getByRole("button", { name: "Wróć do listy rozmów", exact: true })
    .click();
  await expect(page.locator(".thread-list")).toBeVisible();
  await page.setViewportSize({ width: 1672, height: 941 });
  await page.locator(".thread-item").first().click();
  await expect(page.locator(".thread-context")).toBeVisible();
  await page.getByRole("button", { name: "Włącz ciemny motyw" }).click();
  await capture("25-dark-thread");
  await page.getByRole("button", { name: "Włącz jasny motyw" }).click();
  await capture("11-thread");
  await page.getByRole("button", { name: "Odpowiedz", exact: true }).click();
  await expect(page.locator(".thread-reader .composer-fields")).toBeVisible();
  await capture("11-reply");
  await page.setViewportSize({ width: 390, height: 844 });
  await capture("26-mobile-reply");
  await page.setViewportSize({ width: 1672, height: 941 });
  await page
    .getByRole("button", { name: "Zamknij formularz", exact: true })
    .click();
  await page.getByRole("button", { name: "Do kosza", exact: true }).click();
  await expect(page.locator(".thread-context")).toHaveCount(0);
  await page.getByLabel("Widok rozmów").selectOption("trash");
  await page.locator(".thread-item").first().click();
  await page.getByRole("button", { name: "Usuń trwale", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("Załączniki");
  await capture("12-trash");
  await page.getByRole("button", { name: "Anuluj", exact: true }).click();
  await page.getByRole("button", { name: "Przywróć", exact: true }).click();
  await expect(page.locator(".thread-list")).toContainText("Brak rozmów");
  await page.goto("/#contacts");
  for (const [label, name] of [
    ["Firmy", "30-companies"],
    ["Grupy", "31-groups"],
    ["Wykluczenia", "28-exclusions"],
    ["Import CSV / XLSX", "04-import"],
  ]) {
    await page
      .locator(".section-tabs")
      .getByRole("button", { name: label, exact: true })
      .click();
    if (name === "28-exclusions")
      await expect(page.locator(".exclusion-history")).toContainText(
        "Cała wysyłka",
      );
    if (name === "31-groups")
      await expect(
        page.locator(".group-desk .session-list li").first(),
      ).toBeVisible();
    if (name === "30-companies")
      await expect(page.locator(".company-context")).toBeVisible();
    if (name === "30-companies")
      await expect(
        page.locator(".companies-page .inspector a").first(),
      ).toBeVisible();
    if (name === "31-groups") {
      await page.getByText("Nowy segment", { exact: true }).click();
      await page.getByLabel("Nazwa segmentu").fill("DACH");
      await page
        .locator(".group-list select[name=language]")
        .selectOption("de");
      await page.getByRole("button", { name: "Zapisz segment" }).click();
      await expect(
        page.locator(".group-desk h3").filter({ hasText: "DACH" }),
      ).toBeVisible();
    }
    await capture(name);
  }
  await page.getByLabel("Plik CSV / XLSX", { exact: true }).setInputFiles({
    name: "sample.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "email,name,company,language\nexample@example.test,Alex,Northline,en\ninvalid,Adam,Vertex,pl",
    ),
  });
  await expect(
    page.getByText("Mapowanie kolumn CSV", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Sprawdź import" }).click();
  await expect(
    page.getByRole("button", { name: "Zatwierdź import" }),
  ).toBeDisabled();
  await expect(
    page.getByRole("region", { name: "Podgląd", exact: true }),
  ).toContainText("Alex");
  await capture("04-import-preview");
  await page
    .getByLabel("Wiersz 3 · email", { exact: true })
    .fill("corrected@example.test");
  await page.getByRole("button", { name: "Popraw i sprawdź" }).click();
  await expect(
    page.getByRole("region", { name: "Podgląd", exact: true }),
  ).toContainText("corrected@example.test");
  await expect(
    page.getByRole("button", { name: "Zatwierdź import" }),
  ).toBeEnabled();
  await capture("04-corrected");
  await page.goto("/#sales");
  await page.locator(".deal-card").first().click();
  await expect(page.locator(".deal-sheet")).toBeVisible();
  await capture("14-deal");
  await expect(page.locator(".deal-body .next-action").first()).toBeVisible();
  await page.locator(".deal-body a[href^='#contacts']").click();
  await expect(page.locator(".linked-deal").first()).toBeVisible();
  await page.locator(".linked-deal").first().click();
  await expect(page.locator(".deal-body .next-action").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await page.goto("/#campaigns");
  await page.getByLabel("Autor kampanii").fill("missing-author-123");
  await expect(
    page.getByText("Brak wyników wyszukiwania", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Wyczyść filtry", exact: true })
    .click();
  await expect(page.locator(".campaign-row")).toHaveCount(3);
  await page.locator(".campaign-row h2 button").nth(1).click();
  await expect(page.locator(".campaign-directory .inspector h2")).toHaveText(
    await page.locator(".campaign-row h2").nth(1).innerText(),
  );
  await expect(page.locator(".campaign-info")).toContainText("Europe/Warsaw");
  await page.getByRole("button", { name: "Odbiorcy i kroki" }).click();
  const rows = page.locator(".recipient-steps button");
  await expect(rows).toHaveCount(4);
  await rows.nth(1).click();
  await expect(page.locator(".delivery-history h3")).toHaveText(
    await rows.nth(1).locator("strong").innerText(),
  );
  await page.getByLabel("Szukaj odbiorcy").fill("not-a-recipient");
  await expect(rows).toHaveCount(0);
  await expect(page.locator(".delivery-history h3")).toHaveCount(0);
  await page.getByLabel("Szukaj odbiorcy").clear();
  await capture("10-campaign");
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Odbiorcy i kroki" }),
  ).toBeFocused();
  await page.goto("/#mailboxes");
  await page
    .getByRole("button", { name: "Dodaj skrzynkę", exact: true })
    .click();
  await expect(page.locator(".mailbox-form")).toBeVisible();
  await page
    .getByLabel("Nazwa skrzynki", { exact: true })
    .fill("MailLido Team");
  await page.getByLabel("Adres e-mail skrzynki").fill("team@example.test");
  await page.getByRole("button", { name: "Dalej", exact: true }).click();
  for (const protocol of ["SMTP", "IMAP"]) {
    await page
      .getByLabel("Serwer " + protocol, { exact: true })
      .fill("localhost");
    await page.getByLabel("Login " + protocol, { exact: true }).fill("fixture");
    await page
      .getByLabel("Hasło " + protocol, { exact: true })
      .fill("test-only-password");
  }
  await page.getByRole("button", { name: "Dalej", exact: true }).click();
  await page.getByRole("button", { name: "Testuj IMAP", exact: true }).click();
  await expect(page.locator(".test-summary")).toContainText(
    "Ten serwer wymaga zgody",
  );
  await capture("17-mailbox");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Stopki i dostęp" }).first().click();
  await expect(page.locator(".identities")).toBeVisible();
  await page.getByRole("button", { name: "Dodaj stopkę językową" }).click();
  await page
    .getByLabel("Nazwa nadawcy", { exact: true })
    .last()
    .fill("Northline");
  await page
    .getByLabel("Treść stopki", { exact: true })
    .last()
    .fill("Northline · Sales team");
  await expect(page.locator(".signature .copy-proof").last()).toContainText(
    "Sales team",
  );
  await expect(page.locator(".usage a")).toHaveCount(3);
  await page.getByRole("button", { name: "Dodaj stopkę językową" }).click();
  await page.locator(".signature-nav button").first().click();
  await expect(page.locator(".signature:visible textarea")).toHaveValue(
    "Northline · Sales team",
  );
  await capture("18-identities");
  await page.keyboard.press("Escape");
  await page.goto("/#settings?section=general");
  await expect(page.locator(".quota-card progress")).toBeVisible();
  await page
    .locator(".personal-options")
    .getByRole("button", { name: "Ciemny" })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page
    .locator(".personal-options")
    .getByRole("button", { name: "Jasny" })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.locator(".field-library summary").click();
  await expect(
    page.locator(".field-library li").filter({ hasText: "Wielkość firmy" }),
  ).toContainText("Aktywne kontakty: 6");
  const library = page.locator(".field-library");
  await library.getByLabel("Klucz pola", { exact: true }).fill("priority");
  await library
    .getByLabel("Etykieta pola", { exact: true })
    .first()
    .fill("Priorytet");
  await library
    .getByRole("combobox", { name: "Typ pola", exact: true })
    .selectOption("choice");
  await library
    .getByLabel("Opcje, każda w osobnym wierszu")
    .fill("Wysoki\nNiski");
  await library.getByRole("button", { name: "Utwórz pole" }).click();
  await expect(
    library.getByRole("button", { name: "Priorytet", exact: true }),
  ).toBeVisible();
  await library
    .getByLabel("Etykieta pola", { exact: true })
    .first()
    .fill("Priorytet CRM");
  await library.getByRole("button", { name: "Zapisz pole" }).click();
  await expect(
    library.getByRole("button", { name: "Priorytet CRM", exact: true }),
  ).toBeVisible();
  await capture("33-fields");
  await page.goto("/#contacts");
  await page.getByLabel("Szukaj kontaktów").fill("absent-39485");
  await expect(page.locator(".empty-state")).toBeVisible();
  await capture("34-filtered-empty");
  const outage = "**/api/v1/contacts/?*";
  await page.route(outage, (route) => route.abort("internetdisconnected"));
  await page.getByLabel("Szukaj kontaktów").fill("Anna");
  await expect(page.getByRole("alert")).toContainText(
    "Nie można pobrać kontaktów",
  );
  await expect(page.locator(".empty-state")).toHaveCount(0);
  await capture("34-disconnected");
  await page.unroute(outage);
  await page
    .getByRole("button", { name: "Spróbuj ponownie", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Anna Nowak", exact: true }),
  ).toBeVisible();
  await page.route(outage, (route) => route.fulfill({ status: 503, json: {} }));
  await page.getByLabel("Szukaj kontaktów").clear();
  await expect(
    page.getByText("Widzisz poprzednie wyniki. Dane mogą być nieaktualne."),
  ).toBeVisible();
  await capture("34-stale");
  await page.unroute(outage);
  await page.route("**/api/v1/contacts/tags/", (route) =>
    route.fulfill({ status: 503, json: {} }),
  );
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Ponów pobieranie tagów" }),
  ).toBeVisible();
  await expect(page.locator(".contacts-table tbody tr").first()).toBeVisible();
  await capture("34-partial");
  await page.unroute("**/api/v1/contacts/tags/");
  await page.getByRole("button", { name: "Ponów pobieranie tagów" }).click();
  await expect(
    page.getByRole("button", { name: "Ponów pobieranie tagów" }),
  ).toHaveCount(0);
  let denied = 0;
  await page.route(outage, (route) => {
    denied++;
    return route.fulfill({
      status: 403,
      json: { error: { code: "permission_denied" } },
    });
  });
  await page.getByLabel("Szukaj kontaktów").fill("restricted");
  await expect(
    page.getByRole("heading", { name: "Brak dostępu" }),
  ).toBeVisible();
  await expect(page.locator(".contacts-table")).toHaveCount(0);
  await capture("34-denied");
  await page.getByRole("button", { name: "Dzisiaj", exact: true }).click();
  await expect(page.locator(".desk-campaign").first()).toBeVisible();
  expect(denied).toBe(1);
  expect(errors).toEqual([]);
});

test("isolated recipient confirmation and saved state", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  const render = (saved: boolean) =>
    JSON.parse(
      execFileSync(
        "../backend/.venv/bin/python",
        [
          "-c",
          `
import django,json
django.setup()
from preferences.views import preference_page
r=preference_page("pl",${saved ? "True" : "False"})
print(json.dumps({"body":r.content.decode(),"headers":dict(r.items())}))
`,
        ],
        {
          cwd: "../public-service",
          env: {
            ...process.env,
            DJANGO_SETTINGS_MODULE: "recipient.test_settings",
          },
        },
      ).toString(),
    );
  const requests: string[] = [];
  await page.route("**/*", async (route) => {
    requests.push(route.request().url());
    await route.fulfill(render(route.request().method() === "POST"));
  });
  await page.goto("https://recipient.invalid/confirmation/");
  await expect(page.getByRole("button")).toBeVisible();
  await page.screenshot({ path: info.outputPath("24-mobile.png") });
  await page.setViewportSize({ width: 1672, height: 941 });
  await page.screenshot({ path: info.outputPath("24-public.png") });
  await page.getByRole("button").click();
  await expect(page.getByRole("heading")).toContainText("Zapisano rezygnację");
  await page.screenshot({ path: info.outputPath("24-saved.png") });
  expect(requests).toEqual(
    Array(2).fill("https://recipient.invalid/confirmation/"),
  );
  await context.close();
});

test("measure all P0 references against the captured Chromium views", async ({
  page,
}, info) => {
  test.setTimeout(120000);
  const fs = await import("node:fs");
  const path = await import("node:path");
  const directory = info.project.outputDir;
  const captures = fs.readdirSync(directory, {
    recursive: true,
    encoding: "utf8",
  });
  const mockups = "../docs/design/mockups";
  const names = [
    "today-review",
    "contacts-light-1672",
    "contact-detail",
    "04-import-preview",
    "campaigns-light-1672",
    "06-audience",
    "07-editor",
    "08-schedule",
    "09-review",
    "10-campaign",
    "11-thread",
    "12-trash",
    "sales-light-1672",
    "14-deal",
    "reports-light-1672",
    "settings-mailboxes",
    "17-mailbox",
    "18-identities",
    "settings-team",
    "settings-public",
    "settings-storage",
    "22-login",
    "empty-onboarding",
    "24-public",
    "25-dark-thread",
    "26-mobile-reply",
    "settings-general",
    "28-exclusions",
    "settings-audit",
    "30-companies",
    "31-groups",
    "32-agenda",
    "33-fields",
    "34-filtered-empty",
  ];
  const references = fs
    .readdirSync(mockups)
    .filter((file) => /^\d\d-.*\.png$/.test(file))
    .sort();
  expect(references).toHaveLength(names.length);
  const report = [];
  for (const [index, name] of names.entries()) {
    const capture = captures.find(
      (file) => path.basename(file) === name + ".png",
    );
    expect(capture, name).toBeTruthy();
    const files = [
      path.join(mockups, references[index]),
      path.join(directory, capture!),
    ];
    const measurement = await page.evaluate(
      async (inputs) => {
        const images = await Promise.all(
          inputs.map(async (src) => {
            const img = new Image();
            img.src = "data:image/png;base64," + src;
            await img.decode();
            return img;
          }),
        );
        const [reference, actual] = images;
        const { width, height } = actual;
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        function pixels(image: HTMLImageElement) {
          ctx.fillStyle = "#fff";
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(image, 0, 0, width, height);
          return ctx.getImageData(0, 0, width, height);
        }
        const expected = pixels(reference).data;
        const current = pixels(actual);
        let changed = 0,
          aboveTolerance = 0;
        for (let i = 0; i < expected.length; i += 4) {
          const diff = Math.max(
            Math.abs(current.data[i] - expected[i]),
            Math.abs(current.data[i + 1] - expected[i + 1]),
            Math.abs(current.data[i + 2] - expected[i + 2]),
          );
          if (diff) changed++;
          if (diff > 32) aboveTolerance++;
          current.data[i] = diff > 32 ? 230 : 255;
          current.data[i + 1] = current.data[i + 2] = diff > 32 ? 40 : 255;
        }
        ctx.putImageData(current, 0, 0);
        return {
          reference: [reference.width, reference.height],
          actual: [width, height],
          changed,
          aboveTolerance,
          total: width * height,
          mask: canvas.toDataURL().split(",")[1],
        };
      },
      files.map((file) => fs.readFileSync(file).toString("base64")),
    );
    const { mask, ...counts } = measurement;
    if (index !== 25) expect(counts.actual, name).toEqual(counts.reference);
    else expect(counts.actual).toEqual([390, 844]);
    fs.writeFileSync(
      info.outputPath("diff-" + references[index]),
      Buffer.from(mask, "base64"),
    );
    report.push({ name, referenceFile: references[index], ...counts });
  }
  fs.writeFileSync(
    info.outputPath("p0-differences.json"),
    JSON.stringify(report, null, 2),
  );
});
