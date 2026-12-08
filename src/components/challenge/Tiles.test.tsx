import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Tiles } from "./Tiles";

describe("Tiles", () => {
  it("names every square for screen readers: three challenges and a bonus", () => {
    render(<Tiles states={["solved", "hinted", "current", "pending"]} />);
    const squares = within(screen.getByRole("list", { name: "Today's challenges" })).getAllByRole("listitem");
    expect(squares.map((s) => s.getAttribute("aria-label"))).toEqual([
      "Challenge 1: solved on your own",
      "Challenge 2: solved with a hint",
      "Challenge 3: in progress",
      "Bonus: not played yet",
    ]);
  });

  it("numbers the empty challenge squares and stars the bonus on the board", () => {
    render(<Tiles states={["solved", "pending", "pending", "skipped"]} />);
    const squares = screen.getAllByRole("listitem");
    expect(squares.map((s) => s.textContent)).toEqual(["", "2", "3", "★"]);
  });

  it("keeps the small header row free of numbers", () => {
    render(<Tiles size="sm" states={["pending", "pending", "pending", "pending"]} />);
    expect(screen.getAllByRole("listitem").map((s) => s.textContent)).toEqual(["", "", "", ""]);
  });
});
