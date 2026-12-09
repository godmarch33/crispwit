import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { MatchTask, MultiTask, OrderTask, SortTask, Task } from "@/lib/types";
import { TaskPlayer } from "./TaskPlayer";

const base = { prompt: "Question?", hints: ["nudge", "closer", "almost"] as [string, string, string], explanation: "Because." };
const order: OrderTask = { ...base, id: "o", kind: "order", prompt: "Smallest first.", items: ["Ten", "One", "Five"], answer: [1, 2, 0] };
const multi: MultiTask = { ...base, id: "u", kind: "multi", prompt: "Which are even?", choices: ["Two", "Three", "Four", "Five"], answer: [0, 2] };
const sort: SortTask = { ...base, id: "s", kind: "sort", prompt: "Even or odd?", groups: ["Even", "Odd"], items: ["Two", "Three", "Four"], answer: [0, 1, 0] };
const match: MatchTask = { ...base, id: "m", kind: "match", prompt: "Word to number.", left: ["Two", "Three", "Four"], right: ["4", "2", "3"], answer: [1, 2, 0] };

function play(task: Task) {
  const onDone = vi.fn();
  const user = userEvent.setup();
  render(<TaskPlayer task={task} label="Challenge 1 of 3" onDone={onDone} />);
  return { user, onDone };
}

const checkButton = () => screen.getByRole("button", { name: "Check" });
const sheetTitle = () => screen.getByRole("heading", { level: 2 });
const nudge = (text: string) => screen.getByText(text, { exact: true });
const revealedLines = () => within(screen.getByRole("list", { name: "Answer" })).getAllByRole("listitem").map((li) => li.textContent);

/** Puts item `item` of a sort or match task under option `option`. */
async function put(user: ReturnType<typeof userEvent.setup>, item: string, option: string) {
  await user.click(within(screen.getByRole("radiogroup", { name: item })).getByRole("radio", { name: option }));
}

