import { COMPANY, SUPPORT_EMAIL } from "@/lib/company";
import { emailLink, type LegalDocument } from "@/lib/legal";

// A draft for the lawyer's review (task O7), written for the launch setup in docs/MVP_PLAN.md: accounts on
// Supabase (D1), payments through Paddle (Q4), emails through Resend (Q6), PostHog (A1), ad pixels (A2), hosting
// on Vercel (L2). Check it whenever one of these changes. Open decisions are listed under Q5 in the plan.
const EMAIL = emailLink(SUPPORT_EMAIL);

/** The Privacy Policy at /privacy: what Crispwit collects, why, who helps run it, and people's choices. */
export const PRIVACY: LegalDocument = {
  title: "Privacy Policy",
  description: "What Crispwit collects, why, who helps us run it, and how you can see, change or delete your information.",
  updated: "2026-12-09",
  summary: [
    "We collect what we need to run Crispwit: your email, your progress, your quiz answers and how you use the site.",
    "Payments go through Paddle. We never see your full card number.",
    "Meta and TikTok see visits and purchases on our site so we can measure our ads. You can opt out.",
    "You can see, correct, download or delete your information: just write to us.",
  ],
  sections: [
    {
      id: "who",
      heading: "Who we are",
      blocks: [
        `${COMPANY.legalName} ("Crispwit", "we") runs Crispwit and decides how your information is used. This policy covers our website, your account and our emails.`,
      ],
    },
    {
      id: "collect",
      heading: "What we collect",
      blocks: [
        [
          "Your progress: which days you played and how each challenge went. Without an account, it stays in your browser on your device. With an account, we store it so it follows you to your other devices.",
          "Account details: your email address, your time zone and the reminder time you choose.",
          "Quiz answers: your goal, the minutes a day you want to spend, how you rate yourself on each topic, and your answers to the sample challenges.",
          "Purchases: from Paddle, your email, country, plan, payments, refunds and whether your subscription is active.",
          "Messages: what you write to us, and the address you write from.",
          "Usage and device data: pages you open, buttons you tap, your challenge results, your browser and device, an approximate location from your IP address (country and region), and the link or ad that brought you, with its campaign tags. We record some visits to see where the site is confusing; what you type is hidden in those recordings.",
        ],
        "We don't ask for sensitive information, such as health details, financial account numbers or government IDs.",
      ],
    },
    {
      id: "use",
      heading: "How we use it",
      blocks: [
        [
          "To run Crispwit: show the day's challenge, keep your week and progress, and know whether you have Plus.",
          "To send the emails you need or ask for: sign-in links, receipts, renewal reminders and, if you turn it on, a daily reminder.",
          "To handle payments, cancellations and refunds with Paddle.",
          "To answer your messages.",
          "To understand how Crispwit is used, fix problems and make the challenges better.",
          "To measure our ads: which ones bring people who sign up or buy.",
          "To keep Crispwit secure and prevent fraud and abuse.",
          "To follow the law, such as tax and accounting rules.",
        ],
      ],
    },
    {
      id: "share",
      heading: "Who we share it with",
      blocks: [
        "Companies that help us run Crispwit, each getting only what its job needs:",
        [
          "Paddle, our Merchant of Record: payments, sales tax, receipts and refunds. Paddle handles your payment details under its own privacy notice.",
          "Supabase: our database and sign-in.",
          "Vercel: hosting our website.",
          "Resend: sending our emails.",
          "PostHog: usage analytics and visit recordings.",
          "Meta and TikTok: measuring our ads. Their pixels on our site see visits and purchases, and they may also use this for their own advertising.",
        ],
        "We also share information when the law requires it or to protect people's safety, with our professional advisers such as lawyers and accountants, and with a buyer if Crispwit is ever sold, who must keep this policy.",
        "We don't sell your information for money. Some state privacy laws treat ad pixels like Meta's and TikTok's as selling or sharing information for targeted advertising; you can opt out (see [Your choices and rights](#choices)).",
      ],
    },
    {
      id: "cookies",
      heading: "Cookies, pixels and Do Not Track",
      blocks: [
        "We use cookies and browser storage to:",
        [
          "keep you signed in and remember your progress, which Crispwit needs to work;",
          "see how the site is used (PostHog);",
          "measure our ads (Meta and TikTok pixels).",
        ],
        "Your browser can block or delete cookies. Crispwit still works without them, but you'll have to sign in again, and progress kept only in your browser may be lost.",
        "Browsers' Do Not Track setting has no common standard, so we don't respond to it. We do treat a Global Privacy Control signal as a request to opt out of sharing for targeted advertising.",
      ],
    },
    {
      id: "choices",
      heading: "Your choices and rights",
      blocks: [
        "Wherever you live in the US, you can ask us to:",
        [
          "show you the information we have about you, or send you a copy;",
          "correct it;",
          "delete it, along with your account;",
          "stop selling or sharing it for targeted advertising.",
        ],
        `Write to ${EMAIL} from your account's address, so we know the request is yours. Someone you authorize can also ask for you. We answer within 45 days. If we turn a request down, we'll say why, and you can appeal by replying; we answer appeals within 45 days too.`,
        "Using these rights won't change the price you pay or how Crispwit works for you.",
        "Every reminder email has a link to stop them. Emails your account needs, like sign-in links and receipts, still come.",
      ],
    },
    {
      id: "retention",
      heading: "How long we keep it",
      blocks: [
        "We keep your account information and progress while your account is open. When you delete your account, we delete them within 30 days, apart from what the law makes us keep, such as purchase records.",
        "Usage data and visit recordings are kept for up to 12 months. Progress kept only in your browser stays there until you clear it.",
      ],
    },
    {
      id: "security",
      heading: "Security",
      blocks: [
        "We use encrypted connections everywhere, sign-in links instead of passwords, and access limited to the people and services that need it. No service is perfectly secure; if a breach affects your information, we'll tell you as the law requires.",
      ],
    },
    {
      id: "children",
      heading: "Children",
      blocks: [
        `Crispwit is made for adults and isn't directed at children under 13. We don't knowingly collect information from children under 13; if you think a child has given us some, write to ${EMAIL} and we'll delete it.`,
      ],
    },
    {
      id: "where",
      heading: "Where your information is processed",
      blocks: ["Crispwit is made for people in the United States. Our service providers store and process information in the US, and some may also do so in other countries."],
    },
    {
      id: "changes",
      heading: "Changes to this policy",
      blocks: [
        "When we change this policy, we post the new version here with a new date. If a change is significant, we'll email account holders before it takes effect.",
      ],
    },
    {
      id: "contact",
      heading: "Contact",
      blocks: [`Privacy questions and requests: ${EMAIL}.`],
    },
  ],
};
