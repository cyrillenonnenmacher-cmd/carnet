// Garde l'appli disponible hors ligne. Réseau d'abord, cache en secours.
// Les appels /api ne passent jamais par le cache.
const C = "carnet-shell-v9-paper-pronote";
const SHELL = ["/", "/index.html", "/jsQR.js", "/icon-180.png", "/manifest.webmanifest", "/fonts/rye.woff2", "/fonts/special-elite.woff2"];
SHELL.push("/foley.js");
SHELL.push("/audio/page-1.mp3", "/audio/page-2.mp3", "/audio/page-3.mp3");
SHELL.push("/western.css", "/western.js", "/chronicles.js", "/chronicles.css", "/western/veilleur-v3.webp", "/western/rose-v3.webp", "/western/elias-v3.webp", "/western/saloon-v2.webp", "/western/village.webp", "/western/notes.webp", "/western/edt.webp", "/western/devoirs.webp", "/western/sheriff.webp", "/western/paper.webp", "/icon-192.png", "/icon-512.png");
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(C).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/")) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => { if (r.ok) { const cp = r.clone(); caches.open(C).then((c) => c.put(e.request, cp)); } return r; })
      .catch(() => caches.match(e.request).then((r) => r || (e.request.mode === "navigate" ? caches.match("/index.html") : Response.error())))
  );
});

