import type { Page } from "@playwright/test";
import { addDays } from "@/lib/dates";
import type { DayRecord, Progress } from "@/lib/progress";
import type { Day, Outcome } from "@/lib/types";
import { DAYS } from "./support/content";
import { choose, playTask, seedProgress, submit, wrongValue } from "./support/player";
import { expect, test } from "./support/test";

// Pixel tests: every screen of the core loop on the design's phone, in both themes, against
// baselines in e2e/__screenshots__. Run and update them only in the pinned container: npm run visual.
const TODAY = "2026-12-09";
const day = DAYS[0];
const [t1, t2, t3] = day.tasks;

function outcomes(core: [Outcome, Outcome, Outcome], star?: Outcome): Record<string, Outcome> {
  const entries = day.tasks.map((t, i) => [t.id, core[i]]);
  return Object.fromEntries(star ? [...entries, [day.star.id, star]] : entries);
}

function finishedDay(d: Day, key: string, result: Record<string, Outcome>): DayRecord {
  return { dayId: d.id, outcomes: result, step: 6, doneAt: `${key}T15:00:00.000Z` };
}

/** Opens `path` for a player who started today with `record` as today's progress. */
async function openWith(page: Page, path: string, record?: DayRecord) {
  const progress: Progress = { v: 1, start: TODAY, days: record ? { [TODAY]: record } : {} };
  await seedProgress(page, progress);
  await page.goto(path);
  await expect(page.locator("[aria-busy]")).toHaveCount(0);
}

const atStep = (step: number, result: Record<string, Outcome> = {}): DayRecord => ({ dayId: day.id, outcomes: result, step });

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });
    const page$ = (name: string) => [colorScheme, `${name}.png`];
    /** Pages without a pinned footer are compared whole. */
    const whole = (page: Page, name: string) => expect(page).toHaveScreenshot(page$(name), { fullPage: true });
    /** Screens with a sticky footer or an answer sheet are compared as the phone shows them. */
    const screen = (page: Page, name: string) => expect(page).toHaveScreenshot(page$(name));

    test("home", async ({ page }) => {
      await page.goto("/");
      await whole(page, "home");
    });

    test("today, new player", async ({ page }) => {
      await openWith(page, "/today");
      await whole(page, "today-new");
    });

    test("today, a week in progress", async ({ page }) => {
      const monday = addDays(TODAY, -2);
      const tuesday = addDays(TODAY, -1);
      const [mondayDay, tuesdayDay] = [DAYS[0], DAYS[1 % DAYS.length]];
      const allSolved = (d: Day) => Object.fromEntries([...d.tasks, d.star].map((t) => [t.id, "solved" as Outcome]));
      const progress: Progress = {
        v: 1,
        start: monday,
        days: {
          [monday]: finishedDay(mondayDay, monday, allSolved(mondayDay)),
          [tuesday]: finishedDay(tuesdayDay, tuesday, { ...allSolved(tuesdayDay), [tuesdayDay.tasks[1].id]: "hinted" }),
        },
      };
      await seedProgress(page, progress);
      await page.goto("/today");
      await expect(page.getByRole("img", { name: "Tuesday: done with help" })).toBeVisible();
      await whole(page, "today-week");
    });

    test("today, day done", async ({ page }) => {
      await openWith(page, "/today", finishedDay(day, TODAY, outcomes(["solved", "solved", "solved"], "solved")));
      await whole(page, "today-done");
    });

    test("idea", async ({ page }) => {
      await openWith(page, "/challenge", atStep(0));
      await screen(page, "idea");
    });

    test("challenge, an answer picked", async ({ page }) => {
      await openWith(page, "/challenge", atStep(1));
      await choose(page, t1, wrongValue(t1));
      await screen(page, "task-picked");
    });

    test("challenge, one wrong try", async ({ page }) => {
      await openWith(page, "/challenge", atStep(1));
      await submit(page, t1, wrongValue(t1));
      await screen(page, "task-wrong-once");
    });

    test("challenge, every hint open", async ({ page }) => {
      await openWith(page, "/challenge", atStep(2, { [t1.id]: "solved" }));
      const openHint = page.getByRole("button", { name: /^(Get a hint|Another hint)/ });
      for (let opened = 0; opened < t2.hints.length; opened++) await openHint.click();
      await expect(page.getByRole("button", { name: "That's every hint" })).toBeVisible();
      // A taller screen shows every hint above the pinned buttons. Scrolling instead made the
      // footer text land on a timing-dependent sub-pixel, so the screenshot was flaky under load.
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      await page.setViewportSize({ width: page.viewportSize()!.width, height });
      await screen(page, "task-hints");
    });

    test("sheet, solved on your own", async ({ page }) => {
      await openWith(page, "/challenge", atStep(1));
      await playTask(page, t1, "clean");
      await screen(page, "sheet-solved");
    });

    test("sheet, solved with a hint", async ({ page }) => {
      await openWith(page, "/challenge", atStep(2, { [t1.id]: "solved" }));
      await playTask(page, t2, "hint");
      await screen(page, "sheet-hinted");
    });

    test("sheet, missed", async ({ page }) => {
      await openWith(page, "/challenge", atStep(3, { [t1.id]: "solved", [t2.id]: "hinted" }));
      await playTask(page, t3, "miss");
      await screen(page, "sheet-missed");
    });

    test("bonus offer", async ({ page }) => {
      await openWith(page, "/challenge", atStep(4, outcomes(["solved", "hinted", "missed"])));
      await screen(page, "bonus-offer");
    });

    test("bonus, a step picked", async ({ page }) => {
      await openWith(page, "/challenge", atStep(5, outcomes(["solved", "hinted", "missed"])));
      await choose(page, day.star, wrongValue(day.star));
      await screen(page, "bonus-picked");
    });

    test("sheet, bonus solved on your own", async ({ page }) => {
      await openWith(page, "/challenge", atStep(5, outcomes(["solved", "hinted", "missed"])));
      await playTask(page, day.star, "clean");
      await screen(page, "sheet-star");
    });

    test("result, a perfect day", async ({ page }) => {
      await openWith(page, "/challenge", finishedDay(day, TODAY, outcomes(["solved", "solved", "solved"], "solved")));
      await whole(page, "result-perfect");
    });

    test("result, a mixed day with the bonus skipped", async ({ page }) => {
      await openWith(page, "/challenge", { ...finishedDay(day, TODAY, outcomes(["solved", "hinted", "missed"])), starSkipped: true });
      await whole(page, "result-mixed");
    });

    test("design tokens", async ({ page }) => {
      await page.goto("/design");
      await whole(page, "design");
    });
  });
}
