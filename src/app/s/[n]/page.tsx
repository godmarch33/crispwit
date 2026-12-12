import type { Metadata } from "next";
import { Suspense } from "react";
import { Hero } from "@/components/landing/Hero";
import { Landing } from "@/components/landing/Landing";
import { SharedHero } from "@/components/landing/SharedHero";
import { SHARE_IMAGE_SIZE, shareTitle } from "@/components/og/ShareImage";
import { readSharedResult, shareImagePath, sharePath, type SharedResult } from "@/lib/shared-result";

type Props = PageProps<"/s/[n]">;

const DESCRIPTION = "A five-minute thinking challenge on money, odds, data and AI: a short idea, three challenges and a bonus. Today's is free.";

/** The result in the link: the number from the path and the squares from `g`; null for a link a share never makes. */
async function sharedResult({ params, searchParams }: Props): Promise<SharedResult | null> {
  const [{ n }, { g }] = await Promise.all([params, searchParams]);
  return readSharedResult({ number: n, code: g });
}

/** The sharer's words and the result card as the preview; shared links stay out of search results. */
export async function generateMetadata(props: Props): Promise<Metadata> {
  const result = await sharedResult(props);
  // A broken link keeps the landing page's own title and image.
  if (!result) return { robots: { index: false } };
  const title = shareTitle(result);
  const images = [{ url: shareImagePath(result), ...SHARE_IMAGE_SIZE, alt: title }];
  return {
    title: { absolute: title },
    description: DESCRIPTION,
    robots: { index: false },
    openGraph: { title, description: DESCRIPTION, url: sharePath(result), siteName: "Crispwit", type: "website", locale: "en_US", images },
    twitter: { card: "summary_large_image", title, description: DESCRIPTION, images },
  };
}

/** The shared result in the band, or the landing page's promise when the link is broken. */
async function SharedBand(props: Props) {
  const result = await sharedResult(props);
  return result ? <SharedHero result={result} /> : <Hero />;
}

/**
 * The page a shared result links to: the landing page with the shared result in its band.
 * A broken link still opens the landing page: the status is sent before the link is read, so it couldn't be a 404 anyway.
 */
export default function SharedResultPage(props: Props) {
  return (
    <Landing
      hero={
        // The link is only known per request; the rest of the landing page is prerendered around it,
        // with the promise in the band until the shared result streams in.
        <Suspense fallback={<Hero />}>
          <SharedBand {...props} />
        </Suspense>
      }
    />
  );
}
