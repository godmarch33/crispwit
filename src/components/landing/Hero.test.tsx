import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Hero } from "./Hero";

describe("Hero", () => {
  it("makes the promise in the page heading", () => {
    render(<Hero />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Five minutes. One sharp win.");
  });

  it("leads to the quiz with Get started", () => {
    render(<Hero />);
    expect(screen.getByRole("link", { name: "Get started" })).toHaveAttribute("href", "/start");
  });

  it("says in words what the sample squares mean, since they are only a picture", () => {
    render(<Hero />);
    expect(screen.queryByRole("list", { name: "Today's challenges" })).not.toBeInTheDocument();
    expect(screen.getByText(/Amber for on your own/)).toBeInTheDocument();
  });
});
