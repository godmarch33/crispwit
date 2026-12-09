import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Pricing } from "./Pricing";

const plan = (name: string) => screen.getByRole("region", { name });

describe("Pricing", () => {
  it("keeps today's challenge free, with a way to play it now", () => {
    render(<Pricing />);
    expect(within(plan("Free")).getByText("$0")).toBeInTheDocument();
    expect(within(plan("Free")).getByRole("link", { name: "Try today's challenge" })).toHaveAttribute("href", "/today");
  });

  it("shows founder pricing with the price it renews at, and the monthly price", () => {
    render(<Pricing />);
    const plus = plan("Plus");
    expect(plus).toHaveTextContent("$39.99 for your first year");
    expect(plus).toHaveTextContent("then $59.99 a year");
    expect(plus).toHaveTextContent("or $9.99 a month");
  });

  it("names what Plus adds and the terms next to its button", () => {
    render(<Pricing />);
    const plus = plan("Plus");
    expect(within(plus).getAllByRole("listitem")).toHaveLength(4);
    expect(plus).toHaveTextContent("30-day money-back guarantee. Cancel in one click.");
    expect(within(plus).getByRole("link", { name: "Get started" })).toHaveAttribute("href", "/start");
  });
});
