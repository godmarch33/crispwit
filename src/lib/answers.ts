import type { Task } from "@/lib/types";

/** Tries before the answer is revealed. */
export const MAX_TRIES: Record<Task["kind"], number> = { choice: 2, number: 3, spot: 2 };

/** Reads a typed number, forgiving spaces, thousands commas, "$" and "%". Null if it isn't a number. */
export function parseNumber(s: string): number | null {
  const n = Number(s.replace(/[\s,$%]/g, ""));
  return s.trim() === "" || Number.isNaN(n) ? null : n;
}

/** Number tasks accept anything within `tolerance`; choice and spot tasks compare the picked index. */
export function isRight(task: Task, value: number): boolean {
  return task.kind === "number" ? Math.abs(value - task.answer) <= task.tolerance : value === task.answer;
}
