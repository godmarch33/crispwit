import type { Day, Outcome } from "@/lib/types";

/** One square of the day: the same object on Today, in the challenge header and on the share card. */
export type TileState = Outcome | "pending" | "current" | "skipped";

const FILL: Record<TileState, string> = {
  solved: "bg-win",
  hinted: "bg-hint",
  missed: "bg-missed",
  pending: "border-2 border-dashed border-border",
  current: "border-2 border-primary",
  skipped: "border-2 border-border",
};

const NAME: Record<TileState, string> = {
  solved: "solved on your own",
  hinted: "solved with a hint",
  missed: "missed",
  pending: "not played yet",
  current: "in progress",
  skipped: "skipped",
};

export function tileStates(day: Day, outcomes: Record<string, Outcome>, current: number | null, starSkipped?: boolean) {
  const core = day.tasks.map((t, i): TileState => outcomes[t.id] ?? (current === i ? "current" : "pending"));
  const s = outcomes[day.star.id];
  const star: TileState = s ?? (starSkipped ? "skipped" : current === 3 ? "current" : "pending");
  return [...core, star];
}

export function Tiles({
  states,
  size = "md",
  onBand = false,
  animate = false,
}: {
  states: TileState[];
  size?: "sm" | "md" | "lg";
  onBand?: boolean;
  animate?: boolean;
}) {
  const box = { sm: "h-3.5 w-3.5 rounded-[3px]", md: "h-11 w-11 rounded-lg", lg: "h-16 w-16 rounded-xl" }[size];
  const gap = { sm: "gap-1", md: "gap-2", lg: "gap-2.5" }[size];
  return (
    <ol className={`flex items-center ${gap}`} aria-label="Today's challenges">
      {states.map((st, i) => {
        const isStar = i === 3;
        const empty = st === "pending" || st === "skipped" || st === "current";
        const starFill = isStar && st === "solved";
        return (
          <li
            key={i}
            aria-label={`${isStar ? "Bonus" : `Challenge ${i + 1}`}: ${NAME[st]}`}
            style={animate ? { animationDelay: `${i * 140}ms` } : undefined}
            className={[
              "grid flex-none place-items-center font-bold leading-none",
              box,
              isStar && size !== "sm" ? "ml-2" : "",
              starFill ? "bg-star text-on-primary" : FILL[st],
              onBand && empty ? "border-on-band-muted/60" : "",
              onBand && st === "current" ? "border-on-band" : "",
              animate ? "motion-safe:animate-[tile-in_.4s_ease-out_both]" : "",
            ].join(" ")}
          >
            {isStar && size !== "sm" && (
              <span aria-hidden className={`${size === "lg" ? "text-2xl" : "text-lg"} ${!empty ? "text-white" : onBand ? "text-on-band-muted" : "text-ink-muted"}`}>
                ★
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
