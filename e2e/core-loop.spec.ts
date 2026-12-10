import { addDays } from "@/lib/dates";
import type { Progress } from "@/lib/progress";
import { DAYS } from "./support/content";
import { playTask, seedProgress } from "./support/player";
import { expect, test } from "./support/test";

// A new player starts today (No. 9), so they play the first day of content.
// Text is matched exactly: with cacheComponents the pages left behind stay in the DOM, hidden,
// and a partial match can also hit them (the result headline "One on your own. Done for today.").
const TODAY = "2026-12-09";
const day = DAYS[0];

test("the home page leads to today's challenge", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Try today's challenge" }).click();
  await expect(page).toHaveURL(/\/today$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(day.title);
});

test("a new player solves the whole day on their own and copies a spoiler-free result", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/today");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(day.title);
  await page.getByRole("link", { name: "Start" }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(day.title);
  await page.getByRole("button", { name: "Start challenge 1" }).click();
  for (const [i, task] of day.tasks.entries()) {
    await expect(page.getByText(`Challenge ${i + 1} of 3`, { exact: true })).toBeVisible();
    await playTask(page, task, "clean");
    await expect(page.getByRole("heading", { name: "You solved it on your own." })).toBeVisible();
    await page.getByRole("button", { name: "Continue" }).click();
  }
  await page.getByRole("button", { name: "Find the mistake" }).click();
  await playTask(page, day.star, "clean");
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("A perfect day.");
  await page.getByRole("button", { name: "Copy your result" }).click();
  await expect(page.getByRole("button", { name: "Copied. Paste it anywhere." })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("Crispwit #9 · 3 of 3 on my own\n🟧🟧🟧 ⭐\nhttps://crispwit.com/s/9?g=wwww");

  await page.getByRole("link", { name: "Back to today", exact: true }).click();
  await expect(page.getByRole("link", { name: "See your result" })).toBeVisible();
  await expect(page.getByText("Perfect day. All three on your own, plus the bonus.", { exact: true })).toBeVisible();
  await expect(page.getByRole("img", { name: "Wednesday: perfect day" })).toBeVisible();
});

test("hints and misses color the squares, and only clean solves count", async ({ page }) => {
  await page.goto("/challenge");
  await page.getByRole("button", { name: "Start challenge 1" }).click();

  await playTask(page, day.tasks[0], "clean");
  await page.getByRole("button", { name: "Continue" }).click();
  await playTask(page, day.tasks[1], "hint");
  await expect(page.getByRole("heading", { name: "Solved, with a hint." })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await playTask(page, day.tasks[2], "miss");
  await expect(page.getByRole("heading", { name: "Here's how it works." })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Skip and finish" }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("One on your own. Done for today.");
  await expect(page.getByText("1 of 3 on my own", { exact: true })).toBeVisible();
  for (const name of ["Challenge 1: solved on your own", "Challenge 2: solved with a hint", "Challenge 3: missed", "Bonus: skipped"]) {
    await expect(page.getByRole("listitem", { name })).toBeVisible();
  }
  await page.getByRole("link", { name: "Back to today", exact: true }).click();
  await expect(page.getByText("Done for today.", { exact: true })).toBeVisible();
  await expect(page.getByRole("img", { name: "Wednesday: done with help" })).toBeVisible();
});

test("a player who leaves mid-day picks up where they stopped", async ({ page }) => {
  await page.goto("/challenge");
  await page.getByRole("button", { name: "Start challenge 1" }).click();
  await playTask(page, day.tasks[0], "clean");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Challenge 2 of 3", { exact: true })).toBeVisible();

  await page.getByRole("link", { name: "Close and go back to today" }).click();
  await expect(page).toHaveURL(/\/today$/);
  await page.reload();
  await expect(page.getByRole("listitem", { name: "Challenge 2: in progress" })).toBeVisible();
  await page.getByRole("link", { name: "Continue" }).click();
  await expect(page.getByText("Challenge 2 of 3", { exact: true })).toBeVisible();
  await expect(page.getByRole("listitem", { name: "Challenge 1: solved on your own" })).toBeVisible();
});

test("a returning player gets the next day's challenge and the week keeps yesterday", async ({ page }) => {
  const yesterday = addDays(TODAY, -1);
  const outcomes = Object.fromEntries([...day.tasks, day.star].map((t) => [t.id, "solved" as const]));
  const progress: Progress = {
    v: 1,
    start: yesterday,
    days: { [yesterday]: { dayId: day.id, outcomes, step: 6, doneAt: `${yesterday}T15:00:00.000Z` } },
  };
  await seedProgress(page, progress);

  await page.goto("/today");
  await expect(page.getByText(/^No\. 9, /)).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(DAYS[1].title);
  await expect(page.getByRole("link", { name: "Start" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Tuesday: perfect day" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Wednesday: today, not done yet" })).toBeVisible();
});
