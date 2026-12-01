const CACHE_NAME = "acto-pantalla-v1";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Recibe la lista de rutas de escenas desde app.js y las cachea en background
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "PRECACHE_ASSETS" && Array.isArray(event.data.urls)) {
    event.waitUntil(
      caches.open(CACHE_NAME).then(async (cache) => {
        for (const url of event.data.urls) {
          try {
            const existing = await cache.match(url);
            if (!existing) {
              const res = await fetch(url, { cache: "no-store" });
              if (res.ok) {
                await cache.put(url, res);
              }
            }
          } catch (_) {
            // Ignora errores puntuales para no frenar el resto de la cola
          }
        }
      })
    );
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  const isSameOrigin = url.origin === self.location.origin;
  const isMedia = /\.(mp4|webm|ogg|jpg|jpeg|png|webp)$/i.test(url.pathname);

  if (isSameOrigin && isMedia) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((networkRes) => {
          if (networkRes && networkRes.status === 200) {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return networkRes;
        });
      })
    );
  }
});