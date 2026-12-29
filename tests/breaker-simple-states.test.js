// Breaker round on the four item states, RESUME, the account picker, the deferral screen, the
// hidden "same address?" question and 'pw-none' (simple-integration). Each failing test is named
// for the behaviour it says is wrong and what that costs the player.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createInitialState, updateMission, resumeMission, toggleAccount, loadState, saveState } from '../src/state.js';
import { MISSIONS } from '../src/data/missions.js';
import { findMission } from '../src/data/custom-missions.js';
import { missionState } from '../src/utils/mission-status.js';
import { visibleSteps, stepKey, markStep, setReadLevel } from '../src/utils/reading.js';
import { nextAvailableMission } from '../src/screens/city-map.js';
import { renderNext, nextUp, accountProgress } from '../src/screens/next.js';
import { renderDebrief } from '../src/screens/debrief.js';
import { fileDebrief, applyRecheck, missionEventData } from '../src/utils/debrief.js';
import { restoreEvents } from '../src/utils/restore.js';
import { calcDistrictProgress } from '../src/utils/calc.js';
import { emailBreachRecord } from '../src/utils/password-need.js';
import { currentBurst, neededResets } from '../src/utils/bursts.js';
import { bootApp } from './helpers/app-harness.mjs';

vi.setConfig({ testTimeout: 30000 });
afterEach(() => vi.unstubAllGlobals());

const byId = (id) => MISSIONS.find((m) => m.id === id);
const simple = () => setReadLevel(createInitialState(), 'simplest');
const skip = (s, id, extra = {}) => updateMission(s, id, { status: 'skipped', ...extra });
const done = (s, id, extra = {}) => updateMission(s, id, { status: 'completed', ...extra });
const allDone = () => {
  const s = simple();
  for (const m of MISSIONS) if (!m.legacy) s.missions[m.id] = { status: 'completed' };
  return s;
};
const store = (seed = {}) => {
  const m = new Map(Object.entries(seed));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } };
};
// The next card and the "For later" list: what What's next offers, without the My progress fold.
const offered = (html) => html.split('<details class="guide-progress">')[0];

describe('pw-none answers one question, not the whole check', () => {
  it('money moved that the player did not move must not read "Doesn’t apply to me" just because they save no passwords', () => {
    const bank = byId('primary_bank-recon-password');
    const amazon = byId('amazon-recon-activity');
    let s = simple();
    s = done(s, bank.id, { pw_status: 'pw-none', activity: 'activity-confirmed' });
    s = done(s, amazon.id, { pw_status: 'pw-none', orders: 'orders-unknown', activity: 'activity-clean' });
    expect([missionState(s, bank), missionState(s, amazon)]).not.toContain('na');
  });
});

describe('RESUME', () => {
  const twoPaused = () => {
    let s = simple();
    const a = nextAvailableMission(s);
    s = skip(s, a.id, { finding: 'skip' });
    const b = nextAvailableMission(s);
    s = skip(s, b.id, { finding: 'skip' });
    return { s, a, b };
  };

  it('a resumed mission must not vanish from What’s next when the player leaves without finishing it', () => {
    // Put off a check that is not the first one (from its district row), then tap RESUME.
    let s = simple();
    const first = nextAvailableMission(s);
    const later = 'outlook-recon-breach';
    expect(first.id).not.toBe(later);
    s = skip(s, later, { finding: 'skip' });
    expect(offered(renderNext(s))).toContain(`data-paused-mission="${later}"`);
    s = resumeMission(s, later);
    // They looked at the briefing, ticked nothing, went home: gone from "For later" and not the card.
    expect(offered(renderNext(s))).toContain(`="${later}"`);
  });

  it('a resumed mission must not say "Not started" in My progress (the player did start it)', () => {
    const { s: paused, b } = twoPaused();
    const s = resumeMission(paused, b.id);
    const row = accountProgress(s, 'master-keys').split(`data-check="${b.id}"`)[1].split('</li>')[0];
    expect(row).not.toContain('Not started');
  });

  it('skip → resume → file: resumedAt goes, the mission is done, and a save round trip keeps it so', () => {
    const { s: paused, b } = twoPaused();
    let s = resumeMission(paused, b.id);
    s = done(s, b.id, { finding: 'no-breaches' });
    const st = store();
    saveState(s, st);
    const back = loadState(st);
    expect(back.missions[b.id].resumedAt).toBeUndefined();
    expect(missionState(back, b)).toBe('done');
    expect(offered(renderNext(back))).not.toContain(`data-mission="${b.id}"`);
  });

  it('in the real app, RESUME from a district row saves resumedAt and sends nothing about it', async () => {
    const s = skip(simple(), 'gmail-recon-breach', { finding: 'skip' });
    const h = await bootApp({ state: s, hash: '#/district/master-keys?tab=recon' });
    await h.click('resume-mission', { mission: 'gmail-recon-breach' });
    expect(h.state().missions['gmail-recon-breach'].resumedAt).toBeTruthy();
    expect(JSON.stringify(h.egress())).not.toMatch(/resum/i);
  });
});

