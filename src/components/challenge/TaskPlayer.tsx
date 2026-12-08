"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Outcome, Task } from "@/lib/types";

const MAX_TRIES: Record<Task["kind"], number> = { choice: 2, number: 3, spot: 2 };
const KEYS = "ABCDEF";

function parseNumber(s: string) {
  const n = Number(s.replace(/[\s,$%]/g, ""));
  return s.trim() === "" || Number.isNaN(n) ? null : n;
}

function isRight(task: Task, value: number) {
  return task.kind === "number" ? Math.abs(value - task.answer) <= task.tolerance : value === task.answer;
}

export function TaskPlayer({ task, label, onDone }: { task: Task; label: string; onDone: (o: Outcome) => void }) {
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

  const options = task.kind === "choice" ? task.choices : task.kind === "spot" ? task.steps : [];
  const correctIndex = task.kind === "number" ? -1 : task.answer;
  const left = max - tries;

  return (
    <article className={`flex flex-1 flex-col gap-6 ${locked ? "pb-[52vh]" : ""}`}>
      <header className="mt-6">
        <p className="text-[15px] font-semibold text-primary-text">{label}</p>
        {task.kind === "spot" && <p className="mt-3 text-[17px] leading-relaxed text-ink-muted">{task.intro}</p>}
        <h1 className="mt-2 text-[23px] font-bold leading-[1.25] text-balance">
          {task.kind === "spot" ? "Which step is wrong?" : task.prompt}
        </h1>
      </header>

      {task.kind === "number" ? (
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
      ) : (
        <ul className="flex flex-col gap-2.5" role="radiogroup" aria-label={task.kind === "spot" ? "Steps" : "Choices"}>
          {options.map((opt, i) => {
            const isPicked = picked === i;
            const isWrong = wrong.includes(i);
            const reveal = locked && i === correctIndex;
            const tone = reveal
              ? { solved: "border-win bg-win-soft", hinted: "border-hint bg-hint-soft", missed: "border-ink bg-surface" }[result!]
              : isWrong
                ? "border-transparent bg-surface-2 text-ink-muted"
                : isPicked
                  ? "border-primary bg-primary-soft"
                  : "border-border bg-surface";
            return (
              <li key={i}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={isPicked}
                  disabled={locked || isWrong}
                  onClick={() => {
                    setPicked(i);
                    setNudge(false);
                  }}
                  className={`flex min-h-14 w-full items-start gap-3.5 rounded-xl border-2 px-4 py-3.5 text-left transition-colors ${tone}`}
                >
                  <span
                    aria-hidden
                    className={`mt-px grid h-6 w-6 flex-none place-items-center rounded-md text-[13px] font-bold ${
                      isPicked || reveal ? "bg-ink text-bg" : "bg-surface-2 text-ink-muted"
                    }`}
                  >
                    {task.kind === "spot" ? i + 1 : KEYS[i]}
                  </span>
                  <span className={`flex-1 ${task.kind === "spot" ? "text-[16px] leading-snug" : "text-[17px] font-semibold"} ${isWrong ? "line-through decoration-1" : ""}`}>
                    {opt}
                  </span>
                  {reveal && result === "missed" && <span className="flex-none text-[13px] font-bold">Answer</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {hints > 0 && (
        <ol className="flex flex-col gap-2 border-l-[3px] border-hint pl-4" aria-label="Hints">
          {task.hints.slice(0, hints).map((h, i) => (
            <li key={i} className="text-[16px] leading-relaxed">
              <span className="font-bold text-hint">Hint {i + 1}: </span>
              {h}
            </li>
          ))}
        </ol>
      )}

      <p aria-live="polite" className="min-h-6 text-[15px] font-semibold">
        {!locked && nudge && (left === 1 ? "Not that one. Last try." : `Not that one. ${left} tries left.`)}
      </p>

      {!locked && (
        <div className="sticky bottom-0 -mx-5 mt-auto flex flex-col gap-1 bg-bg/95 px-5 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
          <button type="button" onClick={check} disabled={value === null} className="h-14 rounded-full bg-primary text-[17px] font-bold text-on-primary disabled:opacity-40">
            Check
          </button>
          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => setHints((h) => Math.min(3, h + 1))}
              disabled={hints >= 3}
              className="h-11 px-1 text-[15px] font-semibold text-hint disabled:text-ink-muted"
            >
              {hints === 0 ? "Get a hint" : hints >= 3 ? "That's every hint" : "Another hint"}
            </button>
            <button type="button" onClick={() => setResult("missed")} className="h-11 px-1 text-[15px] font-semibold text-ink-muted">
              Show answer
            </button>
          </div>
        </div>
      )}

      {locked && <Sheet result={result!} task={task} onContinue={() => onDone(result!)} buttonRef={continueRef} />}
    </article>
  );
}

const SHEET = {
  solved: { bg: "bg-win-soft", edge: "border-win", title: "You solved it on your own." },
  hinted: { bg: "bg-hint-soft", edge: "border-hint", title: "Solved, with a hint." },
  missed: { bg: "bg-missed-soft", edge: "border-missed", title: "Here's how it works." },
} as const;

function Sheet({
  result,
  task,
  onContinue,
  buttonRef,
}: {
  result: Outcome;
  task: Task;
  onContinue: () => void;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const t = SHEET[result];
  return (
    <section
      role="status"
      className={`fixed inset-x-0 bottom-0 z-10 mx-auto max-h-[60vh] w-full max-w-md overflow-y-auto rounded-t-[20px] border-t-4 ${t.edge} ${t.bg} px-5 pt-5 pb-[max(16px,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgb(0_0_0/0.12)] motion-safe:animate-[sheet-up_.28s_cubic-bezier(.2,.8,.2,1)]`}
    >
      <h2 className="text-[21px] font-extrabold">{t.title}</h2>
      {result === "missed" && (
        <p className="mt-1 text-[17px]">
          Answer:{" "}
          <b>
            {task.kind === "number"
              ? `${task.prefix ?? ""}${task.answer.toLocaleString("en-US")} ${task.suffix ?? ""}`
              : task.kind === "choice"
                ? `${KEYS[task.answer]}. ${task.choices[task.answer]}`
                : `step ${task.answer + 1}`}
          </b>
        </p>
      )}
      <p className="mt-2 text-[16px] leading-relaxed">{task.explanation}</p>
      <button ref={buttonRef} type="button" onClick={onContinue} className="mt-5 h-14 w-full rounded-full bg-primary text-[17px] font-bold text-on-primary">
        Continue
      </button>
    </section>
  );
}
