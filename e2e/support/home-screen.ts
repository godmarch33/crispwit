import type { Page } from "@playwright/test";
import { addDays } from "@/lib/dates";
import type { DayRecord, Progress } from "@/lib/progress";
import type { Day } from "@/lib/types";
import { DAYS } from "./content";
import { seedProgress } from "./player";

/** The tests' today (support/test.ts). */
const TODAY = "2026-12-09";

/** A day finished with every task and the bonus solved on your own. */
function perfect(day: Day, key: string): DayRecord {
  const outcomes = Object.fromEntries([...day.tasks, day.star].map((t) => [t.id, "solved" as const]));
  return { dayId: day.id, outcomes, step: 6, doneAt: `${key}T15:00:00.000Z` };
}

/** Saves a player who finished the three days before today and hasn't played today yet. */
export async function seedThreeFinishedDays(page: Page) {
  const start = addDays(TODAY, -3);
  const keys = [0, 1, 2].map((i) => addDays(start, i));
  const progress: Progress = { v: 1, start, days: Object.fromEntries(keys.map((key, i) => [key, perfect(DAYS[i % DAYS.length], key)])) };
  await seedProgress(page, progress);
}

/**
 * Makes the page's browser report Apple's `navigator.standalone`: false in Safari on an iPhone, true in a Home Screen app.
 * Playwright's Chromium has no such property; its iPhone 13 user agent already names Safari.
 */
export async function runAsIPhone(page: Page, { fromHomeScreen }: { fromHomeScreen: boolean }) {
  await page.addInitScript((standalone) => Object.defineProperty(Navigator.prototype, "standalone", { get: () => standalone }), fromHomeScreen);
}
