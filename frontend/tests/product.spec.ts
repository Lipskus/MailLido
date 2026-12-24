import { test, expect } from "@playwright/test";
import { auditAccessibility } from "./accessibility";

test("empty workspace, explicit demo, settings and P0 layouts", async ({
  page,
}, info) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.getByLabel("Nazwa użytkownika").fill("browser-owner");
  await page
    .getByLabel("Hasło", { exact: true })
    .fill("browser-test-password-only");
  await page.getByRole("button", { name: "Zaloguj się", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Pierwsze uruchomienie", exact: true }),
  ).toBeVisible();
  await page.screenshot({
    path: info.outputPath("empty-onboarding.png"),
    fullPage: true,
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
  await page.screenshot({ path: info.outputPath("today-review.png") });
  await page.getByRole("link", { name: "Nowa kampania", exact: true }).click();
  await expect(page.getByLabel("Nazwa kampanii")).toBeVisible();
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
      await page.goto(`/#${module}`);
      await expect(page.locator("main h1")).toBeVisible();
      await expect(page.getByText(/^(Ładowanie|Loading)/)).toHaveCount(0);
      for (const width of [1920, 1440, 1024, 768, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        expect
          .soft(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            `${module} ${theme} ${width}px overflow`,
          )
          .toBe(true);
        if (width === 1920 || width === 390)
          await page.screenshot({
            path: info.outputPath(`${module}-${theme}-${width}.png`),
            fullPage: true,
          });
      }
      await auditAccessibility(page, info, `${module}-${theme}`);
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 });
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
    await page.screenshot({
      path: info.outputPath(`settings-${section}.png`),
      fullPage: true,
    });
    await auditAccessibility(page, info, `settings-${section}`);
  }
  await page.goto("/#contacts");
  await page.getByRole("button", { name: "Anna Nowak", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByLabel("Nowa notatka")).toBeVisible();
  await page.screenshot({
    path: info.outputPath("contact-detail.png"),
    fullPage: true,
  });
  await auditAccessibility(page, info, "contact-detail");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Anna Nowak", exact: true }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Grupy", exact: true }).click();
  await page.getByRole("button", { name: /Partnerzy/ }).click();
  await expect(page.getByLabel("Filtr tagów")).toHaveValue("Partnerzy");
  await page.getByRole("button", { name: "Wykluczenia", exact: true }).click();
  await expect(page.locator(".contacts-table tbody tr")).not.toHaveCount(0);
  await page.goto("/#conversations");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: /Demo · Współpraca/ }).click();
  await expect(page.locator(".thread-list")).toBeHidden();
  await page
    .getByRole("button", { name: "Wróć do listy rozmów", exact: true })
    .click();
  await expect(page.locator(".thread-list")).toBeVisible();
  expect(errors).toEqual([]);
});
