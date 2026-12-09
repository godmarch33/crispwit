import { HintMark } from "./HintList";

/** The pinned buttons under a task in play: Check, the next hint, and Show answer. */
export function TaskActions({
  canCheck,
  hints,
  onCheck,
  onHint,
  onReveal,
}: {
  canCheck: boolean;
  /** Hints opened so far and hints in all. */
  hints: { shown: number; total: number };
  onCheck: () => void;
  onHint: () => void;
  onReveal: () => void;
}) {
  const left = hints.total - hints.shown;
  return (
    <div className="sticky bottom-0 -mx-5 mt-auto flex flex-col gap-1 bg-bg/95 px-5 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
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
