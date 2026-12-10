import type { Metadata } from "next";
import { Hero } from "@/components/landing/Hero";
import { Landing } from "@/components/landing/Landing";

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
  return <Landing hero={<Hero />} />;
}
