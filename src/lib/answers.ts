import type { Answer, Task } from "@/lib/types";

/** Tries before the answer is revealed: picking one option gets two, typed numbers and multi-part answers three. */
export const MAX_TRIES: Record<Task["kind"], number> = { choice: 2, spot: 2, number: 3, order: 3, multi: 3, sort: 3, match: 3 };

/** Reads a typed number, forgiving spaces, thousands commas, "$" and "%". Null if it isn't a number. */
export function parseNumber(s: string): number | null {
  const n = Number(s.replace(/[\s,$%]/g, ""));
  return s.trim() === "" || Number.isNaN(n) ? null : n;
}

/** True when two answers are equal: the same number, or lists with the same values in the same order. */
export function sameAnswer(a: Answer, b: Answer): boolean {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => v === b[i]);
  return a === b;
}

/** Number tasks accept anything within `tolerance`; every other kind wants exactly its `answer`. */
export function isRight(task: Task, value: Answer): boolean {
  if (task.kind === "number") return typeof value === "number" && Math.abs(value - task.answer) <= task.tolerance;
  return sameAnswer(value, task.answer);
}

/** How many parts of `given` match `expected` at the same place: items in order, items in groups, or pairs. */
export function rightParts(expected: number[], given: number[]): number {
  return expected.filter((v, i) => given[i] === v).length;
}
