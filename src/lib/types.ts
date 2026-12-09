/** Content topics; days rotate through them. */
export type Topic = "probability" | "money" | "data" | "ai" | "decisions";

/** Fields every task has. */
export type TaskBase = {
  id: string;
  prompt: string;
  /** Three hints, from a nudge to almost the answer. */
  hints: [string, string, string];
  explanation: string;
};

/** Pick one of the `choices`; `answer` is the index of the right one. */
export type ChoiceTask = TaskBase & { kind: "choice"; choices: string[]; answer: number };
/** Type a number; anything within `tolerance` of `answer` counts. */
export type NumberTask = TaskBase & {
  kind: "number";
  answer: number;
  /** Accepted absolute difference from `answer`. */
  tolerance: number;
  /** Arithmetic that produces `answer`; `npm run content:check` recomputes it. Not used by the app. */
  calc?: string;
  prefix?: string;
  suffix?: string;
};
/** "Spot the AI mistake": the user taps the step that is wrong. */
export type SpotTask = Omit<TaskBase, "prompt"> & { kind: "spot"; intro: string; steps: string[]; answer: number };

/** Any task the player can be given. */
export type Task = ChoiceTask | NumberTask | SpotTask;

/** A checkable answer: the picked option or step, or the typed number. */
export type Answer = number;

/** One day of content, loaded from content/days/NNN-<id>.json. */
export type Day = {
  id: string;
  topic: Topic;
  title: string;
  /** The 60-second idea shown before the tasks. */
  idea: string[];
  tasks: [Task, Task, Task];
  star: Task;
};

/** solved = right with no hints; hinted = right after a hint; missed = out of tries or revealed. */
export type Outcome = "solved" | "hinted" | "missed";

/** Day colour on the week strip and share card. */
export type DayState = "star" | "win" | "hint";
