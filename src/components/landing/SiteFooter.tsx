import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";

/** The legal pages (task Q5) and contacts, as Paddle asks a site to link them. Rarely opened, so never prefetched. */
const LEGAL = [
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
  { label: "Refund policy", href: "/refunds" },
  { label: "Contact", href: "/contact" },
];

/** The bottom of the landing page: the brand and the legal links. */
export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto w-full max-w-md px-5 pb-10 pt-8">
        <Wordmark className="text-xl" />
        <p className="mt-1.5 text-[15px] text-ink-muted">Five minutes. One sharp win.</p>
        <nav aria-label="Legal" className="mt-4">
          <ul className="flex flex-wrap gap-x-5">
            {LEGAL.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} prefetch={false} className="inline-flex min-h-11 items-center text-[15px] font-semibold underline underline-offset-4">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
