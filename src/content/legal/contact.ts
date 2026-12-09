import { COMPANY, SUPPORT_EMAIL } from "@/lib/company";
import { emailLink, type LegalDocument } from "@/lib/legal";
import { REFUND_DAYS } from "@/lib/plans";

const EMAIL = emailLink(SUPPORT_EMAIL);

/** The Contact page at /contact: one address for everything, and what to write for refunds, canceling and privacy. */
export const CONTACT: LegalDocument = {
  title: "Contact",
  description: "How to reach Crispwit about refunds, canceling Plus, your information or a mistake in a challenge.",
  updated: "2026-12-09",
  summary: [
    `Email ${EMAIL} about anything: refunds, canceling, your information or a mistake in a challenge.`,
    "Write from the address you use for Crispwit, so we can find your account.",
  ],
  sections: [
    {
      id: "refunds",
      heading: "Refunds",
      blocks: [
        `Within ${REFUND_DAYS} days of a payment, say you'd like a refund and you'll get all of it back, no questions asked. You can also ask Paddle, who processes our payments, at [paddle.net](https://paddle.net). Details are in the [Refund Policy](/refunds).`,
      ],
    },
    {
      id: "cancel",
      heading: "Canceling Plus",
      blocks: [
        "Cancel in one click from your account, any time. If you can't get in, write to us and we'll cancel it for you. Plus stays on until the end of the period you paid for.",
      ],
    },
    {
      id: "privacy",
      heading: "Your information",
      blocks: [
        "To see, correct, download or delete your information, or to opt out of targeted advertising, write from your account's address. More in the [Privacy Policy](/privacy#choices).",
      ],
    },
    {
      id: "mistakes",
      heading: "A mistake in a challenge",
      blocks: ["Tell us the day, the challenge and what looks wrong. We check every report."],
    },
    {
      id: "company",
      heading: "Who runs Crispwit",
      blocks: [`Crispwit is run by ${COMPANY.legalName}. Our [Terms of Service](/terms) are the agreement between us.`],
    },
  ],
};
