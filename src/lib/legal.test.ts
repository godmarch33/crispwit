import { describe, expect, it } from "vitest";
import { emailLink, plainText, splitLinks } from "./legal";

describe("splitLinks", () => {
  it("keeps text without links as one part", () => {
    expect(splitLinks("Cancel any time.")).toEqual([{ text: "Cancel any time." }]);
  });

  it("turns [label](href) into a link between the text around it", () => {
    expect(splitLinks("See the [Refund Policy](/refunds) for details.")).toEqual([
      { text: "See the " },
      { text: "Refund Policy", href: "/refunds" },
      { text: " for details." },
    ]);
  });

  it("finds every link, with anchors, emails and web addresses", () => {
    expect(splitLinks("[Terms](/terms#auto-renewal), [us](mailto:a@b.com) or [paddle.net](https://paddle.net)")).toEqual([
      { text: "Terms", href: "/terms#auto-renewal" },
      { text: ", " },
      { text: "us", href: "mailto:a@b.com" },
      { text: " or " },
      { text: "paddle.net", href: "https://paddle.net" },
    ]);
  });

  it("leaves brackets that aren't a link as text", () => {
    expect(splitLinks("The [first] year (founder pricing).")).toEqual([{ text: "The [first] year (founder pricing)." }]);
  });

  it("gives nothing for empty text", () => {
    expect(splitLinks("")).toEqual([]);
  });
});

describe("emailLink", () => {
  it("links an address to write to", () => {
    expect(splitLinks(`Write to ${emailLink("help@example.com")}.`)).toEqual([
      { text: "Write to " },
      { text: "help@example.com", href: "mailto:help@example.com" },
      { text: "." },
    ]);
  });
});

describe("plainText", () => {
  it("reads text as a visitor sees it, without the link marks", () => {
    expect(plainText("See the [Refund Policy](/refunds).")).toBe("See the Refund Policy.");
  });
});
