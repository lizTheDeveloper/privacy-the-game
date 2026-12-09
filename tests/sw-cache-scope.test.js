// play.multiversegames.ai serves every game from one origin, so every game's
// service worker shares one CacheStorage. Reclaim City's activate handler used
// to delete every cache not named reclaim-city-v2, which wiped Precursors'
// workbox precache (and Grocery Pod's, Kitchen Quest's...) each time a new RC
// worker activated. RC may only delete, and only read from, its own caches:
// `rc-*`, plus the `reclaim-city-*` names it used before 7.49.4.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync('src/sw.js', 'utf8');
const ORIGIN = 'https://play.multiversegames.ai';
const BASE = `${ORIGIN}/reclaim-city/`;

const OTHER_GAMES = [
  `workbox-precache-v2-${ORIGIN}/precursors/`,
  `workbox-runtime-${ORIGIN}/precursors/`,
  'grocery-pod-x',
  'kq-shell-1',
  'solarpunk-detroit-v4',
  'reclaim', // not our prefix: someone else's name
  'reclaim-citylike',
  'rc', // a bare name, not our prefix
  'rcv-1',
];

// A service-worker world with a real-shaped CacheStorage: several named caches.
function world(names) {
  const listeners = {};
  const abs = (r) => new URL(typeof r === 'string' ? r : r.url, BASE).href;
  const res = (body) => ({ ok: true, body, redirected: false, clone() { return res(body); } });
  const stores = new Map(names.map((n) => [n, new Map()]));
  const cacheFor = (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const store = stores.get(name);
    return {
      match: async (r) => (store.has(abs(r)) ? res(store.get(abs(r))) : undefined),
      put: async (r, v) => { store.set(abs(r), v.body); },
      addAll: async (list) => { for (const u of list) store.set(abs(u), 'precached'); },
    };
  };
  let online = true;
  const ctx = {
    self: { addEventListener: (t, f) => { listeners[t] = f; }, skipWaiting() {}, clients: { claim() {} } },
    location: new URL(`${BASE}sw.js`),
    URL,
    caches: {
      keys: async () => [...stores.keys()],
      open: async (n) => cacheFor(n),
      delete: async (n) => stores.delete(n),
      // Searches every game's caches, as the real one does.
      match: async (r) => {
        for (const s of stores.values()) if (s.has(abs(r))) return res(s.get(abs(r)));
        return undefined;
      },
    },
    fetch: async () => {
      if (!online) throw new TypeError('Failed to fetch');
      return res('network');
    },
  };
  vm.createContext(ctx);
  vm.runInContext(`${src}\nthis.__t = { staleCacheNames, CACHE_NAME, CACHE_PREFIX };`, ctx);
  const activate = async () => {
    const waits = [];
    listeners.activate({ waitUntil: (p) => waits.push(p) });
    await Promise.all(waits);
  };
  const get = async (path, { mode = 'cors', destination = 'image' } = {}) => {
    let p;
    listeners.fetch({ request: { url: new URL(path, BASE).href, mode, destination, method: 'GET' }, respondWith: (x) => { p = x; } });
    const r = await p;
    return r?.body;
  };
  return { stores, activate, get, abs, t: ctx.__t, offline() { online = false; } };
}

describe('service worker: caches are scoped to Reclaim City', () => {
  const { t } = world([]);

  it('the cache name keeps the rc- prefix', () => {
    expect(t.CACHE_PREFIX).toBe('rc-');
    expect(t.CACHE_NAME.startsWith(t.CACHE_PREFIX)).toBe(true);
  });

  it('staleCacheNames never lists another game\'s cache', () => {
    expect([...t.staleCacheNames(OTHER_GAMES)]).toEqual([]);
  });

  it('staleCacheNames lists old rc- and reclaim-city- caches, not the current one', () => {
    const keys = ['reclaim-city-v1', 'reclaim-city-v2', t.CACHE_NAME, 'rc-v2', ...OTHER_GAMES];
    expect([...t.staleCacheNames(keys)]).toEqual(['reclaim-city-v1', 'reclaim-city-v2', 'rc-v2']);
    expect([...t.staleCacheNames(['rc-v3', 'rc-v4'], 'rc-v4')]).toEqual(['rc-v3']);
  });

  it('activating deletes old RC caches and leaves every other game\'s cache alone', async () => {
    const w = world(['reclaim-city-v1', 'reclaim-city-v2', t.CACHE_NAME, ...OTHER_GAMES]);
    await w.activate();
    expect([...w.stores.keys()].sort()).toEqual([w.t.CACHE_NAME, ...OTHER_GAMES].sort());
  });

  it('offline, it never serves a file out of another game\'s cache', async () => {
    const w = world([`workbox-precache-v2-${ORIGIN}/precursors/`]);
    // Another game happens to have cached a URL under RC's path.
    w.stores.get(`workbox-precache-v2-${ORIGIN}/precursors/`).set(w.abs('icons/icon-192.png'), 'precursors copy');
    w.offline();
    expect(await w.get('icons/icon-192.png')).toBeUndefined();
    // Its own copy is still served offline.
    w.stores.set(w.t.CACHE_NAME, new Map([[w.abs('icons/icon-192.png'), 'rc copy']]));
    expect(await w.get('icons/icon-192.png')).toBe('rc copy');
  });
});
