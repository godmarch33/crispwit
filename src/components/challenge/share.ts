import type { Day, Outcome } from "@/lib/types";

const CORE: Record<Outcome, string> = { solved: "🟧", hinted: "🟦", missed: "⬛" };

/** Spoiler-free result, e.g. "Crispwit #8 · 3/3 on my own\n🟧🟧🟧 ⭐". */
export function shareText(day: Day, outcomes: Record<string, Outcome>, n: number) {
  const core = day.tasks.map((t) => CORE[outcomes[t.id] ?? "missed"]).join("");
  const s = outcomes[day.star.id];
  const star = s === "solved" ? "⭐" : s ? CORE[s] : "⬜";
  const own = day.tasks.filter((t) => outcomes[t.id] === "solved").length;
  return `Crispwit #${n} · ${own}/3 on my own\n${core} ${star}\ncrispwit.com`;
}
