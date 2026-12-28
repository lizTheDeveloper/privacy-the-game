// 7.49.4 renamed the save key (reclaim-city-state -> rc.state) and abandoned old saves. Players who
// came back after it saw 0% ("I lost all my progress"), but the old key was never deleted, so the
// city is still in their browser. It is carried over on load.
import { describe, it, expect } from 'vitest';
import { loadState, hasSavedState, createInitialState } from '../src/state.js';
import { migrateLegacySave } from '../src/utils/legacy-optouts.js';

function store(seed = {}) {
  const m = new Map(Object.entries(seed));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, keys: () => [...m.keys()] };
}
const played = () => {
  const s = createInitialState();
  s.missions['gmail-recon-breach'] = { status: 'completed', finding: 'no-breaches' };
  return JSON.stringify(s);
};
const SAVED = played();
const fresh = () => JSON.stringify(createInitialState());

describe('a save from before 7.49.4 comes across', () => {
  it('loads the old save and removes the old key once the new one holds it', () => {
    const st = store({ 'reclaim-city-state': SAVED });
    expect(hasSavedState(st)).toBe(true);
    expect(loadState(st).missions['gmail-recon-breach'].status).toBe('completed');
    expect(st.getItem('rc.state')).toBe(SAVED);
    expect(st.getItem('reclaim-city-state')).toBeNull();
  });

  it('replaces the empty city a returning player got after the rename', () => {
    const st = store({ 'reclaim-city-state': SAVED, 'rc.state': fresh() });
    expect(loadState(st).missions['gmail-recon-breach']?.status).toBe('completed');
  });

  it('never overwrites progress made since the rename', () => {
    const newer = JSON.parse(played());
    newer.missions['outlook-recon-breach'] = { status: 'completed' };
    delete newer.missions['gmail-recon-breach'];
    const st = store({ 'reclaim-city-state': SAVED, 'rc.state': JSON.stringify(newer) });
    const s = loadState(st);
    expect(s.missions['outlook-recon-breach'].status).toBe('completed');
    expect(s.missions['gmail-recon-breach']).toBeUndefined();
  });

  it('leaves an unreadable old save alone and starts a new city', () => {
    const st = store({ 'reclaim-city-state': '{not json' });
    expect(loadState(st).missions).toEqual({});
    expect(st.getItem('reclaim-city-state')).toBe('{not json');
  });

  it('keeps the old key when the write does not take (full storage), so the next visit tries again', () => {
    const st = store({ 'reclaim-city-state': SAVED });
    st.setItem = () => { throw new Error('QuotaExceededError'); };
    expect(migrateLegacySave(st)).toBe(false);
    expect(st.getItem('reclaim-city-state')).toBe(SAVED);
  });

  it('carries the pod choice and does nothing when there is nothing old', () => {
    const st = store({ 'reclaim-city.pod': 'north' });
    migrateLegacySave(st);
    expect(st.getItem('rc.pod')).toBe('north');
    const empty = store();
    expect(migrateLegacySave(empty)).toBe(false);
    expect(empty.keys()).toEqual([]);
  });
});
