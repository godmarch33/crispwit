import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ChoiceTask, NumberTask, SpotTask, Task } from "@/lib/types";
import { makeDay } from "@/test/fixtures";
import { TaskPlayer } from "./TaskPlayer";

const day = makeDay();
const choice: ChoiceTask = { ...(day.tasks[0] as ChoiceTask), prompt: "Which is it?", choices: ["Heads", "Tails", "Edge"], answer: 1 };
const number: NumberTask = { ...(day.tasks[1] as NumberTask), prompt: "How much?", answer: 1210, tolerance: 0, prefix: "$" };
const spot = day.star as SpotTask;

function play(task: Task, props: { star?: boolean } = {}) {
  const onDone = vi.fn();
  const user = userEvent.setup();
  render(<TaskPlayer task={task} label="Challenge 1 of 3" onDone={onDone} {...props} />);
  return { user, onDone };
}

const checkButton = () => screen.getByRole("button", { name: "Check" });
const sheetTitle = () => screen.getByRole("heading", { level: 2 });

describe("TaskPlayer: a choice task", () => {
  it("keeps Check disabled until a choice is picked", async () => {
    const { user } = play(choice);
    expect(checkButton()).toBeDisabled();
    await user.click(screen.getByRole("radio", { name: "Tails" }));
    expect(checkButton()).toBeEnabled();
  });

  it("counts a right first answer as solved on your own", async () => {
    const { user, onDone } = play(choice);
    await user.click(screen.getByRole("radio", { name: "Tails" }));
    await user.click(checkButton());
    expect(sheetTitle()).toHaveTextContent("You solved it on your own.");
    expect(screen.getByText(choice.explanation)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(onDone).toHaveBeenCalledWith("solved");
  });

  it("counts a right answer after a hint as solved with a hint", async () => {
    const { user, onDone } = play(choice);
    await user.click(screen.getByRole("button", { name: "Get a hint" }));
    await user.click(screen.getByRole("radio", { name: "Tails" }));
    await user.click(checkButton());
    expect(sheetTitle()).toHaveTextContent("Solved, with a hint.");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(onDone).toHaveBeenCalledWith("hinted");
  });

  it("crosses out a wrong choice and says how many tries are left", async () => {
    const { user } = play(choice);
    await user.click(screen.getByRole("radio", { name: "Heads" }));
    await user.click(checkButton());
    expect(screen.getByText("Not that one. Last try.")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Heads" })).toBeDisabled();
    expect(checkButton()).toBeDisabled();
  });

  it("shows the right answer once the tries run out", async () => {
    const { user, onDone } = play(choice);
    for (const wrong of ["Heads", "Edge"]) {
      await user.click(screen.getByRole("radio", { name: wrong }));
      await user.click(checkButton());
    }
    expect(sheetTitle()).toHaveTextContent("Here's how it works.");
    expect(screen.getByText("Answer:", { exact: false }).parentElement).toHaveTextContent("Tails");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(onDone).toHaveBeenCalledWith("missed");
  });

  it("reveals the answer as missed when the player asks for it", async () => {
    const { user, onDone } = play(choice);
    await user.click(screen.getByRole("button", { name: "Show answer" }));
    expect(sheetTitle()).toHaveTextContent("Here's how it works.");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(onDone).toHaveBeenCalledWith("missed");
  });

  it("moves the focus to Continue when the answer sheet opens", async () => {
    const { user } = play(choice);
    await user.click(screen.getByRole("button", { name: "Show answer" }));
    expect(screen.getByRole("button", { name: "Continue" })).toHaveFocus();
  });
});

describe("TaskPlayer: a number task", () => {
  it("accepts a number typed with a thousands comma and checks it with Enter", async () => {
    const { user } = play(number);
    await user.type(screen.getByRole("textbox", { name: "Your answer" }), "1,210{Enter}");
    expect(sheetTitle()).toHaveTextContent("You solved it on your own.");
  });

  it("keeps Check disabled for text that is not a number", async () => {
    const { user } = play(number);
    await user.type(screen.getByRole("textbox", { name: "Your answer" }), "abc");
    expect(checkButton()).toBeDisabled();
  });

  it("lists the numbers already tried and counts down the tries", async () => {
    const { user } = play(number);
    const input = screen.getByRole("textbox", { name: "Your answer" });
    await user.type(input, "1000{Enter}");
    expect(screen.getByText("Not that one. 2 tries left.")).toBeInTheDocument();
    await user.clear(input);
    await user.type(input, "1100{Enter}");
    expect(screen.getByText("Not that one. Last try.")).toBeInTheDocument();
    expect(screen.getByText("Tried: 1,000, 1,100")).toBeInTheDocument();
  });

  it("shows the answer with its unit after three wrong tries", async () => {
    const { user } = play(number);
    const input = screen.getByRole("textbox", { name: "Your answer" });
    for (const wrong of ["1", "2", "3"]) {
      await user.clear(input);
      await user.type(input, `${wrong}{Enter}`);
    }
    expect(sheetTitle()).toHaveTextContent("Here's how it works.");
    expect(screen.getByText("$1,210")).toBeInTheDocument();
  });
});

describe("TaskPlayer: hints", () => {
  it("opens the hints one at a time, from the first to the last", async () => {
    const { user } = play(choice);
    await user.click(screen.getByRole("button", { name: "Get a hint" }));
    expect(screen.getByText("Hint 1 of 3")).toBeInTheDocument();
    expect(screen.getByText(choice.hints[0])).toBeInTheDocument();
    expect(screen.queryByText(choice.hints[1])).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Another hint\s*2 left/ }));
    await user.click(screen.getByRole("button", { name: /Another hint\s*1 left/ }));
    expect(screen.getByRole("list", { name: "Hints" })).toHaveTextContent(choice.hints[2]);
    expect(screen.getByRole("button", { name: "That's every hint" })).toBeDisabled();
  });
});

describe("TaskPlayer: the bonus", () => {
  it("asks which step of the AI reasoning is wrong", () => {
    play(spot, { star: true });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Which step is wrong?");
    expect(screen.getByText(spot.intro)).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(spot.steps.length);
  });

  it("finishes with a clean solve when the wrong step is found on your own", async () => {
    const { user, onDone } = play(spot, { star: true });
    await user.click(screen.getByRole("radio", { name: spot.steps[spot.answer] }));
    await user.click(checkButton());
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(onDone).toHaveBeenCalledWith("solved");
  });
});
