import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, type TestInfo } from "@playwright/test";

export async function auditAccessibility(
  page: Page,
  testInfo: TestInfo,
  name: string,
) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  await testInfo.attach(`accessibility-${name}`, {
    body: JSON.stringify(result, null, 2),
    contentType: "application/json",
  });
  expect.soft(result.violations, `Accessibility: ${name}`).toEqual([]);
}
