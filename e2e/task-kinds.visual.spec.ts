import type { Page } from "@playwright/test";
import { MULTI_PART_KINDS, VISUAL_KINDS, firstOfKind, firstWithVisual, openTask } from "./support/kinds";
import { choose, submit, wrongValue } from "./support/player";
import { expect, test } from "./support/test";

// Pixel tests of the order, pick-all, sort and match tasks and of the charts, on the design's phone,
// in both themes. Run and update them only in the pinned container: npm run visual.

/** Stretches the window to the page's height, so a long task is captured whole without scrolling (see visual.spec.ts). */
async function showWhole(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: page.viewportSize()!.width, height });
}

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });
    const shot = (name: string) => [colorScheme, `${name}.png`];

    for (const kind of MULTI_PART_KINDS) {
      test(`${kind}, an answer entered`, async ({ page }) => {
        const placed = firstOfKind(kind);
        await openTask(page, placed);
        await choose(page, placed.task, wrongValue(placed.task));
        await expect(page.getByRole("button", { name: "Check" })).toBeEnabled();
        await showWhole(page);
        await expect(page).toHaveScreenshot(shot(`kind-${kind}`));
      });
    }

    for (const kind of ["order", "match"] as const) {
      test(`sheet, ${kind} missed`, async ({ page }) => {
        const placed = firstOfKind(kind);
        await openTask(page, placed);
        await submit(page, placed.task, wrongValue(placed.task));
        await page.getByRole("button", { name: "Show answer" }).click();
        await expect(page.getByRole("list", { name: "Answer" })).toBeVisible();
        // Entering the answer scrolled the page to reach the lower items; show the question again behind the sheet.
        await page.evaluate(() => window.scrollTo(0, 0));
        await expect(page).toHaveScreenshot(shot(`sheet-${kind}-missed`));
      });
    }

    for (const kind of VISUAL_KINDS) {
      test(`chart, ${kind}`, async ({ page }) => {
        const placed = firstWithVisual(kind);
        await openTask(page, placed);
        await expect(page.getByRole("figure", { name: placed.visual.title, exact: true })).toBeVisible();
        await showWhole(page);
        await expect(page).toHaveScreenshot(shot(`chart-${kind}`));
      });
    }
  });
}
