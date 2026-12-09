import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TOPIC_LABEL } from "@/content/days";
import { HowItWorks } from "./HowItWorks";

describe("HowItWorks", () => {
  it("walks through a day in order, from the idea to the week", () => {
    render(<HowItWorks />);
    const steps = within(screen.getByRole("list", { name: "A day on Crispwit" })).getAllByRole("listitem");
    expect(steps.map((s) => s.querySelector("h3")?.textContent)).toEqual([
      "A 60-second idea",
      "Three challenges",
      "Spot the AI's mistake",
      "Aim for 5 of 7",
    ]);
  });

  it("lists every topic the days rotate through", () => {
    render(<HowItWorks />);
    const topics = within(screen.getByRole("list", { name: "Topics" })).getAllByRole("listitem");
    expect(topics.map((t) => t.textContent)).toEqual(Object.values(TOPIC_LABEL));
  });
});
