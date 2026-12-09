import type { RefObject } from "react";
import type { Outcome, Task } from "@/lib/types";
import { Tile } from "../Tiles";
import { KEYS } from "./ChoiceInput";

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

/** The sheet that slides up once a task is decided: the earned square, the answer if it was missed, and why. */
export function AnswerSheet({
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
  buttonRef: RefObject<HTMLButtonElement | null>;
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
