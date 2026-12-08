import { describe, expect, it } from "vitest";
import type { ChoiceTask, NumberTask, SpotTask } from "@/lib/types";
import { MAX_TRIES, isRight, parseNumber } from "./answers";

const base = { id: "t", hints: ["a", "b", "c"] as [string, string, string], explanation: "e" };
const number = (answer: number, tolerance: number): NumberTask => ({ ...base, kind: "number", prompt: "p", answer, tolerance });
const choice: ChoiceTask = { ...base, kind: "choice", prompt: "p", choices: ["a", "b", "c"], answer: 1 };
const spot: SpotTask = { ...base, kind: "spot", intro: "i", steps: ["a", "b", "c"], answer: 2 };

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

describe("MAX_TRIES", () => {
  it("gives number tasks one more try than picking tasks", () => {
    expect(MAX_TRIES).toEqual({ choice: 2, number: 3, spot: 2 });
  });
});
