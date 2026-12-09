import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LANDING_TASK } from "./landing";

describe("LANDING_TASK", () => {
  it("is the task in content/landing.json, as it is", () => {
    const file = JSON.parse(readFileSync(new URL("../../content/landing.json", import.meta.url), "utf8"));
    expect(LANDING_TASK).toEqual(file.task);
  });
});
