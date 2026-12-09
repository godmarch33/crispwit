import { optionState, type Attempt } from "@/lib/attempt";
import type { ChoiceTask, Outcome } from "@/lib/types";

/** Letters that label the options, in order. */
export const KEYS = "ABCDEF";

const REVEAL: Record<Outcome, string> = {
  solved: "border-win bg-win-soft",
  hinted: "border-hint bg-hint-soft",
  missed: "border-ink bg-surface",
};

/** Pick one of the choices. */
export function ChoiceInput({ task, attempt, onAnswer }: { task: ChoiceTask; attempt: Attempt; onAnswer: (index: number) => void }) {
  return (
    <ul className="flex flex-col gap-2.5" role="radiogroup" aria-label="Choices">
      {task.choices.map((choice, i) => {
        const o = optionState(attempt, i, task.answer);
        const tone = o.revealed
          ? REVEAL[attempt.result!]
          : o.tried
            ? "border-transparent bg-surface-2 text-ink-muted"
            : o.picked
              ? "border-primary bg-primary-soft"
              : "border-border bg-surface";
        return (
          <li key={i}>
            <button
              type="button"
              role="radio"
              aria-checked={o.picked}
              disabled={o.disabled}
              onClick={() => onAnswer(i)}
              className={`flex min-h-14 w-full items-start gap-3.5 rounded-xl border-2 px-4 py-3.5 text-left transition-colors ${tone}`}
            >
              <span
                aria-hidden
                className={`mt-px grid size-6 flex-none place-items-center rounded-md text-[13px] font-bold ${o.picked || o.revealed ? "bg-ink text-bg" : "bg-surface-2 text-ink-muted"}`}
              >
                {KEYS[i]}
              </span>
              <span className={`flex-1 text-[17px] font-semibold ${o.tried ? "line-through decoration-1" : ""}`}>{choice}</span>
              {o.revealed && attempt.result === "missed" && <span className="flex-none text-[13px] font-bold">Answer</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
