import { onOwn, squareRow, type SharedResult } from "@/lib/shared-result";
import { Hero } from "./Hero";

/** The landing page's band for a shared result: whose puzzle it was, how many on their own and the squares. */
export function SharedHero({ result }: { result: SharedResult }) {
  return (
    <Hero
      content={{
        eyebrow: "Shared with you",
        title: `No. ${result.number}: ${onOwn(result.squares)} of 3 on their own.`,
        squares: squareRow(result.squares),
        legend: "Amber for on their own, blue for with a hint, a star for the bonus.",
      }}
    />
  );
}
