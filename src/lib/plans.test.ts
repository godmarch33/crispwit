import { describe, expect, it } from "vitest";
import { PLUS_PRICE, usd } from "./plans";

describe("usd", () => {
  it("writes a price in US dollars with its cents", () => {
    expect(usd(PLUS_PRICE.month)).toBe("$9.99");
  });

  it("keeps the cents of a round price", () => {
    expect(usd(40)).toBe("$40.00");
  });
});

describe("PLUS_PRICE", () => {
  it("makes founder pricing cheaper than the year it renews at, and the year cheaper than 12 months", () => {
    expect(PLUS_PRICE.firstYear).toBeLessThan(PLUS_PRICE.year);
    expect(PLUS_PRICE.year).toBeLessThan(PLUS_PRICE.month * 12);
  });
});
