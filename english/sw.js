/* Keeps Kiki working without internet. Bump CACHE when index.html or a level file changes.
   Old copies are deleted, including ones saved under the app's first name ("english-steps-…"). */
const CACHE = "kiki-v3";
const ASSETS = ["./", "index.html", "review.html", "manifest.webmanifest", "levels/beginner.js", "levels/intermediate.js", "levels/advanced.js", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => (k.startsWith("kiki-") || k.startsWith("english-steps-")) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  /* Fonts from Google: keep a copy once loaded so the app looks the same offline. */
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !font) return;
  /* Network first so updates arrive; fall back to the saved copy when offline. */
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || (font ? Response.error() : caches.match("index.html"))))
  );
});
