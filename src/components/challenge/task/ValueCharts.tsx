import { PLOT, VIEW, barLayout, formatValue, lineLayout, type Tick } from "@/lib/charts";
import type { BarChart, ChartValue, LineChart } from "@/lib/types";

/** Light lines at the bottom and the top of the value axis, with their values in the left gutter. */
function Axis({ ticks }: { ticks: Tick[] }) {
  return ticks.map((t) => (
    <g key={t.text}>
      <line x1={PLOT.left} x2={PLOT.right} y1={t.y} y2={t.y} className="stroke-border" strokeWidth={1} />
      <text x={PLOT.left - 6} y={t.y + 4} textAnchor="end" className="fill-ink-muted text-[11px]">
        {t.text}
      </text>
    </g>
  ));
}

/** The chart's numbers for screen readers: the drawing is hidden from them, so they get a table and the axis start. */
function ChartText({ values, chart }: { values: ChartValue[]; chart: BarChart | LineChart }) {
  return (
    <div className="sr-only">
      <table>
        <tbody>
          {values.map((v) => (
            <tr key={v.label}>
              <th scope="row">{v.label}</th>
              <td>{formatValue(v.value, chart)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {chart.from ? <p>{`The value axis starts at ${formatValue(chart.from, chart)}.`}</p> : null}
    </div>
  );
}

/** Name of a bar or point under the plot. */
function NameLabel({ x, text }: { x: number; text: string }) {
  return (
    <text x={x} y={VIEW.height - 8} textAnchor="middle" className="fill-ink-muted text-[12px]">
      {text}
    </text>
  );
}

/** Value written just above a bar or point. */
function ValueLabel({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <text x={x} y={y - 8} textAnchor="middle" className="fill-ink text-[13px] font-bold">
      {text}
    </text>
  );
}

/** Bars side by side with their values on top. */
export function BarChartView({ chart }: { chart: BarChart }) {
  const { bars, ticks } = barLayout(chart);
  return (
    <>
      <svg viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} className="mt-2 w-full" aria-hidden>
        <Axis ticks={ticks} />
        {bars.map((b) => (
          <g key={b.label}>
            <rect x={b.x} y={b.y} width={b.width} height={b.height} rx={4} className="fill-primary" />
            <ValueLabel x={b.center} y={b.y} text={b.text} />
            <NameLabel x={b.center} text={b.label} />
          </g>
        ))}
      </svg>
      <ChartText values={chart.bars} chart={chart} />
    </>
  );
}

/** Points joined by a line, each with its value above it. */
export function LineChartView({ chart }: { chart: LineChart }) {
  const { points, path, ticks } = lineLayout(chart);
  return (
    <>
      <svg viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} className="mt-2 w-full" aria-hidden>
        <Axis ticks={ticks} />
        <path d={path} fill="none" className="stroke-primary" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p) => (
          <g key={p.label}>
            <circle cx={p.x} cy={p.y} r={4.5} className="fill-primary stroke-surface" strokeWidth={2} />
            <ValueLabel x={p.x} y={p.y} text={p.text} />
            <NameLabel x={p.x} text={p.label} />
          </g>
        ))}
      </svg>
      <ChartText values={chart.points} chart={chart} />
    </>
  );
}
