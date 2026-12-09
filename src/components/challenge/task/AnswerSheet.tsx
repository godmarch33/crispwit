import type { RefObject } from "react";
import { answerLines, type AnswerLine } from "@/lib/reveal";
import type { Outcome, Task } from "@/lib/types";
import { Tile } from "../Tiles";

/** How a decided task is announced, by outcome: the background and the title. */
export const SHEET = {
  solved: { bg: "bg-win-soft", title: "You solved it on your own." },
  hinted: { bg: "bg-hint-soft", title: "Solved, with a hint." },
  missed: { bg: "bg-missed-soft", title: "Here's how it works." },
} as const;

/** The letter or number of an answer line, drawn like the option's own mark. */
function Mark({ line }: { line: AnswerLine }) {
  if (!line.key) return null;
  return (
    <span aria-hidden className={`mt-px grid size-6 flex-none place-items-center bg-ink text-[13px] font-bold text-bg ${line.round ? "rounded-full" : "rounded-md"}`}>
      {line.key}
    </span>
  );
}

/** The right answer, drawn like the options it comes from: one line, or a list for multi-part answers. */
function Answer({ task }: { task: Task }) {
  const lines = answerLines(task);
  if (lines.length > 1)
    return (
      <ol aria-label="Answer" className="mt-4 rounded-xl bg-surface px-3.5 py-1">
        {lines.map((line, i) => (
          <li key={i} className={`flex items-start gap-3.5 py-2.5 ${i > 0 ? "border-t border-border" : ""}`}>
            <Mark line={line} />
            <span className="text-[16px] font-semibold leading-snug">{line.text}</span>
          </li>
        ))}
      </ol>
    );
  return (
    <p className="mt-4 flex items-start gap-3.5 rounded-xl bg-surface px-3.5 py-3">
      <span className="sr-only">Answer: </span>
      <Mark line={lines[0]} />
      <span className={task.kind === "spot" ? "text-[16px] leading-snug" : "text-[17px] font-semibold"}>{lines[0].text}</span>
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
  // The sheet keeps Continue in view: a long answer scrolls above it, inside the sheet.
  return (
    <section
      role="status"
      className={`fixed inset-x-0 bottom-0 z-10 mx-auto flex max-h-[60vh] w-full max-w-md flex-col rounded-t-[20px] ${t.bg} px-5 pt-[22px] shadow-[0_-10px_30px_rgb(0_0_0/0.16)] motion-safe:animate-[sheet-up_.28s_cubic-bezier(.2,.8,.2,1)]`}
    >
      <div className="min-h-0 overflow-y-auto">
        <div className="flex items-center gap-3.5 [perspective:600px]">
          <Tile state={result} star={star} animate />
          <h2 className="text-[21px] font-extrabold leading-tight">{t.title}</h2>
        </div>
        {result === "missed" && <Answer task={task} />}
        <p className="mt-3.5 text-[16px] leading-relaxed">{task.explanation}</p>
      </div>
      <div className="pt-5 pb-[max(16px,env(safe-area-inset-bottom))]">
        <button ref={buttonRef} type="button" onClick={onContinue} className="h-14 w-full rounded-full bg-primary text-[17px] font-bold text-on-primary">
          Continue
        </button>
      </div>
    </section>
  );
}
