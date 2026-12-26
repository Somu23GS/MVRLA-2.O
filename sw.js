/* ═══════════════════════════════════════════════════════════════
   MVRLA-AI · Service Worker
   • app shell cached  → opens instantly + works offline
   • live data (Apps Script) → network first, cached copy as fallback
   • makes the app installable (web install / desktop app window)
   ═══════════════════════════════════════════════════════════════ */
const VERSION = '9.9.10';
const SHELL_CACHE = 'mvrla-shell-v' + VERSION;
const API_CACHE   = 'mvrla-api-v' + VERSION;
const CDN_CACHE   = 'mvrla-cdn-v' + VERSION;

const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './favicon-64.png'
];

/* ── install: precache the shell (never fail the whole install) ── */
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await Promise.all(SHELL.map(async url => {
      try { await cache.add(new Request(url, { cache: 'reload' })); } catch (e) { /* optional file */ }
    }));
    await self.skipWaiting();
  })());
});

/* ── activate: drop old versions, take control at once ── */
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keep = [SHELL_CACHE, API_CACHE, CDN_CACHE];
    const names = await caches.keys();
    await Promise.all(names.filter(n => keep.indexOf(n) < 0).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

/* ── helpers ── */
function timeout(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const fresh = await Promise.race([
      fetch(request),
      timeout(6000).then(() => { throw new Error('timeout'); })
    ]);
    if (fresh && (fresh.ok || fresh.type === 'opaque')) {
      cache.put(request, fresh.clone()).catch(() => {});
    }
    return fresh;
  } catch (e) {
    const hit = await cache.match(request, { ignoreSearch: true });
    if (hit) return hit;
    if (fallbackUrl) {
      const shell = await caches.open(SHELL_CACHE);
      const fb = await shell.match(fallbackUrl);
      if (fb) return fb;
    }
    return new Response(JSON.stringify({ status: 'offline', rows: [] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) {
    /* refresh quietly in the background */
    fetch(request).then(res => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(request, res.clone()).catch(() => {});
    }).catch(() => {});
    return hit;
  }
  const fresh = await fetch(request);
  if (fresh && (fresh.ok || fresh.type === 'opaque')) {
    cache.put(request, fresh.clone()).catch(() => {});
  }
  return fresh;
}

/* ── fetch router ── */
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;                       /* uploads / login → straight to network */
  const url = new URL(req.url);

  /* 1 ▸ app pages: network first so a new version lands, shell as offline fallback */
  if (req.mode === 'navigate') {
    event.respondWith(networkFirst(req, SHELL_CACHE, './index.html'));
    return;
  }

  /* 2 ▸ Google Apps Script live data (getAll / getimg) */
  if (url.hostname === 'script.google.com' || url.hostname === 'script.googleusercontent.com') {
    event.respondWith(networkFirst(req, API_CACHE));
    return;
  }

  /* 3 ▸ Drive images + fonts: cache first (offline friendly) */
  if (url.hostname === 'drive.google.com' || url.hostname === 'lh3.googleusercontent.com' ||
      url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(cacheFirst(req, CDN_CACHE).catch(() => new Response('', { status: 504 })));
    return;
  }

  /* 4 ▸ same-origin assets (icons, manifest) */
  if (url.origin === self.location.origin) {
    event.respondWith(cacheFirst(req, SHELL_CACHE).catch(() => fetch(req)));
    return;
  }

  /* 5 ▸ everything else: just let it go */
});
