export type Topic = "probability" | "money" | "data" | "ai" | "decisions";

type TaskBase = {
  id: string;
  prompt: string;
  /** Three hints, from a nudge to almost the answer. */
  hints: [string, string, string];
  explanation: string;
};

export type ChoiceTask = TaskBase & { kind: "choice"; choices: string[]; answer: number };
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

export type Task = ChoiceTask | NumberTask | SpotTask;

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
