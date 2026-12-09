import Link from "next/link";
import type { ReactNode } from "react";
import { PLUS_PRICE, REFUND_DAYS, usd } from "@/lib/plans";

const QUESTIONS: { question: string; answer: ReactNode }[] = [
  { question: "How long does it take?", answer: "About five minutes a day: a 60-second idea, three challenges and a bonus." },
  {
    question: "Do I need to be good at math?",
    answer: "No. The math is the kind you'd do on a receipt, and every challenge has three hints, from a nudge to almost the answer.",
  },
  {
    question: "How do I cancel?",
    answer: "In one click from your account, any time. Plus stays on until the end of the period you paid for, and it won't renew.",
  },
  {
    question: "Can I get my money back?",
    answer: (
      <>
        Yes. Within {REFUND_DAYS} days of paying,{" "}
        <Link href="/contact" prefetch={false} className="font-semibold text-ink underline underline-offset-4">
          write to us
        </Link>{" "}
        and we&apos;ll refund you in full, no questions asked.
      </>
    ),
  },
  {
    question: "What does the yearly plan renew at?",
    answer: `Founder pricing is ${usd(PLUS_PRICE.firstYear)} for your first year. After that, Plus renews at ${usd(PLUS_PRICE.year)} a year unless you cancel, and we'll email you before it does.`,
  },
];

/** Questions people ask before paying, cancel and refunds first among them; each opens in place. */
export function Faq() {
  return (
    <section aria-labelledby="faq" className="border-t border-border">
      <div className="mx-auto w-full max-w-md px-5 py-12">
        <h2 id="faq" className="text-[28px] font-extrabold leading-tight tracking-[-0.02em]">
          Questions
        </h2>
        <div className="mt-4">
          {QUESTIONS.map(({ question, answer }) => (
            <details key={question} className="group border-b border-border">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
                {question}
                <span aria-hidden className="text-[22px] font-normal leading-none text-ink-muted motion-safe:transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="pb-4 text-[16px] leading-relaxed text-ink-muted">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
