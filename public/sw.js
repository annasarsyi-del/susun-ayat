// Service worker: cache app shell + data ayat dari Quran.com agar bisa dimainkan offline (audio tidak di-cache)
const VERSION = "susun-ayat-v4";
const SHELL = ["/", "/index.html", "/style.css", "/app.js", "/favicon.svg", "/manifest.webmanifest"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (req.destination === "audio" || /\.mp3$/.test(url.pathname)) return;   // audio: langsung ke jaringan
  if (url.pathname.startsWith("/api/")) return;   // API & data akun: jangan pernah di-cache
  const sameOrigin = url.origin === location.origin;
  const cacheable = sameOrigin || url.hostname === "api.quran.com" || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!cacheable) return;
  // network-first (selalu terbaru), jatuh ke cache bila offline
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || (req.mode === "navigate" ? caches.match("/index.html") : Response.error())))
  );
});

