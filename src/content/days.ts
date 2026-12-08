import type { Day, Topic } from "@/lib/types";

/** Display names of the topics. */
export const TOPIC_LABEL: Record<Topic, string> = {
  probability: "Probability & Risk",
  money: "Money Math",
  data: "Data & Charts",
  ai: "AI Literacy",
  decisions: "Decisions & Biases",
};

// `npm run content:check` validates the files against content/day.schema.json before every build,
// so the shape is trusted here. Every answer is hand-checked; the US-English editor pass is still due (C5).
const files = import.meta.glob<Day>("/content/days/*.json", { eager: true, import: "default" });

/** Every day of content, in play order: content/days/NNN-<id>.json sorted by file name. */
export const DAYS: Day[] = Object.keys(files)
  .sort()
  .map((key) => files[key]);
