import { Tiles, type TileState } from "@/components/challenge/Tiles";
import { Wordmark } from "@/components/Wordmark";
import { StartLink } from "./StartLink";

/** What the band says above the description: who it speaks to, its heading, a finished day's squares and what their colors mean. */
export type HeroContent = { eyebrow: string; title: string; squares: TileState[]; legend: string };

/** The landing page's promise, with a sample day: two on your own, one with a hint, and the bonus star. */
const PROMISE: HeroContent = {
  eyebrow: "A daily thinking challenge",
  title: "Five minutes. One sharp win.",
  squares: ["solved", "hinted", "solved", "solved"],
  legend: "Amber for on your own, blue for with a hint, a star for the bonus.",
};

/** The petrol band at the top of the landing page: the promise (or `content`), a day's squares and Get started. */
export function Hero({ content = PROMISE }: { content?: HeroContent }) {
  return (
    <div className="bg-band text-on-band">
      <div className="mx-auto flex w-full max-w-md flex-col px-5 pb-8 pt-5">
        <Wordmark className="text-2xl" onBand />
        <p className="mt-10 text-[15px] font-semibold text-on-band-muted">{content.eyebrow}</p>
        <h1 className="mt-2.5 text-[40px] font-extrabold leading-none tracking-[-0.03em] text-balance">{content.title}</h1>
        <p className="mt-4 text-[17px] leading-normal text-on-band-muted">
          A short idea, three challenges and a bonus on money, odds, data and AI. You solve them yourself, so the win is yours.
        </p>
        {/* A picture of a finished day; the line under it says what the colors mean. */}
        <div aria-hidden className="mt-7">
          <Tiles states={content.squares} onBand />
        </div>
        <p className="mt-3.5 text-[15px] text-on-band-muted">{content.legend}</p>
        <div className="mt-6">
          <StartLink tone="band" />
        </div>
        <p className="mt-3 text-center text-[15px] text-on-band-muted">Today&apos;s challenge is free, every day.</p>
      </div>
    </div>
  );
}
