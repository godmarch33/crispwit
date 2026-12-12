"use client";

import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";
import { TOPIC_LABEL } from "@/content/days";
import { useHomeScreenHint } from "@/hooks/useHomeScreenHint";
import { longDate } from "@/lib/dates";
import { dayFor, dayState, puzzleNumber, resetProgress, todayKey, useProgress } from "@/lib/progress";
import { HomeScreenHint } from "./HomeScreenHint";
import { Tiles, tileStates } from "./Tiles";
import { WeekStrip } from "./WeekStrip";

const DONE_COPY = {
  star: "Perfect day. All three on your own, plus the bonus.",
  win: "All three on your own.",
  hint: "Done for today.",
} as const;

export function TodayView() {
  const progress = useProgress();
  const homeScreenHint = useHomeScreenHint(progress);
  if (!progress) return <div className="min-h-dvh bg-band" aria-busy />;

  const today = todayKey();
  const day = dayFor(progress, today);
  const record = progress.days[today];
  const state = dayState(record, day);
  const started = !!record && record.step > 0 && !state;
  const current = record && !state ? Math.max(0, Math.min(record.step - 1, 3)) : null;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="bg-band text-on-band">
        <div className="mx-auto flex w-full max-w-md flex-col px-5 pb-7 pt-5">
          <div className="flex items-center justify-between">
            <Wordmark className="text-2xl" onBand />
            <p className="text-sm text-on-band-muted">{longDate(today)}</p>
          </div>

          <p className="mt-10 text-[15px] font-semibold text-on-band-muted">
            No. {puzzleNumber(today)}, {TOPIC_LABEL[day.topic]}
          </p>
          <h1 className="mt-2.5 text-[40px] font-extrabold leading-none tracking-[-0.03em] text-balance">{day.title}</h1>

          <div className="mt-7">
            <Tiles states={tileStates(day, record?.outcomes ?? {}, current, record?.starSkipped)} onBand />
          </div>
          <p className="mt-3.5 text-[15px] text-on-band-muted">
            {state ? DONE_COPY[state] : "A short idea, three challenges and a bonus. About five minutes."}
          </p>

          <Link
            href="/challenge"
            className="mt-6 grid h-14 place-items-center rounded-full bg-on-band text-[17px] font-bold text-band"
          >
            {state ? "See your result" : started ? "Continue" : "Start"}
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-7 px-5 pb-10 pt-7">
        {homeScreenHint.visible && <HomeScreenHint onDismiss={homeScreenHint.dismiss} />}
        <WeekStrip progress={progress} today={today} />

        <section aria-label="What the colors mean">
          <ul className="flex flex-wrap gap-x-[18px] gap-y-2 text-[15px] font-semibold">
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-3.5 rounded-[4px] bg-win" />
              On your own
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-3.5 rounded-[4px] bg-hint" />
              With a hint
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-3.5 rounded-[4px] bg-missed" />
              Missed
            </li>
          </ul>
          <p className="mt-2.5 text-[15px] text-ink-muted">Amber is only for solving it on your own. Hints are free, use them to learn.</p>
        </section>

        {process.env.NODE_ENV !== "production" && (
          <button type="button" onClick={resetProgress} className="mt-auto h-11 self-center text-sm text-ink-muted underline underline-offset-4">
            Reset demo progress
          </button>
        )}
      </main>
    </div>
  );
}
