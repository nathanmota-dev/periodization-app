const CACHE_PREFIX = "periodization-offline-";
// Bump this version when the offline document changes.
const CACHE_NAME = `${CACHE_PREFIX}1`;
const OFFLINE_URL = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.add(
        new Request(OFFLINE_URL, {
          cache: "reload",
          credentials: "omit",
          redirect: "error",
        }),
      ),
    ),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      );
      await self.registration.navigationPreload?.enable().catch(() => {});
      await self.clients.claim();
    })(),
  );
});

async function navigate(event) {
  try {
    return (await event.preloadResponse) ?? (await fetch(event.request));
  } catch {
    const offline = await caches.match(OFFLINE_URL, { cacheName: CACHE_NAME });
    return offline
      ? new Response(offline.body, { status: 503, headers: offline.headers })
      : Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || request.mode !== "navigate") return;

  const { origin, pathname } = new URL(request.url);
  if (
    origin !== self.location.origin ||
    pathname === "/api" ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/")
  ) {
    return;
  }

  // Only the public offline document goes into Cache Storage.
  event.respondWith(navigate(event));
});
