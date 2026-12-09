import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkDays, checkLanding, checkQuiz, schema } from "./content-check.mjs";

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
    expect(result).toEqual({ problems: [], days: 2, tasks: 8, calcs: 2, taskIds: expect.any(Map) });
  });

  it("returns the task ids it saw, each with the file that uses it", () => {
    const { taskIds } = checkDays([file(1, day("a"))]);
    expect(Object.fromEntries(taskIds)).toEqual({
      "a-task-1": "001-a.json",
      "a-task-2": "001-a.json",
      "a-task-3": "001-a.json",
      "a-star": "001-a.json",
    });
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

    it("keeps the bonus kind out of the core tasks", () => {
      expect(one((d) => (d.tasks[0] = { ...d.star, id: "one-task-1" }))).toEqual([
        '001-one.json: tasks[0]: kind "spot" is not allowed here; use one of: choice, number, order, multi, sort, match',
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

    it("names the file that used the id first", () => {
      const c = day("c", (d) => (d.star.id = "a-star"));
      const b = day("b", (d) => (d.star.id = "a-star"));
      expect(messages([file(1, day("a")), file(2, b), file(3, c)])).toEqual([
        '002-b.json: star.id: task id "a-star" is already used in 001-a.json',
        '003-c.json: star.id: task id "a-star" is already used in 001-a.json',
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

/** A task of `kind` to drop into tasks[0], with `extra` fields. */
const task = (kind: string, extra: Json): Json => ({ id: "one-task-1", kind, prompt: "Which?", hints: ["a", "b", "c"], explanation: "Because.", ...extra });
const orderTask = (extra: Json = {}) => task("order", { items: ["a", "b", "c"], answer: [2, 0, 1], ...extra });
const multiTask = (extra: Json = {}) => task("multi", { choices: ["a", "b", "c", "d"], answer: [0, 2], ...extra });
const sortTask = (extra: Json = {}) => task("sort", { groups: ["Yes", "No"], items: ["a", "b", "c"], answer: [0, 1, 1], ...extra });
const matchTask = (extra: Json = {}) => task("match", { left: ["a", "b", "c"], right: ["x", "y", "z"], answer: [1, 2, 0], ...extra });
const bars = (extra: Json = {}): Json => ({ kind: "bars", title: "Scores", bars: [{ label: "A", value: 50 }, { label: "B", value: 80 }], ...extra });
const line = (extra: Json = {}): Json => ({ kind: "line", title: "Price", points: [{ label: "2024", value: 10 }, { label: "2025", value: 12 }], ...extra });
const dots = (extra: Json = {}): Json => ({ kind: "dots", title: "100 people", total: 100, groups: [{ label: "Sick", count: 1 }, { label: "False alarm", count: 10 }], ...extra });

describe("checkDays: multi-part tasks", () => {
  it("accepts order, pick-all, sort and match tasks", () => {
    for (const t of [orderTask(), multiTask(), sortTask(), matchTask()]) expect(one((d) => (d.tasks[0] = t))).toEqual([]);
  });

  it("wants an order to place every item exactly once", () => {
    const message = "001-one.json: tasks[0].answer: must list each of the 3 items once, from first to last (0–2 in some order)";
    expect(one((d) => (d.tasks[0] = orderTask({ answer: [0, 0, 1] })))).toEqual([message]);
    expect(one((d) => (d.tasks[0] = orderTask({ answer: [0, 1] })))).toEqual([message]);
    expect(one((d) => (d.tasks[0] = orderTask({ answer: [0, 1, 3] })))).toEqual([message]);
  });

  it("checks the right choices of a pick-all task against the choices", () => {
    expect(one((d) => (d.tasks[0] = multiTask({ answer: [0, 4] })))).toEqual([
      "001-one.json: tasks[0].answer: 4 is out of range: 4 choices, so 0–3 (counting from 0)",
    ]);
  });

  it("wants the right choices of a pick-all task in ascending order, without repeats", () => {
    expect(one((d) => (d.tasks[0] = multiTask({ answer: [2, 0] })))).toEqual([
      "001-one.json: tasks[0].answer: list the right choices in ascending order, e.g. [0, 2]",
    ]);
    expect(one((d) => (d.tasks[0] = multiTask({ answer: [0, 0] })))[0]).toMatch(/^001-one\.json: tasks\[0\]\.answer: /);
  });

  it("wants a group for every item of a sort task, and only groups 0 and 1", () => {
    expect(one((d) => (d.tasks[0] = sortTask({ answer: [0, 1] })))).toEqual([
      "001-one.json: tasks[0].answer: must give a group (0 or 1) for each of the 3 items, has 2",
    ]);
    expect(one((d) => (d.tasks[0] = sortTask({ answer: [0, 1, 2] })))).toEqual([
      "001-one.json: tasks[0].answer[2]: 2 is not allowed; use one of: 0, 1",
    ]);
  });

  it("wants exactly two groups in a sort task", () => {
    expect(one((d) => (d.tasks[0] = sortTask({ groups: ["Yes", "No", "Maybe"] })))).toEqual([
      "001-one.json: tasks[0].groups: must have exactly 2 items, has 3",
    ]);
  });

  it("wants as many right items as left ones in a match task", () => {
    expect(one((d) => (d.tasks[0] = matchTask({ right: ["x", "y", "z", "w"] })))).toEqual([
      "001-one.json: tasks[0].right: must have as many items as left (3), has 4",
    ]);
  });

  it("wants every left item of a match task paired with a different right item", () => {
    expect(one((d) => (d.tasks[0] = matchTask({ answer: [1, 1, 0] })))).toEqual([
      "001-one.json: tasks[0].answer: must pair each of the 3 left items with a different right item (0–2 in some order)",
    ]);
  });
});

describe("checkDays: visuals", () => {
  it("accepts a bar chart, a line chart and an icon array on a core task", () => {
    for (const visual of [bars(), line(), bars({ from: 40, suffix: "%" }), line({ prefix: "$" }), dots()])
      expect(one((d) => (d.tasks[0].visual = visual))).toEqual([]);
  });

  it("keeps the bonus free of visuals", () => {
    expect(one((d) => (d.star.visual = bars()))).toEqual(['001-one.json: star: unknown field "visual"']);
  });

  it("names the visual kinds it knows", () => {
    expect(one((d) => (d.tasks[0].visual = { kind: "pie", title: "Pie" }))).toEqual([
      '001-one.json: tasks[0].visual: kind "pie" is not allowed here; use one of: bars, line, dots',
    ]);
  });

  it("wants the value axis to start below every value", () => {
    expect(one((d) => (d.tasks[0].visual = bars({ from: 50 })))).toEqual([
      "001-one.json: tasks[0].visual.from: must be below every value; the lowest is 50",
    ]);
    expect(one((d) => (d.tasks[0].visual = line({ from: 11 })))).toEqual([
      "001-one.json: tasks[0].visual.from: must be below every value; the lowest is 10",
    ]);
    expect(one((d) => (d.tasks[0].visual = bars({ bars: [{ label: "A", value: -5 }, { label: "B", value: 5 }] })))).toEqual([
      "001-one.json: tasks[0].visual.from: must be below every value; the lowest is -5",
    ]);
  });

  it("wants the groups of an icon array to fit in it", () => {
    expect(one((d) => (d.tasks[0].visual = dots({ total: 10 })))).toEqual([
      "001-one.json: tasks[0].visual.groups: 11 dots in groups, but the grid has 10",
    ]);
  });
});

describe("schema", () => {
  it("knows the same task kinds as the app", async () => {
    const { MAX_TRIES } = await import("@/lib/answers");
    const kindOf = (ref: string) => schema.definitions[ref.split("/").pop()!].properties.kind.const;
    const core = schema.definitions.coreTask.oneOf.map((s: Json) => kindOf(s.$ref));
    expect([...core, kindOf(schema.properties.star.$ref)].sort()).toEqual(Object.keys(MAX_TRIES).sort());
  });

  it("lists the same topics as the app", async () => {
    const { TOPIC_LABEL } = await import("@/content/days");
    expect([...schema.properties.topic.enum].sort()).toEqual(Object.keys(TOPIC_LABEL).sort());
  });
});

describe("checkQuiz", () => {
  const QUIZ_FILE = "quiz.json";
  /** A valid quiz: the template day's choice task and its number task with calc. */
  function quiz(change?: (q: Json) => void): Json {
    const q: Json = { tasks: structuredClone(TEMPLATE.tasks.slice(0, 2)) };
    q.tasks.forEach((t: Json, i: number) => (t.id = `quiz-${i + 1}`));
    change?.(q);
    return q;
  }
  const noIds = new Map<string, string>();
  const quizMessages = (q: Json, taskIds = noIds) =>
    checkQuiz({ name: QUIZ_FILE, text: JSON.stringify(q) }, taskIds).problems.map(
      (p: Problem) => `${p.file}: ${p.at ? `${p.at}: ` : ""}${p.message}`,
    );

  it("finds no problems in content/quiz.json", () => {
    const text = readFileSync(new URL("../../content/quiz.json", import.meta.url), "utf8");
    const result = checkQuiz({ name: QUIZ_FILE, text }, checkDays(realFiles()).taskIds);
    expect(result.problems).toEqual([]);
    expect(result.tasks).toBe(2);
  });

  it("accepts two core tasks and counts them", () => {
    expect(checkQuiz({ name: QUIZ_FILE, text: JSON.stringify(quiz()) }, noIds)).toMatchObject({ problems: [], tasks: 2, calcs: 1 });
  });

  it("returns the task ids seen so far, its own added, for the next file's check", () => {
    const { taskIds } = checkQuiz({ name: QUIZ_FILE, text: JSON.stringify(quiz()) }, new Map([["a-1", "001-a.json"]]));
    expect([...taskIds]).toEqual([
      ["a-1", "001-a.json"],
      ["quiz-1", QUIZ_FILE],
      ["quiz-2", QUIZ_FILE],
    ]);
  });

  it("allows the $schema pointer", () => {
    expect(quizMessages(quiz((q) => (q.$schema = "./quiz.schema.json")))).toEqual([]);
  });

  it("wants exactly 2 tasks", () => {
    expect(quizMessages(quiz((q) => q.tasks.push({ ...q.tasks[0], id: "quiz-3" })))).toEqual([
      "quiz.json: tasks: must have exactly 2 items, has 3",
    ]);
  });

  it("rejects unknown fields", () => {
    expect(quizMessages(quiz((q) => (q.title = "Quiz")))).toEqual(['quiz.json: unknown field "title"']);
  });

  it("keeps the bonus kind out", () => {
    expect(quizMessages(quiz((q) => (q.tasks[0] = { ...TEMPLATE.star, id: "quiz-1" })))).toEqual([
      'quiz.json: tasks[0]: kind "spot" is not allowed here; use one of: choice, number, order, multi, sort, match',
    ]);
  });

  it("rejects a task id a day already uses, naming the day", () => {
    expect(quizMessages(quiz(), new Map([["quiz-2", "004-a.json"]]))).toEqual([
      'quiz.json: tasks[1].id: task id "quiz-2" is already used in 004-a.json',
    ]);
  });

  it("rejects a task id repeated within the quiz", () => {
    expect(quizMessages(quiz((q) => (q.tasks[1].id = "quiz-1")))).toEqual([
      'quiz.json: tasks[1].id: task id "quiz-1" is already used in quiz.json',
    ]);
  });

  it("checks answers against the choices", () => {
    expect(quizMessages(quiz((q) => (q.tasks[0].answer = 9)))).toEqual([
      "quiz.json: tasks[0].answer: 9 is out of range: 4 choices, so 0–3 (counting from 0)",
    ]);
  });

  it("recomputes calc", () => {
    expect(quizMessages(quiz((q) => (q.tasks[1].calc = "1 + 1")))).toEqual([
      'quiz.json: tasks[1].calc: "1 + 1" = 2, but answer is 100 with tolerance 1',
    ]);
  });

  it("reports broken JSON with its position", () => {
    const [p] = checkQuiz({ name: QUIZ_FILE, text: '{ "tasks": [], }' }, noIds).problems;
    expect(p.file).toBe(QUIZ_FILE);
    expect(p.message).toMatch(/^not valid JSON: .*position/);
  });
});

describe("checkLanding", () => {
  const LANDING_FILE = "landing.json";
  /** A valid landing file: the template day's first task, a choice. */
  function landing(change?: (l: Json) => void): Json {
    const l: Json = { task: { ...structuredClone(TEMPLATE.tasks[0]), id: "landing-1" } };
    change?.(l);
    return l;
  }
  const noIds = new Map<string, string>();
  const landingMessages = (l: Json, taskIds = noIds) =>
    checkLanding({ name: LANDING_FILE, text: JSON.stringify(l) }, taskIds).problems.map(
      (p: Problem) => `${p.file}: ${p.at ? `${p.at}: ` : ""}${p.message}`,
    );

  it("finds no problems in content/landing.json, its id unique across the days and the quiz", () => {
    const read = (name: string) => readFileSync(new URL(`../../content/${name}`, import.meta.url), "utf8");
    const quizIds = checkQuiz({ name: "quiz.json", text: read("quiz.json") }, checkDays(realFiles()).taskIds).taskIds;
    const result = checkLanding({ name: LANDING_FILE, text: read(LANDING_FILE) }, quizIds);
    expect(result.problems).toEqual([]);
    expect(result.tasks).toBe(1);
  });

  it("accepts one choice task and counts it", () => {
    expect(checkLanding({ name: LANDING_FILE, text: JSON.stringify(landing()) }, noIds)).toMatchObject({ problems: [], tasks: 1, calcs: 0 });
  });

  it("allows the $schema pointer", () => {
    expect(landingMessages(landing((l) => (l.$schema = "./landing.schema.json")))).toEqual([]);
  });

  it("wants a choice task: one tap, no keyboard, on a page people scroll", () => {
    expect(landingMessages(landing((l) => (l.task = { ...TEMPLATE.tasks[1], id: "landing-1" })))).toContain(
      'landing.json: task.kind: must be "choice", got "number"',
    );
  });

  it("rejects unknown fields", () => {
    expect(landingMessages(landing((l) => (l.tasks = [])))).toEqual(['landing.json: unknown field "tasks"']);
  });

  it("rejects a task id the days or the quiz already use, naming the file", () => {
    expect(landingMessages(landing(), new Map([["landing-1", "quiz.json"]]))).toEqual([
      'landing.json: task.id: task id "landing-1" is already used in quiz.json',
    ]);
  });

  it("checks the answer against the choices", () => {
    expect(landingMessages(landing((l) => (l.task.answer = 9)))).toEqual([
      "landing.json: task.answer: 9 is out of range: 4 choices, so 0–3 (counting from 0)",
    ]);
  });

  it("reports broken JSON with its position", () => {
    const [p] = checkLanding({ name: LANDING_FILE, text: '{ "task": {}, }' }, noIds).problems;
    expect(p.file).toBe(LANDING_FILE);
    expect(p.message).toMatch(/^not valid JSON: .*position/);
  });
});
