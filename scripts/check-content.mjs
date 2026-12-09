// Checks the content before every build: content/days/*.json, content/quiz.json and content/landing.json —
// schema, file names, unique ids, answer ranges and `calc`.
// Run: npm run content:check            (another content folder: node scripts/check-content.mjs path/to/content)
// The app plays days in file-name order, so files are numbered 001-<id>.json, 002-<id>.json, … with no gaps.
// The checks themselves live in scripts/lib/content-check.mjs and are unit-tested there.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { checkDays, checkLanding, checkQuiz } from "./lib/content-check.mjs";

const root = path.resolve(import.meta.dirname, "..");
const contentDir = path.resolve(process.argv[2] ?? path.join(root, "content"));
const daysDir = path.join(contentDir, "days");
const QUIZ = "quiz.json";
const LANDING = "landing.json";

const fail = (message) => {
  console.error(`content:check: ${message}`);
  process.exit(1);
};
const read = (file) => {
  try {
    return readFileSync(file, "utf8");
  } catch (e) {
    return fail(`can't read ${file}: ${e.message}`);
  }
};

let names;
try {
  names = readdirSync(daysDir).filter((f) => f.endsWith(".json"));
} catch (e) {
  fail(`can't read ${daysDir}: ${e.message}`);
}

const days = checkDays(names.map((name) => ({ name, text: read(path.join(daysDir, name)) })));
const quiz = checkQuiz({ name: QUIZ, text: read(path.join(contentDir, QUIZ)) }, days.taskIds);
const landing = checkLanding({ name: LANDING, text: read(path.join(contentDir, LANDING)) }, quiz.taskIds);
const located = (dir) => (p) => ({ ...p, file: path.relative(process.cwd(), path.join(dir, p.file ?? ".")) || "." });
const problems = [...days.problems.map(located(daysDir)), ...[...quiz.problems, ...landing.problems].map(located(contentDir))];

if (problems.length) {
  const byFile = new Map();
  for (const p of problems) byFile.set(p.file, [...(byFile.get(p.file) ?? []), p]);
  for (const [file, list] of byFile) {
    console.error(`\n✗ ${file}`);
    for (const p of list) console.error(`  ${p.at ? `${p.at}: ` : ""}${p.message}`);
  }
  const n = problems.length;
  console.error(`\ncontent:check failed: ${n} problem${n === 1 ? "" : "s"} in ${byFile.size} file${byFile.size === 1 ? "" : "s"}`);
  process.exit(1);
}
const calcs = days.calcs + quiz.calcs + landing.calcs;
console.log(
  `content:check ok: ${days.days} days, ${days.tasks} tasks, ${quiz.tasks} quiz tasks, ${landing.tasks} landing task, ${calcs} answers recomputed from calc`,
);
