// Newport Golf: minimal service worker so the site can be installed as an app.
// Network only: every launch loads the latest deploy (no stale cached builds).
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => { if (e.request.method === "GET") e.respondWith(fetch(e.request)); });
