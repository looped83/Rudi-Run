/*
 * Rudi Runs – service worker: offline play and instant repeat visits.
 *
 * Strategy: stale-while-revalidate for same-origin GET requests. A visit is served from the
 * cache at once while every file is revalidated in the background (ETag → usually a 304), so a
 * new release shows up on the next visit without bumping a version. On install it reads
 * index.html and precaches every local file it references, so new scripts need no list here.
 * Cross-origin requests (Supabase) are never touched. When the revalidated js/core.js carries
 * another VERSION than the cached one, the page is told, so it can offer a reload.
 *
 * Bump CACHE only to throw away everything cached, e.g. after changing this strategy.
 */
const CACHE = 'rudi-v1';

self.addEventListener('install', (e) => {
  e.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const res = await fetch('./', { cache: 'no-cache' });
      const html = await res.clone().text();
      const urls = new Set([
        'manifest.webmanifest',
        'manifest-light.webmanifest',
        'icon-192.png',
        'icon-512.png',
        'icon-light-180.png',
        'icon-light-192.png',
        'icon-light-512.png',
        // referenced only from the manifests and the CSS, not from index.html
        'icon-maskable-512.png',
        'icon-light-maskable-512.png',
        'fonts/dm-sans-latin-600-normal.woff2',
      ]);
      for (const [, u] of html.matchAll(/(?:src|href)="([^"#:]+)"/g)) urls.add(u);
      await cache.put('./', res);
      await cache.addAll([...urls].map((u) => new Request(u, { cache: 'no-cache' })));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // every page visit (./, index.html, ?query) shares one cache entry
  const key = req.mode === 'navigate' ? './' : req;
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(key, { ignoreSearch: req.mode === 'navigate' });
      // the page reads hit, so keep a copy for the version check
      const old = hit && req.url.endsWith('/js/core.js') ? hit.clone() : null;
      const update = fetch(req.mode === 'navigate' ? './' : req.url, { cache: 'no-cache' })
        .then(async (res) => {
          if (res.ok) {
            cache.put(key, res.clone());
            if (old) await announce(e.clientId, old, res.clone());
          }
          return res;
        })
        .catch(() => hit || Response.error());
      if (hit) {
        e.waitUntil(update);
        return hit;
      }
      return update;
    })(),
  );
});

const ver = async (res) => (await res.text()).match(/const VERSION = '([^']+)'/)?.[1];

async function announce(id, old, res) {
  const [a, b] = await Promise.all([ver(old), ver(res)]);
  if (a && b && a !== b) (await self.clients.get(id))?.postMessage({ update: b });
}
