// Garde l'appli disponible hors ligne. Réseau d'abord, cache en secours.
// Les appels /api ne passent jamais par le cache.
const C = "holocarnet-shell-v5-destroyer-qr";
const SHELL = ["/", "/index.html", "/jsQR.js", "/qr-reader.js", "/manifest.webmanifest?v=destroyer1", "/manifest.webmanifest", "/icon-destroyer-180.png", "/icon-destroyer-192.png", "/icon-destroyer-512.png", "/icon-destroyer-maskable.png", "/galaxy.css", "/crew.js", "/exchanges.js", "/flightdeck.js", "/chronicles.js", "/chronicles.css", "/foley.js", "/audio/page-1.mp3", "/audio/page-2.mp3", "/audio/page-3.mp3", "/galaxy/home.webp", "/galaxy/notes.webp", "/galaxy/edt.webp", "/galaxy/devoirs.webp", "/galaxy/viesco.webp", "/galaxy/droid.webp", "/galaxy/alien.webp", "/galaxy/pilot.webp"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(C).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("holocarnet-") && k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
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

