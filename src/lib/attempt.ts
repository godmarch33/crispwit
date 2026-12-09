import { MAX_TRIES, isRight, rightParts, sameAnswer } from "./answers";
import type { Answer, Outcome, Task } from "./types";

/** One task in play: the answer on screen, the tries and hints used so far, and the outcome once it is decided. */
export type Attempt = {
  /** The answer on screen, or null while there is nothing to check. */
  answer: Answer | null;
  /** Answers already checked and found wrong, oldest first. */
  wrong: Answer[];
  /** Hints opened so far. */
  hints: number;
  /** True right after a wrong check, until the answer changes. */
  nudge: boolean;
  /** Null while the task is in play. */
  result: Outcome | null;
};

/** What the player does: change the answer, check it, open a hint or ask for the answer. */
export type AttemptEvent = { type: "answer"; answer: Answer | null } | { type: "check" } | { type: "hint" } | { type: "reveal" };

/** A task nobody has touched yet. */
export const START: Attempt = { answer: null, wrong: [], hints: 0, nudge: false, result: null };

/** True when the answer on screen can be checked: there is one, it is new, and the task is still in play. */
export function canCheck(state: Attempt): boolean {
  const { answer } = state;
  return state.result === null && answer !== null && !state.wrong.some((w) => sameAnswer(w, answer));
}

function check(task: Task, state: Attempt): Attempt {
  if (!canCheck(state)) return state;
  const answer = state.answer as Answer;
  if (isRight(task, answer)) return { ...state, result: state.hints > 0 ? "hinted" : "solved" };
  const wrong = [...state.wrong, answer];
  return { ...state, wrong, nudge: true, result: wrong.length >= MAX_TRIES[task.kind] ? "missed" : null };
}

/** The attempt after `event`. A decided task no longer changes. */
export function attempt(task: Task, state: Attempt, event: AttemptEvent): Attempt {
  if (state.result) return state;
  switch (event.type) {
    case "answer":
      return { ...state, answer: event.answer, nudge: false };
    case "hint":
      return { ...state, hints: Math.min(task.hints.length, state.hints + 1) };
    case "reveal":
      return { ...state, result: "missed" };
    case "check":
      return check(task, state);
  }
}

/** First words after a wrong check: order, sort and match say how many parts are already right. */
const MISS: Record<Task["kind"], (right: number, of: number) => string> = {
  choice: () => "Not that one.",
  number: () => "Not that one.",
  spot: () => "Not that one.",
  multi: () => "Not quite.",
  order: (right, of) => `Not quite: ${right} of ${of} in the right place.`,
  sort: (right, of) => `Not quite: ${right} of ${of} in the right group.`,
  match: (right, of) => `Not quite: ${right} of ${of} pairs right.`,
};

/** The line shown after a wrong check, with the tries left; null when there is nothing to say. */
export function nudgeText(task: Task, state: Attempt): string | null {
  if (!state.nudge || state.result) return null;
  const last = state.wrong.at(-1);
  const parts = Array.isArray(task.answer) ? task.answer.length : 0;
  const right = Array.isArray(task.answer) && Array.isArray(last) ? rightParts(task.answer, last) : 0;
  const left = MAX_TRIES[task.kind] - state.wrong.length;
  return `${MISS[task.kind](right, parts)} ${left === 1 ? "Last try." : `${left} tries left.`}`;
}

/** How one option of a pick-one task looks: picked, crossed out after a wrong try, or revealed as the answer. */
export type OptionState = { picked: boolean; tried: boolean; revealed: boolean; disabled: boolean };

/** The state of option `index` when `right` is the index of the right option. */
export function optionState(state: Attempt, index: number, right: number): OptionState {
  const tried = state.wrong.includes(index);
  const decided = state.result !== null;
  return { picked: state.answer === index && !tried, tried, revealed: decided && index === right, disabled: decided || tried };
}
