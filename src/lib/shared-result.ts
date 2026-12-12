import type { Day, Outcome } from "./types";

/** How the bonus went on a finished day: an outcome, or skipped. */
export type BonusSquare = Outcome | "skipped";

/** A finished day's squares as a share link carries them: how each challenge and the bonus went, never the questions. */
export type Squares = { core: [Outcome, Outcome, Outcome]; bonus: BonusSquare };

/** A result someone shared: the public puzzle number and the day's squares. */
export type SharedResult = { number: number; squares: Squares };

/** One letter per square in a share link's `g`, named after the colors: win, hint, missed; x for a skipped bonus. */
const LETTER: Record<BonusSquare, string> = { solved: "w", hinted: "h", missed: "m", skipped: "x" };
const SQUARE = Object.fromEntries(Object.entries(LETTER).map(([square, letter]) => [letter, square])) as Record<string, BonusSquare>;

/** Three challenge letters and a bonus letter; a challenge is never skipped. */
const CODE = /^[whm]{3}[whmx]$/;
/** Puzzle numbers as a share link writes them: 1 to 99999, no leading zero. */
const NUMBER = /^[1-9]\d{0,4}$/;

/** The squares of a finished `day`: a challenge without an outcome counts as missed, a bonus without one as skipped. */
export function squaresOf(day: Day, outcomes: Record<string, Outcome>): Squares {
  const [a, b, c] = day.tasks.map((task) => outcomes[task.id] ?? "missed");
  return { core: [a, b, c], bonus: outcomes[day.star.id] ?? "skipped" };
}

/** How many of the three challenges were solved without hints. The bonus doesn't count. */
export function onOwn(squares: Squares): number {
  return squares.core.filter((square) => square === "solved").length;
}

/** The four squares in a row as they are drawn: the three challenges, then the bonus. */
export function squareRow(squares: Squares): BonusSquare[] {
  return [...squares.core, squares.bonus];
}

const code = (squares: Squares) => squareRow(squares).map((square) => LETTER[square]).join("");

/** The share page of `result`, e.g. "/s/9?g=whmx". */
export function sharePath(result: SharedResult): string {
  return `/s/${result.number}?g=${code(result.squares)}`;
}

/** The link-preview image of `result`, e.g. "/s/9/og?g=whmx". */
export function shareImagePath(result: SharedResult): string {
  return `/s/${result.number}/og?g=${code(result.squares)}`;
}

/**
 * Reads a share link: the puzzle number from its path and `code` from its `g` parameter, as they came in.
 * Null when either is not what `sharePath` writes.
 */
export function readSharedResult(link: { number: string; code: unknown }): SharedResult | null {
  if (!NUMBER.test(link.number) || typeof link.code !== "string" || !CODE.test(link.code)) return null;
  const [a, b, c, bonus] = [...link.code].map((letter) => SQUARE[letter]);
  // CODE lets only w, h and m into the first three letters, so they are outcomes.
  return { number: Number(link.number), squares: { core: [a, b, c] as Squares["core"], bonus } };
}
