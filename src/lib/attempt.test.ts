import { describe, expect, it } from "vitest";
import type { Answer, ChoiceTask, MatchTask, MultiTask, NumberTask, OrderTask, SortTask, Task } from "@/lib/types";
import { START, attempt, canCheck, nudgeText, optionState, type Attempt, type AttemptEvent } from "./attempt";

const hints: [string, string, string] = ["a", "b", "c"];
const choice: ChoiceTask = { id: "c", kind: "choice", prompt: "p", choices: ["A", "B", "C", "D"], answer: 1, hints, explanation: "e" };
const number: NumberTask = { id: "n", kind: "number", prompt: "p", answer: 12, tolerance: 0, hints, explanation: "e" };
const parts = { prompt: "p", hints, explanation: "e" };
const order: OrderTask = { ...parts, id: "o", kind: "order", items: ["a", "b", "c"], answer: [2, 0, 1] };
const sort: SortTask = { ...parts, id: "s", kind: "sort", groups: ["x", "y"], items: ["a", "b", "c"], answer: [0, 1, 1] };
const match: MatchTask = { ...parts, id: "m", kind: "match", left: ["a", "b", "c"], right: ["x", "y", "z"], answer: [1, 2, 0] };
const multi: MultiTask = { ...parts, id: "u", kind: "multi", choices: ["a", "b", "c"], answer: [0, 2] };

/** Plays `events` on `task` from the start. */
function play(task: Task, ...events: AttemptEvent[]): Attempt {
  return events.reduce((state, event) => attempt(task, state, event), START);
}
const pick = (answer: Answer | null): AttemptEvent => ({ type: "answer", answer });
const check: AttemptEvent = { type: "check" };
const hint: AttemptEvent = { type: "hint" };

describe("attempt", () => {
  it("counts a right first answer as solved on your own", () => {
    expect(play(choice, pick(1), check).result).toBe("solved");
  });

  it("counts a right answer after a hint as solved with a hint", () => {
    expect(play(choice, hint, pick(1), check).result).toBe("hinted");
  });

  it("remembers a wrong answer and nudges the player", () => {
    const state = play(choice, pick(0), check);
    expect(state).toMatchObject({ wrong: [0], nudge: true, result: null });
  });

  it("stops nudging once the answer changes", () => {
    expect(play(choice, pick(0), check, pick(2)).nudge).toBe(false);
  });

  it("misses a choice after two wrong tries and a number after three", () => {
    expect(play(choice, pick(0), check, pick(2), check).result).toBe("missed");
    expect(play(number, pick(1), check, pick(2), check).result).toBeNull();
    expect(play(number, pick(1), check, pick(2), check, pick(3), check).result).toBe("missed");
  });

  it("misses the task when the player asks for the answer", () => {
    expect(play(choice, { type: "reveal" }).result).toBe("missed");
  });

  it("does not check an answer that was already tried", () => {
    const state = play(number, pick(10), check, check);
    expect(state.wrong).toEqual([10]);
    expect(canCheck(state)).toBe(false);
  });

  it("does not check a multi-part answer that was already tried, even when it is entered again", () => {
    const state = play(order, pick([0, 1, 2]), check, pick([1, 0, 2]), pick([0, 1, 2]));
    expect(canCheck(state)).toBe(false);
    expect(canCheck(play(order, pick([0, 1, 2]), check, pick([1, 0, 2])))).toBe(true);
  });

  it("has nothing to check before an answer is given", () => {
    expect(canCheck(START)).toBe(false);
    expect(play(choice, check)).toEqual(START);
    expect(canCheck(play(choice, pick(2)))).toBe(true);
  });

  it("opens hints one at a time and stops at the last", () => {
    expect(play(choice, hint).hints).toBe(1);
    expect(play(choice, hint, hint, hint, hint).hints).toBe(3);
  });

  it("ignores everything once the task is decided", () => {
    const decided = play(choice, pick(1), check);
    expect(play(choice, pick(1), check, pick(0), hint, { type: "reveal" })).toEqual(decided);
    expect(canCheck(decided)).toBe(false);
  });
});

describe("nudgeText", () => {
  it("says nothing until a wrong check", () => {
    expect(nudgeText(choice, play(choice, pick(0)))).toBeNull();
  });

  it("counts down the tries left after a wrong check", () => {
    expect(nudgeText(number, play(number, pick(1), check))).toBe("Not that one. 2 tries left.");
    expect(nudgeText(choice, play(choice, pick(0), check))).toBe("Not that one. Last try.");
  });

  it("says nothing once the task is decided", () => {
    expect(nudgeText(choice, play(choice, pick(0), check, pick(2), check))).toBeNull();
  });

  it("says how many parts are already right after a wrong order, sort or match", () => {
    expect(nudgeText(order, play(order, pick([2, 1, 0]), check))).toBe("Not quite: 1 of 3 in the right place. 2 tries left.");
    expect(nudgeText(sort, play(sort, pick([0, 0, 1]), check))).toBe("Not quite: 2 of 3 in the right group. 2 tries left.");
    expect(nudgeText(match, play(match, pick([1, 0, 2]), check))).toBe("Not quite: 1 of 3 pairs right. 2 tries left.");
  });

  it("keeps a wrong pick-all answer to a plain nudge", () => {
    expect(nudgeText(multi, play(multi, pick([0]), check, pick([0, 1]), check))).toBe("Not quite. Last try.");
  });
});

describe("optionState", () => {
  it("shows the picked option as picked", () => {
    expect(optionState(play(choice, pick(2)), 2, choice.answer)).toEqual({ picked: true, tried: false, revealed: false, disabled: false });
  });

  it("crosses out and locks an option already tried, and it no longer counts as picked", () => {
    expect(optionState(play(choice, pick(0), check), 0, choice.answer)).toEqual({ picked: false, tried: true, revealed: false, disabled: true });
  });

  it("reveals the right option and locks every option once the task is decided", () => {
    const decided = play(choice, { type: "reveal" });
    expect(optionState(decided, 1, choice.answer)).toEqual({ picked: false, tried: false, revealed: true, disabled: true });
    expect(optionState(decided, 3, choice.answer)).toEqual({ picked: false, tried: false, revealed: false, disabled: true });
  });
});
