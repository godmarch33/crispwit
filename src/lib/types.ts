/** Content topics; days rotate through them. */
export type Topic = "probability" | "money" | "data" | "ai" | "decisions";

/** Fields every task has. */
export type TaskBase = {
  id: string;
  /** Three hints, from a nudge to almost the answer. */
  hints: [string, string, string];
  explanation: string;
};

/** One labeled value of a chart: a bar, or a point on a line. */
export type ChartValue = { label: string; value: number };

/** How a chart writes its values, e.g. "$1,200" or "40%", and where its value axis starts. */
type ChartScale = {
  /** Value at the bottom of the axis; 0 unless the chart is meant to mislead. Below every value. */
  from?: number;
  prefix?: string;
  suffix?: string;
};

/** Bars side by side, one per value. */
export type BarChart = ChartScale & { kind: "bars"; title: string; bars: ChartValue[] };
/** Values in order (usually over time), joined by a line. */
export type LineChart = ChartScale & { kind: "line"; title: string; points: ChartValue[] };
/** An icon array: `total` dots in rows of ten; each group fills the next `count` dots, the rest stay empty. */
export type DotGrid = { kind: "dots"; title: string; total: number; groups: { label: string; count: number }[] };

/** A picture shown with the question for the player to read the answer from. */
export type Visual = BarChart | LineChart | DotGrid;

/** Fields of a core task: the question, and optionally a chart that goes with it. */
type Question = TaskBase & { prompt: string; visual?: Visual };

/** Pick one of the `choices`; `answer` is the index of the right one. */
export type ChoiceTask = Question & { kind: "choice"; choices: string[]; answer: number };
/** Type a number; anything within `tolerance` of `answer` counts. */
export type NumberTask = Question & {
  kind: "number";
  answer: number;
  /** Accepted absolute difference from `answer`. */
  tolerance: number;
  /** Arithmetic that produces `answer`; `npm run content:check` recomputes it. Not used by the app. */
  calc?: string;
  prefix?: string;
  suffix?: string;
};
/** Put the `items` in order; `answer` lists the item indexes from first to last. */
export type OrderTask = Question & { kind: "order"; items: string[]; answer: number[] };
/** Pick every choice that fits; `answer` lists the right indexes in ascending order. */
export type MultiTask = Question & { kind: "multi"; choices: string[]; answer: number[] };
/** Put each of the `items` in one of two `groups`; `answer` gives each item's group, 0 or 1. */
export type SortTask = Question & { kind: "sort"; groups: [string, string]; items: string[]; answer: number[] };
/** Pair each `left` item with one `right` item; `answer` gives, for each left item, the index of its right one. */
export type MatchTask = Question & { kind: "match"; left: string[]; right: string[]; answer: number[] };
/** "Spot the AI mistake": the user taps the step that is wrong. */
export type SpotTask = TaskBase & { kind: "spot"; intro: string; steps: string[]; answer: number };

/** One of the three tasks of a day. */
export type CoreTask = ChoiceTask | NumberTask | OrderTask | MultiTask | SortTask | MatchTask;
/** Any task the player can be given. */
export type Task = CoreTask | SpotTask;
/** Tasks whose answer has several parts, checked part by part. */
export type MultiPartTask = OrderTask | MultiTask | SortTask | MatchTask;

/**
 * A checkable answer: the picked option or step, or the typed number, for single answers;
 * a list of indexes for multi-part ones, in the same shape as the task's `answer`.
 */
export type Answer = number | number[];

/** One day of content, loaded from content/days/NNN-<id>.json. */
export type Day = {
  id: string;
  topic: Topic;
  title: string;
  /** The 60-second idea shown before the tasks. */
  idea: string[];
  tasks: [CoreTask, CoreTask, CoreTask];
  star: SpotTask;
};

/** solved = right with no hints; hinted = right after a hint; missed = out of tries or revealed. */
export type Outcome = "solved" | "hinted" | "missed";

/** Day colour on the week strip and share card. */
export type DayState = "star" | "win" | "hint";
