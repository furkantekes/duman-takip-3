/* Yalnızca demo arayüzü için çevrimdışı önbellek. */
"use strict";
const CACHE_PREFIX = "duman-takip-demo-" + self.registration.scope;
const CACHE_NAME = CACHE_PREFIX + "-v1";
const ASSET_PATHS = [
  "./", "./index.html", "./manifest.webmanifest",
  "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"
];
const ASSET_URLS = new Set(ASSET_PATHS.map((path) => new URL(path, self.registration.scope).href));

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSET_PATHS)));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
        .map((name) => caches.delete(name)))
    ).then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  // Gelecekte eklenecek API istekleri ve ölçümler asla bu önbelleğe girmez.
  if (!ASSET_URLS.has(event.request.url)) return;
  event.respondWith(
    fetch(event.request).then(async (response) => {
      if (response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(event.request, response.clone());
      }
      return response;
    }).catch(async () => {
      const cached = await caches.match(event.request);
      if (cached) return cached;
      if (event.request.mode === "navigate") {
        const fallback = await caches.match(new URL("./index.html", self.registration.scope).href);
        if (fallback) return fallback;
      }
      return new Response("Demo arayüzü yüklenemedi. İnternet bağlantısını kontrol edin.", {
        status: 503, headers: {"Content-Type": "text/plain; charset=utf-8"}
      });
    })
  );
});
