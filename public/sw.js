// Garde l'appli disponible hors ligne. Réseau d'abord, cache en secours.
// Les appels /api ne passent jamais par le cache.
const C = "carnet-shell-v10-light";
const SHELL = ["/", "/index.html", "/jsQR.js", "/icon-180.png", "/manifest.webmanifest", "/fonts/rye.woff2", "/fonts/special-elite.woff2"];
SHELL.push("/foley.js");
SHELL.push("/audio/page-1.mp3", "/audio/page-2.mp3", "/audio/page-3.mp3");
SHELL.push("/western.css", "/western.js", "/chronicles.js", "/chronicles.css", "/western/veilleur-v3.webp", "/western/rose-v3.webp", "/western/elias-v3.webp", "/western/saloon-v2.webp", "/western/village.webp", "/western/notes.webp", "/western/edt.webp", "/western/devoirs.webp", "/western/sheriff.webp", "/western/paper.webp", "/icon-192.png", "/icon-512.png");
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(C).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("carnet-shell-") && k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/")) return;
  const isAsset = SHELL.includes(u.pathname) && !u.search;
  if (!isAsset && e.request.mode !== "navigate") return;
  e.respondWith((async () => {
    const cache = await caches.open(C);
    if (isAsset && e.request.mode !== "navigate") {
      const cached = await cache.match(u.pathname);
      if (cached) return cached;
    }
    try {
      const response = await fetch(e.request);
      if (isAsset && response.ok && !response.redirected) {
        try { await cache.put(u.pathname, response.clone()); } catch (_) {}
      }
      return response;
    } catch (_) {
      return await cache.match(isAsset ? u.pathname : "/index.html") || Response.error();
    }
  })());
});
