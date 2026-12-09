import { addDays } from "@/lib/dates";
import { DAYS } from "./support/content";
import { TODAY } from "./support/kinds";
import { playTask, seedProgress } from "./support/player";
import { expect, test } from "./support/test";

// Every day in content/days, played in the built app with the answers from its file.
// A new day gets this test on its own: its answers must be accepted and its charts must render.

for (const [dayIndex, day] of DAYS.entries()) {
  test(`day ${dayIndex + 1} (${day.id}) plays from the idea to a perfect result`, async ({ page }) => {
    // A player who started `dayIndex` days ago plays this day today.
    await seedProgress(page, { v: 1, start: addDays(TODAY, -dayIndex), days: {} });
    await page.goto("/challenge");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(day.title);
    await page.getByRole("button", { name: "Start challenge 1" }).click();
    for (const task of day.tasks) {
      if (task.visual) await expect(page.getByRole("figure", { name: task.visual.title, exact: true })).toBeVisible();
      await playTask(page, task, "clean");
      await expect(page.getByRole("heading", { name: "You solved it on your own." })).toBeVisible();
      await page.getByRole("button", { name: "Continue" }).click();
    }
    await page.getByRole("button", { name: "Find the mistake" }).click();
    await playTask(page, day.star, "clean");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("A perfect day.");
  });
}
