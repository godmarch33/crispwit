/** Small blue square: the hint mark. Blue stays in the icon, the text stays ink. */
export function HintMark() {
  return <span aria-hidden className="size-2.5 flex-none rounded-[3px] bg-hint" />;
}

/** The hints opened so far, as one card. */
export function HintList({ hints, total }: { hints: string[]; total: number }) {
  return (
    <ol className="rounded-xl bg-hint-soft px-4 py-0.5" aria-label="Hints">
      {hints.map((h, i) => (
        <li key={i} className={`py-3 ${i > 0 ? "border-t border-hint/30" : ""}`}>
          <p className="flex items-center gap-2 text-[13px] font-bold text-ink-muted">
            <HintMark />
            Hint {i + 1} of {total}
          </p>
          <p className="mt-1 text-[16px] leading-normal">{h}</p>
        </li>
      ))}
    </ol>
  );
}
