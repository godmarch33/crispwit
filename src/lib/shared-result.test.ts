import { describe, expect, it } from "vitest";
import { makeDay } from "@/test/fixtures";
import { onOwn, readSharedResult, shareImagePath, sharePath, squareRow, squaresOf, type SharedResult, type Squares } from "./shared-result";
import type { Outcome } from "./types";

const day = makeDay("d");
const [t1, t2, t3] = day.tasks.map((t) => t.id);
const star = day.star.id;

const OUTCOMES: Outcome[] = ["solved", "hinted", "missed"];
const BONUSES: Squares["bonus"][] = [...OUTCOMES, "skipped"];

/** Every finished day a share link can carry: 3 × 3 × 3 challenges and 4 bonuses. */
const EVERY_DAY: Squares[] = OUTCOMES.flatMap((a) =>
  OUTCOMES.flatMap((b) => OUTCOMES.flatMap((c) => BONUSES.map((bonus): Squares => ({ core: [a, b, c], bonus })))),
);

/** Reads a result back the way the share page gets it: the number from the path, `g` from the query. */
function readBack(path: string) {
  const url = new URL(path, "https://crispwit.com");
  return readSharedResult({ number: url.pathname.split("/")[2], code: url.searchParams.get("g") });
}

describe("squaresOf", () => {
  it("keeps the challenges in the order of the day, then the bonus", () => {
    const squares = squaresOf(day, { [t1]: "hinted", [t2]: "missed", [t3]: "solved", [star]: "hinted" });
    expect(squares).toEqual({ core: ["hinted", "missed", "solved"], bonus: "hinted" });
  });

  it("counts a challenge without an outcome as missed and a bonus without one as skipped", () => {
    expect(squaresOf(day, { [t1]: "solved" })).toEqual({ core: ["solved", "missed", "missed"], bonus: "skipped" });
  });
});

describe("onOwn", () => {
  it("counts only the challenges solved without hints, not the bonus", () => {
    expect(onOwn({ core: ["solved", "hinted", "solved"], bonus: "solved" })).toBe(2);
    expect(onOwn({ core: ["missed", "hinted", "missed"], bonus: "solved" })).toBe(0);
  });
});

describe("squareRow", () => {
  it("lines up the three challenges and then the bonus, as the squares are drawn", () => {
    expect(squareRow({ core: ["solved", "hinted", "missed"], bonus: "skipped" })).toEqual(["solved", "hinted", "missed", "skipped"]);
  });
});

describe("share links", () => {
  const result: SharedResult = { number: 9, squares: { core: ["solved", "hinted", "missed"], bonus: "skipped" } };

  it("put the puzzle number in the path and one letter per square in g", () => {
    expect(sharePath(result)).toBe("/s/9?g=whmx");
  });

  it("point the share image at the same result", () => {
    expect(shareImagePath(result)).toBe("/s/9/og?g=whmx");
  });

  it("read back as the result they were made from, for every finished day", () => {
    for (const squares of EVERY_DAY) {
      const made: SharedResult = { number: 12, squares };
      expect(readBack(sharePath(made))).toEqual(made);
    }
  });

  it("give a different code to every finished day", () => {
    const codes = new Set(EVERY_DAY.map((squares) => new URL(sharePath({ number: 1, squares }), "https://x.test").searchParams.get("g")));
    expect(codes.size).toBe(EVERY_DAY.length);
  });
});

describe("readSharedResult", () => {
  it("accepts puzzle numbers from 1 to five digits", () => {
    expect(readSharedResult({ number: "1", code: "wwww" })?.number).toBe(1);
    expect(readSharedResult({ number: "99999", code: "wwww" })?.number).toBe(99999);
  });

  it.each(["0", "-1", "09", "9.5", "1e3", "abc", "", "100000"])("rejects %j as a puzzle number", (number) => {
    expect(readSharedResult({ number, code: "wwww" })).toBeNull();
  });

  it.each([
    ["a missing code", undefined],
    ["an empty code", ""],
    ["a code that is too short", "www"],
    ["a code that is too long", "wwwww"],
    ["an unknown letter", "wwwz"],
    ["capital letters", "WWWW"],
    ["a skipped challenge", "xwww"],
    ["a code given twice", ["wwww", "wwww"]],
  ])("rejects %s", (_, code) => {
    expect(readSharedResult({ number: "9", code })).toBeNull();
  });
});
