import { useId } from "react";
import type { Draft } from "@/lib/drafts";
import type { Outcome } from "@/lib/types";
import { CARD_IDLE, CARD_REVEAL } from "./tones";

/**
 * Cards, one per item, each with pills to pick one option from: a group when sorting, a partner when matching.
 * With `exclusive`, an option belongs to one item at a time, so options taken by another item look muted.
 */
export function PillRows({
  rows,
  options,
  picked,
  result,
  exclusive = false,
  onPick,
}: {
  rows: string[];
  options: string[];
  picked: Draft;
  result: Outcome | null;
  exclusive?: boolean;
  onPick: (row: number, option: number) => void;
}) {
  const id = useId();
  // Two options split the card in half; more wrap like tags.
  const layout = options.length === 2 ? "grid grid-cols-2 gap-2" : "flex flex-wrap gap-2";
  return (
    <ul className="flex flex-col gap-2.5">
      {rows.map((row, r) => (
        <li key={r} className={`rounded-xl border-2 px-4 pb-3 pt-3.5 ${result ? CARD_REVEAL[result] : CARD_IDLE}`}>
          <p id={`${id}-${r}`} className="text-[17px] font-semibold">
            {row}
          </p>
          <div role="radiogroup" aria-labelledby={`${id}-${r}`} className={`mt-2.5 ${layout}`}>
            {options.map((option, o) => {
              const on = picked[r] === o;
              const taken = exclusive && !on && picked.includes(o);
              const tone = on ? "border-ink bg-ink text-bg" : taken ? "border-transparent bg-surface-2 text-ink-muted" : "border-border bg-surface";
              return (
                <button
                  key={o}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={result !== null}
                  onClick={() => onPick(r, o)}
                  className={`min-h-11 rounded-full border-2 px-4 py-2 text-[15px] font-semibold leading-tight transition-colors ${tone}`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </li>
      ))}
    </ul>
  );
}
