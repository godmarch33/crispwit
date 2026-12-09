import Link from "next/link";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { Wordmark } from "@/components/Wordmark";
import { fullDate } from "@/lib/dates";
import type { LegalBlock, LegalDocument, LegalSection } from "@/lib/legal";
import { LinkedText } from "./LinkedText";

const SUMMARY_ID = "in-short";

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === "string") {
    return (
      <p>
        <LinkedText text={block} />
      </p>
    );
  }
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-ink-muted">
      {block.map((item) => (
        <li key={item}>
          <LinkedText text={item} />
        </li>
      ))}
    </ul>
  );
}

/** A section under its heading; the heading carries the anchor, so a link lands on it. */
function Section({ section }: { section: LegalSection }) {
  return (
    <section aria-labelledby={section.id} className="flex flex-col gap-3">
      <h2 id={section.id} className="scroll-mt-4 text-[21px] font-extrabold leading-snug">
        {section.heading}
      </h2>
      {section.blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </section>
  );
}

/** A legal page: home link, title and date, the page in short, its sections, then the footer with the other legal pages. */
export function LegalPage({ content }: { content: LegalDocument }) {
  return (
    <>
      <header className="mx-auto w-full max-w-md px-5 pt-4">
        <Link href="/" className="inline-flex min-h-11 items-center">
          <Wordmark className="text-xl" />
        </Link>
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-8 px-5 pb-12 pt-4 text-[16px] leading-relaxed">
        <div>
          <h1 className="text-[32px] font-extrabold leading-tight tracking-[-0.02em]">{content.title}</h1>
          <p className="mt-2 text-[15px] text-ink-muted">
            Last updated <time dateTime={content.updated}>{fullDate(content.updated)}</time>
          </p>
        </div>
        <div className="rounded-[20px] border border-border bg-surface p-5">
          <Section section={{ id: SUMMARY_ID, heading: "In short", blocks: [content.summary] }} />
        </div>
        {content.sections.map((section) => (
          <Section key={section.id} section={section} />
        ))}
      </main>
      <SiteFooter />
    </>
  );
}
