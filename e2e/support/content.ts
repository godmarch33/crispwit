import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Day } from "@/lib/types";

const DIR = path.join(__dirname, "..", "..", "content", "days");

/** The days in the order the app plays them (file name order), read from content/days like the app does. */
export const DAYS: Day[] = readdirSync(DIR)
  .filter((f) => f.endsWith(".json"))
  .sort()
  .map((f) => JSON.parse(readFileSync(path.join(DIR, f), "utf8")) as Day);
