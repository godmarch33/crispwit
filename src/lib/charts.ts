import type { BarChart, ChartValue, DotGrid, LineChart } from "./types";

/** The SVG canvas every chart draws on; it scales to the column width. */
export const VIEW = { width: 320, height: 176 } as const;
/** The plot inside the canvas: a gutter on the left for the axis values, room above for value labels and below for names. */
export const PLOT = { left: 44, right: 316, top: 24, bottom: 148 } as const;
/** Inset of the first and last point of a line, so their labels fit. */
const LINE_INSET = 20;
/** Share of each bar's slot taken by the bar itself. */
const BAR_SHARE = 0.56;
/** Icon arrays up to this size use rows of 10 dots; bigger ones use rows of 20. */
const SMALL_GRID = 50;
/** Share of a dot's cell taken by its radius. */
const DOT_RADIUS = 0.34;

/** A value as the chart writes it: "$1,200", "40%". */
export function formatValue(value: number, scale: { prefix?: string; suffix?: string }): string {
  return `${scale.prefix ?? ""}${value.toLocaleString("en-US")}${scale.suffix ?? ""}`;
}

/** A tick on the value axis: its height and its text. */
export type Tick = { y: number; text: string };

/** Maps values to heights: `from` sits on the bottom of the plot, the largest value on the top. */
function valueScale(values: ChartValue[], chart: BarChart | LineChart) {
  const from = chart.from ?? 0;
  const max = Math.max(...values.map((v) => v.value));
  const y = (value: number) => PLOT.bottom - ((value - from) / (max - from)) * (PLOT.bottom - PLOT.top);
  const ticks: Tick[] = [
    { y: PLOT.bottom, text: formatValue(from, chart) },
    { y: PLOT.top, text: formatValue(max, chart) },
  ];
  return { y, ticks };
}

/** One bar, ready to draw: its box, the middle of its slot, its name and its formatted value. */
export type BarBox = { x: number; y: number; width: number; height: number; center: number; label: string; text: string };

/** Bars side by side across the plot, rising from the axis start. */
export function barLayout(chart: BarChart): { bars: BarBox[]; ticks: Tick[] } {
  const { y, ticks } = valueScale(chart.bars, chart);
  const slot = (PLOT.right - PLOT.left) / chart.bars.length;
  const width = slot * BAR_SHARE;
  const bars = chart.bars.map((bar, i) => {
    const top = y(bar.value);
    const center = PLOT.left + slot * (i + 0.5);
    return { x: center - width / 2, y: top, width, height: PLOT.bottom - top, center, label: bar.label, text: formatValue(bar.value, chart) };
  });
  return { bars, ticks };
}

/** One point of a line, ready to draw. */
export type LinePoint = { x: number; y: number; label: string; text: string };

/** Points spread evenly across the plot, joined by an SVG path. */
export function lineLayout(chart: LineChart): { points: LinePoint[]; path: string; ticks: Tick[] } {
  const { y, ticks } = valueScale(chart.points, chart);
  const step = (PLOT.right - PLOT.left - 2 * LINE_INSET) / (chart.points.length - 1);
  const points = chart.points.map((p, i) => ({ x: PLOT.left + LINE_INSET + step * i, y: y(p.value), label: p.label, text: formatValue(p.value, chart) }));
  const path = points.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");
  return { points, path, ticks };
}

/** One dot of an icon array: its center, radius, and the group that fills it (null when empty). */
export type Dot = { cx: number; cy: number; r: number; group: number | null };

/** The dots of an icon array in rows, filled group by group from the first dot. */
export function dotLayout(grid: DotGrid): { dots: Dot[]; rows: number; height: number } {
  const columns = grid.total > SMALL_GRID ? 20 : 10;
  const cell = VIEW.width / columns;
  const owner = grid.groups.flatMap((g, i) => Array<number>(g.count).fill(i));
  const dots = Array.from({ length: grid.total }, (_, i) => ({
    cx: cell * ((i % columns) + 0.5),
    cy: cell * (Math.floor(i / columns) + 0.5),
    r: cell * DOT_RADIUS,
    group: owner[i] ?? null,
  }));
  const rows = Math.ceil(grid.total / columns);
  return { dots, rows, height: rows * cell };
}

/** One line of an icon array's legend: the group it explains (null for the empty dots), how many dots, and what they are. */
export type LegendEntry = { group: number | null; count: number; label: string };

/** The legend of an icon array: each group with its count, then the empty dots as "the rest" if any are left. */
export function dotLegend(grid: DotGrid): LegendEntry[] {
  const entries = grid.groups.map((g, i) => ({ group: i, count: g.count, label: g.label }));
  const rest = grid.total - grid.groups.reduce((sum, g) => sum + g.count, 0);
  return rest > 0 ? [...entries, { group: null, count: rest, label: "the rest" }] : entries;
}
