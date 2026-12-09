import { addDays } from "@/lib/dates";
import { DAYS } from "./support/content";
import { MULTI_PART_KINDS, TODAY, VISUAL_KINDS, firstOfKind, firstWithVisual, openTask } from "./support/kinds";
import { playTask, seedProgress, submit, wrongValue } from "./support/player";
import { expect, test } from "./support/test";

// Order, pick-all, sort and match tasks, and questions with a chart, in the built app.
// The tasks are found in content/days by kind, so the tests follow the content.

for (const kind of MULTI_PART_KINDS) {
  const placed = firstOfKind(kind);

  test(`${kind} task: can be solved on your own`, async ({ page }) => {
    await openTask(page, placed);
    await playTask(page, placed.task, "clean");
    await expect(page.getByRole("heading", { name: "You solved it on your own." })).toBeVisible();
  });

  test(`${kind} task: a wrong answer nudges, and giving up lists the answer`, async ({ page }) => {
    await openTask(page, placed);
    await submit(page, placed.task, wrongValue(placed.task));
    await expect(page.getByText(/^Not quite[.:] .*tries left\.$/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Check" })).toBeDisabled();
    await page.getByRole("button", { name: "Show answer" }).click();
    await expect(page.getByRole("heading", { name: "Here's how it works." })).toBeVisible();
    await expect(page.getByRole("list", { name: "Answer" })).toBeVisible();
  });
}

for (const kind of VISUAL_KINDS) {
  test(`a question can come with a ${kind} chart`, async ({ page }) => {
    const placed = firstWithVisual(kind);
    await openTask(page, placed);
    await expect(page.getByRole("figure", { name: placed.visual.title, exact: true })).toBeVisible();
  });
}

test("a day of new task kinds plays from the idea to a perfect result", async ({ page }) => {
  const dayIndex = DAYS.findIndex((d) => d.tasks.some((t) => MULTI_PART_KINDS.some((k) => k === t.kind)));
  const day = DAYS[dayIndex];
  // A player who started `dayIndex` days ago plays this day today.
  await seedProgress(page, { v: 1, start: addDays(TODAY, -dayIndex), days: {} });
  await page.goto("/challenge");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(day.title);
  await page.getByRole("button", { name: "Start challenge 1" }).click();
  for (const task of day.tasks) {
    await playTask(page, task, "clean");
    await page.getByRole("button", { name: "Continue" }).click();
  }
  await page.getByRole("button", { name: "Find the mistake" }).click();
  await playTask(page, day.star, "clean");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("A perfect day.");
});
