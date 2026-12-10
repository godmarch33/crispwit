import { useSyncExternalStore } from "react";

/** Whether a browser has a share sheet never changes while the page is open, so there is nothing to subscribe to. */
const subscribe = () => () => {};

/** Whether the browser can open the system share sheet (navigator.share). False on the server and during hydration. */
export function useCanShare(): boolean {
  return useSyncExternalStore(subscribe, () => typeof navigator.share === "function", () => false);
}
