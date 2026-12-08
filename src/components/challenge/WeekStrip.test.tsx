import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Progress } from "@/lib/progress";
import { finished } from "@/test/fixtures";
import { WeekStrip } from "./WeekStrip";

// 2026-12-09 is a Wednesday: its week runs Monday 7th to Sunday 13th.
const today = "2026-12-09";

describe("WeekStrip", () => {
  it("names each day of the week, Monday first, and marks today", () => {
    const progress: Progress = { v: 1, start: today, days: {} };
    render(<WeekStrip progress={progress} today={today} />);
    const days = screen.getAllByRole("img").map((d) => d.getAttribute("aria-label"));
    expect(days).toEqual([
      "Monday: before you started",
      "Tuesday: before you started",
      "Wednesday: today, not done yet",
      "Thursday: upcoming",
      "Friday: upcoming",
      "Saturday: upcoming",
      "Sunday: upcoming",
    ]);
  });

  it("shows how each finished day went and counts it towards the goal", () => {
    const fresh: Progress = { v: 1, start: "2026-12-07", days: {} };
    const days = { "2026-12-07": finished(fresh, "2026-12-07", "star"), "2026-12-08": finished(fresh, "2026-12-08", "hint") };
    const progress: Progress = { ...fresh, days };
    render(<WeekStrip progress={progress} today={today} />);
    expect(screen.getByRole("img", { name: "Monday: perfect day" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Tuesday: done with help" })).toBeInTheDocument();
    expect(screen.getByText("2 of 5 days")).toBeInTheDocument();
    expect(screen.getByText("3 to go this week.")).toBeInTheDocument();
  });
});
