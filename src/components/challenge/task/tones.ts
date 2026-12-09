import type { Outcome } from "@/lib/types";

/** How an option card shows the right answer once the task is decided: amber on your own, blue with a hint, ink when missed. */
export const CARD_REVEAL: Record<Outcome, string> = {
  solved: "border-win bg-win-soft",
  hinted: "border-hint bg-hint-soft",
  missed: "border-ink bg-surface",
};

/** An option card the player has picked but not checked yet. */
export const CARD_PICKED = "border-primary bg-primary-soft";
/** An option card nobody has touched. */
export const CARD_IDLE = "border-border bg-surface";
/** Layout shared by every tappable option card. */
export const CARD = "flex min-h-14 w-full items-start gap-3.5 rounded-xl border-2 px-4 py-3.5 text-left transition-colors";
