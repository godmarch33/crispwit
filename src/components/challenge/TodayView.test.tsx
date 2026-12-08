import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DAYS, TOPIC_LABEL } from "@/content/days";
import type { Progress } from "@/lib/progress";
import { finished, storeProgress } from "@/test/fixtures";
import { TodayView } from "./TodayView";

// Wednesday, December 9, 2026: puzzle No. 9. A player who starts today plays the first day.
const today = "2026-12-09";
const day = DAYS[0];
const fresh: Progress = { v: 1, start: today, days: {} };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 9, 10));
});
afterEach(() => vi.useRealTimers());

describe("TodayView", () => {
  it("shows a new player today's day, its number and topic, and a Start button", () => {
    render(<TodayView />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(day.title);
    expect(screen.getByText(`No. 9, ${TOPIC_LABEL[day.topic]}`)).toBeInTheDocument();
    expect(screen.getByText("Wednesday, Dec 9")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start" })).toHaveAttribute("href", "/challenge");
    expect(screen.getByLabelText("Challenge 1: not played yet")).toBeInTheDocument();
  });

  it("offers Continue for a day in progress and marks the current challenge", () => {
    storeProgress({ ...fresh, days: { [today]: { dayId: day.id, outcomes: { [day.tasks[0].id]: "solved" }, step: 2 } } });
    render(<TodayView />);
    expect(screen.getByRole("link", { name: "Continue" })).toHaveAttribute("href", "/challenge");
    expect(screen.getByLabelText("Challenge 1: solved on your own")).toBeInTheDocument();
    expect(screen.getByLabelText("Challenge 2: in progress")).toBeInTheDocument();
  });

  it("links a finished day to its result and says how it went", () => {
    storeProgress({ ...fresh, days: { [today]: finished(fresh, today, "star") } });
    render(<TodayView />);
    expect(screen.getByRole("link", { name: "See your result" })).toBeInTheDocument();
    expect(screen.getByText("Perfect day. All three on your own, plus the bonus.")).toBeInTheDocument();
    expect(screen.getByText("1 of 5 days")).toBeInTheDocument();
  });

  it("explains what the colors of the squares mean", () => {
    render(<TodayView />);
    const legend = screen.getByRole("region", { name: "What the colors mean" });
    expect(legend).toHaveTextContent("On your own");
    expect(legend).toHaveTextContent("With a hint");
    expect(legend).toHaveTextContent("Missed");
  });
});
