import type { ReactNode } from "react";
import { LANDING_TASK } from "@/content/landing";
import { Faq } from "./Faq";
import { HowItWorks } from "./HowItWorks";
import { Pricing } from "./Pricing";
import { SampleChallenge } from "./SampleChallenge";
import { SiteFooter } from "./SiteFooter";

/** The landing page under its top band (`hero`): a task to try, how a day works, prices and answers, then the footer. */
export function Landing({ hero }: { hero: ReactNode }) {
  return (
    <>
      <main className="flex flex-1 flex-col">
        {hero}
        <SampleChallenge task={LANDING_TASK} />
        <HowItWorks />
        <Pricing />
        <Faq />
      </main>
      <SiteFooter />
    </>
  );
}
