import Link from "next/link";
import { type LegalText, splitLinks } from "@/lib/legal";

const LINK_STYLE = "font-semibold underline underline-offset-4";

/** Legal text with its links: pages through the router, never prefetched (rarely opened); anchors, email and other sites as plain links. */
export function LinkedText({ text }: { text: LegalText }) {
  return splitLinks(text).map(({ text: label, href }, i) => {
    if (!href) return label;
    return href.startsWith("/") ? (
      <Link key={i} href={href} prefetch={false} className={LINK_STYLE}>
        {label}
      </Link>
    ) : (
      <a key={i} href={href} className={LINK_STYLE}>
        {label}
      </a>
    );
  });
}
