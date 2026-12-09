import Link from "next/link";
import type { ReactNode } from "react";
import { FREEZES_PER_MONTH, PLUS_PRICE, REFUND_DAYS, usd } from "@/lib/plans";
import { StartLink } from "./StartLink";

const PLUS_ADDS = ["Every past day, in the archive", "Topic tracks: replay any topic", "Your progress over time", `${FREEZES_PER_MONTH} week freezes a month`];

/** One plan as a card, named by its heading. */
function Plan({ name, badge, children }: { name: string; badge?: string; children: ReactNode }) {
  const id = `plan-${name.toLowerCase()}`;
  return (
    <section aria-labelledby={id} className={`rounded-[20px] bg-surface p-5 ${badge ? "border-2 border-primary" : "border border-border"}`}>
      <div className="flex items-center justify-between gap-3">
        <h3 id={id} className="text-[21px] font-extrabold">
          {name}
        </h3>
        {badge && <span className="rounded-full bg-primary-soft px-3 py-1 text-[13px] font-bold">{badge}</span>}
      </div>
      {children}
    </section>
  );
}

/** Free and Plus side by side, with the renewal price and the refund and cancel terms next to the button. */
export function Pricing() {
  return (
    <section aria-labelledby="pricing" className="border-t border-border">
      <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-5 py-12">
        <h2 id="pricing" className="mb-2 text-[28px] font-extrabold leading-tight tracking-[-0.02em] text-balance">
          Free every day. Plus when you want more.
        </h2>
        <Plan name="Free">
          <p className="mt-2 text-[32px] font-extrabold">$0</p>
          <p className="mt-1 text-[16px] leading-normal text-ink-muted">Today&apos;s challenge, every day, with your week and a result card to share.</p>
          <Link href="/today" className="mt-5 grid h-14 place-items-center rounded-full border-2 border-ink text-[17px] font-bold">
            Try today&apos;s challenge
          </Link>
        </Plan>
        <Plan name="Plus" badge="Founder pricing">
          <p className="mt-2 text-[17px] font-semibold">
            <span className="text-[32px] font-extrabold">{usd(PLUS_PRICE.firstYear)}</span> for your first year
          </p>
          <p className="mt-1 text-[16px] text-ink-muted">
            then {usd(PLUS_PRICE.year)} a year, or {usd(PLUS_PRICE.month)} a month
          </p>
          <ul className="my-5 flex flex-col gap-2.5">
            {PLUS_ADDS.map((item) => (
              <li key={item} className="flex items-center gap-3 text-[16px]">
                <span aria-hidden className="size-2.5 flex-none rounded-[3px] bg-primary" />
                {item}
              </li>
            ))}
          </ul>
          <StartLink tone="page" />
          <p className="mt-3 text-center text-[15px] text-ink-muted">{REFUND_DAYS}-day money-back guarantee. Cancel in one click.</p>
        </Plan>
      </div>
    </section>
  );
}
