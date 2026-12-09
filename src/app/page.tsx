import type { Metadata } from "next";
import { Faq } from "@/components/landing/Faq";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Pricing } from "@/components/landing/Pricing";
import { SampleChallenge } from "@/components/landing/SampleChallenge";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { LANDING_TASK } from "@/content/landing";

const TITLE = "Crispwit: a daily five-minute thinking challenge";
const DESCRIPTION = "Money, odds, data and AI: a short idea, three challenges and a bonus. You solve them yourself, so the win is yours.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  // The image comes from opengraph-image.tsx next to this page.
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/", siteName: "Crispwit", type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

/** The landing page: the promise, a task to try, how a day works, prices and answers, then Get started. */
export default function Home() {
  return (
    <>
      <main className="flex flex-1 flex-col">
        <Hero />
        <SampleChallenge task={LANDING_TASK} />
        <HowItWorks />
        <Pricing />
        <Faq />
      </main>
      <SiteFooter />
    </>
  );
}
