import type { ChoiceTask } from "@/lib/types";
import landing from "../../content/landing.json";

// `npm run content:check` validates content/landing.json against content/landing.schema.json before every
// build, so the shape is trusted here. The answer is hand-checked; the US-English editor pass is still due (C5).

/** The one task a visitor can try on the landing page, from content/landing.json. */
export const LANDING_TASK = landing.task as ChoiceTask;
