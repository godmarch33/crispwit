import { describe, expect, it } from "vitest";
import { FUNCTIONS, evaluate } from "./calc.mjs";

describe("evaluate (calc)", () => {
  it.each([
    ["72 / 6", 12],
    ["2 + 3 * 4", 14],
    ["(2 + 3) * 4", 20],
    ["10 - 4 - 3", 3],
    ["100 / 10 / 2", 5],
    ["2 ^ 10", 1024],
    ["2 ** 10", 1024],
    ["2 ^ 3 ^ 2", 512],
    ["-2 ^ 2", -4],
    ["2 ^ -1", 0.5],
    ["2 * -3", -6],
    ["+5", 5],
    ["--5", 5],
    ["10_000 * 0.01", 100],
    ["1e3 / 4", 250],
    ["1.5e-2 * 100", 1.5],
    [".5 + .25", 0.75],
    ["round(99.9)", 100],
    ["round(2 / 3, 2)", 0.67],
    ["floor(2.7) + ceil(2.1)", 5],
    ["abs(-3) + sqrt(16)", 7],
    ["max(1, 7, 3) - min(4, 2)", 5],
    ["ROUND(1.4)", 1],
    ["  ( 1 + 2 )  ", 3],
  ])("%s = %d", (expr, value) => {
    expect(evaluate(expr)).toBeCloseTo(value, 12);
  });

  it("handles logs and exponentials", () => {
    expect(evaluate("ln(2) / ln(1.06)")).toBeCloseTo(11.896, 3);
    expect(evaluate("log10(1000)")).toBe(3);
    expect(evaluate("exp(0)")).toBe(1);
  });

  it("computes compound growth like the money tasks", () => {
    expect(evaluate("1000 * 1.1 ^ 2")).toBeCloseTo(1210, 9);
    expect(evaluate("200 * ((1 + 0.07 / 12) ^ 360 - 1) / (0.07 / 12)")).toBeCloseTo(243994.2, 1);
  });

  it.each([
    ["", "is empty"],
    ["   ", "is empty"],
    ["2 * (1 + 0.5", 'expected ")"'],
    ["2 +", "ends too early"],
    ["(1 + 2))", 'unexpected ")"'],
    ["2 3", 'unexpected "3"'],
    ["100 * half(0.5)", 'unknown function "half"'],
    ["round 2", 'expected "("'],
    ["5 % 2", 'unexpected "%" at position 3'],
    ["1,000 + 1", 'unexpected ","'],
    ["1 / 0", "not a finite number"],
    ["sqrt(-1)", "not a finite number"],
    ["*2", 'unexpected "*"'],
    ["2 # 3", 'unexpected "#" at position 3'],
    ["#", 'unexpected "#" at position 1'],
  ])("rejects %j", (expr, message) => {
    expect(() => evaluate(expr)).toThrow(message);
  });

  it("never runs JavaScript", () => {
    expect(() => evaluate("process.exit(1)")).toThrow();
    expect(() => evaluate("constructor")).toThrow();
  });
});

describe("FUNCTIONS", () => {
  it("lists the functions calc may use", () => {
    expect(Object.keys(FUNCTIONS)).toEqual(["round", "floor", "ceil", "abs", "sqrt", "ln", "log10", "exp", "min", "max"]);
  });
});
