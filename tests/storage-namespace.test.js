// play.multiversegames.ai serves every game from one origin, so localStorage,
// sessionStorage, CacheStorage and BroadcastChannel names are shared between
// games. Everything Reclaim City keeps there is named under its own namespace
// (README.md, "What the game keeps in the browser"):
//   - localStorage and sessionStorage keys start with `rc.`
//   - BroadcastChannel names start with `rc.`
//   - cache names start with `rc-` (tests/sw-cache-scope.test.js)
// The one exception is Umami's own `umami.disabled`, which Umami reads. The
// pre-7.49.4 privacy opt-out keys (reclaim-city.*) may still be read and
// removed, only by the migration (utils/legacy-optouts.js and its inline copy
// in index.html), and never written.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { bootApp } from './helpers/app-harness.mjs';
import { LEGACY_OPTOUT_KEYS, LEGACY_SAVE_KEYS } from '../src/utils/legacy-optouts.js';

const KEY_PREFIX = 'rc.';
const FOREIGN_KEYS_ALLOWED = new Set(['umami.disabled']);
const namespaced = (k) => k.startsWith(KEY_PREFIX) || FOREIGN_KEYS_ALLOWED.has(k);
// The save and pod keys are carried over by the same file (migrateLegacySave), read the same way.
const LEGACY = new Set([...Object.keys(LEGACY_OPTOUT_KEYS), ...Object.keys(LEGACY_SAVE_KEYS)]);
const LEGACY_FILES = new Set(['src/utils/legacy-optouts.js', 'src/index.html']);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return ['src/vendor', 'src/data'].includes(p) ? [] : walk(p);
    return /\.(m?js|html)$/.test(p) ? [p] : [];
  });
}
const FILES = walk('src').map((path) => ({ path, src: readFileSync(path, 'utf8') }));

const CONST_RE = /\bconst\s+([A-Za-z_$][\w$]*)\s*=\s*(['"`])([^'"`$]*)\2/g;
const constsIn = (src) => new Map([...src.matchAll(CONST_RE)].map((m) => [m[1], m[3]]));
const EXPORTED = new Map(FILES.flatMap(({ src }) => [...src.matchAll(/\bexport\s+const\s+([A-Za-z_$][\w$]*)\s*=\s*(['"`])([^'"`$]*)\2/g)].map((m) => [m[1], m[3]])));

// Keys this scan can't read. notifications.js's helper takes the key as a
// parameter; its callers pass that file's *_KEY constants, which the "every key
// constant" test checks. The migration walks LEGACY_OPTOUT_KEYS, whose names
// tests/legacy-optouts.test.js pins (and checks the inline copy against).
const KEY_PARAMS = new Set([
  'src/utils/notifications.js:key',
  'src/utils/legacy-optouts.js:old', 'src/utils/legacy-optouts.js:now',
  'src/index.html:k', 'src/index.html:L[k]', 'src/index.html:G', 'src/index.html:A',
]);

// The first argument, as a string, or null if it can't be read statically.
function resolve(arg, file) {
  const lit = arg.match(/^(['"`])([^'"`$]*)\1$/);
  if (lit) return lit[2];
  const local = constsIn(file.src);
  if (local.has(arg)) return local.get(arg);
  if (EXPORTED.has(arg)) return EXPORTED.get(arg);
  return null;
}

function callSites(re) {
  return FILES.flatMap((file) => [...file.src.matchAll(re)].map((m) => ({ file, method: m[2] ? m[1] : null, arg: (m[2] ?? m[1]).trim(), line: file.src.slice(0, m.index).split('\n').length })));
}

describe('everything Reclaim City keeps on the shared origin is namespaced', () => {
  it('every localStorage/sessionStorage key it reads, writes or removes starts with rc.', () => {
    const sites = callSites(/\.(setItem|getItem|removeItem)\s*\(\s*([^,)]+?)\s*[,)]/g);
    expect(sites.length).toBeGreaterThan(20);
    const bad = [];
    for (const { file, method, arg, line } of sites) {
      if (KEY_PARAMS.has(`${file.path}:${arg}`)) continue;
      const key = resolve(arg, file);
      const legacyRead = method !== 'setItem' && LEGACY.has(key) && LEGACY_FILES.has(file.path);
      if (key === null || !(namespaced(key) || legacyRead)) bad.push(`${file.path}:${line} ${method} ${arg} -> ${key}`);
    }
    expect(bad).toEqual([]);
  });

  it('every *_KEY string constant is namespaced (the cabinet game id excepted)', () => {
    // GAME_KEY is the game's id in the campus mg:ready message, not a storage key.
    const NOT_STORAGE = new Set(['src/utils/cabinet.js:GAME_KEY']);
    const bad = [];
    for (const file of FILES) {
      for (const [name, value] of constsIn(file.src)) {
        if (!/(^|_)KEY$/.test(name) || NOT_STORAGE.has(`${file.path}:${name}`)) continue;
        if (name.startsWith('LEGACY_') && file.path === 'src/utils/legacy-optouts.js' && LEGACY.has(value)) continue;
        if (!namespaced(value)) bad.push(`${file.path} ${name} = ${value}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('every BroadcastChannel name starts with rc.', () => {
    const sites = callSites(/new\s+(?:[\w$]+\.)?BroadcastChannel\s*\(\s*([^)]+?)\s*\)/g);
    expect(sites.length).toBeGreaterThan(0);
    const bad = sites.filter(({ file, arg }) => !(resolve(arg, file) ?? '').startsWith(KEY_PREFIX));
    expect(bad.map(({ file, line, arg }) => `${file.path}:${line} ${arg}`)).toEqual([]);
  });

  it('the service worker is registered at /reclaim-city/sw.js with scope /reclaim-city/', () => {
    const html = readFileSync('src/index.html', 'utf8');
    const calls = [...html.matchAll(/serviceWorker\.register\(([^)]*)\)/g)].map((m) => m[1].replace(/\s+/g, ' '));
    expect(calls).toEqual(["'./sw.js', { scope: './' }"]);
  });
});

describe('a played session writes only rc. keys', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  const keysOf = (s) => Array.from({ length: s.length }, (_, i) => s.key(i));

  it('boot, save, sharing off, GO GHOST, the pod, the welcome-back check, an opened step: nothing outside rc.', async () => {
    const h = await bootApp({ hash: '#/city' });
    const { saveState, loadState } = await import('../src/state.js');
    saveState(loadState());
    const pref = await import('../src/utils/analytics-pref.js');
    pref.setAnalyticsOff(true);
    pref.setOptedOutAt('2026-12-09T00:00:00.000Z', 'abc');
    const { markGoneGhost } = await import('../src/utils/ghost.js');
    markGoneGhost({ nonce: 'abc' });
    const { setChosenPod } = await import('../src/utils/pod-pref.js');
    setChosenPod('pod-1');
    const notes = await import('../src/utils/notifications.js');
    notes.markAsked();
    notes.checkStreakReminder(loadState());
    const { markOpened } = await import('../src/utils/opened-steps.js');
    markOpened('m1', 's1');
    const { storageWorks } = await import('../src/utils/browser-check.js');
    storageWorks();

    const local = keysOf(h.window.localStorage);
    const session = keysOf(globalThis.sessionStorage);
    expect(local).toContain('rc.state');
    expect(local).toEqual(expect.arrayContaining(['rc.analytics-off', 'rc.opted-out-at', 'rc.gone-ghost', 'rc.pod', 'rc.notif-asked']));
    expect(session).toContain('rc.opened-steps');
    expect([...local, ...session].filter((k) => !namespaced(k))).toEqual([]);
  });
});
