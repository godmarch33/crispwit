"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Outcome, Task } from "@/lib/types";
import { Tile } from "./Tiles";

const MAX_TRIES: Record<Task["kind"], number> = { choice: 2, number: 3, spot: 2 };
const KEYS = "ABCDEF";

function parseNumber(s: string) {
  const n = Number(s.replace(/[\s,$%]/g, ""));
  return s.trim() === "" || Number.isNaN(n) ? null : n;
}

function isRight(task: Task, value: number) {
  return task.kind === "number" ? Math.abs(value - task.answer) <= task.tolerance : value === task.answer;
}

/** Byline of the AI assistant whose reasoning the bonus asks you to check. */
export function AiByline({ className = "" }: { className?: string }) {
  return (
    <p className={`flex items-center gap-2.5 text-sm font-bold ${className}`}>
      <span aria-hidden className="grid size-[26px] flex-none place-items-center rounded-full bg-surface-2 text-[11px] font-extrabold text-ink-muted">
        AI
      </span>
      AI assistant
    </p>
  );
}

/** Small blue square: the hint mark. Blue stays in the icon, the text stays ink. */
function HintMark() {
  return <span aria-hidden className="size-2.5 flex-none rounded-[3px] bg-hint" />;
}

const CHOICE_REVEAL: Record<Outcome, string> = {
  solved: "border-win bg-win-soft",
  hinted: "border-hint bg-hint-soft",
  missed: "border-ink bg-surface",
};