describe('"Come back later" must not loop or dead-end', () => {
  it('a mission whose every step is "for later" must not stay the KEEP GOING card ahead of everything else', () => {
    let s = simple();
    const m = byId('facebook-recon-password');
    for (const k of visibleSteps(m, s).map(stepKey)) s = markStep(s, m.id, k, 'skipped');
    expect(nextUp(s)?.mission.id).not.toBe(m.id);
  });

  it('pausing three password resets must not hide the other resets behind "Everything else is done"', () => {
    const s = allDone();
    const accounts = ['primary_bank', 'credit_card', 'paypal', 'venmo', 'cashapp'];
    for (const a of accounts) {
      s.missions[`${a}-recon-password`] = { status: 'completed', pw_status: 'pw-leaked', activity: 'activity-clean' };
      delete s.missions[`${a}-fortify-password`];
    }
    expect(neededResets(s).length).toBe(5);
    let t = { ...s, passwordBurst: { ids: currentBurst(s), startedAt: '2026-12-28T00:00:00.000Z' } };
    for (const id of t.passwordBurst.ids) t = skip(t, id, { action: 'later' });
    const open = neededResets(t).filter((m) => !t.missions[m.id]);
    expect(open.length).toBe(2);
    const card = offered(renderNext(t));
    expect(card).not.toContain('Everything else is done');
    expect(open.map((m) => m.id)).toContain(nextAvailableMission(t)?.id);
  });

  it('everything paused: no next card, no "You did every mission", each has a RESUME', () => {
    let s = simple();
    for (let m = nextAvailableMission(s), i = 0; m && i < 500; m = nextAvailableMission(s), i++) s = skip(s, m.id);
    expect(nextAvailableMission(s)).toBeNull();
    expect(nextUp(s)).toBeNull();
    const html = renderNext(s);
    expect(html).not.toContain('You did every mission');
    expect(html).toContain('data-action="resume-mission"');
  });

  it('a paused mission that is the only one left in its district does not finish the district', () => {
    const s = allDone();
    s.missions['gmail-recon-breach'] = { status: 'skipped' };
    expect(calcDistrictProgress(s, 'master-keys').percent).toBeLessThan(100);
    expect(restoreEvents(s).filter((e) => e.name === 'district-completed' && e.data.district === 'master-keys')).toEqual([]);
  });
});

describe('"Is this the same address as your iCloud?" when iCloud is gone or paused', () => {
  const APPLE = 'apple_id-recon-breach';
  // What the walkthrough player's save holds: Apple ID filed as "same as iCloud", iCloud skipped.
  const oldSave = () => {
    let s = simple();
    s = skip(s, 'icloud-recon-breach', { finding: 'skip' });
    s.missions[APPLE] = { status: 'completed', same_address: 'same-as-icloud', completedAt: '2026-11-02T10:00:00.000Z' };
    return s;
  };

  it('an old save’s filed report must still show the "it’s my iCloud address" answer the player gave', () => {
    const html = renderDebrief(oldSave(), APPLE);
    expect(html).toContain('it’s my iCloud address');
  });

  it('re-checking after turning iCloud off must record the new breach result for Apple ID, not keep "same as iCloud"', () => {
    const s = toggleAccount(oldSave(), 'icloud', false);
    const next = applyRecheck(s, findMission(s, APPLE), { finding: '3plus-breaches', password_exposed: 'yes' });
    expect(next.missions[APPLE].finding).toBe('3plus-breaches');
    expect(next.missions[APPLE].same_address).toBeUndefined();
    expect(emailBreachRecord(next, 'apple_id')?.finding).toBe('3plus-breaches');
  });

  it('the Apple ID sign-in check must not lean on an iCloud sign-in check the player put off', () => {
    let s = done(simple(), 'icloud-recon-breach', { finding: 'no-breaches' });
    s = skip(s, 'icloud-recon-login', { finding: 'skip' });
    const ids = findMission(s, 'apple_id-recon-login').debriefQs.map((q) => q.id);
    expect(ids).not.toContain('same_address');
  });
});

describe('pw-none stays on the device and is not a skip or a leak', () => {
  it('every report that offers it files as completed, and neither live event nor restore carries it', () => {
    let s = { ...simple(), passwordManager: 'none' };
    const missions = MISSIONS.filter((m) => !m.legacy && m.debriefQs?.some((q) => q.options?.some((o) => o.value === 'pw-none')));
    expect(missions.length).toBeGreaterThan(20);
    for (const m of missions) {
      const answers = {};
      for (const q of m.debriefQs) {
        const o = q.options?.find((x) => x.value === 'pw-none') || q.options?.find((x) => x.severity === 'safe') || q.options?.[0];
        answers[q.id] = q.multi ? [o.value] : o.value;
      }
      const filed = fileDebrief(s, m, answers);
      expect(filed?.state.missions[m.id].status, m.id).toBe('completed');
      expect(JSON.stringify(missionEventData(m, filed.state.missions[m.id])), m.id).not.toContain('pw-none');
      s = filed.state;
    }
    expect(JSON.stringify(restoreEvents(s))).not.toContain('pw-none');
    expect(neededResets(s)).toEqual([]);
  });
});

describe('old saves', () => {
  it('load → save → load changes nothing: skipped (incl. a replaced check), accounts off, skipped steps on a filed mission', () => {
    const s = simple();
    s.missions['amazon-recon-breach'] = { status: 'skipped', finding: 'skip' };
    s.missions['gmail-recon-breach'] = { status: 'completed', finding: 'no-breaches', completedAt: '2026-11-01T00:00:00.000Z' };
    s.accounts.ebay.enabled = false;
    s.stepProgress = { 'gmail-recon-breach': { marks: { a: 'skipped' }, at: '2026-11-01T00:00:00.000Z' } };
    for (const a of Object.values(s.accounts)) delete a.have;
    const first = loadState(store({ 'rc.state': JSON.stringify(s) }));
    const st = store();
    saveState(first, st);
    expect(loadState(st)).toEqual(first);
    expect(first.missions).toEqual(s.missions);
    expect(first.stepProgress).toEqual(s.stepProgress);
    expect(first.accounts.ebay).toEqual(s.accounts.ebay);
    expect(() => renderNext(first)).not.toThrow();
  });
});
