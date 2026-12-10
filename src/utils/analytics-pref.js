// Players can turn off anonymous play stats. Off means the analytics script is
// never loaded (index.html checks ANALYTICS_OFF_KEY before injecting it), and
// Umami's own `umami.disabled` flag is set so a script already loaded this
// session stops sending immediately.
import { migrateLegacyOptOuts, legacyAnalyticsOff } from './legacy-optouts.js';

export const ANALYTICS_OFF_KEY = 'rc.analytics-off';
export const UMAMI_DISABLED_KEY = 'umami.disabled';

// Remembered for this page load too, so blocked storage can't leave sharing on
// after the player turned it off.
let offInMemory = false;

// Opt-outs saved under the pre-7.49.4 names move to rc.* before anything that
// reads them (errors.js, ghost.js, analytics.js all import this module first).
migrateLegacyOptOuts();

export function isAnalyticsOff() {
  if (offInMemory) return true;
  try {
    return localStorage.getItem(ANALYTICS_OFF_KEY) === '1' || legacyAnalyticsOff(localStorage);
  } catch {
    return false;
  }
}

// Fired on the window whenever sharing or the ghost flag changes, so error
// reporting (utils/errors.js) starts or stops with it.
export const SHARING_EVENT = 'reclaim-city:sharing';
export function announceSharingChange() {
  try {
    globalThis.dispatchEvent?.(new Event(SHARING_EVENT));
  } catch {
    // No window (tests without one): nothing is listening.
  }
}

export function setAnalyticsOff(off) {
  offInMemory = Boolean(off);
  try {
    if (off) {
      localStorage.setItem(ANALYTICS_OFF_KEY, '1');
      localStorage.setItem(UMAMI_DISABLED_KEY, '1');
    } else {
      localStorage.removeItem(ANALYTICS_OFF_KEY);
      localStorage.removeItem(UMAMI_DISABLED_KEY);
    }
  } catch {
    // Storage blocked (private mode): nothing persists, and nothing to undo.
  }
  announceSharingChange();
}

// When this browser last turned sharing off (sent `opted-out`), so the game can
// tell whether tonight's run has deleted its data yet.
export const OPTED_OUT_AT_KEY = 'rc.opted-out-at';
// The random nonce sent with that `opted-out`. Only a cancel carrying the same
// nonce stops tonight's purge, so nobody else on a shared connection can.
export const OPTED_OUT_NONCE_KEY = 'rc.opted-out-nonce';

// 16 random bytes as hex, or null if the browser has no crypto (then the
// deletion simply can't be cancelled, which fails safe).
export function newNonce() {
  try {
    const bytes = new Uint8Array(16);
    globalThis.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return null;
  }
}

export function getOptedOutNonce() {
  try {
    return localStorage.getItem(OPTED_OUT_NONCE_KEY) || null;
  } catch {
    return null;
  }
}

export function getOptedOutAt() {
  try {
    return localStorage.getItem(OPTED_OUT_AT_KEY) || null;
  } catch {
    return null;
  }
}

export function setOptedOutAt(iso, nonce = null) {
  try {
    if (iso) {
      localStorage.setItem(OPTED_OUT_AT_KEY, iso);
      if (nonce) localStorage.setItem(OPTED_OUT_NONCE_KEY, nonce);
      else localStorage.removeItem(OPTED_OUT_NONCE_KEY);
    } else {
      localStorage.removeItem(OPTED_OUT_AT_KEY);
      localStorage.removeItem(OPTED_OUT_NONCE_KEY);
    }
  } catch {
    // Storage blocked: nothing to remember.
  }
}
