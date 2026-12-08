import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkDays, evaluate, schema } from "./content-check.mjs";

type File = { name: string; text: string };
type Problem = { file: string | null; at: string; message: string };
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- fixtures are mutated freely, including into invalid shapes
type Json = any;

const DIR = new URL("../../content/days/", import.meta.url);
const realFiles = (): File[] =>
  readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((name) => ({ name, text: readFileSync(new URL(name, DIR), "utf8") }));

const TEMPLATE: Json = JSON.parse(readFileSync(new URL("001-base-rates.json", DIR), "utf8"));

/** A valid day whose day and task ids are unique to `id`. */
function day(id: string, change?: (d: Json) => void): Json {
  const d = structuredClone(TEMPLATE);
  d.id = id;
  d.tasks.forEach((t: Json, i: number) => (t.id = `${id}-task-${i + 1}`));
  d.star.id = `${id}-star`;
  change?.(d);
  return d;
}
const file = (n: number, d: Json): File => ({ name: `${String(n).padStart(3, "0")}-${d.id}.json`, text: JSON.stringify(d) });
const problemsOf = (files: File[]): Problem[] => checkDays(files).problems;
const messages = (files: File[]) => problemsOf(files).map((p) => `${p.file}: ${p.at ? `${p.at}: ` : ""}${p.message}`);
/** Checks a single day 001 after `change`. */
const one = (change: (d: Json) => void) => messages([file(1, day("one", change))]);

/** A number task to drop into tasks[1]. */
const numberTask = (extra: Json = {}): Json => ({
  id: "one-task-2",
  kind: "number",
  prompt: "How many?",
  answer: 12,
  tolerance: 0,
  hints: ["a", "b", "c"],
  explanation: "Because.",
  ...extra,
});

describe("evaluate (calc)", () => {
  it.each([
    ["72 / 6", 12],
    ["2 + 3 * 4", 14],
    ["(2 + 3) * 4", 20],
    ["10 - 4 - 3", 3],
    ["100 / 10 / 2", 5],
    ["2 ^ 10", 1024],
    ["2 ** 10", 1024],
    ["2 ^ 3 ^ 2", 512],
    ["-2 ^ 2", -4],
    ["2 ^ -1", 0.5],
    ["2 * -3", -6],
    ["+5", 5],
    ["--5", 5],
    ["10_000 * 0.01", 100],
    ["1e3 / 4", 250],
    ["1.5e-2 * 100", 1.5],
    [".5 + .25", 0.75],
    ["round(99.9)", 100],
    ["round(2 / 3, 2)", 0.67],
    ["floor(2.7) + ceil(2.1)", 5],
    ["abs(-3) + sqrt(16)", 7],
    ["max(1, 7, 3) - min(4, 2)", 5],
    ["ROUND(1.4)", 1],
    ["  ( 1 + 2 )  ", 3],
  ])("%s = %d", (expr, value) => {
    expect(evaluate(expr)).toBeCloseTo(value, 12);
  });

  it("handles logs and exponentials", () => {
    expect(evaluate("ln(2) / ln(1.06)")).toBeCloseTo(11.896, 3);
    expect(evaluate("log10(1000)")).toBe(3);
    expect(evaluate("exp(0)")).toBe(1);
  });

  it("computes compound growth like the money tasks", () => {
    expect(evaluate("1000 * 1.1 ^ 2")).toBeCloseTo(1210, 9);
    expect(evaluate("200 * ((1 + 0.07 / 12) ^ 360 - 1) / (0.07 / 12)")).toBeCloseTo(243994.2, 1);
  });

  it.each([
    ["", "is empty"],
    ["   ", "is empty"],
    ["2 * (1 + 0.5", 'expected ")"'],
    ["2 +", "ends too early"],
    ["(1 + 2))", 'unexpected ")"'],
    ["2 3", 'unexpected "3"'],
    ["100 * half(0.5)", 'unknown function "half"'],
    ["round 2", 'expected "("'],
    ["5 % 2", 'unexpected "%" at position 3'],
    ["1,000 + 1", 'unexpected ","'],
    ["1 / 0", "not a finite number"],
    ["sqrt(-1)", "not a finite number"],
    ["*2", 'unexpected "*"'],
    ["2 # 3", 'unexpected "#" at position 3'],
    ["#", 'unexpected "#" at position 1'],
  ])("rejects %j", (expr, message) => {
    expect(() => evaluate(expr)).toThrow(message);
  });

  it("never runs JavaScript", () => {
    expect(() => evaluate("process.exit(1)")).toThrow();
    expect(() => evaluate("constructor")).toThrow();
  });
});

describe("checkDays on the real content", () => {
  it("finds no problems in content/days", () => {
    const files = realFiles();
    const result = checkDays(files);
    expect(result.problems).toEqual([]);
    expect(result.days).toBe(files.length);
    expect(result.tasks).toBe(files.length * 4);
  });

  it("recomputes every calc", () => {
    const withCalc = realFiles()
      .flatMap((f) => (JSON.parse(f.text) as Json).tasks)
      .filter((t: Json) => t.calc !== undefined).length;
    expect(checkDays(realFiles()).calcs).toBe(withCalc);
  });
});

