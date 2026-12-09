import { describe, expect, it } from "vitest";
import type { BarChart, DotGrid, LineChart } from "@/lib/types";
import { PLOT, barLayout, dotLayout, dotLegend, formatValue, lineLayout } from "./charts";

const bars: BarChart = {
  kind: "bars",
  title: "Scores",
  bars: [
    { label: "A", value: 50 },
    { label: "B", value: 100 },
  ],
  suffix: "%",
};

describe("formatValue", () => {
  it("writes the value with thousands commas, prefix and suffix", () => {
    expect(formatValue(1200, { prefix: "$" })).toBe("$1,200");
    expect(formatValue(40, { suffix: "%" })).toBe("40%");
    expect(formatValue(7, {})).toBe("7");
  });
});

describe("barLayout", () => {
  it("lets the largest value fill the plot and scales the rest from 0", () => {
    const [a, b] = barLayout(bars).bars;
    expect(b.y).toBe(PLOT.top);
    expect(b.height).toBe(PLOT.bottom - PLOT.top);
    expect(a.height).toBe(b.height / 2);
  });

  it("starts the bars at `from` when the axis does not start at 0", () => {
    const [a, b] = barLayout({ ...bars, from: 40 }).bars;
    expect(a.height * 6).toBeCloseTo(b.height);
  });

  it("gives every bar the same width and keeps them inside the plot, left to right", () => {
    const [a, b] = barLayout(bars).bars;
    expect(a.width).toBe(b.width);
    expect(a.x).toBeGreaterThanOrEqual(PLOT.left);
    expect(b.x + b.width).toBeLessThanOrEqual(PLOT.right);
    expect(a.x).toBeLessThan(b.x);
  });

  it("labels each bar with its formatted value", () => {
    expect(barLayout(bars).bars.map((bar) => [bar.label, bar.text])).toEqual([
      ["A", "50%"],
      ["B", "100%"],
    ]);
  });

  it("marks where the value axis starts and ends", () => {
    expect(barLayout({ ...bars, from: 40 }).ticks).toEqual([
      { y: PLOT.bottom, text: "40%" },
      { y: PLOT.top, text: "100%" },
    ]);
  });
});

describe("lineLayout", () => {
  const line: LineChart = {
    kind: "line",
    title: "Balance",
    prefix: "$",
    points: [
      { label: "Year 0", value: 0 },
      { label: "Year 1", value: 50 },
      { label: "Year 2", value: 100 },
    ],
  };

  it("spaces the points evenly from left to right", () => {
    const [p0, p1, p2] = lineLayout(line).points;
    expect(p1.x - p0.x).toBeCloseTo(p2.x - p1.x);
  });

  it("puts the axis start at the bottom and the largest value at the top", () => {
    const [p0, p1, p2] = lineLayout(line).points;
    expect(p0.y).toBe(PLOT.bottom);
    expect(p2.y).toBe(PLOT.top);
    expect(p1.y).toBe((PLOT.top + PLOT.bottom) / 2);
  });

  it("joins the points into one path", () => {
    const { points, path } = lineLayout(line);
    expect(path).toBe(points.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" "));
  });
});

describe("dotLayout", () => {
  const grid: DotGrid = {
    kind: "dots",
    title: "100 people",
    total: 30,
    groups: [
      { label: "Sick", count: 2 },
      { label: "False alarm", count: 3 },
    ],
  };

  it("fills the dots group by group and leaves the rest empty", () => {
    const groups = dotLayout(grid).dots.map((d) => d.group);
    expect(groups.slice(0, 6)).toEqual([0, 0, 1, 1, 1, null]);
    expect(groups.filter((g) => g === null)).toHaveLength(25);
  });

  it("lays out up to 50 dots in rows of 10 and more in rows of 20", () => {
    expect(dotLayout(grid).rows).toBe(3);
    expect(dotLayout({ ...grid, total: 100 }).rows).toBe(5);
  });

  it("lists each group with its count, then the empty rest", () => {
    expect(dotLegend(grid)).toEqual([
      { group: 0, count: 2, label: "Sick" },
      { group: 1, count: 3, label: "False alarm" },
      { group: null, count: 25, label: "the rest" },
    ]);
  });

  it("leaves the rest out when the groups fill every dot", () => {
    expect(dotLegend({ ...grid, total: 5 }).map((entry) => entry.label)).toEqual(["Sick", "False alarm"]);
  });
});
