import type { Page } from "@playwright/test";
import type { Progress } from "@/lib/progress";
import type { Answer, Task } from "@/lib/types";

/** How the player gets through a task: right on the first try, right after a hint, or wrong and then revealed. */
export type Play = "clean" | "hint" | "miss";

/** `list` with its first two values swapped: a wrong order or a wrong set of pairs. */
const swapFirstTwo = ([a, b, ...rest]: number[]) => [b, a, ...rest];

/**
 * A value that is always wrong for `task`: another option, a number outside the tolerance, two items
 * swapped, the first item in the other group, or one right choice too few (or one too many).
 */
export function wrongValue(task: Task): Answer {
  switch (task.kind) {
    case "number":
      return task.answer + task.tolerance + 1;
    case "choice":
    case "spot":
      return task.answer === 0 ? 1 : 0;
    case "order":
    case "match":
      return swapFirstTwo(task.answer);
    case "sort":
      return [1 - task.answer[0], ...task.answer.slice(1)];
    case "multi":
      if (!task.answer.includes(0)) return [0, ...task.answer];
      return task.answer.length > 1 ? task.answer.slice(1) : [0, 1];
  }
}

/** In the card of `item` (a sort or match task), picks the pill `option`. */
async function pickPill(page: Page, item: string, option: string) {
  await page.getByRole("radiogroup", { name: item, exact: true }).getByRole("radio", { name: option, exact: true }).click();
}

/** Enters `value` the way the player would, starting from a fresh task, without checking it. */
export async function choose(page: Page, task: Task, value: Answer) {
  const list = value as number[];
  switch (task.kind) {
    case "number":
      return page.getByRole("textbox", { name: "Your answer" }).fill(String(value));
    case "choice":
    case "spot": {
      const options = task.kind === "choice" ? task.choices : task.steps;
      return page.getByRole("radio", { name: options[value as number], exact: true }).click();
    }
    case "order":
      for (const item of list) await page.getByRole("button", { name: task.items[item], exact: true }).click();
      return;
    case "multi":
      for (const choice of list) await page.getByRole("checkbox", { name: task.choices[choice], exact: true }).click();
      return;
    case "sort":
      for (const [i, group] of list.entries()) await pickPill(page, task.items[i], task.groups[group]);
      return;
    case "match":
      for (const [i, partner] of list.entries()) await pickPill(page, task.left[i], task.right[partner]);
      return;
  }
}

/** Chooses `value` and checks it. */
export async function submit(page: Page, task: Task, value: Answer) {
  await choose(page, task, value);
  await page.getByRole("button", { name: "Check" }).click();
}

/** Plays the task on screen the way `play` says and leaves the answer sheet open. */
export async function playTask(page: Page, task: Task, play: Play) {
  if (play === "hint") await page.getByRole("button", { name: "Get a hint" }).click();
  if (play === "miss") {
    await submit(page, task, wrongValue(task));
    await page.getByRole("button", { name: "Show answer" }).click();
    return;
  }
  await submit(page, task, task.answer);
}

/** Saves `progress` in the browser before the next navigation, the way the app stores it. */
export async function seedProgress(page: Page, progress: Progress) {
  await page.addInitScript((value) => {
    if (!localStorage.getItem("crispwit:progress:v1")) localStorage.setItem("crispwit:progress:v1", value);
  }, JSON.stringify(progress));
}