describe("checkDays", () => {
  it("accepts valid days and counts them", () => {
    // the template day has one number task with calc
    const result = checkDays([file(1, day("a")), file(2, day("b"))]);
    expect(result).toEqual({ problems: [], days: 2, tasks: 8, calcs: 2 });
  });

  it("checks files in name order, whatever order they come in", () => {
    expect(problemsOf([file(2, day("b")), file(1, day("a"))])).toEqual([]);
  });

  it("reports an empty folder", () => {
    expect(problemsOf([])).toEqual([{ file: null, at: "", message: "no day files found" }]);
  });

  describe("file names", () => {
    it("wants NNN-<id>.json", () => {
      const d = day("draft");
      expect(messages([{ name: "draft.json", text: JSON.stringify(d) }])).toEqual([
        "draft.json: file name must look like 001-day-id.json (3-digit number, then the day id)",
      ]);
    });

    it("wants numbers without gaps", () => {
      expect(messages([file(1, day("a")), file(3, day("c"))])).toEqual([
        "003-c.json: expected number 002: days are numbered 001, 002, … with no gaps or repeats",
      ]);
    });

    it("wants numbers without repeats", () => {
      expect(messages([file(1, day("a")), file(1, day("b"))])).toContain(
        "001-b.json: expected number 002: days are numbered 001, 002, … with no gaps or repeats",
      );
    });

    it("wants the id to match the file name", () => {
      expect(messages([{ name: "001-a.json", text: JSON.stringify(day("b")) }])).toEqual([
        '001-a.json: id: "b" must match the file name ("a")',
      ]);
    });
  });

  it("reports broken JSON with its position", () => {
    const [p] = problemsOf([{ name: "001-a.json", text: '{ "id": "a", }' }]);
    expect(p.file).toBe("001-a.json");
    expect(p.message).toMatch(/^not valid JSON: .*position/);
  });

  describe("schema", () => {
    it("requires fields", () => {
      expect(one((d) => delete d.title)).toEqual(['001-one.json: missing field "title"']);
      expect(one((d) => delete d.tasks[0].explanation)).toEqual(['001-one.json: tasks[0]: missing field "explanation"']);
    });

    it("rejects unknown fields", () => {
      expect(one((d) => (d.extra = 1))).toEqual(['001-one.json: unknown field "extra"']);
      expect(one((d) => (d.star.choices = ["a", "b"]))).toEqual(['001-one.json: star: unknown field "choices"']);
    });

    it("allows the $schema pointer", () => {
      expect(one((d) => (d.$schema = "../day.schema.json"))).toEqual([]);
    });

    it("limits topics", () => {
      expect(one((d) => (d.topic = "finance"))).toEqual([
        '001-one.json: topic: "finance" is not allowed; use one of: probability, money, data, ai, decisions',
      ]);
    });

    it("wants exactly 3 tasks", () => {
      expect(one((d) => d.tasks.pop())).toEqual(["001-one.json: tasks: must have exactly 3 items, has 2"]);
    });

    it("wants exactly 3 hints", () => {
      expect(one((d) => d.tasks[1].hints.pop())).toEqual(["001-one.json: tasks[1].hints: must have exactly 3 items, has 2"]);
      expect(one((d) => d.star.hints.push("more"))).toEqual(["001-one.json: star.hints: must have exactly 3 items, has 4"]);
    });

    it("wants an idea of 2–4 paragraphs", () => {
      expect(one((d) => (d.idea = ["Only one."]))).toEqual(["001-one.json: idea: must have 2–4 items, has 1"]);
      expect(one((d) => (d.idea = ["a", "b", "c", "d"]))).toEqual([]);
    });

    it("keeps core tasks to choice and number", () => {
      expect(one((d) => (d.tasks[0] = { ...d.star, id: "one-task-1" }))).toEqual([
        '001-one.json: tasks[0]: kind "spot" is not allowed here; use one of: choice, number',
      ]);
    });

    it("keeps the bonus a spot task", () => {
      expect(one((d) => (d.star = { ...d.tasks[0], id: "one-star" }))).toContain(
        '001-one.json: star.kind: must be "spot", got "choice"',
      );
    });

    it("wants tolerance ≥ 0", () => {
      expect(one((d) => (d.tasks[1].tolerance = -1))).toEqual(["001-one.json: tasks[1].tolerance: must be 0 or more, got -1"]);
    });

    it("wants whole-number answer indexes", () => {
      expect(one((d) => (d.tasks[0].answer = 1.5))).toEqual(["001-one.json: tasks[0].answer: must be a whole number, got 1.5"]);
      expect(one((d) => (d.tasks[0].answer = -1))).toEqual(["001-one.json: tasks[0].answer: must be 0 or more, got -1"]);
    });

    it("rejects blank text", () => {
      expect(one((d) => (d.tasks[0].prompt = "   "))).toEqual(["001-one.json: tasks[0].prompt: must not be blank"]);
    });

    it("wants slug ids", () => {
      expect(messages([{ name: "001-one.json", text: JSON.stringify(day("one", (d) => (d.tasks[0].id = "Coin Streak"))) }])).toEqual([
        '001-one.json: tasks[0].id: "Coin Streak" must be lowercase words joined by hyphens',
      ]);
    });

    it("wants unique choices", () => {
      expect(one((d) => (d.tasks[0].choices = ["Same", "Same"]))[0]).toMatch(/^001-one\.json: tasks\[0\]\.choices: /);
    });

    it("skips the content checks until the shape is right", () => {
      // answer 9 is out of range, but the missing title is reported first
      expect(one((d) => ((d.tasks[0].answer = 9), delete d.title))).toEqual(['001-one.json: missing field "title"']);
    });
  });

  describe("unique ids", () => {
    it("rejects a repeated day id", () => {
      const a = day("a");
      expect(messages([file(1, a), { name: "002-a.json", text: JSON.stringify(day("a", (d) => (d.tasks[0].id = "other"))) }])).toEqual([
        '002-a.json: id: day id "a" is already used in 001-a.json',
        '002-a.json: tasks[1].id: task id "a-task-2" is already used in 001-a.json',
        '002-a.json: tasks[2].id: task id "a-task-3" is already used in 001-a.json',
        '002-a.json: star.id: task id "a-star" is already used in 001-a.json',
      ]);
    });

    it("rejects a task id used on another day", () => {
      const b = day("b", (d) => (d.star.id = "a-task-1"));
      expect(messages([file(1, day("a")), file(2, b)])).toEqual([
        '002-b.json: star.id: task id "a-task-1" is already used in 001-a.json',
      ]);
    });

    it("rejects a task id repeated within a day", () => {
      expect(one((d) => (d.tasks[2].id = d.tasks[0].id))).toEqual([
        '001-one.json: tasks[2].id: task id "one-task-1" is already used in 001-one.json',
      ]);
    });
  });

  describe("answer range", () => {
    it("checks choice answers against the choices", () => {
      expect(one((d) => (d.tasks[0].answer = 4))).toEqual([
        "001-one.json: tasks[0].answer: 4 is out of range: 4 choices, so 0–3 (counting from 0)",
      ]);
      expect(one((d) => (d.tasks[0].answer = 3))).toEqual([]);
    });

    it("checks spot answers against the steps", () => {
      expect(one((d) => (d.star.answer = 4))).toEqual([
        "001-one.json: star.answer: 4 is out of range: 4 steps, so 0–3 (counting from 0)",
      ]);
    });
  });

  describe("calc", () => {
    it("passes when calc gives the answer", () => {
      const result = checkDays([file(1, day("one", (d) => (d.tasks[1] = numberTask({ calc: "72 / 6" }))))]);
      expect(result.problems).toEqual([]);
      expect(result.calcs).toBe(1);
    });

    it("passes within tolerance", () => {
      expect(one((d) => (d.tasks[1] = numberTask({ answer: 100, tolerance: 1, calc: "0.01 * 9990" })))).toEqual([]);
    });

    it("ignores float noise", () => {
      expect(one((d) => (d.tasks[1] = numberTask({ answer: 0.3, calc: "0.1 + 0.2" })))).toEqual([]);
    });

    it("fails outside tolerance", () => {
      expect(one((d) => (d.tasks[1] = numberTask({ calc: "72 / 8" })))).toEqual([
        '001-one.json: tasks[1].calc: "72 / 8" = 9, but answer is 12 with tolerance 0',
      ]);
      expect(one((d) => (d.tasks[1] = numberTask({ answer: 100, tolerance: 0.05, calc: "0.01 * 9990" })))).toEqual([
        '001-one.json: tasks[1].calc: "0.01 * 9990" = 99.9, but answer is 100 with tolerance 0.05',
      ]);
    });

    it("reports a calc it can't compute", () => {
      expect(one((d) => (d.tasks[1] = numberTask({ calc: "72 / half(6)" })))).toEqual([
        '001-one.json: tasks[1].calc: can\'t compute "72 / half(6)": unknown function "half"; use round, floor, ceil, abs, sqrt, ln, log10, exp, min, max',
      ]);
    });

    it("is only allowed on number tasks", () => {
      expect(one((d) => (d.tasks[0].calc = "1 + 2"))).toEqual(['001-one.json: tasks[0]: unknown field "calc"']);
    });
  });
});

describe("schema", () => {
  it("lists the same topics as the app", async () => {
    const { TOPIC_LABEL } = await import("@/content/days");
    expect([...schema.properties.topic.enum].sort()).toEqual(Object.keys(TOPIC_LABEL).sort());
  });
});