describe("TaskPlayer: an order task", () => {
  it("says how to place the items", () => {
    play(order);
    expect(screen.getByText("Tap them from first to last. Tap one again to take it back.")).toBeInTheDocument();
  });

  it("numbers the items as they are tapped and checks once every item is placed", async () => {
    const { user, onDone } = play(order);
    await user.click(screen.getByRole("button", { name: "One" }));
    expect(screen.getByRole("button", { name: "One, 1 of 3" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Five" }));
    expect(checkButton()).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Ten" }));
    await user.click(checkButton());
    expect(sheetTitle()).toHaveTextContent("You solved it on your own.");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(onDone).toHaveBeenCalledWith("solved");
  });

  it("takes back a placed item together with the items placed after it", async () => {
    const { user } = play(order);
    await user.click(screen.getByRole("button", { name: "One" }));
    await user.click(screen.getByRole("button", { name: "Five" }));
    await user.click(screen.getByRole("button", { name: "One, 1 of 3" }));
    expect(screen.getByRole("button", { name: "One" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "Five" })).toHaveAttribute("aria-pressed", "false");
  });

  it("says how many items are in the right place and keeps the order to adjust", async () => {
    const { user } = play(order);
    for (const item of ["One", "Ten", "Five"]) await user.click(screen.getByRole("button", { name: item }));
    await user.click(checkButton());
    expect(nudge("Not quite: 1 of 3 in the right place. 2 tries left.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ten, 2 of 3" })).toBeInTheDocument();
    expect(checkButton()).toBeDisabled();
  });

  it("lists the right order when the answer is shown", async () => {
    const { user } = play(order);
    await user.click(screen.getByRole("button", { name: "Show answer" }));
    expect(sheetTitle()).toHaveTextContent("Here's how it works.");
    expect(revealedLines()).toEqual(["1One", "2Five", "3Ten"]);
  });
});

describe("TaskPlayer: a pick-all task", () => {
  it("asks for every choice that fits and checks the picks", async () => {
    const { user, onDone } = play(multi);
    expect(screen.getByText("Pick all that apply.")).toBeInTheDocument();
    expect(checkButton()).toBeDisabled();
    await user.click(screen.getByRole("checkbox", { name: "Two" }));
    await user.click(screen.getByRole("checkbox", { name: "Four" }));
    expect(screen.getByRole("checkbox", { name: "Four" })).toBeChecked();
    await user.click(checkButton());
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(onDone).toHaveBeenCalledWith("solved");
  });

  it("unpicks a choice on a second tap", async () => {
    const { user } = play(multi);
    await user.click(screen.getByRole("checkbox", { name: "Two" }));
    await user.click(screen.getByRole("checkbox", { name: "Two" }));
    expect(screen.getByRole("checkbox", { name: "Two" })).not.toBeChecked();
    expect(checkButton()).toBeDisabled();
  });

  it("counts a pick that misses one of the right choices as wrong", async () => {
    const { user } = play(multi);
    await user.click(screen.getByRole("checkbox", { name: "Two" }));
    await user.click(checkButton());
    expect(nudge("Not quite. 2 tries left.")).toBeInTheDocument();
  });

  it("lists every right choice when the answer is shown", async () => {
    const { user } = play(multi);
    await user.click(screen.getByRole("button", { name: "Show answer" }));
    expect(revealedLines()).toEqual(["ATwo", "CFour"]);
  });
});

describe("TaskPlayer: a sort task", () => {
  it("checks once every item is in a group", async () => {
    const { user, onDone } = play(sort);
    await put(user, "Two", "Even");
    await put(user, "Three", "Odd");
    expect(checkButton()).toBeDisabled();
    await put(user, "Four", "Even");
    await user.click(checkButton());
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(onDone).toHaveBeenCalledWith("solved");
  });

  it("moves an item to the other group on a tap", async () => {
    const { user } = play(sort);
    await put(user, "Two", "Odd");
    await put(user, "Two", "Even");
    const group = within(screen.getByRole("radiogroup", { name: "Two" }));
    expect(group.getByRole("radio", { name: "Even" })).toBeChecked();
    expect(group.getByRole("radio", { name: "Odd" })).not.toBeChecked();
  });

  it("says how many items are in the right group after a wrong sort", async () => {
    const { user } = play(sort);
    for (const item of ["Two", "Three", "Four"]) await put(user, item, "Even");
    await user.click(checkButton());
    expect(nudge("Not quite: 2 of 3 in the right group. 2 tries left.")).toBeInTheDocument();
  });

  it("shows each item with its group when the answer is shown", async () => {
    const { user } = play(sort);
    await user.click(screen.getByRole("button", { name: "Show answer" }));
    expect(revealedLines()).toEqual(["Two → Even", "Three → Odd", "Four → Even"]);
  });
});

describe("TaskPlayer: a match task", () => {
  it("checks once every item has a partner", async () => {
    const { user, onDone } = play(match);
    await put(user, "Two", "2");
    await put(user, "Three", "3");
    expect(checkButton()).toBeDisabled();
    await put(user, "Four", "4");
    await user.click(checkButton());
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(onDone).toHaveBeenCalledWith("solved");
  });

  it("gives a partner to one item only, taking it from the item that had it", async () => {
    const { user } = play(match);
    await put(user, "Two", "2");
    await put(user, "Three", "2");
    expect(within(screen.getByRole("radiogroup", { name: "Three" })).getByRole("radio", { name: "2" })).toBeChecked();
    expect(within(screen.getByRole("radiogroup", { name: "Two" })).getByRole("radio", { name: "2" })).not.toBeChecked();
  });

  it("says how many pairs are right after a wrong match", async () => {
    const { user } = play(match);
    await put(user, "Two", "2");
    await put(user, "Three", "4");
    await put(user, "Four", "3");
    await user.click(checkButton());
    expect(nudge("Not quite: 1 of 3 pairs right. 2 tries left.")).toBeInTheDocument();
  });

  it("shows each item with its partner when the answer is shown", async () => {
    const { user } = play(match);
    await user.click(screen.getByRole("button", { name: "Show answer" }));
    expect(revealedLines()).toEqual(["Two → 2", "Three → 3", "Four → 4"]);
  });
});

describe("TaskPlayer: a question with a chart", () => {
  it("shows the chart under the question", () => {
    play({ ...multi, visual: { kind: "bars", title: "Scores", bars: [{ label: "A", value: 50 }, { label: "B", value: 80 }] } });
    expect(screen.getByRole("figure", { name: "Scores" })).toBeInTheDocument();
  });
});
