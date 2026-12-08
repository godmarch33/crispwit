// Content checks behind `npm run content:check`, free of file-system access so they can be unit-tested.
// checkDays() takes the day files as { name, text } and returns every problem found.
import { readFileSync } from "node:fs";
import Ajv from "ajv";
import { evaluate } from "./calc.mjs";
import { fieldPath, schemaMessage } from "./schema-messages.mjs";

/** The JSON Schema of a day file, content/day.schema.json. */
export const schema = JSON.parse(readFileSync(new URL("../../content/day.schema.json", import.meta.url), "utf8"));
const validate = new Ajv({ allErrors: true, discriminator: true, verbose: true }).compile(schema);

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

/** Parses and validates one file. Returns the day, or null when its shape is wrong. */
function parseDay(text, report) {
  let day;
  try {
    day = JSON.parse(text);
  } catch (e) {
    report("", `not valid JSON: ${e.message}`);
    return null;
  }
  if (validate(day)) return day;
  for (const e of validate.errors) report(fieldPath(e.instancePath), schemaMessage(e, schema.definitions));
  return null;
}

/** Records that `file` uses `id`. Returns the file that used it first, if any. */
function claim(seen, id, file) {
  const first = seen.get(id);
  if (!first) seen.set(id, file);
  return first;
}

function checkAnswerRange(task, at, report) {
  const options = task.kind === "choice" ? task.choices : task.kind === "spot" ? task.steps : null;
  if (!options || task.answer < options.length) return;
  const what = task.kind === "choice" ? "choices" : "steps";
  report(`${at}.answer`, `${task.answer} is out of range: ${options.length} ${what}, so 0–${options.length - 1} (counting from 0)`);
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

/** The 3 tasks and the bonus with their field paths. */
const tasksOf = (day) => [...day.tasks.map((t, n) => [t, `tasks[${n}]`]), [day.star, "star"]];

/**
 * Checks a folder's worth of day files. `files` are { name, text } with `name` the bare file name;
 * they are played in name order, so that is the order checked. Returns the problems as
 * { file, at, message } (`file` is null for folder-wide problems, `at` is a field path or "") and counts.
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
    const day = parseDay(text, report);
    if (!day) return; // the checks below assume the shape is right

    if (idFromName && idFromName !== day.id) report("id", `"${day.id}" must match the file name ("${idFromName}")`);
    const dayOwner = claim(seen.days, day.id, name);
    if (dayOwner) report("id", `day id "${day.id}" is already used in ${dayOwner}`);
    for (const [task, at] of tasksOf(day)) {
      counts.tasks++;
      const taskOwner = claim(seen.tasks, task.id, name);
      if (taskOwner) report(`${at}.id`, `task id "${task.id}" is already used in ${taskOwner}`);
      checkAnswerRange(task, at, report);
      if (task.kind === "number" && task.calc !== undefined) {
        counts.calcs++;
        checkCalc(task, at, report);
      }
    }
  });

  return { problems, ...counts };
}
