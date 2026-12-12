"use client";

import { useEffect } from "react";

/**
 * Registers the service worker (public/sw.js) that shows the offline page when a page can't load. Production only:
 * in development a cached offline page would get in the way. If registering fails, the site works as it did without it.
 */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
