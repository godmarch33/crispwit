import { optionState, type Attempt } from "@/lib/attempt";
import { OPTION_KEYS } from "@/lib/reveal";
import type { ChoiceTask } from "@/lib/types";
import { CARD, CARD_IDLE, CARD_PICKED, CARD_REVEAL } from "./tones";

/** Pick one of the choices. */
export function ChoiceInput({ task, attempt, onAnswer }: { task: ChoiceTask; attempt: Attempt; onAnswer: (index: number) => void }) {
  return (
    <ul className="flex flex-col gap-2.5" role="radiogroup" aria-label="Choices">
      {task.choices.map((choice, i) => {
        const o = optionState(attempt, i, task.answer);
        const tone = o.revealed
          ? CARD_REVEAL[attempt.result!]
          : o.tried
            ? "border-transparent bg-surface-2 text-ink-muted"
            : o.picked
              ? CARD_PICKED
              : CARD_IDLE;
        return (
          // The group is a radiogroup, not a list, so its items are only layout.
          <li key={i} role="none">
            <button
              type="button"
              role="radio"
              aria-checked={o.picked}
              disabled={o.disabled}
              onClick={() => onAnswer(i)}
              className={`${CARD} ${tone}`}
            >
              <span
                aria-hidden
                className={`mt-px grid size-6 flex-none place-items-center rounded-md text-[13px] font-bold ${o.picked || o.revealed ? "bg-ink text-bg" : "bg-surface-2 text-ink-muted"}`}
              >
                {OPTION_KEYS[i]}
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
