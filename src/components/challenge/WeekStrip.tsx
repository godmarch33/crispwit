"use client";

import { addDays, fromKey, weekOf, type DateKey } from "@/lib/dates";
import { WEEKLY_GOAL, dayFor, dayState, type Progress } from "@/lib/progress";
import type { DayState } from "@/lib/types";

type Cell = DayState | "missed" | "today" | "future" | "before";

const CELL: Record<Cell, { cls: string; label: string }> = {
  star: { cls: "bg-star", label: "perfect day" },
  win: { cls: "bg-win", label: "all solved on your own" },
  hint: { cls: "bg-hint", label: "done with help" },
  missed: { cls: "bg-missed", label: "missed" },
  today: { cls: "ring-2 ring-inset ring-primary", label: "today, not done yet" },
  future: { cls: "ring-[1.5px] ring-inset ring-border", label: "upcoming" },
  before: { cls: "bg-surface-2", label: "before you started" },
};

const LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

export function WeekStrip({ progress, today }: { progress: Progress; today: DateKey }) {
  const cells = weekOf(today).map((key) => {
    const state = dayState(progress.days[key], dayFor(progress, key));
    let cell: Cell;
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

  return (
    <section aria-labelledby="week-title">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="week-title" className="text-lg font-bold">
          Your week
        </h2>
        <p className="text-[15px] font-bold tabular-nums">{tally}</p>
      </div>
      <p className="mt-0.5 text-[15px] text-ink-muted">{note}</p>
      <ol className="mt-3.5 grid grid-cols-7 gap-2">
        {cells.map(({ key, cell }, i) => (
          <li key={key} className="flex flex-col items-center gap-1.5">
            <span
              role="img"
              aria-label={`${fromKey(key).toLocaleDateString("en-US", { weekday: "long" })}: ${CELL[cell].label}`}
              className={`block aspect-square w-full rounded-lg ${CELL[cell].cls}`}
            />
            <span aria-hidden className={`text-xs ${key === today ? "font-bold text-ink" : "text-ink-muted"}`}>
              {LETTERS[i]}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
