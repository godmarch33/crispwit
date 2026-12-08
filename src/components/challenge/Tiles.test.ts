import { describe, expect, it } from "vitest";
import { makeDay } from "@/test/fixtures";
import { tileStates } from "./Tiles";

const day = makeDay("d");
const [t1, t2, t3] = day.tasks.map((t) => t.id);

describe("tileStates", () => {
  it("leaves every square pending on the idea screen", () => {
    expect(tileStates(day, {}, null)).toEqual(["pending", "pending", "pending", "pending"]);
  });

  it("marks the current challenge", () => {
    expect(tileStates(day, {}, 0)).toEqual(["current", "pending", "pending", "pending"]);
    expect(tileStates(day, { [t1]: "solved" }, 1)).toEqual(["solved", "current", "pending", "pending"]);
  });

  it("marks the bonus as current at index 3", () => {
    expect(tileStates(day, { [t1]: "solved", [t2]: "hinted", [t3]: "missed" }, 3)).toEqual(["solved", "hinted", "missed", "current"]);
  });

  it("shows a skipped bonus", () => {
    expect(tileStates(day, { [t1]: "solved" }, null, true)).toEqual(["solved", "pending", "pending", "skipped"]);
  });

  it("prefers a recorded outcome over current or skipped", () => {
    expect(tileStates(day, { [t1]: "hinted", [day.star.id]: "solved" }, 0, true)).toEqual(["hinted", "pending", "pending", "solved"]);
  });
});