const STEP_REVEAL: Record<Outcome, string> = {
  solved: "bg-win-soft ring-2 ring-inset ring-win",
  hinted: "bg-hint-soft ring-2 ring-inset ring-hint",
  missed: "ring-2 ring-inset ring-ink",
};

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
  const [picked, setPicked] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [tries, setTries] = useState(0);
  const [hints, setHints] = useState(0);
  const [result, setResult] = useState<Outcome | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const [nudge, setNudge] = useState(false);
  const inputId = useId();
  const continueRef = useRef<HTMLButtonElement>(null);
  const max = MAX_TRIES[task.kind];

  const value = task.kind === "number" ? parseNumber(text) : picked;
  const locked = result !== null;

  useEffect(() => {
    if (result) continueRef.current?.focus({ preventScroll: true });
  }, [result]);

  function check() {
    if (value === null || locked) return;
    if (isRight(task, value)) {
      setResult(hints > 0 ? "hinted" : "solved");
      return;
    }
    const n = tries + 1;
    setTries(n);
    setWrong((w) => [...w, value]);
    setNudge(true);
    if (task.kind !== "number") setPicked(null);
    if (n >= max) setResult("missed");
  }

  const correctIndex = task.kind === "number" ? -1 : task.answer;
  const left = max - tries;
  const hintsLeft = task.hints.length - hints;

  /** Shared state and handlers of one choice or step. */
  function option(i: number) {
    const isPicked = picked === i;
    const isWrong = wrong.includes(i);
    const reveal = locked && i === correctIndex;
    return {
      isPicked,
      isWrong,
      reveal,
      on: isPicked || reveal,
      button: {
        type: "button" as const,
        role: "radio",
        "aria-checked": isPicked,
        disabled: locked || isWrong,
        onClick: () => {
          setPicked(i);
          setNudge(false);
        },
      },
    };
  }

  return (
    <article className={`flex flex-1 flex-col gap-6 ${locked ? "pb-[52vh]" : ""}`}>
      <header className="mt-6">
        <p className="text-[15px] font-semibold text-primary-text">{label}</p>
        <h1 className="mt-2.5 text-[23px] font-bold leading-[1.25] text-pretty">
          {task.kind === "spot" ? "Which step is wrong?" : task.prompt}
        </h1>
        {task.kind === "spot" && <p className="mt-2 text-[17px] leading-normal text-ink-muted">{task.intro}</p>}
      </header>

      {task.kind === "number" && (
        <div>
          <label htmlFor={inputId} className="sr-only">
            Your answer
          </label>
          <div className="flex h-16 items-center gap-2 rounded-xl border-2 border-border bg-surface px-4 focus-within:border-primary">
            {task.prefix && <span className="text-2xl font-bold text-ink-muted">{task.prefix}</span>}
            <input
              id={inputId}
              inputMode="decimal"
              autoComplete="off"
              value={text}
              disabled={locked}
              onChange={(e) => {
                setText(e.target.value);
                setNudge(false);
              }}
              onKeyDown={(e) => e.key === "Enter" && check()}
              placeholder="Type a number"
              className="h-full w-full bg-transparent text-2xl font-bold tabular-nums outline-none placeholder:text-lg placeholder:font-normal placeholder:text-ink-muted"
            />
            {task.suffix && <span className="flex-none text-[17px] text-ink-muted">{task.suffix}</span>}
          </div>
          {wrong.length > 0 && !locked && (
            <p className="mt-2 text-[15px] text-ink-muted">Tried: {wrong.map((w) => w.toLocaleString("en-US")).join(", ")}</p>
          )}
        </div>
      )}

      {task.kind === "choice" && (
        <ul className="flex flex-col gap-2.5" role="radiogroup" aria-label="Choices">
          {task.choices.map((opt, i) => {
            const o = option(i);
            const tone = o.reveal
              ? CHOICE_REVEAL[result!]
              : o.isWrong
                ? "border-transparent bg-surface-2 text-ink-muted"
                : o.isPicked
                  ? "border-primary bg-primary-soft"
                  : "border-border bg-surface";
            return (
              <li key={i}>
                <button {...o.button} className={`flex min-h-14 w-full items-start gap-3.5 rounded-xl border-2 px-4 py-3.5 text-left transition-colors ${tone}`}>
                  <span
                    aria-hidden
                    className={`mt-px grid size-6 flex-none place-items-center rounded-md text-[13px] font-bold ${o.on ? "bg-ink text-bg" : "bg-surface-2 text-ink-muted"}`}
                  >
                    {KEYS[i]}
                  </span>
                  <span className={`flex-1 text-[17px] font-semibold ${o.isWrong ? "line-through decoration-1" : ""}`}>{opt}</span>
                  {o.reveal && result === "missed" && <span className="flex-none text-[13px] font-bold">Answer</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {task.kind === "spot" && (
        <div className="rounded-[14px] bg-surface px-2 pb-2 pt-3.5 ring-1 ring-inset ring-border">
          <AiByline className="px-2.5" />
          <div className="relative mt-2">
            {/* The steps are a sequence: a rail joins their numbers. */}
            <span aria-hidden className="absolute bottom-6 left-[21px] top-6 w-0.5 bg-border" />
            <ul className="relative flex flex-col gap-0.5" role="radiogroup" aria-label="Steps">
              {task.steps.map((s, i) => {
                const o = option(i);
                const tone = o.reveal
                  ? STEP_REVEAL[result!]
                  : o.isWrong
                    ? "bg-surface-2 text-ink-muted"
                    : o.isPicked
                      ? "bg-primary-soft ring-2 ring-inset ring-primary"
                      : "";
                return (
                  <li key={i}>
                    <button {...o.button} className={`flex min-h-11 w-full items-start gap-3 rounded-[10px] px-2.5 py-3 text-left transition-colors ${tone}`}>
                      <span
                        aria-hidden
                        className={`grid size-6 flex-none place-items-center rounded-full text-xs font-bold ${
                          o.on ? "bg-ink text-bg" : "bg-surface text-ink-muted ring-[1.5px] ring-inset ring-border"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span className={`flex-1 text-[16px] leading-snug ${o.isWrong ? "line-through decoration-1" : ""}`}>{s}</span>
                      {o.reveal && result === "missed" && <span className="flex-none text-[13px] font-bold">Answer</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {hints > 0 && (
        <ol className="rounded-xl bg-hint-soft px-4 py-0.5" aria-label="Hints">
          {task.hints.slice(0, hints).map((h, i) => (
            <li key={i} className={`py-3 ${i > 0 ? "border-t border-hint/30" : ""}`}>
              <p className="flex items-center gap-2 text-[13px] font-bold text-ink-muted">
                <HintMark />
                Hint {i + 1} of {task.hints.length}
              </p>
              <p className="mt-1 text-[16px] leading-normal">{h}</p>
            </li>
          ))}
        </ol>
      )}

      <p aria-live="polite" className="min-h-6 text-[15px] font-semibold">
        {!locked && nudge && (left === 1 ? "Not that one. Last try." : `Not that one. ${left} tries left.`)}
      </p>

      {!locked && (
        <div className="sticky bottom-0 -mx-5 mt-auto flex flex-col gap-1 bg-bg/95 px-5 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
          <button
            type="button"
            onClick={check}
            disabled={value === null}
            className="h-14 rounded-full bg-primary text-[17px] font-bold text-on-primary disabled:bg-surface-2 disabled:text-ink-muted"
          >
            Check
          </button>
          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => setHints((h) => Math.min(task.hints.length, h + 1))}
              disabled={hintsLeft === 0}
              className="flex h-11 items-center gap-2 px-1 text-[15px] font-semibold text-ink disabled:text-ink-muted"
            >
              <HintMark />
              {hints === 0 ? (
                "Get a hint"
              ) : hintsLeft === 0 ? (
                "That's every hint"
              ) : (
                <>
                  Another hint
                  <span className="font-medium text-ink-muted">{hintsLeft} left</span>
                </>
              )}
            </button>
            <button type="button" onClick={() => setResult("missed")} className="h-11 px-1 text-[15px] font-semibold text-ink-muted">
              Show answer
            </button>
          </div>
        </div>
      )}

      {locked && <Sheet result={result!} task={task} star={star} onContinue={() => onDone(result!)} buttonRef={continueRef} />}
    </article>
  );
}

const SHEET = {
  solved: { bg: "bg-win-soft", title: "You solved it on your own." },
  hinted: { bg: "bg-hint-soft", title: "Solved, with a hint." },
  missed: { bg: "bg-missed-soft", title: "Here's how it works." },
} as const;

/** The right answer, drawn like the option it belongs to. */
function Answer({ task }: { task: Task }) {
  const [key, text, round] =
    task.kind === "number"
      ? [null, `${task.prefix ?? ""}${task.answer.toLocaleString("en-US")} ${task.suffix ?? ""}`.trim(), false]
      : task.kind === "choice"
        ? [KEYS[task.answer], task.choices[task.answer], false]
        : [String(task.answer + 1), task.steps[task.answer], true];
  return (
    <p className="mt-4 flex items-start gap-3.5 rounded-xl bg-surface px-3.5 py-3">
      <span className="sr-only">Answer: </span>
      {key && (
        <span aria-hidden className={`mt-px grid size-6 flex-none place-items-center bg-ink text-[13px] font-bold text-bg ${round ? "rounded-full" : "rounded-md"}`}>
          {key}
        </span>
      )}
      <span className={task.kind === "spot" ? "text-[16px] leading-snug" : "text-[17px] font-semibold"}>{text}</span>
    </p>
  );
}

function Sheet({
  result,
  task,
  star,
  onContinue,
  buttonRef,
}: {
  result: Outcome;
  task: Task;
  star: boolean;
  onContinue: () => void;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const t = SHEET[result];
  return (
    <section
      role="status"
      className={`fixed inset-x-0 bottom-0 z-10 mx-auto max-h-[60vh] w-full max-w-md overflow-y-auto rounded-t-[20px] ${t.bg} px-5 pt-[22px] pb-[max(16px,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgb(0_0_0/0.16)] motion-safe:animate-[sheet-up_.28s_cubic-bezier(.2,.8,.2,1)]`}
    >
      <div className="flex items-center gap-3.5 [perspective:600px]">
        <Tile state={result} star={star} animate />
        <h2 className="text-[21px] font-extrabold leading-tight">{t.title}</h2>
      </div>
      {result === "missed" && <Answer task={task} />}
      <p className="mt-3.5 text-[16px] leading-relaxed">{task.explanation}</p>
      <button ref={buttonRef} type="button" onClick={onContinue} className="mt-5 h-14 w-full rounded-full bg-primary text-[17px] font-bold text-on-primary">
        Continue
      </button>
    </section>
  );
}
