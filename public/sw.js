
const CACHE_VERSION = "v15";
const SHELL_CACHE   = `artix-shell-${CACHE_VERSION}`;
const ASSET_CACHE   = `artix-assets-${CACHE_VERSION}`;
const FONT_CACHE    = `artix-fonts-${CACHE_VERSION}`;
const IMAGE_CACHE   = `artix-images-${CACHE_VERSION}`;

const ALL_CACHES = [SHELL_CACHE, ASSET_CACHE, FONT_CACHE, IMAGE_CACHE];

const PRECACHE_URLS = ["/", "/index.html", "/manifest.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .catch(() => {})
      .finally(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => !ALL_CACHES.includes(k))
          .map((k) => caches.delete(k))
      )
    )
      .then(() => pruneCache(ASSET_CACHE, MAX_ASSET_ENTRIES))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("sync", (event) => {
  if (event.tag === "pos-offline-sync") {
    event.waitUntil(
      self.clients
        .matchAll({ type: "window", includeUncontrolled: true })
        .then((clients) => {
          if (clients.length === 0) return;
          clients.forEach((client) =>
            client.postMessage({ type: "TRIGGER_SYNC" })
          );
        })
        .catch(() => {})
    );
  }
});

function isSameOrigin(url) {
  try { return new URL(url).origin === self.location.origin; }
  catch { return false; }
}

function isHashedAsset(pathname) {
  return /\/assets\/[^/]+-[A-Za-z0-9_-]{7,}\.(js|css|woff2?)(\?.*)?$/.test(pathname);
}

function isFont(url) {
  return /\.(woff2?|ttf|otf|eot)(\?.*)?$/.test(url.pathname) ||
         url.hostname === "fonts.gstatic.com" ||
         url.hostname === "fonts.googleapis.com";
}

function isImage(url) {
  return /\.(png|jpe?g|gif|webp|svg|ico)(\?.*)?$/.test(url.pathname);
}

function isNavigation(req) {
  return req.mode === "navigate";
}

const AUTH_PATHS = new Set([
  "/login",
  "/reset-password",
  "/verify-email",
  "/staff-clock-in",
  "/onboarding",
  "/terms",
  "/privacy",
]);

function isAuthPath(pathname) {
  return AUTH_PATHS.has(pathname) || pathname.startsWith("/b/");
}

async function cacheResponse(cacheName, request, response) {
  if (!response || !response.ok) return;
  try {
    const cache = await caches.open(cacheName);
    await cache.put(request, response.clone());
  } catch (_) {}
}

const MAX_ASSET_ENTRIES = 300;

async function pruneCache(cacheName, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length <= maxEntries) return;
    const excess = keys.length - maxEntries;
    await Promise.all(keys.slice(0, excess).map((key) => cache.delete(key).catch(() => false)));
  } catch (_) {}
}

function offlineFallbackResponse() {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>ArtixPOS — Offline</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Plus Jakarta Sans','Inter',system-ui,sans-serif;
         background:#09090f;color:#e5e7eb;min-height:100vh;
         display:flex;align-items:center;justify-content:center;padding:24px}
    .card{max-width:360px;width:100%;text-align:center}
    .icon{font-size:48px;margin-bottom:16px}
    h1{font-size:22px;font-weight:700;margin-bottom:8px;color:#fff}
    p{font-size:14px;color:#9ca3af;line-height:1.6;margin-bottom:24px}
    button{background:#7c3aed;color:#fff;border:none;padding:12px 28px;
           border-radius:10px;font-size:14px;font-weight:600;cursor:pointer;width:100%}
    button:active{opacity:0.85}
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">📡</div>
    <h1>You're offline</h1>
    <p>ArtixPOS needs a connection to load for the first time. Connect to the internet and try again.</p>
    <button onclick="location.reload()">Try again</button>
  </div>
</body>
</html>`;
  return new Response(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

self.addEventListener("fetch", (event) => {
  const req = event.request;

  if (req.method !== "GET") return;

  const url = new URL(req.url);

  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/auth/")) {
    return;
  }

  if (isSameOrigin(req.url) && isHashedAsset(url.pathname)) {
    event.respondWith(
      caches.match(req, { cacheName: ASSET_CACHE }).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res.status === 404) {
            caches.delete(SHELL_CACHE).catch(() => {});
            self.clients.matchAll({ type: "window", includeUncontrolled: true })
              .then((clients) => clients.forEach((c) => c.postMessage({ type: "SW_ASSET_404" })))
              .catch(() => {});
            return res;
          }
          cacheResponse(ASSET_CACHE, req, res);
          return res;
        }).catch(() => new Response("Asset unavailable offline", { status: 503 }));
      })
    );
    return;
  }

  if (isFont(url)) {
    event.respondWith(
      caches.match(req, { cacheName: FONT_CACHE }).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          cacheResponse(FONT_CACHE, req, res);
          return res;
        }).catch(() => new Response("", { status: 503 }));
      })
    );
    return;
  }

  if (url.hostname === "flagcdn.com" && isImage(url)) {
    event.respondWith(
      caches.open(IMAGE_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        const networkPromise = fetch(req)
          .then((res) => {
            if (res.ok || res.type === "opaque") cache.put(req, res.clone());
            return res;
          })
          .catch(() => null);
        return cached ?? networkPromise ?? new Response("", { status: 503 });
      })
    );
    return;
  }

  if (isSameOrigin(req.url) && isImage(url)) {
    event.respondWith(
      caches.open(IMAGE_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        const networkPromise = fetch(req)
          .then((res) => {
            if (res.ok) cache.put(req, res.clone());
            return res;
          })
          .catch(() => null);
        return cached ?? networkPromise ?? new Response("", { status: 503 });
      })
    );
    return;
  }

  if (isNavigation(req) || (isSameOrigin(req.url) && url.pathname.endsWith(".html"))) {
    if (isAuthPath(url.pathname)) {
      event.respondWith(
        fetch(req).catch(() => offlineFallbackResponse())
      );
      return;
    }

    event.respondWith(
      (async () => {
        const cache = await caches.open(SHELL_CACHE);

        try {
          const res = await fetch(req);
          if (res.ok) {
            cache.put(req, res.clone()).catch(() => {});
            return res;
          }
        } catch (_) {}

        const cached =
          (await cache.match(req)) ??
          (await cache.match("/")) ??
          (await cache.match("/index.html"));
        return cached ?? offlineFallbackResponse();
      })()
    );
    return;
  }

  if (isSameOrigin(req.url)) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          cacheResponse(SHELL_CACHE, req, res);
          return res;
        })
        .catch(() =>
          caches.match(req).then((cached) => cached ?? new Response("Offline", { status: 503 }))
        )
    );
  }
});

self.addEventListener("push", (event) => {
  if (!event.data) return;
  let data;
  try { data = event.data.json(); } catch { return; }

  const options = {
    body:             data.body  ?? "",
    icon:             data.icon  ?? "/logo192.png",
    badge:            "/logo192.png",
    tag:              data.tag   ?? "artixpos",
    data:             { url: data.url ?? "/" },
    requireInteraction: false,
    silent:           false,
  };

  event.waitUntil(
    self.registration.showNotification(data.title ?? "ArtixPOS", options)
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url ?? "/";

  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windowClients) => {
        const target = windowClients.find((c) => c.url.startsWith(self.location.origin))
          ?? windowClients[0];
        if (target) {
          return target.focus().then(() => {
            if ("navigate" in target) return target.navigate(targetUrl);
          });
        }
        return clients.openWindow(targetUrl);
      })
  );
});
