import { addDays, weekOf, type DateKey } from "@/lib/dates";
import { WEEKLY_GOAL, dayFor, dayState, type Progress } from "@/lib/progress";
import type { DayState } from "@/lib/types";

/** How a day of the week looks on the week strip. */
export type WeekCell = DayState | "missed" | "today" | "future" | "before";

/** The Monday-first week around `today`, its count towards the weekly goal and the copy for the strip. */
export function weekView(progress: Progress, today: DateKey) {
  const cells = weekOf(today).map((key) => {
    const state = dayState(progress.days[key], dayFor(progress, key));
    let cell: WeekCell;
    if (state) cell = state;
    else if (key === today) cell = "today";
    else if (key > today) cell = "future";
    else if (key < progress.start) cell = "before";
    else cell = "missed";
    return { key, cell };
  });
  const count = cells.filter((c) => c.cell === "star" || c.cell === "win" || c.cell === "hint").length;
  const left = Math.max(0, WEEKLY_GOAL - count);
  const missedYesterday = cells.find((c) => c.key === addDays(today, -1))?.cell === "missed";

  // The count sits next to the title; the line under it says what the count means.
  const [tally, note] =
    left === 0
      ? [`${count} of 7 days`, "Week done. Anything more is a bonus."]
      : missedYesterday && count > 0
        ? [`${count} of ${WEEKLY_GOAL} days`, "Missing a day resets nothing."]
        : [`${count} of ${WEEKLY_GOAL} days`, `${left} to go this week.`];

  return { cells, count, tally, note };
}
