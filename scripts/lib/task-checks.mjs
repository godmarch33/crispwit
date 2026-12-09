// Checks of one task that JSON Schema can't express: answers that point at real options, orders and
// pairs that use every item once, charts whose axis and groups fit their values. The shape is already valid.

const isWhole = (list, n) => list.length === n && new Set(list).size === n && list.every((i) => i < n);
const range = (n) => `0–${n - 1}`;

function outOfRange(index, options, what) {
  return `${index} is out of range: ${options.length} ${what}, so ${range(options.length)} (counting from 0)`;
}

function checkPickOne(options, what) {
  return (task, at, report) => {
    if (task.answer >= options(task).length) report(`${at}.answer`, outOfRange(task.answer, options(task), what));
  };
}

function checkPickAll(task, at, report) {
  const wrong = task.answer.find((i) => i >= task.choices.length);
  if (wrong !== undefined) return report(`${at}.answer`, outOfRange(wrong, task.choices, "choices"));
  if (task.answer.some((v, i) => i > 0 && v < task.answer[i - 1]))
    report(`${at}.answer`, "list the right choices in ascending order, e.g. [0, 2]");
}

function checkOrder(task, at, report) {
  const n = task.items.length;
  if (!isWhole(task.answer, n)) report(`${at}.answer`, `must list each of the ${n} items once, from first to last (${range(n)} in some order)`);
}

function checkSort(task, at, report) {
  const n = task.items.length;
  if (task.answer.length !== n) report(`${at}.answer`, `must give a group (0 or 1) for each of the ${n} items, has ${task.answer.length}`);
}

function checkMatch(task, at, report) {
  const n = task.left.length;
  if (task.right.length !== n) report(`${at}.right`, `must have as many items as left (${n}), has ${task.right.length}`);
  if (!isWhole(task.answer, n))
    report(`${at}.answer`, `must pair each of the ${n} left items with a different right item (${range(n)} in some order)`);
}

/** Answer checks by task kind; number answers are checked by `calc` instead. */
const ANSWER_CHECKS = {
  choice: checkPickOne((t) => t.choices, "choices"),
  spot: checkPickOne((t) => t.steps, "steps"),
  number: () => {},
  multi: checkPickAll,
  order: checkOrder,
  sort: checkSort,
  match: checkMatch,
};

function checkAxis(values, visual, at, report) {
  const lowest = Math.min(...values.map((v) => v.value));
  if ((visual.from ?? 0) >= lowest) report(`${at}.from`, `must be below every value; the lowest is ${lowest}`);
}

/** Visual checks by visual kind. */
const VISUAL_CHECKS = {
  bars: (visual, at, report) => checkAxis(visual.bars, visual, at, report),
  line: (visual, at, report) => checkAxis(visual.points, visual, at, report),
  dots: (visual, at, report) => {
    const filled = visual.groups.reduce((sum, g) => sum + g.count, 0);
    if (filled > visual.total) report(`${at}.groups`, `${filled} dots in groups, but the grid has ${visual.total}`);
  },
};

/**
 * Checks one task whose shape already matches the schema. `at` is its field path, e.g. "tasks[0]";
 * `report(at, message)` records each problem.
 */
export function checkTask(task, at, report) {
  ANSWER_CHECKS[task.kind](task, at, report);
  if (task.visual) VISUAL_CHECKS[task.visual.kind](task.visual, `${at}.visual`, report);
}
