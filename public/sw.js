const CACHE_NAME = "gtm-referee-v1";
const OFFLINE_PAGES = ["/offline", "/en/offline"];
const CORE_ASSETS = [
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/icons/apple-touch-icon.png",
  "/manifest.webmanifest",
];
const CACHEABLE_PREFIXES = ["/_next/static/", "/icons/", "/crests/"];
const CACHEABLE_FILES = new Set(["/manifest.webmanifest", "/favicon.ico"]);

async function cacheOfflinePage(cache, pageUrl) {
  try {
    const response = await fetch(pageUrl, { cache: "no-cache" });
    if (!response.ok) return;

    const html = await response.clone().text();
    await cache.put(pageUrl, response);

    const nextAssets = [...html.matchAll(/(?:href|src)="(\/_next\/static\/[^"]+)"/g)].map(
      (match) => match[1],
    );
    await Promise.allSettled(nextAssets.map((assetUrl) => cache.add(assetUrl)));
  } catch {
    // Installation still succeeds if the offline page cannot be precached yet.
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.allSettled([
        ...CORE_ASSETS.map((assetUrl) => cache.add(assetUrl)),
        ...OFFLINE_PAGES.map((pageUrl) => cacheOfflinePage(cache, pageUrl)),
      ]);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cacheKeys = await caches.keys();
      await Promise.all(
        cacheKeys
          .filter((key) => key.startsWith("gtm-referee-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

function isCacheableAsset(url) {
  return (
    CACHEABLE_PREFIXES.some((prefix) => url.pathname.startsWith(prefix)) ||
    CACHEABLE_FILES.has(url.pathname)
  );
}

async function networkFirstAsset(request) {
  const cache = await caches.open(CACHE_NAME);

  try {
    const response = await fetch(request);
    if (response.ok) {
      await cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cachedResponse = await cache.match(request);
    return cachedResponse || Response.error();
  }
}

async function networkFirstNavigation(request) {
  try {
    return await fetch(request);
  } catch {
    const cache = await caches.open(CACHE_NAME);
    const url = new URL(request.url);
    const fallbackUrl =
      url.pathname === "/en" || url.pathname.startsWith("/en/")
        ? "/en/offline"
        : "/offline";

    return (
      (await cache.match(fallbackUrl)) ||
      (await cache.match("/offline")) ||
      (await cache.match("/en/offline")) ||
      new Response(
        '<!doctype html><html lang="es"><meta charset="utf-8"><title>Sin conexión</title><body><h1>Sin conexión</h1><p>Comprueba tu conexión e inténtalo de nuevo.</p></body></html>',
        { headers: { "Content-Type": "text/html; charset=utf-8" } },
      )
    );
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  if (isCacheableAsset(url)) {
    event.respondWith(networkFirstAsset(request));
  }
});

self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};

  event.waitUntil(
    self.registration.showNotification(data.title || "GTM", {
      body: data.body,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      tag: data.tag,
      // Re-alert when a notification replaces an existing one with the same tag
      renotify: true,
      vibrate: [200, 100, 200],
      data: { url: data.url || "/manage/referee" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || "/manage/referee";

  event.waitUntil(
    (async () => {
      const windowClients = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      const openClient = windowClients.find((client) => "focus" in client);

      if (openClient) {
        await openClient.focus();
        await openClient.navigate(targetUrl);
        return;
      }

      await self.clients.openWindow(targetUrl);
    })(),
  );
});
