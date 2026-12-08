import type { Day, Outcome } from "@/lib/types";

/** One square of the day: the same object on Today, in the challenge header, in the answer sheet and on the share card. */
export type TileState = Outcome | "pending" | "current" | "skipped";
type Empty = Exclude<TileState, Outcome>;

const FILLED: Record<Outcome, string> = { solved: "bg-win", hinted: "bg-hint", missed: "bg-missed" };

/** Empty squares are soft fills, never dashed. Small ones sit on the page background, so they use the border token. */
const EMPTY: Record<"page" | "band" | "small", Record<Empty, string>> = {
  page: {
    pending: "bg-surface-2 text-ink-muted",
    current: "bg-surface text-ink-muted ring-2 ring-inset ring-primary",
    skipped: "bg-surface-2 text-ink-muted",
  },
  band: {
    pending: "bg-on-band/15 text-on-band-muted",
    current: "bg-on-band/15 text-on-band ring-2 ring-inset ring-on-band",
    skipped: "bg-on-band/15 text-on-band-muted",
  },
  small: {
    pending: "bg-border",
    current: "bg-surface ring-2 ring-inset ring-primary",
    skipped: "bg-border",
  },
};

const NAME: Record<TileState, string> = {
  solved: "solved on your own",
  hinted: "solved with a hint",
  missed: "missed",
  pending: "not played yet",
  current: "in progress",
  skipped: "skipped",
};

const isEmpty = (st: TileState): st is Empty => st === "pending" || st === "current" || st === "skipped";

function fill(st: TileState, star: boolean, tone: keyof typeof EMPTY) {
  if (isEmpty(st)) return EMPTY[tone][st];
  return `${star && st === "solved" ? "bg-star" : FILLED[st]} text-white`;
}

export function tileStates(day: Day, outcomes: Record<string, Outcome>, current: number | null, starSkipped?: boolean) {
  const core = day.tasks.map((t, i): TileState => outcomes[t.id] ?? (current === i ? "current" : "pending"));
  const s = outcomes[day.star.id];
  const star: TileState = s ?? (starSkipped ? "skipped" : current === 3 ? "current" : "pending");
  return [...core, star];
}

/**
 * The day's four squares. `board` fills the width of its container (Today band, share card);
 * empty challenge squares show their number so the row reads as "three challenges and a bonus".
 * `sm` is the 18px row in the challenge header.
 */
export function Tiles({
  states,
  size = "board",
  onBand = false,
  animate = false,
}: {
  states: TileState[];
  size?: "sm" | "board";
  onBand?: boolean;
  animate?: boolean;
}) {
  const sm = size === "sm";
  return (
    <ol className={sm ? "flex items-center gap-[5px]" : "flex gap-2"} aria-label="Today's challenges">
      {states.map((st, i) => {
        const isStar = i === 3;
        return (
          <li
            key={i}
            aria-label={`${isStar ? "Bonus" : `Challenge ${i + 1}`}: ${NAME[st]}`}
            style={animate ? { animationDelay: `${i * 140}ms` } : undefined}
            className={[
              "grid place-items-center leading-none",
              sm ? "size-[18px] flex-none rounded-[5px]" : "aspect-square min-w-0 flex-1 rounded-xl text-[22px] font-extrabold",
              isStar ? (sm ? "ml-1" : "ml-1.5") : "",
              fill(st, isStar, sm ? "small" : onBand ? "band" : "page"),
              animate ? "motion-safe:animate-[tile-in_.45s_ease-out_both]" : "",
            ].join(" ")}
          >
            {!sm && <span aria-hidden>{isStar ? "★" : isEmpty(st) ? i + 1 : null}</span>}
          </li>
        );
      })}
    </ol>
  );
}

/** One square at sheet size: the square the answer just earned. Decorative, the sheet title says the same in words. */
export function Tile({ state, star = false, animate = false }: { state: Outcome; star?: boolean; animate?: boolean }) {
  return (
    <span
      aria-hidden
      className={[
        "grid size-12 flex-none place-items-center rounded-[10px] text-xl leading-none",
        fill(state, star, "page"),
        animate ? "motion-safe:animate-[tile-in_.45s_ease-out_.15s_both]" : "",
      ].join(" ")}
    >
      {star ? "★" : null}
    </span>
  );
}
