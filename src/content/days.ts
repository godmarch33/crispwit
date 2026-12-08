import type { Day, Topic } from "@/lib/types";

export const TOPIC_LABEL: Record<Topic, string> = {
  probability: "Probability & Risk",
  money: "Money Math",
  data: "Data & Charts",
  ai: "AI Literacy",
  decisions: "Decisions & Biases",
};

/**
 * Days live in content/days/NNN-<id>.json, one file per day, and play in file-name order.
 * `npm run content:check` validates them against content/day.schema.json before every build,
 * so the shape is trusted here. Every answer is hand-checked; the US-English editor pass is still due (C5).
 */
const files = import.meta.glob<Day>("/content/days/*.json", { eager: true, import: "default" });
export const DAYS: Day[] = Object.keys(files)
  .sort()
  .map((key) => files[key]);
