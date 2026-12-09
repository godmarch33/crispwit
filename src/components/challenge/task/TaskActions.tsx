import { HintMark } from "./HintList";

/** Keeps the buttons at the bottom of the screen while the task scrolls above them. */
const PINNED = "sticky bottom-0 -mx-5 mt-auto bg-bg/95 px-5 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur";

/** The buttons under a task in play: Check, the next hint, and Show answer. Pinned to the bottom unless `pinned` is false. */
export function TaskActions({
  canCheck,
  hints,
  onCheck,
  onHint,
  onReveal,
  pinned = true,
}: {
  canCheck: boolean;
  /** Hints opened so far and hints in all. */
  hints: { shown: number; total: number };
  onCheck: () => void;
  onHint: () => void;
  onReveal: () => void;
  /** False where the task sits in a longer page, as on the landing page. */
  pinned?: boolean;
}) {
  const left = hints.total - hints.shown;
  return (
    <div className={`flex flex-col gap-1 ${pinned ? PINNED : ""}`}>
      <button
        type="button"
        onClick={onCheck}
        disabled={!canCheck}
        className="h-14 rounded-full bg-primary text-[17px] font-bold text-on-primary disabled:bg-surface-2 disabled:text-ink-muted"
      >
        Check
      </button>
      <div className="flex justify-between">
        <button
          type="button"
          onClick={onHint}
          disabled={left === 0}
          className="flex h-11 items-center gap-2 px-1 text-[15px] font-semibold text-ink disabled:text-ink-muted"
        >
          <HintMark />
          {hints.shown === 0 ? (
            "Get a hint"
          ) : left === 0 ? (
            "That's every hint"
          ) : (
            <>
              Another hint
              <span className="font-medium text-ink-muted">{left} left</span>
            </>
          )}
        </button>
        <button type="button" onClick={onReveal} className="h-11 px-1 text-[15px] font-semibold text-ink-muted">
          Show answer
        </button>
      </div>
    </div>
  );
}
