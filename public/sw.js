// Crispwit's service worker (task H3, docs/security.md). When a page can't load for lack of a connection, it shows
// the offline page (/offline) in the page's place instead of the browser's error. Nothing else is kept: online,
// every request goes to the network as before.
//
// The offline page is kept with its own styles, scripts and font, so it looks and works the same offline.
// Bump CACHE when the offline page changes: phones fetch it again when the worker's code changes.

const CACHE = "offline-v1";
const OFFLINE_PAGE = "/offline";
/** The build's files the offline page's HTML links: styles, scripts and the font. Their names change with their content. */
const ASSET = /\/_next\/static\/[\w\-./]+\.(?:css|js|woff2)/g;

async function keepOfflinePage() {
  const response = await fetch(OFFLINE_PAGE, { cache: "reload" });
  if (!response.ok) throw new Error(`${OFFLINE_PAGE} answered ${response.status}`);
  const assets = new Set((await response.clone().text()).match(ASSET));
  const cache = await caches.open(CACHE);
  await cache.addAll([...assets]);
  await cache.put(OFFLINE_PAGE, response);
}

async function forgetOldCaches() {
  const names = await caches.keys();
  await Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name)));
}

self.addEventListener("install", (event) => {
  event.waitUntil(keepOfflinePage().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(forgetOldCaches().then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE_PAGE)));
  } else if (request.method === "GET" && new URL(request.url).pathname.startsWith("/_next/static/")) {
    // Built files never change under the same name, so a kept copy is as good as the network's.
    event.respondWith(caches.match(request).then((kept) => kept ?? fetch(request)));
  }
});
