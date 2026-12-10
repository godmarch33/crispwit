import { COMPANY, SUPPORT_EMAIL } from "@/lib/company";
import { emailLink, type LegalDocument } from "@/lib/legal";
import { FREEZES_PER_MONTH, PLUS_PRICE, REFUND_DAYS, usd } from "@/lib/plans";

// A draft for the lawyer's review (task O7). Decisions still open are listed under Q5 in docs/MVP_PLAN.md.
const EMAIL = emailLink(SUPPORT_EMAIL);
const MONTH = usd(PLUS_PRICE.month);
const FIRST_YEAR = usd(PLUS_PRICE.firstYear);
const YEAR = usd(PLUS_PRICE.year);

/** The Terms of Service at /terms: the agreement for using Crispwit and paying for Plus. */
export const TERMS: LegalDocument = {
  title: "Terms of Service",
  description: "The agreement for using Crispwit and paying for Plus: how renewal, canceling and refunds work, and the rules of the road.",
  updated: "2026-12-09",
  summary: [
    "Today's challenge is free. Plus is a paid subscription.",
    `Plus renews automatically until you cancel: ${MONTH} a month, or ${FIRST_YEAR} for your first year and then ${YEAR} a year.`,
    "Cancel in one click from your account, any time. Plus stays on until the end of the period you paid for.",
    `Changed your mind? Within ${REFUND_DAYS} days of a payment, you get all of it back. See the [Refund Policy](/refunds).`,
    "The challenges are for learning to think things through. They aren't advice for your situation.",
  ],
  sections: [
    {
      id: "agreement",
      heading: "Who we are and this agreement",
      blocks: [
        `Crispwit is run by ${COMPANY.legalName} ("Crispwit", "we", "us"). These terms are an agreement between you and ${COMPANY.legalName}.`,
        "By using Crispwit, on our website or through our emails, you agree to these terms, to our [Privacy Policy](/privacy) and to our [Refund Policy](/refunds). If you don't agree, don't use Crispwit.",
      ],
    },
    {
      id: "service",
      heading: "What Crispwit is",
      blocks: [
        "Crispwit is a daily thinking challenge on money, odds, data and AI: a short idea, three challenges and a bonus.",
        "Today's challenge is free for everyone. Plus is a paid subscription that adds:",
        ["every past day, in the archive;", "topic tracks, to replay any topic;", "your progress over time;", `${FREEZES_PER_MONTH} week freezes a month.`],
        "We add new challenges and may change, add or remove features over time. If we take away a Plus feature you've paid for, we'll tell you first, and you can cancel and get back what you paid for the time you haven't used.",
      ],
    },
    {
      id: "account",
      heading: "Your account",
      blocks: [
        "You need to be at least 13 to use Crispwit, and an adult where you live to buy Plus.",
        `You sign in with a link we email you, so use an email address that's yours. Whoever can open that inbox can open your account. If you think someone else got in, tell us at ${EMAIL}.`,
      ],
    },
    {
      id: "auto-renewal",
      heading: "Plus: prices and automatic renewal",
      blocks: [
        "Plus comes in two plans, priced in US dollars:",
        [`Monthly: ${MONTH}, charged every month.`, `Yearly: ${FIRST_YEAR} for your first year (founder pricing), then ${YEAR} a year.`],
        `Plus renews automatically until you cancel. At the end of each period we charge the payment method you used: ${MONTH} each month on the monthly plan, ${YEAR} each year on the yearly plan, including when your founder-priced first year ends.`,
        "Sales tax may be added depending on where you live. Checkout shows the total before you pay.",
        "Before you pay, checkout shows the price, how often you'll be charged and that Plus renews until you cancel, and asks you to agree to the automatic renewal. After you pay, we email you these terms and how to cancel.",
        "We'll email you before each yearly renewal, with the date, the price and how to cancel. On the monthly plan, we'll remind you once a year what you pay and how to cancel.",
        "If we change the price of your plan, we'll email you at least 7 and no more than 30 days before the new price applies, with how to cancel. It applies from your next renewal after that email.",
      ],
    },
    {
      id: "cancel",
      heading: "Canceling",
      blocks: [
        `Cancel any time, in one click, from your account, or by writing to ${EMAIL}. You don't have to call, chat or tell us why.`,
        "Canceling stops the next renewal. Plus stays on until the end of the period you've paid for; then your account goes back to the free plan, and your history stays.",
      ],
    },
    {
      id: "refunds",
      heading: "Refunds",
      blocks: [
        `Within ${REFUND_DAYS} days of a payment for Plus, we'll refund it in full, no questions asked. How to ask, and what happens next, is in our [Refund Policy](/refunds). These terms don't take away any refund rights the law gives you.`,
      ],
    },
    {
      id: "payments",
      heading: "Payments through Paddle",
      blocks: [
        "Our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all our orders.",
        "Paddle takes your payment, adds any sales tax and sends your receipt. [Paddle's Buyer Terms](https://www.paddle.com/legal/checkout-buyer-terms) also apply to your purchase. Paddle keeps your payment details; we never see your full card number.",
        "If a renewal payment fails, Paddle may try again over the following days. If it still fails, Plus ends and your account goes back to the free plan.",
      ],
    },
    {
      id: "rules",
      heading: "Using Crispwit fairly",
      blocks: [
        "Use Crispwit for yourself and within the law. Don't:",
        [
          "break the law or help others do it, including fraud and spam;",
          "copy, republish or sell our challenges, or use them to train AI models, without our written permission;",
          "scrape Crispwit or reach it with bots or scripts;",
          "probe, attack or overload Crispwit, or upload malware to it;",
          "share your account, or get around Plus or its limits.",
        ],
        "Sharing your result card is welcome: that's what the share button is for.",
      ],
    },
    {
      id: "content",
      heading: "Our content",
      blocks: [
        `Crispwit's challenges, explanations, design and name belong to ${COMPANY.legalName} and are protected by copyright and trademark law. While you use Crispwit, you may use them for yourself, not for commercial purposes.`,
        "If you send us ideas or feedback, we may use them without owing you anything.",
      ],
    },
    {
      id: "advice",
      heading: "Learning, not advice",
      blocks: [
        "The challenges teach ways of thinking about money, odds, data and AI. They're general and educational: they aren't financial, investment, legal, tax or medical advice, and they don't know your situation. For decisions that matter, talk to a professional.",
        "The AI answers in the bonus are written by us for practice. They don't come from a live AI and don't review any AI product.",
      ],
    },
    {
      id: "availability",
      heading: "Availability and mistakes",
      blocks: [
        `We work to keep Crispwit running and correct, but we can't promise it will always be available, uninterrupted or free of errors, in the app or in a challenge. If you spot a mistake, tell us at ${EMAIL}.`,
      ],
    },
    {
      id: "ending",
      heading: "Ending your access",
      blocks: [
        `You can stop using Crispwit any time, and ask us to delete your account at ${EMAIL}.`,
        "We may suspend or close an account that seriously or repeatedly breaks these terms, doesn't pay, or puts Crispwit or other people at risk of fraud or a security problem. Unless the law or safety stops us, we'll tell you why. If we close your account when you haven't broken these terms, we'll refund the time you paid for and haven't used.",
      ],
    },
    {
      id: "liability",
      heading: "Disclaimers and limits of liability",
      blocks: [
        'Crispwit is provided "as is" and "as available". To the extent the law allows, we disclaim implied warranties, such as merchantability, fitness for a particular purpose and non-infringement.',
        "To the extent the law allows, we aren't liable for indirect, incidental, special or consequential losses, and our total liability for any claim about Crispwit is limited to the greater of what you paid us in the 12 months before the claim and $50.",
        "Some states don't allow these limits, so some of them may not apply to you. Nothing in these terms limits rights you have as a consumer that the law doesn't let a contract take away.",
      ],
    },
    {
      id: "law",
      heading: "Governing law and disputes",
      blocks: [
        `If something goes wrong, write to us first at ${EMAIL}: most problems are solved faster that way.`,
        `These terms are governed by the laws of the State of ${COMPANY.state}, without regard to its conflict-of-laws rules. Disputes go to the state or federal courts there, unless the consumer protection laws of the state where you live let you bring them where you live.`,
      ],
    },
    {
      id: "changes",
      heading: "Changes to these terms",
      blocks: [
        "We may update these terms as Crispwit changes, and we post the new version here with a new date. If a change affects your subscription, we'll email you before it takes effect, and you can cancel before it does.",
      ],
    },
    {
      id: "contact",
      heading: "Contact",
      blocks: [`Questions about these terms: ${EMAIL}. Other ways to reach us are on the [Contact](/contact) page.`],
    },
  ],
};
