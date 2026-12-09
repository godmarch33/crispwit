import { SUPPORT_EMAIL } from "@/lib/company";
import { emailLink, type LegalDocument } from "@/lib/legal";
import { REFUND_DAYS } from "@/lib/plans";

// A draft for the lawyer's review (task O7). Decisions still open are listed under Q5 in docs/MVP_PLAN.md.
const EMAIL = emailLink(SUPPORT_EMAIL);

/** The Refund Policy at /refunds: the money-back guarantee, how to ask, and what happens next. */
export const REFUNDS: LegalDocument = {
  title: "Refund Policy",
  description: `A full refund within ${REFUND_DAYS} days of any payment for Crispwit Plus, no questions asked: how to ask and what happens next.`,
  updated: "2026-12-09",
  summary: [
    `Within ${REFUND_DAYS} days of a payment for Plus, we'll refund it in full. No questions asked.`,
    "Write to us, or ask Paddle, who processes our payments.",
    "The money goes back the way you paid, and Plus ends when the refund is made.",
  ],
  sections: [
    {
      id: "guarantee",
      heading: `${REFUND_DAYS}-day money-back guarantee`,
      blocks: [
        `If Plus isn't for you, ask for a refund within ${REFUND_DAYS} days of the payment, and we'll refund that payment in full, no questions asked.`,
        "This covers every payment for Plus: your first one and each renewal, on the monthly and the yearly plan.",
      ],
    },
    {
      id: "how",
      heading: "How to ask",
      blocks: [
        `Email ${EMAIL} from the address you used at checkout, or tell us that address, and say you'd like a refund. The order number from your receipt helps us find the payment faster.`,
        "You can also ask Paddle, our online reseller and Merchant of Record: find your order at [paddle.net](https://paddle.net) and ask for a refund there.",
      ],
    },
    {
      id: "next",
      heading: "What happens next",
      blocks: [
        "We confirm the refund by email. Paddle sends the money back to the card or account you paid with; your bank may take a few business days to show it.",
        "Plus ends when the refund is made, and your account goes back to the free plan. Your history stays, and today's challenge is still free.",
      ],
    },
    {
      id: "later",
      heading: `After ${REFUND_DAYS} days`,
      blocks: [
        "You can still cancel any time, in one click, and you won't be charged again. Plus stays on until the end of the period you paid for.",
        "We don't refund the rest of a period you've already started, except where the law requires it or our [Terms of Service](/terms#ending) say so.",
      ],
    },
    {
      id: "rights",
      heading: "Your rights",
      blocks: ["This policy adds to the refund rights the law gives you and doesn't take any of them away."],
    },
    {
      id: "contact",
      heading: "Contact",
      blocks: [`Questions about a payment or a refund: ${EMAIL}.`],
    },
  ],
};
