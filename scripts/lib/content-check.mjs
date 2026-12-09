// Content checks behind `npm run content:check`, free of file-system access so they can be unit-tested.
// checkDays() takes the day files, checkQuiz() the quiz file and checkLanding() the landing page's task file,
// each as { name, text }, and return every problem found.
import { readFileSync } from "node:fs";
import Ajv from "ajv";
import { evaluate } from "./calc.mjs";
import { fieldPath, schemaMessage } from "./schema-messages.mjs";
import { checkTask } from "./task-checks.mjs";

const readSchema = (name) => JSON.parse(readFileSync(new URL(`../../content/${name}`, import.meta.url), "utf8"));

/** The JSON Schema of a day file, content/day.schema.json. */
export const schema = readSchema("day.schema.json");
const ajv = new Ajv({ allErrors: true, discriminator: true, verbose: true });
// Registered under its file name: quiz.schema.json points at its task shape as "./day.schema.json#/…".
ajv.addSchema(schema, "day.schema.json");
const validateDay = ajv.getSchema("day.schema.json");
const validateQuiz = ajv.compile(readSchema("quiz.schema.json"));
const validateLanding = ajv.compile(readSchema("landing.schema.json"));

const FILE_NAME = /^(\d{3})-([a-z0-9-]+)\.json$/;
/** Allowed rounding noise when comparing `calc` with the answer, e.g. 0.1 + 0.2. */
const FLOAT_SLACK = 1e-9;

/** File name NNN-<id>.json, numbered from 001 in play order. Returns the id part, or null. */
function checkFileName(name, index, report) {
  const m = FILE_NAME.exec(name);
  if (!m) {
    report("", "file name must look like 001-day-id.json (3-digit number, then the day id)");
    return null;
  }
  if (Number(m[1]) !== index + 1)
    report("", `expected number ${String(index + 1).padStart(3, "0")}: days are numbered 001, 002, … with no gaps or repeats`);
  return m[2];
}

/** Parses one file and checks its shape with `validate`. Returns the content, or null when the shape is wrong. */
function parseFile(text, validate, report) {
  let content;
  try {
    content = JSON.parse(text);
  } catch (e) {
    report("", `not valid JSON: ${e.message}`);
    return null;
  }
  if (validate(content)) return content;
  for (const e of validate.errors) report(fieldPath(e.instancePath), schemaMessage(e, schema.definitions));
  return null;
}

/** Records that `file` uses `id`. Returns the file that used it first, if any. */
function claim(seen, id, file) {
  const first = seen.get(id);
  if (!first) seen.set(id, file);
  return first;
}

function checkCalc(task, at, report) {
  let value;
  try {
    value = evaluate(task.calc);
  } catch (e) {
    return report(`${at}.calc`, `can't compute ${JSON.stringify(task.calc)}: ${e.message}`);
  }
  const slack = FLOAT_SLACK * Math.max(1, Math.abs(task.answer));
  if (Math.abs(value - task.answer) > task.tolerance + slack)
    report(`${at}.calc`, `${JSON.stringify(task.calc)} = ${+value.toPrecision(12)}, but answer is ${task.answer} with tolerance ${task.tolerance}`);
}

const coreTasksOf = (content) => content.tasks.map((t, n) => [t, `tasks[${n}]`]);
/** The 3 tasks and the bonus with their field paths. */
const tasksOf = (day) => [...coreTasksOf(day), [day.star, "star"]];

/**
 * Checks the tasks of one file, given as [task, field path] pairs: ids unique across all content (`taskIds`
 * maps each id to the file that used it first), answers, charts and `calc`. Adds to `counts`.
 */
function checkTasks(entries, { name, report, taskIds, counts }) {
  for (const [task, at] of entries) {
    counts.tasks++;
    const owner = claim(taskIds, task.id, name);
    if (owner) report(`${at}.id`, `task id "${task.id}" is already used in ${owner}`);
    checkTask(task, at, report);
    if (task.kind === "number" && task.calc !== undefined) {
      counts.calcs++;
      checkCalc(task, at, report);
    }
  }
}

/**
 * Checks a folder's worth of day files. `files` are { name, text } with `name` the bare file name;
 * they are played in name order, so that is the order checked. Returns the problems as
 * { file, at, message } (`file` is null for folder-wide problems, `at` is a field path or ""), counts,
 * and `taskIds`: every task id seen, mapped to the file that used it first (for checkQuiz).
 */
export function checkDays(files) {
  const problems = [];
  const sorted = [...files].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  if (sorted.length === 0) problems.push({ file: null, at: "", message: "no day files found" });
  const seen = { days: new Map(), tasks: new Map() }; // id -> file
  const counts = { days: sorted.length, tasks: 0, calcs: 0 };

  sorted.forEach(({ name, text }, index) => {
    const report = (at, message) => problems.push({ file: name, at, message });
    const idFromName = checkFileName(name, index, report);
    const day = parseFile(text, validateDay, report);
    if (!day) return; // the checks below assume the shape is right

    if (idFromName && idFromName !== day.id) report("id", `"${day.id}" must match the file name ("${idFromName}")`);
    const dayOwner = claim(seen.days, day.id, name);
    if (dayOwner) report("id", `day id "${day.id}" is already used in ${dayOwner}`);
    checkTasks(tasksOf(day), { name, report, taskIds: seen.tasks, counts });
  });

  return { problems, ...counts, taskIds: seen.tasks };
}

/**
 * Checks a file of tasks that are not a day: its shape with `validate`, then the tasks `tasksOf` lists, as in a day.
 * `taskIds` are the ids used so far; the returned `taskIds` add this file's, for the next file's check.
 */
function checkTaskFile({ name, text }, taskIds, { validate, tasksOf }) {
  const problems = [];
  const report = (at, message) => problems.push({ file: name, at, message });
  const counts = { tasks: 0, calcs: 0 };
  const ids = new Map(taskIds);
  const content = parseFile(text, validate, report);
  if (content) checkTasks(tasksOf(content), { name, report, taskIds: ids, counts });
  return { problems, ...counts, taskIds: ids };
}

/**
 * Checks the onboarding quiz file, content/quiz.json, given as { name, text }: its shape against
 * quiz.schema.json, then its tasks as in a day. `taskIds` are the ids the days use (checkDays returns
 * them), so quiz task ids stay unique across all content. Returns the problems, as checkDays does, counts,
 * and `taskIds` with the quiz's own added (for checkLanding).
 */
export function checkQuiz(file, taskIds) {
  return checkTaskFile(file, taskIds, { validate: validateQuiz, tasksOf: coreTasksOf });
}

/**
 * Checks the landing page's sample task file, content/landing.json, given as { name, text }: its shape
 * against landing.schema.json (one choice task), then the task as in a day. `taskIds` are the ids the days
 * and the quiz use (checkQuiz returns them). Returns the problems, as checkDays does, counts and `taskIds`.
 */
export function checkLanding(file, taskIds) {
  return checkTaskFile(file, taskIds, { validate: validateLanding, tasksOf: (landing) => [[landing.task, "task"]] });
}
