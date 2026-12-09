import { VIEW, dotLayout, dotLegend } from "@/lib/charts";
import type { DotGrid } from "@/lib/types";

/** Share of a ring dot's radius taken by its stroke. */
const RING = 0.4;

/** One dot: the first group solid, the second as a ring (tells them apart without color), empty dots soft. */
function Dot({ cx, cy, r, group }: { cx: number; cy: number; r: number; group: number | null }) {
  if (group === 1) return <circle cx={cx} cy={cy} r={r * (1 - RING / 2)} fill="none" className="stroke-primary" strokeWidth={r * RING} />;
  return <circle cx={cx} cy={cy} r={r} className={group === 0 ? "fill-primary" : "fill-border"} />;
}

/** An icon array with a legend that names every group and counts its dots. */
export function DotGridView({ grid }: { grid: DotGrid }) {
  const { dots, height } = dotLayout(grid);
  return (
    <>
      <svg viewBox={`0 0 ${VIEW.width} ${height}`} className="mt-3 w-full" aria-hidden>
        {dots.map((d, i) => (
          <Dot key={i} {...d} />
        ))}
      </svg>
      <ul className="mt-3 flex flex-col gap-1.5 text-[15px]">
        {dotLegend(grid).map((entry) => (
          <li key={entry.label} className="flex items-center gap-2.5">
            <svg viewBox="0 0 14 14" className="size-3.5 flex-none" aria-hidden>
              <Dot cx={7} cy={7} r={6} group={entry.group} />
            </svg>
            <span>
              <span className="font-bold">{entry.count}</span> {entry.label}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
