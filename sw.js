/*
 * Service worker.
 *
 * The document is fetched network-first with a cache fallback, which is the
 * opposite of the usual app-shell advice and deliberate. This app is rebuilt
 * often and updated by uploading one file to a repository; cache-first would
 * mean a new build never reaching an installed copy, and the reader having no
 * way to tell. Network-first costs one request on launch when online, and in
 * exchange the newest build always wins. Offline, the last cached copy answers.
 *
 * Icons and the manifest go the other way — cache-first — because they change
 * only when the icon itself changes, and that cache is versioned.
 *
 * skipWaiting and clients.claim together mean a new worker takes over on the
 * next launch rather than waiting for every tab to close, which on an installed
 * app can be a very long time.
 *
 * BUILD is rewritten by build.sh. Changing it invalidates the whole cache, so a
 * stale icon cannot outlive a rebuild.
 */

const BUILD = '2026-08-19.1858';
const CACHE = 'tsr-edit-' + BUILD;

const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-512-maskable.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// Only same-origin GETs are touched. Anything else — a cross-origin request, a
// POST — is left to the network entirely, so the worker can never become the
// reason something unrelated fails.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;

  const wantsDocument =
    e.request.mode === 'navigate' || url.pathname.endsWith('.html');

  e.respondWith(wantsDocument ? freshFirst(e.request) : cacheFirst(e.request));
});

async function freshFirst(request) {
  try {
    const fresh = await fetch(request);
    const cache = await caches.open(CACHE);
    cache.put(request, fresh.clone());
    return fresh;
  } catch {
    const hit = await caches.match(request);
    // A navigation to any path in scope falls back to the shell, so a
    // bookmarked deep link still opens offline.
    return hit || (await caches.match('./index.html')) || Response.error();
  }
}

async function cacheFirst(request) {
  const hit = await caches.match(request);
  if (hit) return hit;
  try {
    const fresh = await fetch(request);
    const cache = await caches.open(CACHE);
    cache.put(request, fresh.clone());
    return fresh;
  } catch {
    return Response.error();
  }
}
