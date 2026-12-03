// The after-film app, offline. The page tells this worker which files it uses; they are saved on
// the phone. Online, the network always wins (so an updated site shows at once); with no network,
// the saved copy is used. Only this site's own files are touched.
const CACHE = "404-app-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("message", (event) => {
  const list = event.data && event.data.cache;
  if (!Array.isArray(list)) return;
  event.waitUntil(caches.open(CACHE).then((cache) => Promise.all(list.map((url) => cache.add(url).catch(() => {})))));
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy)));
        }
        return response;
      })
      .catch(() => caches.match(request, { ignoreSearch: request.mode === "navigate" }).then((saved) => saved || Response.error())),
  );
});
