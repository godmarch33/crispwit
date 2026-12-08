// Content checks behind `npm run content:check`, kept free of file-system access so they can be unit-tested.
// checkDays() takes the day files as { name, text } and returns every problem found; evaluate() computes `calc`.
import { readFileSync } from "node:fs";
import Ajv from "ajv";

export const schema = JSON.parse(readFileSync(new URL("../../content/day.schema.json", import.meta.url), "utf8"));
const validate = new Ajv({ allErrors: true, discriminator: true, verbose: true }).compile(schema);

const FILE_NAME = /^(\d{3})-([a-z0-9-]+)\.json$/;

/** "/tasks/1/hints" -> "tasks[1].hints" */
const pointer = (p) =>
  p
    .split("/")
    .slice(1)
    .map((s) => (/^\d+$/.test(s) ? `[${s}]` : `.${s}`))
    .join("")
    .replace(/^\./, "");

const kindsOf = (oneOf) => oneOf.map((s) => schema.definitions[s.$ref.split("/").pop()].properties.kind.const);

function schemaMessage(e) {
  const s = e.parentSchema ?? {};
  switch (e.keyword) {
    case "required":
      return `missing field "${e.params.missingProperty}"`;
    case "additionalProperties":
      return `unknown field "${e.params.additionalProperty}"`;
    case "enum":
      return `${JSON.stringify(e.data)} is not allowed; use one of: ${e.params.allowedValues.join(", ")}`;
    case "const":
      return `must be ${JSON.stringify(e.params.allowedValue)}, got ${JSON.stringify(e.data)}`;
    case "discriminator":
      return `kind ${JSON.stringify(e.data?.kind)} is not allowed here; use one of: ${kindsOf(s.oneOf).join(", ")}`;
    case "minItems":
    case "maxItems":
      return s.minItems === s.maxItems
        ? `must have exactly ${s.minItems} items, has ${e.data.length}`
        : `must have ${s.minItems}–${s.maxItems} items, has ${e.data.length}`;
    case "pattern":
      return e.schema === "\\S" ? "must not be blank" : `${JSON.stringify(e.data)} must be lowercase words joined by hyphens`;
    case "minimum":
      return `must be ${e.params.limit} or more, got ${e.data}`;
    case "type":
      return `must be ${e.params.type === "integer" ? "a whole number" : `a ${e.params.type}`}, got ${JSON.stringify(e.data)}`;
    default:
      return e.message;
  }
}

/** Functions allowed in `calc`. */
export const FUNCS = {
  round: (x, digits = 0) => Math.round(x * 10 ** digits) / 10 ** digits,
  floor: Math.floor,
  ceil: Math.ceil,
  abs: Math.abs,
  sqrt: Math.sqrt,
  ln: Math.log,
  log10: Math.log10,
  exp: Math.exp,
  min: Math.min,
  max: Math.max,
};

/**
 * Safe arithmetic for `calc`: numbers (10_000 and 1e3 allowed), + - * / ^ (or **), parentheses and FUNCS.
 * No eval. Throws an Error with a readable message when the expression is malformed or not finite.
 */
