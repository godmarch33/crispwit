// Checks content/days/*.json before every build: schema, file names, unique ids, answer ranges and `calc`.
// Run: npm run content:check            (another folder: node scripts/check-content.mjs path/to/days)
// The app plays days in file-name order, so files are numbered 001-<id>.json, 002-<id>.json, … with no gaps.
// The checks themselves live in scripts/lib/content-check.mjs and are unit-tested there.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkDays } from "./lib/content-check.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.resolve(process.argv[2] ?? path.join(root, "content/days"));

let names;
try {
  names = readdirSync(dir).filter((f) => f.endsWith(".json"));
} catch (e) {
  console.error(`content:check: can't read ${dir}: ${e.message}`);
  process.exit(1);
}

const files = names.map((name) => ({ name, text: readFileSync(path.join(dir, name), "utf8") }));
const { problems, days, tasks, calcs } = checkDays(files);

if (problems.length) {
  const byFile = new Map();
  for (const p of problems) {
    const file = path.relative(process.cwd(), path.join(dir, p.file ?? ".")) || ".";
    byFile.set(file, [...(byFile.get(file) ?? []), p]);
  }
  for (const [file, list] of byFile) {
    console.error(`\n✗ ${file}`);
    for (const p of list) console.error(`  ${p.at ? `${p.at}: ` : ""}${p.message}`);
  }
  const n = problems.length;
  console.error(`\ncontent:check failed: ${n} problem${n === 1 ? "" : "s"} in ${byFile.size} file${byFile.size === 1 ? "" : "s"}`);
  process.exit(1);
}
console.log(`content:check ok: ${days} days, ${tasks} tasks, ${calcs} answers recomputed from calc`);
