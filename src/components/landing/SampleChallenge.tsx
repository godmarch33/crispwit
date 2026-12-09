"use client";

import { useEffect, useId, useReducer, useRef, type RefObject } from "react";
import { SHEET } from "@/components/challenge/task/AnswerSheet";
import { ChartFigure } from "@/components/challenge/task/ChartFigure";
import { ChoiceInput } from "@/components/challenge/task/ChoiceInput";
import { HintList } from "@/components/challenge/task/HintList";
import { TaskActions } from "@/components/challenge/task/TaskActions";
import { Tile } from "@/components/challenge/Tiles";
import { START, attempt, canCheck, nudgeText, type Attempt, type AttemptEvent } from "@/lib/attempt";
import type { ChoiceTask, Outcome } from "@/lib/types";
import { StartLink } from "./StartLink";

/** The square the sample earned and why the answer is right, in the page rather than in a sheet. */
function SampleResult({ result, explanation, startRef }: { result: Outcome; explanation: string; startRef: RefObject<HTMLAnchorElement | null> }) {
  const sheet = SHEET[result];
  return (
    <div role="status" className={`rounded-[20px] ${sheet.bg} px-5 pb-5 pt-[22px]`}>
      <div className="flex items-center gap-3.5 [perspective:600px]">
        <Tile state={result} animate />
        <h3 className="text-[21px] font-extrabold leading-tight">{sheet.title}</h3>
      </div>
      <p className="mt-3.5 text-[16px] leading-relaxed">{explanation}</p>
      <p className="mb-5 mt-3.5 text-[16px] font-semibold">That was one square. A day has three, plus a bonus.</p>
      <StartLink tone="page" ref={startRef} />
    </div>
  );
}

/** The landing page's live task: the same choices, hints and tries as in a day, decided right on the page. */
export function SampleChallenge({ task }: { task: ChoiceTask }) {
  const [state, send] = useReducer((s: Attempt, e: AttemptEvent) => attempt(task, s, e), START);
  const startRef = useRef<HTMLAnchorElement>(null);
  const headingId = useId();
  const { result } = state;

  useEffect(() => {
    if (result) startRef.current?.focus({ preventScroll: true });
  }, [result]);

  return (
    <section aria-labelledby={headingId} className="mx-auto flex w-full max-w-md flex-col gap-6 px-5 pb-12 pt-10">
      <header>
        <p className="text-[15px] font-semibold text-primary-text">Try one now</p>
        <h2 id={headingId} className="mt-2.5 text-[23px] font-bold leading-[1.25] text-pretty">
          {task.prompt}
        </h2>
      </header>
      {task.visual && <ChartFigure visual={task.visual} />}
      <ChoiceInput task={task} attempt={state} onAnswer={(answer) => send({ type: "answer", answer })} />
      {state.hints > 0 && <HintList hints={task.hints.slice(0, state.hints)} total={task.hints.length} />}
      <p aria-live="polite" className="-my-3 min-h-6 text-[15px] font-semibold">
        {nudgeText(task, state)}
      </p>
      {result ? (
        <SampleResult result={result} explanation={task.explanation} startRef={startRef} />
      ) : (
        <TaskActions
          pinned={false}
          canCheck={canCheck(state)}
          hints={{ shown: state.hints, total: task.hints.length }}
          onCheck={() => send({ type: "check" })}
          onHint={() => send({ type: "hint" })}
          onReveal={() => send({ type: "reveal" })}
        />
      )}
    </section>
  );
}
