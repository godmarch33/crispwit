import { describe, expect, it } from "vitest";
import type { ChoiceTask, MatchTask, MultiTask, NumberTask, OrderTask, SortTask, SpotTask } from "@/lib/types";
import { MAX_TRIES, isRight, parseNumber, rightParts, sameAnswer } from "./answers";

const base = { id: "t", hints: ["a", "b", "c"] as [string, string, string], explanation: "e" };
const number = (answer: number, tolerance: number): NumberTask => ({ ...base, kind: "number", prompt: "p", answer, tolerance });
const choice: ChoiceTask = { ...base, kind: "choice", prompt: "p", choices: ["a", "b", "c"], answer: 1 };
const spot: SpotTask = { ...base, kind: "spot", intro: "i", steps: ["a", "b", "c"], answer: 2 };
const order: OrderTask = { ...base, kind: "order", prompt: "p", items: ["a", "b", "c"], answer: [2, 0, 1] };
const multi: MultiTask = { ...base, kind: "multi", prompt: "p", choices: ["a", "b", "c", "d"], answer: [0, 2] };
const sort: SortTask = { ...base, kind: "sort", prompt: "p", groups: ["x", "y"], items: ["a", "b", "c"], answer: [0, 1, 1] };
const match: MatchTask = { ...base, kind: "match", prompt: "p", left: ["a", "b", "c"], right: ["x", "y", "z"], answer: [1, 2, 0] };

describe("parseNumber", () => {
  it.each([
    ["12", 12],
    [" 12 ", 12],
    ["1,000", 1000],
    ["1 000", 1000],
    ["$75", 75],
    ["$1,210", 1210],
    ["12%", 12],
    ["-5", -5],
    ["1.5", 1.5],
    [".5", 0.5],
    ["0", 0],
  ])("reads %j as %d", (input, value) => {
    expect(parseNumber(input)).toBe(value);
  });

  it.each(["", "   ", "abc", "12abc", "1.2.3", "--5"])("returns null for %j", (input) => {
    expect(parseNumber(input)).toBeNull();
  });
});

describe("isRight", () => {
  it("accepts number answers within tolerance, edges included", () => {
    const t = number(100, 1);
    expect([99, 99.9, 100, 101].map((v) => isRight(t, v))).toEqual([true, true, true, true]);
    expect([98.9, 101.1].map((v) => isRight(t, v))).toEqual([false, false]);
  });

  it("wants the exact number when tolerance is 0", () => {
    expect(isRight(number(12, 0), 12)).toBe(true);
    expect(isRight(number(12, 0), 12.1)).toBe(false);
  });

  it("compares the picked index for choice and spot tasks", () => {
    expect(isRight(choice, 1)).toBe(true);
    expect(isRight(choice, 0)).toBe(false);
    expect(isRight(spot, 2)).toBe(true);
    expect(isRight(spot, 1)).toBe(false);
  });
});

describe("isRight with multi-part answers", () => {
  it("wants every item of an order in its place", () => {
    expect(isRight(order, [2, 0, 1])).toBe(true);
    expect(isRight(order, [0, 2, 1])).toBe(false);
  });

  it("wants exactly the right choices of a pick-all task, no more and no fewer", () => {
    expect(isRight(multi, [0, 2])).toBe(true);
    expect(isRight(multi, [0])).toBe(false);
    expect(isRight(multi, [0, 2, 3])).toBe(false);
  });

  it("wants every item sorted into its group and every pair matched", () => {
    expect(isRight(sort, [0, 1, 1])).toBe(true);
    expect(isRight(sort, [0, 1, 0])).toBe(false);
    expect(isRight(match, [1, 2, 0])).toBe(true);
    expect(isRight(match, [2, 1, 0])).toBe(false);
  });

  it("never takes a list for a single answer or a number for a list", () => {
    expect(isRight(choice, [1])).toBe(false);
    expect(isRight(number(12, 0), [12])).toBe(false);
    expect(isRight(order, 2)).toBe(false);
  });
});

describe("rightParts", () => {
  it("counts the parts that are already right", () => {
    expect(rightParts(order.answer, [2, 1, 0])).toBe(1);
    expect(rightParts(sort.answer, [0, 0, 1])).toBe(2);
    expect(rightParts(match.answer, [1, 2, 0])).toBe(3);
  });
});

describe("sameAnswer", () => {
  it("compares numbers and lists by value", () => {
    expect(sameAnswer(3, 3)).toBe(true);
    expect(sameAnswer([1, 2], [1, 2])).toBe(true);
    expect(sameAnswer([1, 2], [2, 1])).toBe(false);
    expect(sameAnswer([1, 2], [1, 2, 3])).toBe(false);
    expect(sameAnswer(1, [1])).toBe(false);
  });
});

describe("MAX_TRIES", () => {
  it("gives typed numbers and multi-part answers one more try than picking one option", () => {
    expect(MAX_TRIES).toEqual({ choice: 2, spot: 2, number: 3, order: 3, multi: 3, sort: 3, match: 3 });
  });
});
