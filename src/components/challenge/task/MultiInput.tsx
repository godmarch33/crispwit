import { useState } from "react";
import type { Attempt } from "@/lib/attempt";
import { togglePick } from "@/lib/drafts";
import type { MultiTask } from "@/lib/types";
import { CARD, CARD_IDLE, CARD_PICKED, CARD_REVEAL } from "./tones";

/** A check mark drawn as a path, so it does not depend on the font having one. */
function CheckMark() {
  return (
    <svg viewBox="0 0 12 12" className="size-3.5">
      <path d="M2.5 6.5l2.5 2.5 4.5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Pick every choice that fits; a second tap unpicks. Once decided, the right choices show. */
export function MultiInput({ task, attempt, onAnswer }: { task: MultiTask; attempt: Attempt; onAnswer: (picked: number[] | null) => void }) {
  const [picked, setPicked] = useState<number[]>([]);
  const { result } = attempt;
  const shown = result ? task.answer : picked;

  function tap(choice: number) {
    const next = togglePick(picked, choice);
    setPicked(next);
    onAnswer(next.length > 0 ? next : null);
  }

  return (
    <ul className="flex flex-col gap-2.5" role="group" aria-label="Choices">
      {task.choices.map((text, i) => {
        const on = shown.includes(i);
        const tone = !on ? CARD_IDLE : result ? CARD_REVEAL[result] : CARD_PICKED;
        return (
          <li key={i}>
            <button type="button" role="checkbox" aria-checked={on} disabled={result !== null} onClick={() => tap(i)} className={`${CARD} ${tone}`}>
              <span
                aria-hidden
                className={`mt-px grid size-6 flex-none place-items-center rounded-md ${on ? "bg-ink text-bg" : "bg-surface ring-2 ring-inset ring-border"}`}
              >
                {on && <CheckMark />}
              </span>
              <span className="flex-1 text-[17px] font-semibold">{text}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
