import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DAYS } from "@/content/days";
import type { SpotTask } from "@/lib/types";
import { ChallengeFlow } from "./ChallengeFlow";

// A new player on Wednesday, December 9, 2026 plays the first day.
const day = DAYS[0];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 9, 10));
});
afterEach(() => vi.useRealTimers());

function start() {
  const user = userEvent.setup();
  const view = render(<ChallengeFlow />);
  return { user, view };
}

/** Gives up on the current challenge: content-independent way to move on. */
async function revealAndContinue(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Show answer" }));
  await user.click(screen.getByRole("button", { name: "Continue" }));
}

async function playToBonusOffer(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Start challenge 1" }));
  for (let i = 0; i < 3; i++) await revealAndContinue(user);
}

describe("ChallengeFlow", () => {
  it("opens on the day's idea and its takeaway, then starts challenge 1", async () => {
    const { user } = start();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(day.title);
    expect(screen.getByText(day.idea.at(-1)!)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Start challenge 1" }));
    expect(screen.getByText("Challenge 1 of 3")).toBeInTheDocument();
    expect(screen.getByLabelText("Challenge 1: in progress")).toBeInTheDocument();
  });

  it("offers the bonus after the three challenges", async () => {
    const { user } = start();
    await playToBonusOffer(user);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("One more. The tricky one.");
    expect(screen.getByLabelText("Challenge 3: missed")).toBeInTheDocument();
    expect(screen.getByLabelText("Bonus: not played yet")).toBeInTheDocument();
  });

  it("finishes the day with an empty bonus square when the bonus is skipped", async () => {
    const { user } = start();
    await playToBonusOffer(user);
    await user.click(screen.getByRole("button", { name: "Skip and finish" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Done. Tomorrow builds on this.");
    expect(screen.getByLabelText("Bonus: skipped")).toBeInTheDocument();
  });

  it("gives the bonus square a star when the mistake is found on your own", async () => {
    const { user } = start();
    await playToBonusOffer(user);
    await user.click(screen.getByRole("button", { name: "Find the mistake" }));
    const star = day.star as SpotTask;
    await user.click(screen.getByRole("radio", { name: star.steps[star.answer] }));
    await user.click(screen.getByRole("button", { name: "Check" }));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByLabelText("Bonus: solved on your own")).toBeInTheDocument();
  });

  it("resumes where the player stopped", async () => {
    const { user, view } = start();
    await user.click(screen.getByRole("button", { name: "Start challenge 1" }));
    await revealAndContinue(user);
    view.unmount();

    render(<ChallengeFlow />);
    expect(screen.getByText("Challenge 2 of 3")).toBeInTheDocument();
    expect(screen.getByLabelText("Challenge 1: missed")).toBeInTheDocument();
  });
});
