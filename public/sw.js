// Newport Golf: makes the site installable, and plays what Airplane mode saved when there is no signal.
// With signal, every launch still loads the latest version. Only files the player chose to save are ever kept (see src/offline.ts).
const KEPT = "newport-offline-v1", WAIT = 4000;
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const q = e.request, u = new URL(q.url), root = new URL(self.registration.scope);
  if (q.method !== "GET" || u.origin !== root.origin || !u.pathname.startsWith(root.pathname)) return;
  const page = q.mode === "navigate", rest = u.pathname.slice(root.pathname.length); if (page && rest && rest !== "index.html") return; // the invite pages just pass you on
  if (!page && q.cache === "reload") return; // Airplane mode saving a fresh copy
  e.respondWith(answer(q, page ? root.href : u.origin + u.pathname, /^assets\//.test(rest)));
});
async function answer(q, key, fixed) {
  let had; const saved = async () => had ??= await caches.open(KEPT).then((c) => c.match(key)).catch(() => undefined);
  if (fixed || self.navigator.onLine === false) { const s = await saved(); if (s) return s; } // built files never change under the same name
  const s = await saved(); if (!s) return fetch(q);
  // Plane and hotel wifi can hang, or answer with a sign-in page. What's on the phone wins then.
  let timer; try { const r = await Promise.race([fetch(q), new Promise((_, no) => { timer = setTimeout(() => no(new Error("slow")), WAIT); })]); return r.ok || r.status === 304 || r.type === "opaqueredirect" ? r : s; } catch { return s; } finally { clearTimeout(timer); }
}
