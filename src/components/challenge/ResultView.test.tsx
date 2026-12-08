import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { DayRecord, Progress } from "@/lib/progress";
import type { Outcome } from "@/lib/types";
import { makeDay } from "@/test/fixtures";
import { ResultView } from "./ResultView";
import { shareText } from "./share";

const day = makeDay();
const today = "2026-12-09"; // puzzle No. 9
const [t1, t2, t3] = day.tasks.map((t) => t.id);

function show(outcomes: Record<string, Outcome>, extra: Partial<DayRecord> = {}) {
  const record: DayRecord = { dayId: day.id, outcomes, step: 6, doneAt: `${today}T12:00:00.000Z`, ...extra };
  const progress: Progress = { v: 1, start: today, days: { [today]: record } };
  const user = userEvent.setup();
  render(<ResultView day={day} record={record} progress={progress} today={today} />);
  return { user, record };
}

const headline = () => screen.getByRole("heading", { level: 1 });

describe("ResultView", () => {
  it("calls three clean solves plus the bonus a perfect day", () => {
    show({ [t1]: "solved", [t2]: "solved", [t3]: "solved", [day.star.id]: "solved" });
    expect(headline()).toHaveTextContent("A perfect day.");
    expect(screen.getByText("3 of 3 on my own")).toBeInTheDocument();
  });

  it("praises three clean solves when the bonus was missed", () => {
    show({ [t1]: "solved", [t2]: "solved", [t3]: "solved", [day.star.id]: "missed" });
    expect(headline()).toHaveTextContent("Three for three, on your own.");
  });

  it("counts only the challenges solved on your own", () => {
    show({ [t1]: "solved", [t2]: "hinted", [t3]: "missed" }, { starSkipped: true });
    expect(headline()).toHaveTextContent("One on your own. Done for today.");
    expect(screen.getByText("1 of 3 on my own")).toBeInTheDocument();
  });

  it("encourages a day with no clean solves", () => {
    show({ [t1]: "hinted", [t2]: "missed", [t3]: "missed" }, { starSkipped: true });
    expect(headline()).toHaveTextContent("Done. Tomorrow builds on this.");
  });

  it("shows the puzzle number and a square for each outcome", () => {
    show({ [t1]: "solved", [t2]: "hinted", [t3]: "missed" }, { starSkipped: true });
    expect(screen.getAllByText("No. 9", { exact: false }).length).toBeGreaterThan(0);
    expect(screen.getByLabelText("Challenge 1: solved on your own")).toBeInTheDocument();
    expect(screen.getByLabelText("Challenge 2: solved with a hint")).toBeInTheDocument();
    expect(screen.getByLabelText("Challenge 3: missed")).toBeInTheDocument();
    expect(screen.getByLabelText("Bonus: skipped")).toBeInTheDocument();
  });

  it("copies the spoiler-free result and confirms it", async () => {
    const outcomes: Record<string, Outcome> = { [t1]: "solved", [t2]: "hinted", [t3]: "solved" };
    const { user } = show(outcomes, { starSkipped: true });
    await user.click(screen.getByRole("button", { name: "Copy your result" }));
    expect(await navigator.clipboard.readText()).toBe(shareText(day, outcomes, 9));
    expect(screen.getByRole("button", { name: "Copied. Paste it anywhere." })).toBeInTheDocument();
  });

  it("shows the result as selectable text when copying is blocked", async () => {
    const outcomes: Record<string, Outcome> = { [t1]: "solved", [t2]: "solved", [t3]: "solved" };
    const { user } = show(outcomes, { starSkipped: true });
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("blocked"));
    await user.click(screen.getByRole("button", { name: "Copy your result" }));
    expect(screen.getByText("Copy didn't work here. Select the text below instead.")).toBeInTheDocument();
    expect(screen.getByText((_, el) => el?.tagName === "PRE" && el.textContent === shareText(day, outcomes, 9))).toBeInTheDocument();
  });

  it("links back to today", () => {
    show({ [t1]: "solved", [t2]: "solved", [t3]: "solved" }, { starSkipped: true });
    expect(screen.getByRole("link", { name: "Back to today" })).toHaveAttribute("href", "/today");
  });
});
