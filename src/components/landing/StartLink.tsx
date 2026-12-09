import Link from "next/link";
import type { Ref } from "react";

/** Where Get started leads: the onboarding quiz (task Q2), which ends on the plans. */
const QUIZ_PATH = "/start";

const TONE = {
  /** White on the petrol band. */
  band: "bg-on-band text-band",
  /** Petrol on the page. */
  page: "bg-primary text-on-primary",
} as const;

/** The landing page's one call to action, named the same wherever it appears. */
export function StartLink({ tone, ref }: { tone: keyof typeof TONE; ref?: Ref<HTMLAnchorElement> }) {
  return (
    // The quiz page comes with Q2; until then prefetching it gets a 404. Drop prefetch={false} with Q2.
    <Link ref={ref} href={QUIZ_PATH} prefetch={false} className={`grid h-14 place-items-center rounded-full text-[17px] font-bold ${TONE[tone]}`}>
      Get started
    </Link>
  );
}
