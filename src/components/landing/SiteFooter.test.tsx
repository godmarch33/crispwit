import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteFooter } from "./SiteFooter";

describe("SiteFooter", () => {
  it("links the legal pages and contacts", () => {
    render(<SiteFooter />);
    const links = within(screen.getByRole("navigation", { name: "Legal" })).getAllByRole("link");
    expect(links.map((l) => [l.textContent, l.getAttribute("href")])).toEqual([
      ["Terms", "/terms"],
      ["Privacy", "/privacy"],
      ["Refund policy", "/refunds"],
      ["Contact", "/contact"],
    ]);
  });
});
