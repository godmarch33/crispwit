import { describe, expect, it } from "vitest";
import { finished } from "@/test/fixtures";
import type { Progress } from "./progress";
import { weekView } from "./week";

// The week of Mon 2026-12-07 to Sun 2026-12-13.
const WEEK = ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13"];

function progress(start: string, done: Record<string, "star" | "win" | "hint"> = {}): Progress {
  const p: Progress = { v: 1, start, days: {} };
  for (const [key, state] of Object.entries(done)) p.days[key] = finished(p, key, state);
  return p;
}
const cellsOf = (p: Progress, today: string) => weekView(p, today).cells.map((c) => c.cell);

describe("weekView", () => {
  it("covers Monday to Sunday of the week around today", () => {
    expect(weekView(progress("2026-12-07"), "2026-12-09").cells.map((c) => c.key)).toEqual(WEEK);
  });

  it("marks days before the start, today, the future and finished days", () => {
    const p = progress("2026-12-08", { "2026-12-08": "win" });
    expect(cellsOf(p, "2026-12-09")).toEqual(["before", "win", "today", "future", "future", "future", "future"]);
  });

  it("shows how today went once it is finished", () => {
    const p = progress("2026-12-07", { "2026-12-09": "star" });
    expect(cellsOf(p, "2026-12-09")[2]).toBe("star");
  });

  it("marks unplayed days since the start as missed", () => {
    const p = progress("2026-12-07", { "2026-12-08": "hint" });
    expect(cellsOf(p, "2026-12-10")).toEqual(["missed", "hint", "missed", "today", "future", "future", "future"]);
  });

  it("counts finished days of any colour and says how many are left", () => {
    const p = progress("2026-12-07", { "2026-12-07": "star", "2026-12-08": "hint" });
    expect(weekView(p, "2026-12-09")).toMatchObject({ count: 2, tally: "2 of 5 days", note: "3 to go this week." });
  });

  it("reassures after a missed yesterday when something is already done", () => {
    const p = progress("2026-12-07", { "2026-12-07": "win" });
    expect(weekView(p, "2026-12-09")).toMatchObject({ count: 1, tally: "1 of 5 days", note: "Missing a day resets nothing." });
  });

  it("does not reassure when nothing is done yet", () => {
    const p = progress("2026-12-07");
    expect(weekView(p, "2026-12-09")).toMatchObject({ count: 0, tally: "0 of 5 days", note: "5 to go this week." });
  });

  it("celebrates the goal and keeps counting past it", () => {
    const five = Object.fromEntries(WEEK.slice(0, 5).map((k) => [k, "win" as const]));
    expect(weekView(progress("2026-12-07", five), "2026-12-12")).toMatchObject({
      count: 5,
      tally: "5 of 7 days",
      note: "Week done. Anything more is a bonus.",
    });
    const six = Object.fromEntries(WEEK.slice(0, 6).map((k) => [k, "win" as const]));
    expect(weekView(progress("2026-12-07", six), "2026-12-13")).toMatchObject({ count: 6, tally: "6 of 7 days" });
  });
});
