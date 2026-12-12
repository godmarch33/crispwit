import { onOwn, sharePath, squaresOf, type BonusSquare, type Squares } from "@/lib/shared-result";
import { SITE_URL } from "@/lib/site";
import type { Day, Outcome } from "@/lib/types";

const CORE: Record<Outcome, string> = { solved: "🟧", hinted: "🟦", missed: "⬛" };
const BONUS: Record<BonusSquare, string> = { ...CORE, solved: "⭐", skipped: "⬜" };

/** A result for a share sheet: the squares as text, and the link to the share page apart, so the app can preview it. */
export type ShareMessage = { text: string; url: string };

const squaresLine = (squares: Squares) => `${squares.core.map((square) => CORE[square]).join("")} ${BONUS[squares.bonus]}`;

/** Spoiler-free result for a share sheet, e.g. "Crispwit #8 · 3 of 3 on my own\n🟧🟧🟧 ⭐" and "https://crispwit.com/s/8?g=wwww". */
export function shareMessage(day: Day, outcomes: Record<string, Outcome>, n: number): ShareMessage {
  const squares = squaresOf(day, outcomes);
  return {
    text: `Crispwit #${n} · ${onOwn(squares)} of 3 on my own\n${squaresLine(squares)}`,
    url: `${SITE_URL}${sharePath({ number: n, squares })}`,
  };
}

/** The result to copy: the share sheet's text with its link on the last line. */
export function copyText({ text, url }: ShareMessage): string {
  return `${text}\n${url}`;
}

/** Spoiler-free result to copy for the day, e.g. "Crispwit #8 · 3 of 3 on my own\n🟧🟧🟧 ⭐\nhttps://crispwit.com/s/8?g=wwww". */
export function shareText(day: Day, outcomes: Record<string, Outcome>, n: number): string {
  return copyText(shareMessage(day, outcomes, n));
}
