"use client";

import Link from "next/link";
import { TOPIC_LABEL } from "@/content/days";
import { dayFor, todayKey, updateDay, useProgress } from "@/lib/progress";
import type { Outcome } from "@/lib/types";
import { ResultView } from "./ResultView";
import { AiByline } from "./task/AiByline";
import { TaskPlayer } from "./TaskPlayer";
import { Tiles, tileStates } from "./Tiles";

export function ChallengeFlow() {
  const progress = useProgress();
  if (!progress) return <div className="h-dvh" aria-busy />;

  const today = todayKey();
  const day = dayFor(progress, today);
  const record = progress.days[today] ?? { dayId: day.id, outcomes: {}, step: 0 };
  const step = record.step;
  const go = (next: number, extra: Partial<typeof record> = {}) =>
    updateDay(today, day.id, (r) => ({ ...r, ...extra, step: next, ...(next === 6 && !r.doneAt ? { doneAt: new Date().toISOString() } : {}) }));
  const finishTask = (id: string, o: Outcome, next: number) =>
    updateDay(today, day.id, (r) => ({ ...r, outcomes: { ...r.outcomes, [id]: o }, step: next, ...(next === 6 && !r.doneAt ? { doneAt: new Date().toISOString() } : {}) }));

  const current = step >= 1 && step <= 3 ? step - 1 : step === 5 ? 3 : null;
  // The idea reads as a lede, the explanation, and the day's takeaway in its own block.
  const [lede, ...more] = day.idea;
  const takeaway = more.at(-1);
  const body = more.slice(0, -1);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-4">
      <header className="flex h-12 items-center justify-between pb-2">
        <Link href="/today" aria-label="Close and go back to today" className="-ml-3 grid h-11 w-11 place-items-center rounded-full text-[26px] leading-none text-ink-muted">
          ×
        </Link>
        {step < 6 && <Tiles size="sm" states={tileStates(day, record.outcomes, current, record.starSkipped)} />}
      </header>

      <main className="flex flex-1 flex-col">
        {step === 0 && (
          <article className="flex flex-1 flex-col">
            <p className="mt-5 text-[15px] font-semibold text-primary-text">{TOPIC_LABEL[day.topic]}</p>
            <h1 className="mt-2.5 text-[34px] font-extrabold leading-[1.05] tracking-tight text-balance">{day.title}</h1>
            <p className="mt-5 max-w-[30ch] text-[22px] font-semibold leading-[1.35] tracking-[-0.01em] text-pretty">{lede}</p>
            {body.map((p, i) => (
              <p key={i} className="mt-4 max-w-[34ch] text-[19px] leading-[1.55] text-pretty">
                {p}
              </p>
            ))}
            {takeaway && <p className="mt-6 rounded-xl bg-primary-soft px-[18px] py-4 text-[19px] font-bold leading-[1.4]">{takeaway}</p>}
            <div className="sticky bottom-0 mt-auto bg-bg/95 pb-[max(16px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
              <button type="button" onClick={() => go(1)} className="h-14 w-full rounded-full bg-primary text-[17px] font-bold text-on-primary">
                Start challenge 1
              </button>
            </div>
          </article>
        )}

        {step >= 1 && step <= 3 && (
          <TaskPlayer
            key={day.tasks[step - 1].id}
            task={day.tasks[step - 1]}
            label={`Challenge ${step} of 3`}
            onDone={(o) => finishTask(day.tasks[step - 1].id, o, step + 1)}
          />
        )}

        {step === 4 && (
          <article className="flex flex-1 flex-col">
            <div className="mt-8 grid size-[72px] place-items-center rounded-[14px] bg-star-soft text-[32px] leading-none text-star" aria-hidden>
              ★
            </div>
            <h1 className="mt-5 text-[34px] font-extrabold leading-[1.05] tracking-tight text-balance">One more. The tricky one.</h1>
            <p className="mt-3.5 max-w-[34ch] text-[19px] leading-[1.55] text-ink-muted">
              An AI assistant makes a mistake with today&apos;s idea. Find it on your own and the day gets a star.
            </p>
            {day.star.kind === "spot" && (
              // A fading preview of the reasoning you are about to check; the next screen shows it in full.
              <div aria-hidden className="mt-6 rounded-xl bg-surface px-4 pb-[18px] pt-3.5 ring-1 ring-inset ring-border [mask-image:linear-gradient(black_50%,transparent)]">
                <AiByline />
                {day.star.steps.slice(0, 2).map((s, i) => (
                  <p key={i} className="mt-2.5 text-[16px] leading-[1.45]">
                    {s}
                  </p>
                ))}
              </div>
            )}
            <div className="sticky bottom-0 mt-auto flex flex-col gap-2 bg-bg/95 pb-[max(16px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
              <button type="button" onClick={() => go(5)} className="h-14 rounded-full bg-primary text-[17px] font-bold text-on-primary">
                Find the mistake
              </button>
              <button type="button" onClick={() => go(6, { starSkipped: true })} className="h-12 rounded-full font-semibold text-ink-muted">
                Skip and finish
              </button>
            </div>
          </article>
        )}

        {step === 5 && <TaskPlayer key={day.star.id} task={day.star} label="Bonus" star onDone={(o) => finishTask(day.star.id, o, 6)} />}

        {step >= 6 && <ResultView day={day} record={record} progress={progress} today={today} />}
      </main>
    </div>
  );
}
