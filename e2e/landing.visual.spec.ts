import { readFileSync } from "node:fs";
import path from "node:path";
import type { Page } from "@playwright/test";
import type { ChoiceTask } from "@/lib/types";
import { expect, test } from "./support/test";

// Pixel tests of the landing page's live task once it is decided, on the design's phone, in both themes.
// The whole landing page is compared as "home" in visual.spec.ts. Run and update only in the pinned container: npm run visual.
const { task }: { task: ChoiceTask } = JSON.parse(readFileSync(path.join(__dirname, "..", "content", "landing.json"), "utf8"));
const wrong = task.choices.findIndex((_, i) => i !== task.answer);

const sample = (page: Page) => page.getByRole("region", { name: task.prompt });
const pick = (page: Page, index: number) => page.getByRole("radio", { name: task.choices[index], exact: true }).click();

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });
    const shot = (name: string) => [colorScheme, `${name}.png`];

    test("landing sample, solved on your own", async ({ page }) => {
      await page.goto("/");
      await pick(page, task.answer);
      await page.getByRole("button", { name: "Check" }).click();
      await expect(page.getByRole("heading", { name: "You solved it on your own." })).toBeVisible();
      await expect(sample(page)).toHaveScreenshot(shot("landing-sample-solved"));
    });

    test("landing sample, missed after a hint", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: "Get a hint" }).click();
      await pick(page, wrong);
      await page.getByRole("button", { name: "Check" }).click();
      await page.getByRole("button", { name: "Show answer" }).click();
      await expect(page.getByRole("heading", { name: "Here's how it works." })).toBeVisible();
      await expect(sample(page)).toHaveScreenshot(shot("landing-sample-missed"));
    });
  });
}
