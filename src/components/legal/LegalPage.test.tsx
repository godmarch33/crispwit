import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { LegalDocument } from "@/lib/legal";
import { LegalPage } from "./LegalPage";

/** A small legal page, independent of the real policies. */
const POLICY: LegalDocument = {
  title: "Sample Policy",
  description: "What the sample covers.",
  updated: "2026-12-09",
  summary: ["Plus renews until you cancel.", "Refunds are in the [Refund Policy](/refunds)."],
  sections: [
    { id: "renewal", heading: "Renewal", blocks: ["It renews every month.", ["Monthly plan", "Yearly plan"]] },
    { id: "contact", heading: "Contact", blocks: ["Write to [help@example.com](mailto:help@example.com) or read [Renewal](#renewal)."] },
  ],
};

describe("LegalPage", () => {
  it("names the page with its title", () => {
    render(<LegalPage content={POLICY} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Sample Policy");
  });

  it("says when the page last changed", () => {
    render(<LegalPage content={POLICY} />);
    const date = screen.getByText("December 9, 2026");
    expect(date.tagName).toBe("TIME");
    expect(date).toHaveAttribute("dateTime", "2026-12-09");
    expect(date.parentElement).toHaveTextContent("Last updated December 9, 2026");
  });

  it("sums the page up first, under In short", () => {
    render(<LegalPage content={POLICY} />);
    const summary = screen.getByRole("region", { name: "In short" });
    expect(within(summary).getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "Plus renews until you cancel.",
      "Refunds are in the Refund Policy.",
    ]);
  });

  it("gives each section a heading other pages can link to", () => {
    render(<LegalPage content={POLICY} />);
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => [h.textContent, h.id])).toEqual([
      ["In short", "in-short"],
      ["Renewal", "renewal"],
      ["Contact", "contact"],
    ]);
  });

  it("shows text as a paragraph and a list as a list", () => {
    render(<LegalPage content={POLICY} />);
    const renewal = screen.getByRole("region", { name: "Renewal" });
    expect(within(renewal).getByText("It renews every month.").tagName).toBe("P");
    expect(within(within(renewal).getByRole("list")).getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "Monthly plan",
      "Yearly plan",
    ]);
  });

  it("turns marked links into links to pages, sections and email", () => {
    render(<LegalPage content={POLICY} />);
    const main = screen.getByRole("main");
    expect(within(main).getByRole("link", { name: "Refund Policy" })).toHaveAttribute("href", "/refunds");
    expect(within(main).getByRole("link", { name: "help@example.com" })).toHaveAttribute("href", "mailto:help@example.com");
    expect(within(main).getByRole("link", { name: "Renewal" })).toHaveAttribute("href", "#renewal");
  });

  it("leads home and to the other legal pages", () => {
    render(<LegalPage content={POLICY} />);
    expect(screen.getByRole("banner")).toContainElement(screen.getByRole("link", { name: "Crispwit" }));
    expect(screen.getByRole("link", { name: "Crispwit" })).toHaveAttribute("href", "/");
    expect(within(screen.getByRole("navigation", { name: "Legal" })).getByRole("link", { name: "Terms" })).toHaveAttribute("href", "/terms");
  });
});
