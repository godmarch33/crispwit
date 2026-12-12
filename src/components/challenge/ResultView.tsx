"use client";

import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";
import { TOPIC_LABEL } from "@/content/days";
import type { DateKey } from "@/lib/dates";
import { puzzleNumber, type DayRecord, type Progress } from "@/lib/progress";
import type { Day } from "@/lib/types";
import { Tiles, tileStates } from "./Tiles";
import { ShareResult } from "./ShareResult";
import { WeekStrip } from "./WeekStrip";
import { shareMessage } from "./share";

export function ResultView({ day, record, progress, today }: { day: Day; record: DayRecord; progress: Progress; today: DateKey }) {
  const n = puzzleNumber(today);
  const own = day.tasks.filter((t) => record.outcomes[t.id] === "solved").length;
  const starClean = record.outcomes[day.star.id] === "solved";

  const headline =
    own === 3 && starClean
      ? "A perfect day."
      : own === 3
        ? "Three for three, on your own."
        : own === 0
          ? "Done. Tomorrow builds on this."
          : `${own === 1 ? "One" : "Two"} on your own. Done for today.`;

  return (
    <div className="flex flex-col pb-[max(16px,env(safe-area-inset-bottom))]">
      <section>
        <p className="mt-4 text-[15px] font-semibold text-primary-text">
          No. {n}, {TOPIC_LABEL[day.topic]}
        </p>
        <h1 className="mt-2.5 text-[34px] font-extrabold leading-[1.05] tracking-tight text-balance">{headline}</h1>

        {/* The card shows what the copied result carries: number, squares, how many on your own. */}
        <div className="mt-6 rounded-2xl bg-surface px-[18px] pb-4 pt-[18px] ring-1 ring-inset ring-border">
          <div className="flex items-center justify-between">
            <Wordmark className="text-[19px]" />
            <p className="text-[15px] text-ink-muted">No. {n}</p>
          </div>
          <div className="mt-4 [perspective:600px]">
            <Tiles animate states={tileStates(day, record.outcomes, null, record.starSkipped)} />
          </div>
          <div className="mt-4 flex items-center justify-between gap-4">
            <p className="text-[17px] font-bold">{own} of 3 on my own</p>
            <p className="text-[15px] text-ink-muted">crispwit.com</p>
          </div>
        </div>

        <ShareResult message={shareMessage(day, record.outcomes, n)} />
      </section>

      <div className="mt-8">
        <WeekStrip progress={progress} today={today} />
      </div>

      <p className="mt-8 text-[15px] text-ink-muted">Your next challenge unlocks at midnight.</p>
      <Link href="/today" className="mt-2.5 grid h-14 place-items-center rounded-full border-2 border-border text-[17px] font-bold">
        Back to today
      </Link>
    </div>
  );
}
