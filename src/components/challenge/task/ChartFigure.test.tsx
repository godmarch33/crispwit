import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ChartFigure } from "./ChartFigure";

describe("ChartFigure", () => {
  it("draws a bar chart under its title and reads out every bar", () => {
    render(<ChartFigure visual={{ kind: "bars", title: "Test scores", suffix: "%", from: 80, bars: [{ label: "Model A", value: 88 }, { label: "Model B", value: 91 }] }} />);
    const figure = screen.getByRole("figure", { name: "Test scores" });
    expect(within(figure).getByRole("row", { name: "Model A 88%" })).toBeInTheDocument();
    expect(within(figure).getByRole("row", { name: "Model B 91%" })).toBeInTheDocument();
  });

  it("tells a screen reader where a value axis that skips zero starts", () => {
    render(<ChartFigure visual={{ kind: "bars", title: "Test scores", suffix: "%", from: 80, bars: [{ label: "Model A", value: 88 }, { label: "Model B", value: 91 }] }} />);
    expect(screen.getByText("The value axis starts at 80%.")).toBeInTheDocument();
  });

  it("reads out every point of a line chart", () => {
    render(<ChartFigure visual={{ kind: "line", title: "Balance", prefix: "$", points: [{ label: "Year 0", value: 1000 }, { label: "Year 10", value: 2594 }] }} />);
    const figure = screen.getByRole("figure", { name: "Balance" });
    expect(within(figure).getByRole("row", { name: "Year 10 $2,594" })).toBeInTheDocument();
  });

  it("labels the groups of an icon array with their counts", () => {
    render(
      <ChartFigure
        visual={{ kind: "dots", title: "100 people who took the test", total: 100, groups: [{ label: "have it", count: 1 }, { label: "false alarms", count: 10 }] }}
      />,
    );
    const legend = within(screen.getByRole("figure", { name: "100 people who took the test" })).getByRole("list");
    expect(within(legend).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["1 have it", "10 false alarms", "89 the rest"]);
  });
});
