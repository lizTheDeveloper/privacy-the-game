// 7.49.4 moved every key to the rc. namespace and did not carry game state
// over. Privacy opt-outs are the exception: a player who turned sharing off or
// went ghost under the old names must stay off. They fail closed:
// - migrateLegacyOptOuts() moves them to rc.* before analytics or error
//   reporting can start (analytics-pref.js runs it when first imported, and
//   index.html's analytics loader repeats the same steps inline);
// - until a legacy key is gone, isAnalyticsOff() and hasGoneGhost() count it as
//   opted out (legacyAnalyticsOff, legacyGhost), so a failed move can't turn
//   sharing back on.
// Only these four keys are moved here (the save is carried over below). tests/legacy-optouts.test.js
// checks that the inline copy in index.html does the same as this one.
export const LEGACY_ANALYTICS_OFF_KEY = 'reclaim-city.analytics-off';
export const LEGACY_GHOST_KEY = 'reclaim-city.gone-ghost';

export const LEGACY_OPTOUT_KEYS = Object.freeze({
  [LEGACY_ANALYTICS_OFF_KEY]: 'rc.analytics-off',
  [LEGACY_GHOST_KEY]: 'rc.gone-ghost',
  'reclaim-city.opted-out-at': 'rc.opted-out-at',
  'reclaim-city.opted-out-nonce': 'rc.opted-out-nonce',
});

function defaultStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function legacyAnalyticsOff(storage = defaultStorage()) {
  try {
    return Boolean(storage) && (storage.getItem(LEGACY_ANALYTICS_OFF_KEY) === '1' || legacyGhost(storage));
  } catch {
    return false;
  }
}

export function legacyGhost(storage = defaultStorage()) {
  try {
    return Boolean(storage?.getItem(LEGACY_GHOST_KEY));
  } catch {
    return false;
  }
}

export function migrateLegacyOptOuts(storage = defaultStorage()) {
  if (!storage) return;
  try {
    // A ghost from before the rename comes across with sharing off. Going ghost
    // always turned sharing off; if they turned it back on since, they can again.
    if (storage.getItem(LEGACY_GHOST_KEY) && storage.getItem('rc.analytics-off') === null) {
      storage.setItem('rc.analytics-off', '1');
    }
    for (const [old, now] of Object.entries(LEGACY_OPTOUT_KEYS)) {
      const value = storage.getItem(old);
      if (value === null) continue;
      if (storage.getItem(now) === null) storage.setItem(now, value);
      // Drop the old key only once the new one is really there.
      if (storage.getItem(now) !== null) storage.removeItem(old);
    }
  } catch {
    // Storage blocked or full: the legacy keys stay and still count as opted out.
  }
}

// 7.49.4 also renamed the save (reclaim-city-state -> rc.state) and said "no migration: old saves are
// abandoned". Players had saves. The old key was never deleted, so the city is still in their browser:
// copy it over. The old key goes only once the new one reads back the same (a failed or full write
// leaves it for the next visit). rc.state is replaced only when it is untouched (nothing filed,
// started or ticked since the rename), so progress made after the rename is never overwritten.
export const LEGACY_SAVE_KEYS = Object.freeze({
  'reclaim-city-state': 'rc.state',
  'reclaim-city.pod': 'rc.pod',
});

function untouched(raw) {
  try {
    const s = JSON.parse(raw);
    const empty = (o) => !o || typeof o !== 'object' || Object.keys(o).length === 0;
    return empty(s.missions) && empty(s.stepProgress) && empty(s.startedMissions);
  } catch {
    return true; // unreadable: nothing in it to keep
  }
}

function readable(raw) {
  try {
    const s = JSON.parse(raw);
    return Boolean(s) && typeof s === 'object' && !Array.isArray(s);
  } catch {
    return false;
  }
}

// true when a legacy save was carried over.
export function migrateLegacySave(storage = defaultStorage()) {
  if (!storage) return false;
  let moved = false;
  try {
    for (const [old, now] of Object.entries(LEGACY_SAVE_KEYS)) {
      const value = storage.getItem(old);
      if (value === null) continue;
      const current = storage.getItem(now);
      const isState = now === 'rc.state';
      // A save we can't read stays where it is; the new key is never replaced by a worse one.
      if (isState && !readable(value)) continue;
      const replace = current === null || (isState && untouched(current) && !untouched(value));
      if (!replace) continue;
      storage.setItem(now, value);
      // Drop the old key only once the new one reads back the same.
      if (storage.getItem(now) === value) {
        storage.removeItem(old);
        moved = moved || isState;
      }
    }
  } catch {
    // Storage blocked or full: the old keys stay for the next visit.
  }
  return moved;
}
