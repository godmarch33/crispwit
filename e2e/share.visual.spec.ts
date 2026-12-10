import type { Page } from "@playwright/test";
import type { Progress } from "@/lib/progress";
import { shareImagePath, sharePath, type SharedResult } from "@/lib/shared-result";
import { DAYS } from "./support/content";
import { seedProgress } from "./support/player";
import { expect, test } from "./support/test";

// Pixel tests of sharing (task H2) on the design's phone: the page a shared link opens, the result screen
// on a phone with a share sheet, and the link-preview image. Run and update only in the pinned container: npm run visual.
const TODAY = "2026-12-09";
const day = DAYS[0];
/** One on your own, one with a hint, one missed, the bonus skipped: every kind of square but the magenta star. */
const shared: SharedResult = { number: 9, squares: { core: ["solved", "hinted", "missed"], bonus: "skipped" } };

/** The result screen of a player who finished today as `shared` says, in a browser with a share sheet. */
async function openResultWithShareSheet(page: Page) {
  const [t1, t2, t3] = day.tasks;
  const outcomes = { [t1.id]: "solved", [t2.id]: "hinted", [t3.id]: "missed" } as const;
  const progress: Progress = {
    v: 1,
    start: TODAY,
    days: { [TODAY]: { dayId: day.id, outcomes, starSkipped: true, step: 6, doneAt: `${TODAY}T15:00:00.000Z` } },
  };
  await page.addInitScript(() => Object.defineProperty(navigator, "share", { value: async () => {} }));
  await seedProgress(page, progress);
  await page.goto("/challenge");
  await expect(page.getByRole("button", { name: "Share your result" })).toBeVisible();
}

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });
    const shot = (name: string) => [colorScheme, `${name}.png`];

    // The rest of the page is the landing page, compared whole as "home" in visual.spec.ts.
    test("shared result, the top of the page", async ({ page }) => {
      await page.goto(sharePath(shared));
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("No. 9: 1 of 3 on their own.");
      await expect(page).toHaveScreenshot(shot("share-page"));
    });

    test("result on a phone with a share sheet", async ({ page }) => {
      await openResultWithShareSheet(page);
      await expect(page).toHaveScreenshot(shot("result-share"), { fullPage: true });
    });
  });
}

// The preview image always uses the light palette, so it has one baseline.
test("link-preview image of a shared result", async ({ request }) => {
  const response = await request.get(shareImagePath(shared));
  expect(await response.body()).toMatchSnapshot(["og", "share-image.png"], { maxDiffPixels: 0 });
});
