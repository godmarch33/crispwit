import { useState } from "react";
import type { Attempt } from "@/lib/attempt";
import { tapInOrder } from "@/lib/drafts";
import type { OrderTask } from "@/lib/types";
import { CARD, CARD_IDLE, CARD_PICKED, CARD_REVEAL } from "./tones";

/** Put the items in order by tapping them first to last; each placed item shows its number. Once decided, the right order shows. */
export function OrderInput({ task, attempt, onAnswer }: { task: OrderTask; attempt: Attempt; onAnswer: (order: number[] | null) => void }) {
  const [order, setOrder] = useState<number[]>([]);
  const { result } = attempt;
  const shown = result ? task.answer : order;
  const count = task.items.length;

  function tap(item: number) {
    const next = tapInOrder(order, item);
    setOrder(next);
    onAnswer(next.length === count ? next : null);
  }

  return (
    <ul className="flex flex-col gap-2.5" aria-label="Items">
      {task.items.map((text, i) => {
        const place = shown.indexOf(i) + 1;
        const tone = result ? CARD_REVEAL[result] : place ? CARD_PICKED : CARD_IDLE;
        return (
          <li key={i}>
            <button type="button" aria-pressed={place > 0} disabled={result !== null} onClick={() => tap(i)} className={`${CARD} ${tone}`}>
              <span
                aria-hidden
                className={`mt-px grid size-6 flex-none place-items-center rounded-full text-[13px] font-bold ${
                  place ? "bg-ink text-bg" : "bg-surface text-ink-muted ring-[1.5px] ring-inset ring-border"
                }`}
              >
                {place || ""}
              </span>
              <span className="flex-1 text-[17px] font-semibold">{text}</span>
              {place > 0 && <span className="sr-only">{`, ${place} of ${count}`}</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
