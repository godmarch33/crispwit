import type { Task } from "./types";

/** Letters that label the options of choice and pick-all tasks, in order. */
export const OPTION_KEYS = "ABCDEF";

/** One line of a revealed answer: an optional mark (a letter, or a number in a circle) and the text. */
export type AnswerLine = { key: string | null; round: boolean; text: string };

const line = (text: string, key: string | null = null, round = false): AnswerLine => ({ key, round, text });

/** The right answer of `task`, written the way its options look: shown when the player missed it. */
export function answerLines(task: Task): AnswerLine[] {
  switch (task.kind) {
    case "number":
      return [line(`${task.prefix ?? ""}${task.answer.toLocaleString("en-US")} ${task.suffix ?? ""}`.trim())];
    case "choice":
      return [line(task.choices[task.answer], OPTION_KEYS[task.answer])];
    case "spot":
      return [line(task.steps[task.answer], String(task.answer + 1), true)];
    case "order":
      return task.answer.map((item, place) => line(task.items[item], String(place + 1), true));
    case "multi":
      return task.answer.map((choice) => line(task.choices[choice], OPTION_KEYS[choice]));
    case "sort":
      return task.items.map((item, i) => line(`${item} → ${task.groups[task.answer[i]]}`));
    case "match":
      return task.left.map((item, i) => line(`${item} → ${task.right[task.answer[i]]}`));
  }
}
