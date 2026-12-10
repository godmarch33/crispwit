import type { DateKey } from "./dates";

/**
 * Text on a legal page. A link is written as `[label](href)`, where href is a page ("/refunds"), a section of one
 * ("/terms#auto-renewal"), a section of the same page ("#choices"), an email ("mailto:…") or a web address.
 */
export type LegalText = string;

/** A paragraph, or a bulleted list when it is an array of items. */
export type LegalBlock = LegalText | LegalText[];

/** A section under its own heading; `id` is its anchor, so other pages and emails can link to it. */
export type LegalSection = { id: string; heading: string; blocks: LegalBlock[] };

/** A legal page: terms, a policy or contacts. */
export type LegalDocument = {
  title: string;
  /** One sentence for search results and shared links. */
  description: string;
  /** The day the text last changed. */
  updated: DateKey;
  /** The page in a few plain points, shown first. */
  summary: LegalText[];
  sections: LegalSection[];
};

/** A run of text, and where it leads when it is a link. */
export type TextPart = { text: string; href?: string };

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/** Splits legal text into plain runs and links, in order. */
export function splitLinks(text: LegalText): TextPart[] {
  const parts: TextPart[] = [];
  let rest = 0;
  for (const match of text.matchAll(LINK)) {
    if (match.index > rest) parts.push({ text: text.slice(rest, match.index) });
    parts.push({ text: match[1], href: match[2] });
    rest = match.index + match[0].length;
  }
  if (rest < text.length) parts.push({ text: text.slice(rest) });
  return parts;
}

/** Legal text as a visitor reads it: link labels without the marks. */
export function plainText(text: LegalText): string {
  return splitLinks(text)
    .map((part) => part.text)
    .join("");
}

/** A link that writes an email to `address`, shown as the address itself. */
export function emailLink(address: string): LegalText {
  return `[${address}](mailto:${address})`;
}
