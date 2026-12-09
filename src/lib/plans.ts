/**
 * Plus prices in US dollars, as decided in docs/MVP_PLAN.md (section 2). There is no free trial;
 * today's challenge stays free for everyone.
 */
export const PLUS_PRICE = {
  /** Billed every month. */
  month: 9.99,
  /** Founder pricing: the first year of the yearly plan. */
  firstYear: 39.99,
  /** What the yearly plan renews at after the first year. */
  year: 59.99,
} as const;

/** Days after paying in which Plus is refunded in full, no questions asked. */
export const REFUND_DAYS = 30;

/** Week freezes Plus gives each month: a frozen week still counts toward the weekly goal. */
export const FREEZES_PER_MONTH = 2;

const DOLLARS = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** An amount in US dollars as pages write it, cents included: "$9.99", "$40.00". */
export function usd(amount: number): string {
  return DOLLARS.format(amount);
}