export function evaluate(expr) {
  const tokens = [];
  const re = /\s*(?:(\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?|\.\d+)|([a-z][a-z0-9]*)|(\*\*|[-+*/^(),]))/giy;
  for (let m; re.lastIndex < expr.length; ) {
    const at = re.lastIndex;
    if (!(m = re.exec(expr))) {
      const rest = expr.slice(at).trimStart();
      if (rest === "") break;
      throw new Error(`unexpected "${rest[0]}" at position ${expr.length - rest.length + 1}`);
    }
    if (m[1]) tokens.push({ num: Number(m[1].replaceAll("_", "")) });
    else if (m[2]) tokens.push({ name: m[2] });
    else tokens.push({ op: m[3] === "**" ? "^" : m[3] });
  }
  let i = 0;
  const peek = () => tokens[i]?.op;
  const expect = (op) => {
    if (peek() !== op) throw new Error(`expected "${op}"`);
    i++;
  };
  const sum = () => {
    let v = product();
    while (peek() === "+" || peek() === "-") v = tokens[i++].op === "+" ? v + product() : v - product();
    return v;
  };
  const product = () => {
    let v = unary();
    while (peek() === "*" || peek() === "/") v = tokens[i++].op === "*" ? v * unary() : v / unary();
    return v;
  };
  const unary = () => {
    if (peek() === "-" || peek() === "+") return tokens[i++].op === "-" ? -unary() : unary();
    const base = primary();
    if (peek() !== "^") return base;
    i++;
    return base ** unary(); // right-associative, and -2^2 = -4 as in math
  };
  const primary = () => {
    const t = tokens[i++];
    if (!t) throw new Error("ends too early");
    if ("num" in t) return t.num;
    if (t.op === "(") {
      const v = sum();
      expect(")");
      return v;
    }
    if (t.name) {
      const fn = FUNCS[t.name.toLowerCase()];
      if (!fn) throw new Error(`unknown function "${t.name}"; use ${Object.keys(FUNCS).join(", ")}`);
      expect("(");
      const args = [sum()];
      while (peek() === ",") {
        i++;
        args.push(sum());
      }
      expect(")");
      return fn(...args);
    }
    throw new Error(`unexpected "${t.op}"`);
  };
  if (tokens.length === 0) throw new Error("is empty");
  const value = sum();
  if (i < tokens.length) throw new Error(`unexpected "${tokens[i].op ?? tokens[i].name ?? tokens[i].num}"`);
  if (!Number.isFinite(value)) throw new Error(`result is not a finite number (${value})`);
  return value;
}

/**
 * Checks a folder's worth of day files. `files` are { name, text } with `name` the bare file name;
 * they are played in name order, so that is the order checked. Returns the problems as
 * { file, at, message } (`file` is null for folder-wide problems, `at` is a field path or "") and counts.
 */
export function checkDays(files) {
  const problems = [];
  const report = (file, at, message) => problems.push({ file, at, message });
  const sorted = [...files].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  if (sorted.length === 0) report(null, "", "no day files found");

  const dayIds = new Map(); // id -> file
  const taskIds = new Map(); // id -> file
  let tasks = 0;
  let calcs = 0;

  sorted.forEach(({ name, text }, index) => {
    const m = FILE_NAME.exec(name);
    if (!m) report(name, "", "file name must look like 001-day-id.json (3-digit number, then the day id)");
    else if (Number(m[1]) !== index + 1)
      report(name, "", `expected number ${String(index + 1).padStart(3, "0")}: days are numbered 001, 002, … with no gaps or repeats`);

    let day;
    try {
      day = JSON.parse(text);
    } catch (e) {
      return report(name, "", `not valid JSON: ${e.message}`);
    }
    if (!validate(day)) {
      for (const e of validate.errors) report(name, pointer(e.instancePath), schemaMessage(e));
      return; // the checks below assume the shape is right
    }

    if (m && m[2] !== day.id) report(name, "id", `"${day.id}" must match the file name ("${m[2]}")`);
    if (dayIds.has(day.id)) report(name, "id", `day id "${day.id}" is already used in ${dayIds.get(day.id)}`);
    dayIds.set(day.id, name);

    const all = [...day.tasks.map((t, n) => [t, `tasks[${n}]`]), [day.star, "star"]];
    for (const [task, at] of all) {
      tasks++;
      if (taskIds.has(task.id)) report(name, `${at}.id`, `task id "${task.id}" is already used in ${taskIds.get(task.id)}`);
      taskIds.set(task.id, name);

      const options = task.kind === "choice" ? task.choices : task.kind === "spot" ? task.steps : null;
      if (options && task.answer >= options.length) {
        const what = task.kind === "choice" ? "choices" : "steps";
        report(name, `${at}.answer`, `${task.answer} is out of range: ${options.length} ${what}, so 0–${options.length - 1} (counting from 0)`);
      }

      if (task.kind === "number" && task.calc !== undefined) {
        calcs++;
        let value;
        try {
          value = evaluate(task.calc);
        } catch (e) {
          report(name, `${at}.calc`, `can't compute ${JSON.stringify(task.calc)}: ${e.message}`);
          continue;
        }
        const slack = 1e-9 * Math.max(1, Math.abs(task.answer)); // float noise, e.g. 0.1 + 0.2
        if (Math.abs(value - task.answer) > task.tolerance + slack)
          report(name, `${at}.calc`, `${JSON.stringify(task.calc)} = ${+value.toPrecision(12)}, but answer is ${task.answer} with tolerance ${task.tolerance}`);
      }
    }
  });

  return { problems, days: sorted.length, tasks, calcs };
}
