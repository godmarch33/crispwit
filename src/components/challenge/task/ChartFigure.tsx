import { useId } from "react";
import type { Visual } from "@/lib/types";
import { DotGridView } from "./DotGridView";
import { BarChartView, LineChartView } from "./ValueCharts";

/** The drawing that fits the visual's kind. */
function ChartBody({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case "bars":
      return <BarChartView chart={visual} />;
    case "line":
      return <LineChartView chart={visual} />;
    case "dots":
      return <DotGridView grid={visual} />;
    default: {
      const unknown: never = visual;
      return unknown;
    }
  }
}

/** A chart that goes with the question, under its title. The title names the figure for screen readers too. */
export function ChartFigure({ visual }: { visual: Visual }) {
  const titleId = useId();
  return (
    <figure aria-labelledby={titleId} className="rounded-xl bg-surface px-4 pb-3.5 pt-3.5 ring-1 ring-inset ring-border">
      <figcaption id={titleId} className="text-[15px] font-bold">
        {visual.title}
      </figcaption>
      <ChartBody visual={visual} />
    </figure>
  );
}
