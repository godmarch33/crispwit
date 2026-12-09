"use client";

import { useEffect, useReducer, useRef } from "react";
import { START, attempt, canCheck, nudgeText, type Attempt, type AttemptEvent } from "@/lib/attempt";
import type { Answer, Outcome, Task } from "@/lib/types";
import { AnswerSheet } from "./task/AnswerSheet";
import { ChartFigure } from "./task/ChartFigure";
import { ChoiceInput } from "./task/ChoiceInput";
import { HintList } from "./task/HintList";
import { MatchInput } from "./task/MatchInput";
import { MultiInput } from "./task/MultiInput";
import { NumberInput } from "./task/NumberInput";
import { OrderInput } from "./task/OrderInput";
import { SortInput } from "./task/SortInput";
import { SpotInput } from "./task/SpotInput";
import { TaskActions } from "./task/TaskActions";
import { TaskHeader } from "./task/TaskHeader";

type InputProps = { task: Task; attempt: Attempt; onAnswer: (answer: Answer | null) => void; onSubmit: () => void };

/** The input that fits the task's kind. */
function TaskInput({ task, attempt, onAnswer, onSubmit }: InputProps) {
  switch (task.kind) {
    case "choice":
      return <ChoiceInput task={task} attempt={attempt} onAnswer={onAnswer} />;
    case "number":
      return <NumberInput task={task} attempt={attempt} onAnswer={onAnswer} onSubmit={onSubmit} />;
    case "order":
      return <OrderInput task={task} attempt={attempt} onAnswer={onAnswer} />;
    case "multi":
      return <MultiInput task={task} attempt={attempt} onAnswer={onAnswer} />;
    case "sort":
      return <SortInput task={task} attempt={attempt} onAnswer={onAnswer} />;
    case "match":
      return <MatchInput task={task} attempt={attempt} onAnswer={onAnswer} />;
    case "spot":
      return <SpotInput task={task} attempt={attempt} onAnswer={onAnswer} />;
    default: {
      const unknown: never = task;
      return unknown;
    }
  }
}

/** Plays one task: the question, the answer input, hints and tries, then the answer sheet. */
export function TaskPlayer({
  task,
  label,
  star = false,
  onDone,
}: {
  task: Task;
  label: string;
  /** The bonus: a clean solve earns the star square instead of an amber one. */
  star?: boolean;
  onDone: (o: Outcome) => void;
}) {
  const [state, send] = useReducer((s: Attempt, e: AttemptEvent) => attempt(task, s, e), START);
  const continueRef = useRef<HTMLButtonElement>(null);
  const { result } = state;

  useEffect(() => {
    if (result) continueRef.current?.focus({ preventScroll: true });
  }, [result]);

  return (
    <article className={`flex flex-1 flex-col gap-6 ${result ? "pb-[52vh]" : ""}`}>
      <TaskHeader task={task} label={label} />
      {task.kind !== "spot" && task.visual && <ChartFigure visual={task.visual} />}
      <TaskInput task={task} attempt={state} onAnswer={(answer) => send({ type: "answer", answer })} onSubmit={() => send({ type: "check" })} />
      {state.hints > 0 && <HintList hints={task.hints.slice(0, state.hints)} total={task.hints.length} />}
      <p aria-live="polite" className="min-h-6 text-[15px] font-semibold">
        {nudgeText(task, state)}
      </p>
      {result ? (
        <AnswerSheet result={result} task={task} star={star} onContinue={() => onDone(result)} buttonRef={continueRef} />
      ) : (
        <TaskActions
          canCheck={canCheck(state)}
          hints={{ shown: state.hints, total: task.hints.length }}
          onCheck={() => send({ type: "check" })}
          onHint={() => send({ type: "hint" })}
          onReveal={() => send({ type: "reveal" })}
        />
      )}
    </article>
  );
}
