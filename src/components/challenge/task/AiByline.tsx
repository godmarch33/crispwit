/** Byline of the AI assistant whose reasoning the bonus asks you to check. */
export function AiByline({ className = "" }: { className?: string }) {
  return (
    <p className={`flex items-center gap-2.5 text-sm font-bold ${className}`}>
      <span aria-hidden className="grid size-[26px] flex-none place-items-center rounded-full bg-surface-2 text-[11px] font-extrabold text-ink-muted">
        AI
      </span>
      AI assistant
    </p>
  );
}
