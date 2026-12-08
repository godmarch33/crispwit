import type { Page } from "@playwright/test";
import type { Progress } from "@/lib/progress";
import type { Task } from "@/lib/types";

/** How the player gets through a task: right on the first try, right after a hint, or wrong and then revealed. */
export type Play = "clean" | "hint" | "miss";

/** A value that is always wrong for `task`: another option, or a number outside the tolerance. */
export function wrongValue(task: Task): number {
  if (task.kind === "number") return task.answer + task.tolerance + 1;
  return task.answer === 0 ? 1 : 0;
}

/** Types the number or picks the option with index `value`, without checking it. */
export async function choose(page: Page, task: Task, value: number) {
  if (task.kind === "number") {
    await page.getByRole("textbox", { name: "Your answer" }).fill(String(value));
  } else {
    const options = task.kind === "choice" ? task.choices : task.steps;
    await page.getByRole("radio", { name: options[value], exact: true }).click();
  }
}

/** Chooses `value` and checks it. */
export async function submit(page: Page, task: Task, value: number) {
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
