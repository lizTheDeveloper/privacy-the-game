// play.multiversegames.ai serves every game from one origin (Precursors,
// Grocery Pod, Solarpunk Detroit, ...), and an origin has one CacheStorage.
// Reclaim City only ever reads, writes or deletes caches named with its own
// prefix, `rc-` (see README.md, "What the game keeps in the browser"). Keep the
// prefix when bumping the version, so old caches still go.
const CACHE_PREFIX = 'rc-';
const CACHE_NAME = `${CACHE_PREFIX}v3`;
// Before 7.49.4 the caches were reclaim-city-v1 and reclaim-city-v2. Still ours to delete.
const LEGACY_CACHE_PREFIX = 'reclaim-city-';

// Which of the origin's cache names are Reclaim City's own old caches.
// Other games' caches (workbox-precache-v2-..., grocery-pod-..., ...) are
// never in the list, whatever they are called.
function staleCacheNames(keys, current = CACHE_NAME) {
  return keys.filter((k) => (k.startsWith(CACHE_PREFIX) || k.startsWith(LEGACY_CACHE_PREFIX)) && k !== current);
}

// Read from our own cache only: caches.match() would search every game's.
function fromCache(key) {
  return caches.open(CACHE_NAME).then((cache) => cache.match(key));
}

// A link in one of the site's modes, by the same rule as play-portal's nginx, or one of the
// classroom version's own files (nginx serves them under classroom/).
function isModeUrl(url) {
  return /[?&](mode=(kids|classroom)(-ai)?|(kids|classroom)=(true|1))(&|$)/i.test(url.search)
    || url.pathname.includes('/reclaim-city/classroom/');
}

// API answers (/whoami, collective.json) describe the visitor or tonight's
// numbers and must always come from the network. Never intercept them.
function shouldIntercept(url) {
  // The classroom version (README.md, "Classroom mode") is another page at this same address: never
  // answer it with the game's offline copy, or keep it as the game's offline copy.
  if (isModeUrl(url)) return false;
  // Audio is fetched in ranges (206), which the cache can't store: the browser handles it.
  return !url.pathname.includes('/api/') && !/\.(mp3|m4a|ogg)$/i.test(url.pathname);
}

const SHELL = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './router.js',
  './state.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(staleCacheNames(keys).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Code and data (scripts, the stylesheet, JSON) are network-first: the first
// load after a deploy runs the new release, and the bug reporter's version
// (read from the page's style.css?v=) matches the code that is running. The
// cache is only the offline copy. `no-cache` revalidates past the browser's
// HTTP cache, where nginx keeps static files for days.
function isCode(url, request) {
  return /\.(m?js|css|json)$/.test(url.pathname) || ['script', 'style', 'worker'].includes(request.destination);
}

function keep(key, response) {
  if (!response || !response.ok || response.redirected) return;
  const clone = response.clone();
  caches.open(CACHE_NAME).then((cache) => cache.put(key, clone));
}

function networkFirst(request, key, init) {
  return fetch(request, init)
    .then((response) => { keep(key, response); return response; })
    .catch((err) => fromCache(key).then((cached) => cached || Promise.reject(err)));
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  if (url.origin !== location.origin) return;
  if (!shouldIntercept(url)) return;

  // The page: from the network, kept as the offline copy of index.html, so
  // offline it is the newest page that loaded and asks for that release's files.
  // The focus-music pop-out is a page of its own: kept under its own name, so opening it never
  // replaces the game's offline copy.
  if (e.request.mode === 'navigate') {
    const key = /\/focus-music\.html$/.test(url.pathname) ? './focus-music.html' : './index.html';
    e.respondWith(networkFirst(e.request, key));
    return;
  }

  if (isCode(url, e.request)) {
    e.respondWith(networkFirst(e.request, e.request, { cache: 'no-cache' }));
    return;
  }

  // Images and icons: from the cache, refreshed behind the page.
  e.respondWith(
    fromCache(e.request).then((cached) => {
      const fetched = fetch(e.request).then((response) => {
        keep(e.request, response);
        return response;
      }).catch(() => cached);
      return cached || fetched;
    })
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((clients) => {
      for (const client of clients) {
        if (client.url.includes('reclaim-city') || client.url.includes('localhost')) {
          return client.focus();
        }
      }
      return self.clients.openWindow('./');
    })
  );
});
