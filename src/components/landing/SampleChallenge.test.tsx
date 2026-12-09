import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { ChoiceTask } from "@/lib/types";
import { makeDay } from "@/test/fixtures";
import { SampleChallenge } from "./SampleChallenge";

const task: ChoiceTask = { ...(makeDay().tasks[0] as ChoiceTask), prompt: "Which is it?", choices: ["Heads", "Tails", "Edge"], answer: 1 };

function play() {
  const user = userEvent.setup();
  render(<SampleChallenge task={task} />);
  return user;
}

const check = () => screen.getByRole("button", { name: "Check" });

describe("SampleChallenge", () => {
  it("asks the question under a heading that invites a try", () => {
    play();
    expect(screen.getByRole("heading", { level: 2, name: "Which is it?" })).toBeInTheDocument();
    expect(screen.getByText("Try one now")).toBeInTheDocument();
    expect(check()).toBeDisabled();
  });

  it("shows the chart that goes with the question", () => {
    render(<SampleChallenge task={{ ...task, visual: { kind: "bars", title: "Scores", bars: [{ label: "A", value: 1 }, { label: "B", value: 2 }] } }} />);
    expect(screen.getByRole("figure", { name: "Scores" })).toBeInTheDocument();
  });

  it("a right first pick is solved on your own, explained, and leads to getting started", async () => {
    const user = play();
    await user.click(screen.getByRole("radio", { name: "Tails" }));
    await user.click(check());
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("You solved it on your own.");
    expect(screen.getByText(task.explanation)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Get started" })).toHaveAttribute("href", "/start");
  });

  it("a right pick after a hint is solved with a hint", async () => {
    const user = play();
    await user.click(screen.getByRole("button", { name: "Get a hint" }));
    expect(screen.getByRole("list", { name: "Hints" })).toHaveTextContent(task.hints[0]);
    await user.click(screen.getByRole("radio", { name: "Tails" }));
    await user.click(check());
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("Solved, with a hint.");
  });

  it("a wrong pick is crossed out and leaves one more try", async () => {
    const user = play();
    await user.click(screen.getByRole("radio", { name: "Heads" }));
    await user.click(check());
    expect(screen.getByText("Not that one. Last try.")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Heads" })).toBeDisabled();
    expect(screen.queryByRole("heading", { level: 3 })).not.toBeInTheDocument();
  });

  it("Show answer marks the right choice and explains it", async () => {
    const user = play();
    await user.click(screen.getByRole("button", { name: "Show answer" }));
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("Here's how it works.");
    expect(screen.getByRole("radio", { name: /Tails/ })).toHaveTextContent("Answer");
    expect(screen.queryByRole("button", { name: "Check" })).not.toBeInTheDocument();
  });

  it("moves the focus to Get started once the task is decided", async () => {
    const user = play();
    await user.click(screen.getByRole("button", { name: "Show answer" }));
    expect(screen.getByRole("link", { name: "Get started" })).toHaveFocus();
  });
});
