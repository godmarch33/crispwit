import type { Page } from "@playwright/test";
import { addDays, type DateKey } from "@/lib/dates";
import type { Progress } from "@/lib/progress";
import type { CoreTask, MatchTask, MultiTask, OrderTask, SortTask, Visual } from "@/lib/types";
import { DAYS } from "./content";
import { seedProgress } from "./player";

/** The day the tests play on (No. 9), as in the other specs. */
export const TODAY: DateKey = "2026-12-09";

/** Core tasks whose answer has several parts. */
type MultiPartTask = OrderTask | MultiTask | SortTask | MatchTask;

/** Core task kinds whose answer has several parts. */
export const MULTI_PART_KINDS: MultiPartTask["kind"][] = ["order", "multi", "sort", "match"];
/** Every kind of chart a question can show. */
export const VISUAL_KINDS: Visual["kind"][] = ["bars", "line", "dots"];

/** A core task in the content: the index of its day and its challenge number (1–3). */
export type Placed<T extends CoreTask = CoreTask> = { dayIndex: number; step: number; task: T };

/** The first core task in play order that `matches`. Fails the test run if the content has none. */
export function firstTask<T extends CoreTask>(matches: (t: CoreTask) => t is T): Placed<T>;
export function firstTask(matches: (t: CoreTask) => boolean): Placed;
export function firstTask(matches: (t: CoreTask) => boolean): Placed {
  for (const [dayIndex, day] of DAYS.entries()) {
    const at = day.tasks.findIndex(matches);
    if (at !== -1) return { dayIndex, step: at + 1, task: day.tasks[at] };
  }
  throw new Error("content/days has no task like this; add one or drop the test");
}

/** The first task of `kind`. */
export const firstOfKind = (kind: MultiPartTask["kind"]) => firstTask((t): t is MultiPartTask => t.kind === kind);
/** The first task whose chart is of `kind`, with its chart. */
export function firstWithVisual(kind: Visual["kind"]): Placed & { visual: Visual } {
  const placed = firstTask((t) => t.visual?.kind === kind);
  return { ...placed, visual: placed.task.visual! };
}

/** Opens the challenge screen on challenge `step` of the day at `dayIndex`, for a player who started on day one. */
export async function openTask(page: Page, { dayIndex, step }: Placed) {
  const progress: Progress = {
    v: 1,
    start: addDays(TODAY, -dayIndex),
    days: { [TODAY]: { dayId: DAYS[dayIndex].id, outcomes: {}, step } },
  };
  await seedProgress(page, progress);
  await page.goto("/challenge");
  await page.getByText(`Challenge ${step} of 3`, { exact: true }).waitFor();
}
