// 7.49.4 renamed every key to rc.*. Game state starts over, but a player who
// turned sharing off or went ghost under the old names (reclaim-city.*) must
// stay off: no analytics, no error reports. Checked in the modules and in
// index.html's inline analytics loader, which decides before any module runs.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { LEGACY_OPTOUT_KEYS, migrateLegacyOptOuts } from '../src/utils/legacy-optouts.js';

const html = readFileSync('src/index.html', 'utf8');
const loader = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((s) => s.includes('__rcLoadAnalytics'));

const GHOST = JSON.stringify({ at: '2026-11-01T00:00:00.000Z', silent: false, early: false, nonce: null });
const LEGACY_OFF = { 'reclaim-city.analytics-off': '1' };
const LEGACY_GHOST = { 'reclaim-city.gone-ghost': GHOST };

function memoryStorage(seed = {}, { full = false } = {}) {
  const m = new Map(Object.entries(seed));
  return {
    m,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { if (full) throw new Error('QuotaExceededError'); m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
  };
}
const dump = (s) => Object.fromEntries([...s.m.entries()].sort());

// index.html's loader in a fake page: did it add the Umami script?
function runLoader(storage) {
  const appended = [];
  const ctx = {
    location: { hostname: 'play.multiversegames.ai' },
    localStorage: storage,
    document: { createElement: () => ({ setAttribute() {} }), head: { appendChild: (s) => appended.push(s) } },
  };
  ctx.window = ctx;
  vm.runInContext(loader, vm.createContext(ctx));
  return { loaded: appended.length > 0 };
}

// The modules, imported fresh into a browser with this storage (as on page load).
async function boot(storage) {
  vi.resetModules();
  const et = new EventTarget();
  const umami = { track: vi.fn(() => Promise.resolve()) };
  const Sentry = { init: vi.fn(), close: vi.fn(), getCurrentHub: () => ({ getClient: () => null }) };
  vi.stubGlobal('localStorage', storage);
  vi.stubGlobal('location', { hostname: 'play.multiversegames.ai', origin: 'https://play.multiversegames.ai', href: 'https://play.multiversegames.ai/reclaim-city/' });
  vi.stubGlobal('window', et);
  vi.stubGlobal('addEventListener', et.addEventListener.bind(et));
  vi.stubGlobal('removeEventListener', et.removeEventListener.bind(et));
  vi.stubGlobal('dispatchEvent', et.dispatchEvent.bind(et));
  vi.stubGlobal('umami', umami);
  vi.stubGlobal('Sentry', Sentry);
  const pref = await import('../src/utils/analytics-pref.js');
  const ghost = await import('../src/utils/ghost.js');
  const analytics = await import('../src/utils/analytics.js');
  const errors = await import('../src/utils/errors.js');
  errors.initErrorTracking();
  analytics.track('probe');
  return { pref, ghost, errors, umami, Sentry };
}

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe('migrateLegacyOptOuts', () => {
  it('moves sharing-off to rc.analytics-off and drops the old key', () => {
    const s = memoryStorage({ ...LEGACY_OFF, 'umami.disabled': '1' });
    migrateLegacyOptOuts(s);
    expect(dump(s)).toEqual({ 'rc.analytics-off': '1', 'umami.disabled': '1' });
  });

  it('moves a ghost (value kept) and turns sharing off with it', () => {
    const s = memoryStorage(LEGACY_GHOST);
    migrateLegacyOptOuts(s);
    expect(dump(s)).toEqual({ 'rc.analytics-off': '1', 'rc.gone-ghost': GHOST });
  });

  it('moves the opt-out time and nonce as they were', () => {
    const s = memoryStorage({ ...LEGACY_OFF, 'reclaim-city.opted-out-at': '2026-11-02T03:04:05.000Z', 'reclaim-city.opted-out-nonce': 'ab12' });
    migrateLegacyOptOuts(s);
    expect(dump(s)).toEqual({ 'rc.analytics-off': '1', 'rc.opted-out-at': '2026-11-02T03:04:05.000Z', 'rc.opted-out-nonce': 'ab12' });
  });

  it('never overwrites an rc.* value already there', () => {
    const s = memoryStorage({ 'reclaim-city.opted-out-at': 'old', 'rc.opted-out-at': 'new' });
    migrateLegacyOptOuts(s);
    expect(dump(s)).toEqual({ 'rc.opted-out-at': 'new' });
  });

  it('moves only the four opt-out keys: game state is not carried over', () => {
    expect(Object.keys(LEGACY_OPTOUT_KEYS).sort()).toEqual(['reclaim-city.analytics-off', 'reclaim-city.gone-ghost', 'reclaim-city.opted-out-at', 'reclaim-city.opted-out-nonce']);
    expect(Object.values(LEGACY_OPTOUT_KEYS).every((k) => k.startsWith('rc.'))).toBe(true);
    const state = { 'reclaim-city-state': '{"version":1}', 'reclaim-city.pod': 'p1', reclaim_last_visit: '1', 'rc-opened-steps': '[]' };
    const s = memoryStorage(state);
    migrateLegacyOptOuts(s);
    expect(dump(s)).toEqual(Object.fromEntries(Object.entries(state).sort()));
  });

  it('a full storage keeps the old key (nothing is lost)', () => {
    const s = memoryStorage(LEGACY_OFF, { full: true });
    migrateLegacyOptOuts(s);
    expect(dump(s)).toEqual(LEGACY_OFF);
  });
});

describe.each([
  ['a legacy sharing-off', LEGACY_OFF],
  ['a legacy ghost', LEGACY_GHOST],
])('%s keeps analytics and error reports off', (_name, seed) => {
  it('modules: migrated on import; nothing tracked, GlitchTip never started', async () => {
    const s = memoryStorage(seed);
    const { pref, errors, umami, Sentry } = await boot(s);
    expect(pref.isAnalyticsOff()).toBe(true);
    expect(errors.errorReportsAllowed()).toBe(false);
    expect(umami.track).not.toHaveBeenCalled();
    expect(Sentry.init).not.toHaveBeenCalled();
    expect(Object.keys(dump(s)).filter((k) => k in LEGACY_OPTOUT_KEYS)).toEqual([]);
  });

  it('modules: a legacy key that could not be moved still counts as opted out', async () => {
    const s = memoryStorage(seed, { full: true });
    const { pref, ghost, errors, umami, Sentry } = await boot(s);
    expect(dump(s)).toEqual(seed); // not moved
    expect(pref.isAnalyticsOff()).toBe(true);
    if (seed === LEGACY_GHOST) expect(ghost.hasGoneGhost()).toBe(true);
    expect(errors.errorReportsAllowed()).toBe(false);
    expect(umami.track).not.toHaveBeenCalled();
    expect(Sentry.init).not.toHaveBeenCalled();
  });

  it('modules: a legacy key that shows up after import still counts (no timing gap)', async () => {
    const s = memoryStorage({});
    const { pref, errors } = await boot(s);
    expect(pref.isAnalyticsOff()).toBe(false);
    for (const [k, v] of Object.entries(seed)) s.m.set(k, v);
    expect(pref.isAnalyticsOff()).toBe(true);
    expect(errors.errorReportsAllowed()).toBe(false);
  });

  it('index.html loader: the Umami script is not added, and the key is moved', () => {
    const s = memoryStorage(seed);
    expect(runLoader(s).loaded).toBe(false);
    expect(Object.keys(dump(s)).filter((k) => k in LEGACY_OPTOUT_KEYS)).toEqual([]);
    expect(s.getItem('rc.analytics-off')).toBe('1');
  });

  it('index.html loader: storage that cannot be written still keeps it off', () => {
    const s = memoryStorage(seed, { full: true });
    expect(runLoader(s).loaded).toBe(false);
    expect(dump(s)).toEqual(seed);
  });
});

describe('index.html loader and legacy-optouts.js do the same thing', () => {
  it('with no opt-out the script loads and nothing is written', () => {
    const s = memoryStorage({ 'reclaim-city-state': '{}' });
    expect(runLoader(s).loaded).toBe(true);
    expect(dump(s)).toEqual({ 'reclaim-city-state': '{}' });
  });

  it.each([
    [{ ...LEGACY_OFF }],
    [{ ...LEGACY_GHOST }],
    [{ ...LEGACY_OFF, ...LEGACY_GHOST, 'reclaim-city.opted-out-at': 't', 'reclaim-city.opted-out-nonce': 'n' }],
    [{ 'reclaim-city.opted-out-at': 't', 'rc.opted-out-at': 'kept' }],
    [{ 'reclaim-city.analytics-off': '0' }],
    [{ 'reclaim-city.pod': 'p1', 'reclaim-city-state': '{}' }],
  ])('same storage afterwards for %j', (seed) => {
    const inline = memoryStorage(seed);
    const mod = memoryStorage(seed);
    runLoader(inline);
    migrateLegacyOptOuts(mod);
    expect(dump(inline)).toEqual(dump(mod));
  });
});
