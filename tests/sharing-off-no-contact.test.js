// "Sharing is off. Nothing from this browser is sent." Pinned end to end for
// the two things that can leave the browser on their own: the Umami analytics
// script (index.html's loader) and the Sentry bundle (GlitchTip reports).
// Every network door a page has is stubbed; with sharing off none may open,
// even with the real vendored Sentry bundle loaded and an error thrown.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');
const loaderSource = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((s) => s.includes('__rcLoadAnalytics'));
const sentryBundle = readFileSync(new URL('../src/vendor/sentry-7.119.0.bundle.min.js', import.meta.url), 'utf8');

function memoryStorage(initial = {}) {
  const m = new Map(Object.entries(initial));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

// A page's network doors, recording every attempt.
function fakeBrowser({ off, hostname = 'play.multiversestudios.xyz' }) {
  const contacted = [];
  const appended = [];
  const win = {
    localStorage: memoryStorage(off ? { 'reclaim-city.analytics-off': '1' } : {}),
    location: { hostname, origin: `https://${hostname}`, href: `https://${hostname}/reclaim-city/` },
    document: {
      createElement: () => ({ setAttribute(k, v) { this[k] = v; } }),
      head: { appendChild: (el) => appended.push(el) },
    },
    fetch: (u) => { contacted.push(`fetch ${u}`); return Promise.resolve({ ok: true }); },
    navigator: { sendBeacon: (u) => { contacted.push(`beacon ${u}`); return true; }, userAgent: 'test' },
    XMLHttpRequest: class { open(_m, u) { contacted.push(`xhr ${u}`); } send() {} setRequestHeader() {} },
    Image: class { set src(u) { contacted.push(`img ${u}`); } },
    WebSocket: class { constructor(u) { contacted.push(`ws ${u}`); } },
    addEventListener() {}, removeEventListener() {},
    setTimeout, clearTimeout,
  };
  win.window = win;
  win.self = win;
  return { win, contacted, appended };
}

const run = (code, win) => vm.runInContext(code, vm.createContext(win));

describe('sharing off: no analytics or error endpoint is contacted', () => {
  it('finds the page loader (the scan itself still works)', () => {
    expect(loaderSource).toContain('analytics-off');
  });

  it('analytics: the Umami script is never added when sharing is off', () => {
    const { win, appended, contacted } = fakeBrowser({ off: true });
    run(loaderSource, win);
    expect(appended).toEqual([]);
    expect(contacted).toEqual([]);
    expect(win.__rcAnalyticsLoaded).toBeUndefined();
  });

  it('analytics: with sharing on, the script comes from our own Umami host and this game\'s property', () => {
    const { win, appended } = fakeBrowser({ off: false });
    run(loaderSource, win);
    expect(appended).toHaveLength(1);
    expect(appended[0].src).toBe('https://analytics.multiversestudios.xyz/script.js');
    expect(appended[0]['data-website-id']).toBe('9a3e18e2-56a6-4b69-90af-d88db951b600');
  });

  it('errors: the real Sentry bundle loads and an error is thrown, and nothing is contacted while sharing is off', async () => {
    const { win, contacted } = fakeBrowser({ off: true });
    const ctx = vm.createContext(win);
    vm.runInContext(`${sentryBundle}\n;window.Sentry = Sentry;`, ctx);
    expect(typeof win.Sentry.init).toBe('function');

    vi.resetModules();
    const saved = Object.fromEntries(['localStorage', 'window', 'location', 'Sentry', 'addEventListener', 'removeEventListener', 'dispatchEvent']
      .map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
    const et = new EventTarget();
    Object.assign(globalThis, { localStorage: win.localStorage, location: win.location, Sentry: win.Sentry,
      window: et, addEventListener: et.addEventListener.bind(et), removeEventListener: et.removeEventListener.bind(et), dispatchEvent: et.dispatchEvent.bind(et) });
    const initSpy = vi.spyOn(win.Sentry, 'init');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const errors = await import('../src/utils/errors.js');
      errors.initErrorTracking();
      expect(errors.captureError(new Error('boom'), { operation: 'test' })).toBe(false);
      await new Promise((r) => setTimeout(r, 20));
      expect(initSpy).not.toHaveBeenCalled();
      expect(contacted).toEqual([]);
    } finally {
      for (const [k, d] of Object.entries(saved)) { if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k]; }
      vi.restoreAllMocks();
    }
  });

  it('errors: with sharing on, the same path does start GlitchTip (so the off result above means something)', async () => {
    const { win } = fakeBrowser({ off: false });
    vm.runInContext(`${sentryBundle}\n;window.Sentry = Sentry;`, vm.createContext(win));
    vi.resetModules();
    const saved = Object.fromEntries(['localStorage', 'window', 'location', 'Sentry', 'addEventListener', 'removeEventListener', 'dispatchEvent']
      .map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
    const et = new EventTarget();
    Object.assign(globalThis, { localStorage: win.localStorage, location: win.location, Sentry: { init: vi.fn(), close: vi.fn(), captureException: vi.fn() },
      window: et, addEventListener: et.addEventListener.bind(et), removeEventListener: et.removeEventListener.bind(et), dispatchEvent: et.dispatchEvent.bind(et) });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const errors = await import('../src/utils/errors.js');
      errors.initErrorTracking();
      expect(globalThis.Sentry.init).toHaveBeenCalledTimes(1);
      expect(globalThis.Sentry.init.mock.calls[0][0].dsn).toContain('@errors.multiversegames.ai/15');
    } finally {
      for (const [k, d] of Object.entries(saved)) { if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k]; }
      vi.restoreAllMocks();
    }
  });
});
