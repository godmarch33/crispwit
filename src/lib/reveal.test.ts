import { describe, expect, it } from "vitest";
import { makeDay } from "@/test/fixtures";
import type { ChoiceTask, MatchTask, MultiTask, NumberTask, OrderTask, SortTask } from "@/lib/types";
import { OPTION_KEYS, answerLines } from "./reveal";

const base = { id: "t", prompt: "p", hints: ["a", "b", "c"] as [string, string, string], explanation: "e" };

describe("answerLines", () => {
  it("writes a number answer with its prefix and unit", () => {
    const money: NumberTask = { ...base, kind: "number", answer: 1210, tolerance: 0, prefix: "$" };
    const people: NumberTask = { ...base, kind: "number", answer: 100, tolerance: 1, suffix: "people" };
    expect(answerLines(money)).toEqual([{ key: null, round: false, text: "$1,210" }]);
    expect(answerLines(people)).toEqual([{ key: null, round: false, text: "100 people" }]);
  });

  it("shows the right choice under its letter and the wrong step under its number", () => {
    const choice: ChoiceTask = { ...base, kind: "choice", choices: ["Heads", "Tails"], answer: 1 };
    expect(answerLines(choice)).toEqual([{ key: "B", round: false, text: "Tails" }]);
    const spot = makeDay().star;
    expect(answerLines(spot)).toEqual([{ key: "2", round: true, text: "wrong" }]);
  });

  it("lists an order from first to last", () => {
    const order: OrderTask = { ...base, kind: "order", items: ["a", "b", "c"], answer: [2, 0, 1] };
    expect(answerLines(order)).toEqual([
      { key: "1", round: true, text: "c" },
      { key: "2", round: true, text: "a" },
      { key: "3", round: true, text: "b" },
    ]);
  });

  it("lists every right choice of a pick-all task, unlettered like its check boxes", () => {
    const multi: MultiTask = { ...base, kind: "multi", choices: ["a", "b", "c", "d"], answer: [0, 3] };
    expect(answerLines(multi)).toEqual([
      { key: null, round: false, text: "a" },
      { key: null, round: false, text: "d" },
    ]);
  });

  it("pairs each sorted item with its group and each left item with its partner", () => {
    const sort: SortTask = { ...base, kind: "sort", groups: ["Yes", "No"], items: ["a", "b"], answer: [1, 0] };
    expect(answerLines(sort).map((l) => l.text)).toEqual(["a → No", "b → Yes"]);
    const match: MatchTask = { ...base, kind: "match", left: ["a", "b", "c"], right: ["x", "y", "z"], answer: [1, 2, 0] };
    expect(answerLines(match).map((l) => l.text)).toEqual(["a → y", "b → z", "c → x"]);
  });
});

describe("OPTION_KEYS", () => {
  it("has a letter for every option a task may have", () => {
    expect(OPTION_KEYS).toBe("ABCDEF");
  });
});
