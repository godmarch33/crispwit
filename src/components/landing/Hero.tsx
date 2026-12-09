import { Tiles, type TileState } from "@/components/challenge/Tiles";
import { Wordmark } from "@/components/Wordmark";
import { StartLink } from "./StartLink";

/** A finished day as its squares show it: two on your own, one with a hint, and the bonus star. */
const SAMPLE_DAY: TileState[] = ["solved", "hinted", "solved", "solved"];

/** The petrol band at the top of the landing page: the promise, a day's squares and Get started. */
export function Hero() {
  return (
    <div className="bg-band text-on-band">
      <div className="mx-auto flex w-full max-w-md flex-col px-5 pb-8 pt-5">
        <Wordmark className="text-2xl" onBand />
        <p className="mt-10 text-[15px] font-semibold text-on-band-muted">A daily thinking challenge</p>
        <h1 className="mt-2.5 text-[40px] font-extrabold leading-none tracking-[-0.03em] text-balance">Five minutes. One sharp win.</h1>
        <p className="mt-4 text-[17px] leading-normal text-on-band-muted">
          A short idea, three challenges and a bonus on money, odds, data and AI. You solve them yourself, so the win is yours.
        </p>
        {/* A picture of a finished day; the line under it says what the colors mean. */}
        <div aria-hidden className="mt-7">
          <Tiles states={SAMPLE_DAY} onBand />
        </div>
        <p className="mt-3.5 text-[15px] text-on-band-muted">Amber for on your own, blue for with a hint, a star for the bonus.</p>
        <div className="mt-6">
          <StartLink tone="band" />
        </div>
        <p className="mt-3 text-center text-[15px] text-on-band-muted">Today&apos;s challenge is free, every day.</p>
      </div>
    </div>
  );
}
