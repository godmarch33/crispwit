// Checks content/days/*.json before every build: schema, file names, unique ids, answer ranges and `calc`.
// Run: npm run content:check            (another folder: node scripts/check-content.mjs path/to/days)
// The app plays days in file-name order, so files are numbered 001-<id>.json, 002-<id>.json, … with no gaps.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Ajv from "ajv";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.resolve(process.argv[2] ?? path.join(root, "content/days"));
const schema = JSON.parse(readFileSync(path.join(root, "content/day.schema.json"), "utf8"));
const validate = new Ajv({ allErrors: true, discriminator: true, verbose: true }).compile(schema);

const FILE_NAME = /^(\d{3})-([a-z0-9-]+)\.json$/;
const problems = new Map(); // file -> messages
const report = (file, where, msg) => {
  if (!problems.has(file)) problems.set(file, []);
  problems.get(file).push(where ? `${where}: ${msg}` : msg);
};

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

/** Safe arithmetic for `calc`: numbers, + - * / ^ (or **), parentheses and a few functions. No eval. */
const FUNCS = {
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

function evaluate(expr) {
  const tokens = [];
  const re = /\s*(?:(\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?|\.\d+)|([a-z][a-z0-9]*)|(\*\*|[-+*/^(),]))/giy;
  for (let m; re.lastIndex < expr.length; ) {
    const at = re.lastIndex;
    if (!(m = re.exec(expr))) {
      if (/^\s*$/.test(expr.slice(at))) break;
      throw new Error(`unexpected "${expr.slice(at).trim()[0]}" at position ${at + 1}`);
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
  const value = sum();
  if (i < tokens.length) throw new Error(`unexpected "${tokens[i].op ?? tokens[i].name ?? tokens[i].num}"`);
  if (!Number.isFinite(value)) throw new Error(`result is not a finite number (${value})`);
  return value;
}

// ---- Check every file ----

let files;
try {
  files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
} catch (e) {
  console.error(`content:check: can't read ${dir}: ${e.message}`);
  process.exit(1);
}
const rel = (f) => path.relative(process.cwd(), path.join(dir, f));
if (files.length === 0) report(rel("."), "", "no day files found");

const dayIds = new Map(); // id -> file
const taskIds = new Map(); // id -> file
let taskCount = 0;
let calcCount = 0;

files.forEach((file, index) => {
  const name = rel(file);
  const m = FILE_NAME.exec(file);
  if (!m) report(name, "", `file name must look like 001-day-id.json (3-digit number, then the day id)`);
  else if (Number(m[1]) !== index + 1)
    report(name, "", `expected number ${String(index + 1).padStart(3, "0")}: days are numbered 001, 002, … with no gaps or repeats`);

  let day;
  try {
    day = JSON.parse(readFileSync(path.join(dir, file), "utf8"));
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
  for (const [task, where] of all) {
    taskCount++;
    if (taskIds.has(task.id)) report(name, `${where}.id`, `task id "${task.id}" is already used in ${taskIds.get(task.id)}`);
    taskIds.set(task.id, name);

    const options = task.kind === "choice" ? task.choices : task.kind === "spot" ? task.steps : null;
    if (options && task.answer >= options.length) {
      const what = task.kind === "choice" ? "choices" : "steps";
      report(name, `${where}.answer`, `${task.answer} is out of range: ${options.length} ${what}, so 0–${options.length - 1} (counting from 0)`);
    }

    if (task.kind === "number" && task.calc !== undefined) {
      calcCount++;
      let value;
      try {
        value = evaluate(task.calc);
      } catch (e) {
        report(name, `${where}.calc`, `can't compute ${JSON.stringify(task.calc)}: ${e.message}`);
        continue;
      }
      const slack = 1e-9 * Math.max(1, Math.abs(task.answer)); // float noise, e.g. 0.1 + 0.2
      if (Math.abs(value - task.answer) > task.tolerance + slack)
        report(name, `${where}.calc`, `${JSON.stringify(task.calc)} = ${+value.toPrecision(12)}, but answer is ${task.answer} with tolerance ${task.tolerance}`);
    }
  }
});

if (problems.size) {
  let count = 0;
  for (const [file, msgs] of problems) {
    console.error(`\n✗ ${file}`);
    for (const msg of msgs) console.error(`  ${msg}`);
    count += msgs.length;
  }
  console.error(`\ncontent:check failed: ${count} problem${count === 1 ? "" : "s"} in ${problems.size} file${problems.size === 1 ? "" : "s"}`);
  process.exit(1);
}
console.log(`content:check ok: ${files.length} days, ${taskCount} tasks, ${calcCount} answers recomputed from calc`);
