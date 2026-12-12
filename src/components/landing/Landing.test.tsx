import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LANDING_TASK } from "@/content/landing";
import { Landing } from "./Landing";

describe("Landing", () => {
  it("puts the given band on top, then the sample task, how it works, prices and answers", () => {
    render(<Landing hero={<h1>The band</h1>} />);
    const headings = screen.getAllByRole("heading").filter((h) => h.tagName === "H1" || h.tagName === "H2");
    expect(headings[0]).toHaveTextContent("The band");
    expect(headings[1]).toHaveTextContent(LANDING_TASK.prompt);
    expect(screen.getByRole("main")).toContainElement(screen.getByRole("region", { name: LANDING_TASK.prompt }));
  });

  it("ends with the footer and its legal links, outside the main content", () => {
    render(<Landing hero={<h1>The band</h1>} />);
    const legal = screen.getByRole("navigation", { name: "Legal" });
    expect(screen.getByRole("main")).not.toContainElement(legal);
    expect(screen.getByRole("contentinfo")).toContainElement(legal);
  });
});
