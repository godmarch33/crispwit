import { dayFor, type DayRecord, type Progress } from "@/lib/progress";
import type { DateKey } from "@/lib/dates";
import type { Day, DayState, Outcome } from "@/lib/types";

const hints: [string, string, string] = ["nudge", "closer", "almost"];

/** A small valid day, independent of the real content. */
export function makeDay(id = "fixture"): Day {
  return {
    id,
    topic: "money",
    title: "Title",
    idea: ["Lede.", "Takeaway."],
    tasks: [
      { id: `${id}-1`, kind: "choice", prompt: "Pick one", choices: ["A", "B"], answer: 0, hints, explanation: "A." },
      { id: `${id}-2`, kind: "number", prompt: "How many?", answer: 12, tolerance: 0, hints, explanation: "12." },
      { id: `${id}-3`, kind: "choice", prompt: "Pick again", choices: ["A", "B"], answer: 1, hints, explanation: "B." },
    ],
    star: { id: `${id}-star`, kind: "spot", intro: "Find it", steps: ["ok", "wrong"], answer: 1, hints, explanation: "Step 2." },
  };
}

/** Outcomes that make `day` finish in `state`. */
export function outcomesFor(day: Day, state: DayState): Record<string, Outcome> {
  const core = Object.fromEntries(day.tasks.map((t) => [t.id, "solved" as Outcome]));
  if (state === "hint") core[day.tasks[1].id] = "hinted";
  if (state === "star") core[day.star.id] = "solved";
  return core;
}

/** A finished record for whichever day `progress` plays on `key`. */
export function finished(progress: Progress, key: DateKey, state: DayState): DayRecord {
  const day = dayFor(progress, key);
  return { dayId: day.id, outcomes: outcomesFor(day, state), step: 6, doneAt: `${key}T12:00:00.000Z` };
}

/** Saves `progress` where the app reads it, for component tests in jsdom. */
export function storeProgress(progress: Progress) {
  localStorage.setItem("crispwit:progress:v1", JSON.stringify(progress));
}
