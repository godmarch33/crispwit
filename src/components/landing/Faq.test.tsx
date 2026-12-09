import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Faq } from "./Faq";

describe("Faq", () => {
  it("answers how to cancel", () => {
    render(<Faq />);
    expect(screen.getByText("How do I cancel?").closest("details")).toHaveTextContent("In one click");
  });

  it("answers refunds with the 30 days", () => {
    render(<Faq />);
    expect(screen.getByText("Can I get my money back?").closest("details")).toHaveTextContent("Within 30 days of paying");
  });

  it("says what the yearly plan renews at", () => {
    render(<Faq />);
    expect(screen.getByText("What does the yearly plan renew at?").closest("details")).toHaveTextContent("$59.99 a year");
  });

  it("opens an answer when its question is tapped", async () => {
    const user = userEvent.setup();
    render(<Faq />);
    const question = screen.getByText("How long does it take?");
    expect(question.closest("details")).not.toHaveAttribute("open");
    await user.click(question);
    expect(question.closest("details")).toHaveAttribute("open");
  });
});
