import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { SharedResult } from "@/lib/shared-result";
import { SharedHero } from "./SharedHero";

const result: SharedResult = { number: 9, squares: { core: ["solved", "hinted", "solved"], bonus: "skipped" } };

describe("SharedHero", () => {
  it("names the shared puzzle and how many were solved on their own in the page heading", () => {
    render(<SharedHero result={result} />);
    expect(screen.getByText("Shared with you")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("No. 9: 2 of 3 on their own.");
  });

  it("leads to the quiz with Get started, like the landing page", () => {
    render(<SharedHero result={result} />);
    expect(screen.getByRole("link", { name: "Get started" })).toHaveAttribute("href", "/start");
  });

  it("says in words what the shared squares mean, since they are only a picture", () => {
    render(<SharedHero result={result} />);
    expect(screen.queryByRole("list", { name: "Today's challenges" })).not.toBeInTheDocument();
    expect(screen.getByText(/Amber for on their own/)).toBeInTheDocument();
  });
});
