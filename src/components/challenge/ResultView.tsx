"use client";

import Link from "next/link";
import { useState } from "react";
import { Wordmark } from "@/components/Wordmark";
import { TOPIC_LABEL } from "@/content/days";
import type { DateKey } from "@/lib/dates";
import { puzzleNumber, type DayRecord, type Progress } from "@/lib/progress";
import type { Day } from "@/lib/types";
import { Tiles, tileStates } from "./Tiles";
import { WeekStrip } from "./WeekStrip";
import { shareText } from "./share";

export function ResultView({ day, record, progress, today }: { day: Day; record: DayRecord; progress: Progress; today: DateKey }) {
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");
  const own = day.tasks.filter((t) => record.outcomes[t.id] === "solved").length;
  const starClean = record.outcomes[day.star.id] === "solved";
  const text = shareText(day, record.outcomes, puzzleNumber(today));

  const headline =
    own === 3 && starClean
      ? "A perfect day."
      : own === 3
        ? "Three for three, on your own."
        : own === 0
          ? "Done. Tomorrow builds on this."
          : `${own === 1 ? "One" : "Two"} on your own. Done for today.`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
  }

  const n = puzzleNumber(today);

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

        <button type="button" onClick={copy} className="mt-5 h-14 w-full rounded-full bg-primary text-[17px] font-bold text-on-primary">
          {copied === "ok" ? "Copied. Paste it anywhere." : "Copy your result"}
        </button>
        {copied === "fail" && (
          <>
            <p className="mt-3 text-[15px] text-ink-muted">Copy didn&apos;t work here. Select the text below instead.</p>
            <pre className="mt-2 select-all whitespace-pre-wrap rounded-xl bg-surface-2 p-3 text-[15px]">{text}</pre>
          </>
        )}
        <p className="mt-2.5 text-[15px] text-ink-muted">Shares the squares only, never the answers.</p>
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
