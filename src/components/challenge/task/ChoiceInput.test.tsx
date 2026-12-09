import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { START } from "@/lib/attempt";
import type { ChoiceTask } from "@/lib/types";
import { makeDay } from "@/test/fixtures";
import { ChoiceInput } from "./ChoiceInput";

const task: ChoiceTask = { ...(makeDay().tasks[0] as ChoiceTask), choices: ["Heads", "Tails", "Edge"], answer: 1 };

describe("ChoiceInput", () => {
  it("reads as a group of radio buttons only, with no stray list items inside it", () => {
    render(<ChoiceInput task={task} attempt={START} onAnswer={() => {}} />);
    const group = screen.getByRole("radiogroup", { name: "Choices" });
    expect(within(group).getAllByRole("radio")).toHaveLength(3);
    expect(within(group).queryAllByRole("listitem")).toEqual([]);
  });
});
