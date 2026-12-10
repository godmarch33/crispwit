import { describe, expect, it } from "vitest";
import { COMPANY, SUPPORT_EMAIL } from "@/lib/company";
import { type LegalDocument, plainText, splitLinks } from "@/lib/legal";
import { PLUS_PRICE, REFUND_DAYS, usd } from "@/lib/plans";
import { CONTACT } from "./contact";
import { PRIVACY } from "./privacy";
import { REFUNDS } from "./refunds";
import { TERMS } from "./terms";

// What Paddle's website review and California's laws ask of these pages, kept as tests so an edit can't
// drop it unnoticed. The wording itself is a draft until the lawyer's review (task O7 in docs/MVP_PLAN.md).
const PAGES: Record<string, LegalDocument> = { "/terms": TERMS, "/privacy": PRIVACY, "/refunds": REFUNDS, "/contact": CONTACT };
const APP_PATHS = ["/", "/today"];
const PADDLE_BUYER_TERMS = "https://www.paddle.com/legal/checkout-buyer-terms";
const PADDLE_ORDERS = "https://paddle.net";

/** Every piece of text on the page that may carry links: the summary, the headings and the blocks. */
function texts(page: LegalDocument): string[] {
  return [...page.summary, ...page.sections.flatMap((s) => [s.heading, ...s.blocks.flat()])];
}

const hrefs = (page: LegalDocument) => texts(page).flatMap((t) => splitLinks(t).flatMap((part) => part.href ?? []));
const fullText = (page: LegalDocument) => texts(page).map(plainText).join("\n");
const section = (page: LegalDocument, id: string) => {
  const found = page.sections.find((s) => s.id === id);
  if (!found) throw new Error(`no section #${id} in ${page.title}`);
  return [found.heading, ...found.blocks.flat()].map(plainText).join("\n");
};

/** Whether an in-site link leads somewhere real: a legal page (and one of its sections) or an app page. */
function leadsSomewhere(href: string, from: LegalDocument): boolean {
  const [path, anchor] = href.split("#");
  const page = path === "" ? from : PAGES[path];
  if (!page) return APP_PATHS.includes(path) && anchor === undefined;
  return anchor === undefined || page.sections.some((s) => s.id === anchor);
}

describe.each(Object.entries(PAGES))("legal page %s", (_, page) => {
  it("is dated by a calendar day", () => {
    expect(page.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("gives every section its own anchor", () => {
    const ids = page.sections.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).not.toContain("in-short");
  });

  it("links only to pages and sections that exist", () => {
    const local = hrefs(page).filter((href) => href.startsWith("/") || href.startsWith("#"));
    expect(local.filter((href) => !leadsSomewhere(href, page))).toEqual([]);
  });

  it("sends mail only to the support address and links out only to Paddle", () => {
    const outside = hrefs(page).filter((href) => !href.startsWith("/") && !href.startsWith("#"));
    for (const href of outside) expect([`mailto:${SUPPORT_EMAIL}`, PADDLE_BUYER_TERMS, PADDLE_ORDERS]).toContain(href);
  });

  it("leaves no link marks half-written", () => {
    expect(fullText(page)).not.toMatch(/\]\s*\(/);
  });
});

describe("Terms of Service", () => {
  it("names the company the visitor makes the agreement with", () => {
    expect(section(TERMS, "agreement")).toContain(COMPANY.legalName);
  });

  it("says Paddle is the reseller and Merchant of Record, as Paddle's review asks", () => {
    expect(fullText(TERMS)).toContain(
      "Our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all our orders.",
    );
    expect(hrefs(TERMS)).toContain(PADDLE_BUYER_TERMS);
  });

  it("states every price and that Plus renews until canceled, in one section the checkout can link to", () => {
    const renewal = section(TERMS, "auto-renewal");
    for (const price of Object.values(PLUS_PRICE)) expect(renewal).toContain(usd(price));
    expect(renewal).toMatch(/renews automatically/);
    expect(renewal).toMatch(/until you cancel/);
  });

  it("promises reminders before a yearly renewal and notice before a price change", () => {
    const renewal = section(TERMS, "auto-renewal");
    expect(renewal).toMatch(/before each yearly renewal/);
    expect(renewal).toMatch(/at least 7 and no more than 30 days before/);
  });

  it("lets people cancel online in one click, with Plus on until the paid period ends", () => {
    const cancel = section(TERMS, "cancel");
    expect(cancel).toMatch(/in one click/);
    expect(cancel).toMatch(/until the end of the period/);
  });

  it(`promises the ${REFUND_DAYS}-day refund and links the refund policy`, () => {
    expect(section(TERMS, "refunds")).toContain(`${REFUND_DAYS} days`);
    expect(hrefs(TERMS)).toContain("/refunds");
  });

  it("says the challenges are for learning, not advice", () => {
    expect(section(TERMS, "advice")).toMatch(/aren't financial, investment, legal, tax or medical advice/);
  });
});

describe("Refund Policy", () => {
  it(`refunds in full within ${REFUND_DAYS} days, no questions asked`, () => {
    expect(fullText(REFUNDS)).toContain(`within ${REFUND_DAYS} days`);
    expect(fullText(REFUNDS)).toMatch(/in full/);
    expect(fullText(REFUNDS)).toMatch(/no questions asked/i);
  });

  it("never says sales are final, which Paddle rejects", () => {
    expect(fullText(REFUNDS)).not.toMatch(/sales are final|no refunds|non-refundable/i);
  });

  it("says how to ask: by writing to us or through Paddle", () => {
    expect(section(REFUNDS, "how")).toContain(SUPPORT_EMAIL);
    expect(hrefs(REFUNDS)).toContain(PADDLE_ORDERS);
  });
});

describe("Privacy Policy", () => {
  it("covers what California's online privacy law asks of a policy", () => {
    // What is collected, who it's shared with, how to review and change it, how changes are announced, Do Not Track.
    for (const id of ["collect", "share", "choices", "cookies", "changes", "contact"]) expect(section(PRIVACY, id)).not.toBe("");
    expect(section(PRIVACY, "cookies")).toMatch(/Do Not Track/);
  });

  it("names who runs Crispwit and where to write", () => {
    expect(section(PRIVACY, "who")).toContain(COMPANY.legalName);
    expect(section(PRIVACY, "contact")).toContain(SUPPORT_EMAIL);
  });

  it("names every service that gets personal information", () => {
    const shared = section(PRIVACY, "share");
    for (const service of ["Paddle", "Supabase", "Vercel", "Resend", "PostHog", "Meta", "TikTok"]) expect(shared).toContain(service);
  });

  it("says Crispwit isn't meant for children under 13", () => {
    expect(section(PRIVACY, "children")).toMatch(/under 13/);
  });
});

describe("Contact", () => {
  it("gives the support address first", () => {
    expect(CONTACT.summary.map(plainText).join(" ")).toContain(SUPPORT_EMAIL);
  });

  it("says how to get a refund and how to cancel", () => {
    expect(section(CONTACT, "refunds")).toContain(`${REFUND_DAYS} days`);
    expect(section(CONTACT, "cancel")).toMatch(/one click/);
  });
});
