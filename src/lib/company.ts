// Working values until the founder decides them (docs/MVP_PLAN.md, Q5): the LLC isn't registered yet (task O3),
// so its name and state are what the plan expects, and the support mailbox comes with the domain mail (task O2).

/** Who runs Crispwit: the party the legal pages make the agreement with. */
export const COMPANY = {
  /** The registered name of the company, as Paddle's review checks it against the seller account. */
  legalName: "Crispwit LLC",
  /** Where the company is registered; its laws govern the terms. */
  state: "Delaware",
} as const;

/** Where people write for refunds, cancellations, privacy requests and anything else. */
export const SUPPORT_EMAIL = "support@crispwit.com";
