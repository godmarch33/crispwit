import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { SharedResult } from "@/lib/shared-result";
import { ShareImage, shareTitle } from "./ShareImage";

const result: SharedResult = { number: 12, squares: { core: ["solved", "hinted", "solved"], bonus: "solved" } };

describe("ShareImage", () => {
  it("draws the card in the sharer's words: the number, how many on my own and the site", () => {
    render(<ShareImage result={result} />);
    expect(screen.getByText("No. 12")).toBeInTheDocument();
    expect(screen.getByText("2 of 3 on my own")).toBeInTheDocument();
    expect(screen.getByText("crispwit.com")).toBeInTheDocument();
  });

  it("titles the preview the way the card reads", () => {
    expect(shareTitle(result)).toBe("Crispwit No. 12: 2 of 3 on my own");
  });
});
