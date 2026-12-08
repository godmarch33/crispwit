"use client";

import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";
import { TOPIC_LABEL } from "@/content/days";
import { longDate } from "@/lib/dates";
import { dayFor, dayState, puzzleNumber, resetProgress, todayKey, useProgress } from "@/lib/progress";
import { Tiles, tileStates } from "./Tiles";
import { WeekStrip } from "./WeekStrip";

const DONE_COPY = {
  star: "Perfect day. All three on your own, plus the bonus.",
  win: "All three on your own.",
  hint: "Done for today.",
} as const;

export function TodayView() {
  const progress = useProgress();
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
        <div className="mx-auto flex w-full max-w-md flex-col px-5 pb-8 pt-5">
          <div className="flex items-center justify-between">
            <Wordmark className="text-2xl" onBand />
            <p className="text-sm text-on-band-muted">{longDate(today)}</p>
          </div>

          <p className="mt-10 text-[15px] font-semibold text-on-band-muted">
            No. {puzzleNumber(today)}, {TOPIC_LABEL[day.topic]}
          </p>
          <h1 className="mt-2 text-[34px] font-extrabold leading-[1.05] tracking-tight text-balance">{day.title}</h1>

          <div className="mt-7">
            <Tiles states={tileStates(day, record?.outcomes ?? {}, current, record?.starSkipped)} onBand />
          </div>
          <p className="mt-3 text-[15px] text-on-band-muted">
            {state ? DONE_COPY[state] : "A short idea, three challenges and a bonus. About five minutes."}
          </p>

          <Link
            href="/challenge"
            className="mt-7 grid h-14 place-items-center rounded-full bg-on-band text-[17px] font-bold text-band"
          >
            {state ? "See your result" : started ? "Continue" : "Start"}
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-8 px-5 pb-10 pt-8">
        <WeekStrip progress={progress} today={today} />

        <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-2 text-[15px]">
          <dt><span className="block h-3 w-3 rounded-[3px] bg-win" aria-label="Amber" /></dt>
          <dd>Solved on your own, no hints. Amber is only for that.</dd>
          <dt><span className="block h-3 w-3 rounded-[3px] bg-hint" aria-label="Blue" /></dt>
          <dd>Solved with a hint. Hints are free, use them to learn.</dd>
          <dt><span className="block h-3 w-3 rounded-[3px] bg-missed" aria-label="Grey" /></dt>
          <dd>Missed. You still see how it works.</dd>
        </dl>

        {process.env.NODE_ENV !== "production" && (
          <button type="button" onClick={resetProgress} className="mt-auto h-11 self-center text-sm text-ink-muted underline underline-offset-4">
            Reset demo progress
          </button>
        )}
      </main>
    </div>
  );
}
