import type { DateKey } from "@/lib/dates";
import type { DayRecord } from "@/lib/progress";

/** Finished days after which an iPhone player is shown how to add Crispwit to the Home Screen: by then it's a habit. */
export const HOME_SCREEN_HINT_AFTER = 3;

/** Apps whose in-app browsers can't add a site to the Home Screen: Facebook, Instagram, TikTok. */
const IN_APP_BROWSER = /FBAN|FBAV|Instagram|musical_ly|BytedanceWebview/;

/** What the page can tell about its browser: Apple's `navigator.standalone` (undefined in other browsers) and the user agent. */
export type HomeScreenBrowser = { standalone: boolean | undefined; userAgent: string };

/**
 * Whether the player can add Crispwit to the Home Screen and hasn't yet. Only browsers on iPhone and iPad have
 * `navigator.standalone`, and it is false outside a Home Screen app. Apps' in-app browsers have it too but can't
 * add to the Home Screen; they leave "Safari" out of the user agent or name the app in it.
 */
export function canAddToHomeScreen({ standalone, userAgent }: HomeScreenBrowser): boolean {
  return standalone === false && userAgent.includes("Safari/") && !IN_APP_BROWSER.test(userAgent);
}

/** How many of the played days were finished. */
export function finishedDays(days: Record<DateKey, Pick<DayRecord, "doneAt">>): number {
  return Object.values(days).filter((record) => record.doneAt).length;
}

/** Whether Today shows how to add Crispwit to the Home Screen: the phone can, three days are done and the hint wasn't closed. */
export function showsHomeScreenHint({ canAdd, finished, dismissed }: { canAdd: boolean; finished: number; dismissed: boolean }): boolean {
  return canAdd && !dismissed && finished >= HOME_SCREEN_HINT_AFTER;
}
