/* dotcast service worker: app shell works offline; forecasts are cached by the app itself. */
const V = 'dotcast-v20';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'astronomy.min.js', 'satellite.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);

  // Live data (forecast, geocoding) always goes to the network; the app handles its own cache.
  if (/open-meteo\.com$|bigdatacloud\.net$/.test(u.hostname)) return;

  // Pages: network first, fall back to the cached shell.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(r => {
        const copy = r.clone();
        caches.open(V).then(c => c.put('index.html', copy));
        return r;
      }).catch(() => caches.match('index.html', { ignoreSearch: true }).then(r => r || caches.match('./')))
    );
    return;
  }

  // Everything else (own files, web fonts): serve from cache, refresh in the background.
  if (u.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$|cdnjs\.cloudflare\.com$/.test(u.hostname)) {
    e.respondWith(
      caches.open(V).then(c =>
        c.match(req).then(hit => {
          const net = fetch(req).then(r => {
            if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone());
            return r;
          }).catch(() => hit);
          return hit || net;
        })
      )
    );
  }
});
