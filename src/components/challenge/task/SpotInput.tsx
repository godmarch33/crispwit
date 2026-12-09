import { optionState, type Attempt } from "@/lib/attempt";
import type { Outcome, SpotTask } from "@/lib/types";
import { AiByline } from "./AiByline";

const REVEAL: Record<Outcome, string> = {
  solved: "bg-win-soft ring-2 ring-inset ring-win",
  hinted: "bg-hint-soft ring-2 ring-inset ring-hint",
  missed: "ring-2 ring-inset ring-ink",
};

/** The AI's reasoning as numbered steps: tap the first wrong one. */
export function SpotInput({ task, attempt, onAnswer }: { task: SpotTask; attempt: Attempt; onAnswer: (index: number) => void }) {
  return (
    <div className="rounded-[14px] bg-surface px-2 pb-2 pt-3.5 ring-1 ring-inset ring-border">
      <AiByline className="px-2.5" />
      <div className="relative mt-2">
        {/* The steps are a sequence: a rail joins their numbers. */}
        <span aria-hidden className="absolute bottom-6 left-[21px] top-6 w-0.5 bg-border" />
        <ul className="relative flex flex-col gap-0.5" role="radiogroup" aria-label="Steps">
          {task.steps.map((step, i) => {
            const o = optionState(attempt, i, task.answer);
            const tone = o.revealed
              ? REVEAL[attempt.result!]
              : o.tried
                ? "bg-surface-2 text-ink-muted"
                : o.picked
                  ? "bg-primary-soft ring-2 ring-inset ring-primary"
                  : "";
            return (
              <li key={i}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={o.picked}
                  disabled={o.disabled}
                  onClick={() => onAnswer(i)}
                  className={`flex min-h-11 w-full items-start gap-3 rounded-[10px] px-2.5 py-3 text-left transition-colors ${tone}`}
                >
                  <span
                    aria-hidden
                    className={`grid size-6 flex-none place-items-center rounded-full text-xs font-bold ${
                      o.picked || o.revealed ? "bg-ink text-bg" : "bg-surface text-ink-muted ring-[1.5px] ring-inset ring-border"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className={`flex-1 text-[16px] leading-snug ${o.tried ? "line-through decoration-1" : ""}`}>{step}</span>
                  {o.revealed && attempt.result === "missed" && <span className="flex-none text-[13px] font-bold">Answer</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
