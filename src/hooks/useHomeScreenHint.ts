import { useSyncExternalStore } from "react";
import { canAddToHomeScreen, finishedDays, showsHomeScreenHint } from "@/lib/home-screen";
import type { Progress } from "@/lib/progress";

/** Name of the localStorage item that remembers the hint was closed on this device (public, not a secret). */
const DISMISSED_ITEM = "crispwit:home-screen-hint:dismissed";

/** Safari's navigator: `standalone` exists only in browsers on iPhone and iPad. */
type AppleNavigator = Navigator & { standalone?: boolean };

/** The browser can't change while the page is open, so there is nothing to subscribe to. */
const noSubscription = () => () => {};
const listeners = new Set<() => void>();
/** Closing still holds for this visit when storage is blocked (private mode, embedded view). */
let dismissedInMemory = false;

function canAdd(): boolean {
  const { standalone, userAgent } = navigator as AppleNavigator;
  return canAddToHomeScreen({ standalone, userAgent });
}

function isDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISSED_ITEM) !== null;
  } catch {
    return dismissedInMemory;
  }
}

function dismiss() {
  try {
    localStorage.setItem(DISMISSED_ITEM, "1");
  } catch {
    dismissedInMemory = true;
  }
  listeners.forEach((listener) => listener());
}

function subscribeDismissed(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** The Home Screen hint as Today sees it. */
export type HomeScreenHintState = {
  /** Whether Today shows how to add Crispwit to the Home Screen. */
  visible: boolean;
  /** Closes the hint for good on this device. */
  dismiss: () => void;
};

/** The Home Screen hint for `progress`. Hidden on the server and during hydration, since only the browser knows what it is. */
export function useHomeScreenHint(progress: Progress | null): HomeScreenHintState {
  const addable = useSyncExternalStore(noSubscription, canAdd, () => false);
  const dismissed = useSyncExternalStore(subscribeDismissed, isDismissed, () => true);
  const visible = !!progress && showsHomeScreenHint({ canAdd: addable, finished: finishedDays(progress.days), dismissed });
  return { visible, dismiss };
}
