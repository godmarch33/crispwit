import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DAYS, TOPIC_LABEL } from "./days";

const DIR = new URL("../../content/days/", import.meta.url);
const names = readdirSync(DIR)
  .filter((f) => f.endsWith(".json"))
  .sort();

describe("DAYS", () => {
  it("loads every file in content/days, in file-name order", () => {
    expect(DAYS.map((d) => d.id)).toEqual(names.map((n) => n.replace(/^\d{3}-|\.json$/g, "")));
  });

  it("loads the files as they are", () => {
    names.forEach((name, i) => {
      expect(DAYS[i]).toEqual(JSON.parse(readFileSync(new URL(name, DIR), "utf8")));
    });
  });

  it("has a label for every topic it uses", () => {
    for (const d of DAYS) expect(TOPIC_LABEL[d.topic]).toBeTruthy();
  });
});
