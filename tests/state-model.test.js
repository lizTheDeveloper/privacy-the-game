// Simple-mode walkthrough (2026-12): honest states, no deferral loop, per-account progress.
// (a) "Couldn't check" came straight back as the next mission; (b) "ALL 4 STEPS DONE (3 skipped)"
// with confetti; (c) My progress was one part bar; (d) a paused row's START looked switched off;
// (e) the Marketplace picker started with every account ticked; (f) Apple ID asked whether it was
// the same address as an iCloud the player had skipped.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createInitialState, updateMission, resumeMission, answerHave, toggleAccount, loadState, saveState } from '../src/state.js';
import { MISSIONS } from '../src/data/missions.js';
import { findMission } from '../src/data/custom-missions.js';
import {
  ITEM_STATES, ANSWER_STATES, answerState, missionState, isPaused, stateCounts, worthCelebrating, countsLine,
  partnerAskGone, accountHave,
} from '../src/utils/mission-status.js';
import { visibleSteps, stepKey, markStep, progressFor, progressLabel, setReadLevel } from '../src/utils/reading.js';
import { nextAvailableMission } from '../src/screens/city-map.js';
import { renderNext, nextUp, pausedMissions, accountProgress, allAccountProgress, nextChoices } from '../src/screens/next.js';
import { renderBriefing } from '../src/screens/briefing.js';
import { renderDebrief } from '../src/screens/debrief.js';
import { renderDistrict } from '../src/screens/district.js';
import { fileDebrief, missionEventData, debriefRecord } from '../src/utils/debrief.js';
import { restoreEvents } from '../src/utils/restore.js';
import { nowPlayingText } from '../src/utils/focus-music.js';
import { stateBadge } from '../src/components/state-badge.js';
import { bootApp } from './helpers/app-harness.mjs';

vi.setConfig({ testTimeout: 30000 });
afterEach(() => vi.unstubAllGlobals());

const byId = (id) => MISSIONS.find((m) => m.id === id);
const simple = () => setReadLevel(createInitialState(), 'simplest');
const store = (seed = {}) => {
  const m = new Map(Object.entries(seed));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } };
};

describe('four plain states, each an icon and a word', () => {
  it('Done, Come back later, Doesn’t apply to me, Needs a look', () => {
    expect(Object.keys(ITEM_STATES)).toEqual(['done', 'paused', 'na', 'look']);
    for (const s of Object.values(ITEM_STATES)) {
      expect(s.icon).toBeTruthy();
      expect(s.word).toBeTruthy();
    }
    for (const id of Object.keys(ITEM_STATES)) {
      const html = stateBadge(id);
      expect(html).toContain(ITEM_STATES[id].icon);
      expect(html).toContain(ITEM_STATES[id].word);
      expect(html).toContain(`data-state="${id}"`);
    }
  });

  it('one table maps an answer to a state; an option can say its own, and severity skip is paused', () => {
    expect(answerState(null, 'skip')).toBe('paused');
    expect(answerState(null, 'later')).toBe('paused');
    expect(answerState(null, 'unsure')).toBe('look');
    expect(answerState(null, 'no-account')).toBe('na');
    expect(answerState(null, 'no-breaches')).toBeNull();
    expect(answerState({ options: [{ value: 'need-account', severity: 'skip' }] }, 'need-account')).toBe('paused');
    expect(answerState({ options: [{ value: 'none', state: 'na' }] }, 'none')).toBe('na');
    expect(ANSWER_STATES.skip).toBe('paused');
  });

  it('a mission: done, paused, doesn’t apply, needs a look, or nothing yet', () => {
    const gmail = byId('gmail-recon-breach');
    let s = createInitialState();
    expect(missionState(s, gmail)).toBeNull();
    expect(missionState(updateMission(s, gmail.id, { status: 'completed', finding: 'no-breaches' }), gmail)).toBe('done');
    expect(missionState(updateMission(s, gmail.id, { status: 'skipped', finding: 'skip' }), gmail)).toBe('paused');
    expect(missionState(toggleAccount(s, 'gmail', false), gmail)).toBe('na');
    // An answer that says "not sure" on a filed check: needs a look.
    const unsureQ = MISSIONS.find((m) => m.debriefQs?.some((q) => q.options?.some((o) => o.value === 'unsure')));
    const q = unsureQ.debriefQs.find((x) => x.options?.some((o) => o.value === 'unsure'));
    s = updateMission(createInitialState(), unsureQ.id, { status: 'completed', [q.id]: 'unsure' });
    expect(missionState(s, unsureQ)).toBe('look');
  });
});

describe('(b) completion copy is honest', () => {
  const FB = byId('facebook-recon-password');
  function oneDoneThreeSkipped() {
    let s = simple();
    const keys = visibleSteps(FB, s).map(stepKey);
    expect(keys.length).toBe(4);
    s = markStep(s, FB.id, keys[0], 'done');
    for (const k of keys.slice(1)) s = markStep(s, FB.id, k, 'skipped');
    return s;
  }

  it('1 done and 3 skipped reads "1 done", "3 for later": no "ALL 4 STEPS DONE", no confetti', () => {
    const s = oneDoneThreeSkipped();
    const p = progressFor(s, FB.id, visibleSteps(FB, s));
    expect(p.counts).toEqual({ done: 1, paused: 3, na: 0, look: 0 });
    expect(countsLine(p.counts)).toBe('1 done, 3 for later');
    expect(worthCelebrating(p.counts)).toBe(false);
    const html = renderBriefing(s, FB.id);
    expect(html).not.toContain('STEPS DONE');
    expect(html).not.toContain('skipped)');
    expect(html).toContain('1 done');
    expect(html).toContain('3 for later');
    expect(html).not.toContain('class="confetti"');
    expect(html).not.toContain('Nice work');
    expect(progressLabel(p)).toBe('1 done, 3 for later — file your report');
    expect(nowPlayingText({ missionTitle: 'x', progress: p }).title).toBe('1 done, 3 for later · file your report');
  });

  it('every step done still celebrates', () => {
    let s = simple();
    for (const k of visibleSteps(FB, s).map(stepKey)) s = markStep(s, FB.id, k, 'done');
    const html = renderBriefing(s, FB.id);
    expect(html).toContain('ALL 4 STEPS DONE');
    expect(html).toContain('class="confetti"');
  });

  it('nothing done (all skipped) is never a celebration', () => {
    expect(worthCelebrating({ done: 0, paused: 0, na: 2, look: 0 })).toBe(false);
    expect(worthCelebrating({ done: 2, paused: 1, na: 0, look: 0 })).toBe(false);
    expect(worthCelebrating({ done: 1, paused: 0, na: 3, look: 0 })).toBe(true);
  });
});

describe('(a) a paused mission is not the next one until Resume', () => {
  it('Couldn’t check on the first mission: Next moves on, and stays moved on', () => {
    let s = simple();
    const first = nextAvailableMission(s);
    s = updateMission(s, first.id, { status: 'skipped', finding: 'skip' });
    expect(isPaused(s.missions[first.id])).toBe(true);
    const second = nextAvailableMission(s);
    expect(second.id).not.toBe(first.id);
    expect(nextUp(s).mission.id).not.toBe(first.id);
    s = updateMission(s, second.id, { status: 'skipped', finding: 'skip' });
    expect([first.id, second.id]).not.toContain(nextAvailableMission(s).id);
    expect(pausedMissions(s).map((m) => m.id)).toEqual([first.id, second.id]);
  });

  it('Resume makes it the next one again; skipping it again pauses it again', () => {
    let s = simple();
    const first = nextAvailableMission(s);
    s = updateMission(s, first.id, { status: 'skipped', finding: 'skip' });
    s = resumeMission(s, first.id, '2026-12-28T10:00:00.000Z');
    expect(s.missions[first.id].resumedAt).toBe('2026-12-28T10:00:00.000Z');
    expect(s.missions[first.id].status).toBe('skipped');
    expect(nextAvailableMission(s).id).toBe(first.id);
    expect(pausedMissions(s)).toEqual([]);
    s = updateMission(s, first.id, { status: 'skipped', finding: 'skip' });
    expect(s.missions[first.id].resumedAt).toBeUndefined();
    expect(nextAvailableMission(s).id).not.toBe(first.id);
  });

  it('resumeMission leaves anything that is not paused alone', () => {
    const s = updateMission(simple(), 'gmail-recon-breach', { status: 'completed', finding: 'no-breaches' });
    expect(resumeMission(s, 'gmail-recon-breach')).toBe(s);
    expect(resumeMission(s, 'outlook-recon-breach')).toBe(s);
  });

  it('right after a deferral: "Choose another task" and "Come back to this later", not the next card yet', () => {
    const s = updateMission(simple(), 'gmail-recon-breach', { status: 'skipped', finding: 'skip' });
    const html = renderNext(s, { filed: { id: 'gmail-recon-breach', reaction: { line: 'Kept open.', feeling: 'thinkingA' } } });
    expect(html).toContain('Saved for later');
    expect(html).toContain('data-action="next-choose"');
    expect(html).toContain('Choose another task');
    expect(html).toContain('data-action="next-later"');
    expect(html).toContain('Come back to this later');
    expect(html).not.toContain('data-next-card');
    expect(html).not.toContain('class="confetti"');
    const later = renderNext(s, { filed: { id: 'gmail-recon-breach', chose: 'later' } });
    expect(later).toContain('You can stop here');
    expect(later).toContain('data-paused-mission="gmail-recon-breach"');
    // Chosen another: the card is a different mission, and the paused one has a full-strength Resume.
    const after = renderNext(s);
    expect(after).toMatch(/data-next-card="next" data-mission="(?!gmail-recon-breach)/);
    expect(after).toContain('data-action="resume-mission" data-mission="gmail-recon-breach"');
    expect(after).toContain('btn-resume');
  });

  it('only paused ones left: not "You did every mission"', () => {
    let s = simple();
    for (const m of MISSIONS) if (!m.legacy) s.missions[m.id] = { status: 'completed' };
    s.missions['gmail-recon-breach'] = { status: 'skipped', finding: 'skip' };
    const html = renderNext(s);
    expect(html).not.toContain('You did every mission');
    expect(html).toContain('data-next-card="paused-only"');
    expect(html).toContain('data-paused-mission="gmail-recon-breach"');
  });

  it('in the real app: Resume, then Choose another task', async () => {
    const s = updateMission(simple(), 'gmail-recon-breach', { status: 'skipped', finding: 'skip' });
    const h = await bootApp({ state: s, hash: '#/next' });
    await h.click('resume-mission', { mission: 'gmail-recon-breach' });
    expect(h.state().missions['gmail-recon-breach'].resumedAt).toBeTruthy();
    expect(h.location.hash).toBe('#/mission/gmail-recon-breach/briefing');
    await h.click('next-choose');
    await h.click('next-later');
    expect(h.egress().filter((r) => r[0] === 'umami.track' && /resum|paused/.test(JSON.stringify(r)))).toEqual([]);
  });
});

describe('(c) My progress lists each account with its checks and their states', () => {
  it('Done, paused and not started show under their accounts; an account turned off says it doesn’t apply', () => {
    let s = simple();
    s = updateMission(s, 'gmail-recon-breach', { status: 'completed', finding: 'no-breaches' });
    s = updateMission(s, 'outlook-recon-breach', { status: 'skipped', finding: 'skip' });
    s = toggleAccount(s, 'yahoo', false);
    const html = accountProgress(s, 'master-keys');
    expect(html).toContain('data-account-progress="gmail"');
    expect(html).toMatch(/data-check="gmail-recon-breach" data-check-state="done"/);
    expect(html).toMatch(/data-check="outlook-recon-breach" data-check-state="paused"/);
    expect(html).toMatch(/data-check="gmail-recon-login" data-check-state="none"/);
    expect(html).toMatch(/data-account-progress="yahoo"[\s\S]*?data-state="na"/);
    expect(renderNext(s)).toContain('data-account-progress-list');
  });
});

describe('(d) a paused row in the district: its state in words and a full-strength RESUME', () => {
  it('no SKIPPED + dim START; not dimmed with the done rows', () => {
    const m = MISSIONS.find((x) => x.accountId === 'amazon' && x.phase === 'recon' && !x.legacy);
    const s = updateMission(setReadLevel(createInitialState(), 'full'), m.id, { status: 'skipped' });
    const html = renderDistrict(s, 'marketplace', 'recon');
    const row = html.split('class="mission-row').find((r) => r.includes(`data-mission="${m.id}"`)) || '';
    expect(row).toContain('--paused');
    expect(row).toContain('Come back later');
    expect(row).toContain('RESUME');
    expect(row).toContain('btn-resume');
    expect(row).not.toContain('SKIPPED');
  });
});

describe('(e) the account picker starts with nothing selected', () => {
  it('a new city: no chip pressed, the question says to tap each one, with "I’m not sure"', () => {
    const html = renderDistrict(createInitialState(), 'marketplace', 'survey');
    expect(html).toContain('Tap each one.');
    expect(html).not.toMatch(/class="survey-chip is-on/);
    expect(html).not.toMatch(/data-action="survey-have"[^>]*aria-pressed="true"/);
    expect(html).toContain('data-action="survey-unsure"');
  });

  it('yes, no and not sure; a save without answers reads from what it holds', () => {
    let s = createInitialState();
    expect(accountHave(s, 'amazon')).toBeNull();
    s = answerHave(s, 'amazon', 'yes');
    expect(accountHave(s, 'amazon')).toBe('yes');
    expect(s.accounts.amazon.enabled).toBe(true);
    s = answerHave(s, 'ebay', 'no');
    expect(s.accounts.ebay.enabled).toBe(false);
    expect(accountHave(s, 'ebay')).toBe('no');
    s = answerHave(s, 'uber', 'unsure');
    expect(s.accounts.uber.enabled).toBe(true);
    expect(accountHave(s, 'uber')).toBe('unsure');
    // An old save: an account worked on counts as yes; one turned off as no.
    const old = createInitialState();
    old.missions['netflix-recon-breach'] = { status: 'completed' };
    old.accounts.temu.enabled = false;
    expect(accountHave(old, 'netflix')).toBe('yes');
    expect(accountHave(old, 'temu')).toBe('no');
  });

  it('in the real app: tap = yes, tap again = don’t have, "I’m not sure about the rest" = needs a look', async () => {
    const h = await bootApp({ state: createInitialState(), hash: '#/district/marketplace?tab=survey' });
    await h.click('survey-have', { account: 'amazon' });
    expect(accountHave(h.state(), 'amazon')).toBe('yes');
    await h.click('survey-have', { account: 'amazon' });
    expect(accountHave(h.state(), 'amazon')).toBe('no');
    expect(h.state().accounts.amazon.enabled).toBe(false);
    await h.click('survey-unsure', { district: 'marketplace' });
    expect(accountHave(h.state(), 'netflix')).toBe('unsure');
    expect(accountHave(h.state(), 'amazon')).toBe('no');
    // Only the on/off change is sent, as before; the answer itself stays here.
    const sent = h.egress().filter((r) => r[0] === 'umami.track');
    expect(sent.every((r) => r[1] === 'account-toggled')).toBe(true);
    expect(JSON.stringify(sent)).not.toContain('unsure');
  });
});

describe('(f) "same address as your iCloud?" only when there is an iCloud check', () => {
  const APPLE = 'apple_id-recon-breach';

  it('iCloud paused or off: the question and its step are gone, and the check is done on its own', () => {
    for (const s of [
      updateMission(simple(), 'icloud-recon-breach', { status: 'skipped', finding: 'skip' }),
      toggleAccount(simple(), 'icloud', false),
    ]) {
      expect(partnerAskGone(s, byId(APPLE))).toBe(true);
      const m = findMission(s, APPLE);
      expect(m.debriefQs.map((q) => q.id)).not.toContain('same_address');
      expect(m.debriefQs[0].id).toBe('finding');
      expect(m.debriefQs[0].showIf).toBeUndefined();
      expect(visibleSteps(m, s).some((st) => /same (email )?address/i.test(st.text))).toBe(false);
      for (const level of ['simplest', 'full']) {
        const report = renderDebrief(setReadLevel(s, level), APPLE);
        expect(report).not.toContain('data-question="same_address"');
        expect(report).toContain('data-question="finding"');
      }
      const filed = fileDebrief(s, m, { finding: 'no-breaches', password_exposed: 'no' });
      expect(filed.state.missions[APPLE].status).toBe('completed');
      expect(missionEventData(m, filed.state.missions[APPLE]).same_address).toBeUndefined();
    }
  });

  it('iCloud checked: asked, with "I don’t have iCloud" and "I’m not sure"; both check this address and are never sent', () => {
    const s = updateMission(simple(), 'icloud-recon-breach', { status: 'completed', finding: 'no-breaches' });
    const m = findMission(s, APPLE);
    const q = m.debriefQs[0];
    expect(q.id).toBe('same_address');
    expect(q.options.map((o) => o.text)).toEqual(expect.arrayContaining(['I don’t have iCloud', 'I’m not sure']));
    for (const v of ['no-partner', 'not-sure-same']) {
      expect(debriefRecord(m, { same_address: v })).toBeNull(); // the breach question follows
      const r = debriefRecord(m, { same_address: v, finding: 'no-breaches', password_exposed: 'no' });
      expect(r.status).toBe('completed');
      expect(missionEventData(m, r.record).same_address).toBeUndefined();
    }
    expect(missionEventData(m, { status: 'completed', same_address: 'different-address' }).same_address).toBe('different-address');
    expect(renderDebrief(s, APPLE)).toContain('I don’t have iCloud');
  });
});

describe('old saves restore without loss', () => {
  // A save from before this change: skipped missions with no resumedAt, accounts with no `have`,
  // a skipped step mark, and the old same_address answers.
  function oldSave() {
    const s = createInitialState();
    s.reading = { level: 'simplest' };
    s.missions['gmail-recon-breach'] = { status: 'completed', finding: 'no-breaches', completedAt: '2026-11-01T10:00:00.000Z' };
    s.missions['outlook-recon-breach'] = { status: 'skipped', finding: 'skip' };
    s.missions['apple_id-recon-breach'] = { status: 'completed', same_address: 'same-as-icloud', completedAt: '2026-11-02T10:00:00.000Z' };
    s.missions['amazon-recon-activity'] = { status: 'skipped' };
    s.accounts.ebay.enabled = false;
    s.stepProgress = { 'facebook-recon-password': { marks: { a: 'done', b: 'skipped' }, at: '2026-11-03T10:00:00.000Z' } };
    for (const a of Object.values(s.accounts)) delete a.have;
    return s;
  }

  it('loads every field as it was, and reads the new states from it', () => {
    const raw = JSON.stringify(oldSave());
    const s = loadState(store({ 'rc.state': raw }));
    const before = JSON.parse(raw);
    for (const [id, rec] of Object.entries(before.missions)) expect(s.missions[id]).toEqual(rec);
    expect(s.stepProgress).toEqual(before.stepProgress);
    expect(s.accounts.ebay.enabled).toBe(false);
    expect(missionState(s, byId('outlook-recon-breach'))).toBe('paused');
    expect(missionState(s, byId('gmail-recon-breach'))).toBe('done');
    expect(accountHave(s, 'ebay')).toBe('no');
    expect(accountHave(s, 'amazon')).toBe('yes');
    expect(accountHave(s, 'spotify')).toBeNull();
    expect(nextAvailableMission(s).id).not.toBe('outlook-recon-breach');
    expect(() => renderNext(s)).not.toThrow();
  });

  it('restore resends the same events as before: no resumedAt, no have, no new answers', () => {
    const s = oldSave();
    const before = restoreEvents(s);
    let after = resumeMission(s, 'outlook-recon-breach');
    after = answerHave(after, 'spotify', 'unsure');
    expect(restoreEvents(after)).toEqual(before);
    expect(JSON.stringify(before)).not.toMatch(/resumedAt|"have"/);
  });

  it('a save with the new fields writes and loads back unchanged', () => {
    let s = oldSave();
    s = resumeMission(s, 'outlook-recon-breach', '2026-12-28T10:00:00.000Z');
    s = answerHave(s, 'spotify', 'unsure');
    const st = store();
    saveState(s, st);
    const back = loadState(st);
    expect(back.missions['outlook-recon-breach'].resumedAt).toBe('2026-12-28T10:00:00.000Z');
    expect(back.accounts.spotify.have).toBe('unsure');
    expect(stateCounts([missionState(back, byId('outlook-recon-breach'))])).toEqual({ done: 0, paused: 0, na: 0, look: 0 });
  });
});

describe('password report: no saved passwords', () => {
  it('"I don’t save passwords" (pw-none) reads as Doesn’t apply, not paused or a leak', async () => {
    const { answerState } = await import('../src/utils/mission-status.js');
    const { pwQuestion } = await import('../src/data/missions-recon-accounts.js');
    expect(answerState(pwQuestion('Facebook'), 'pw-none')).toBe('na');
    expect(answerState(null, 'pw-none')).toBe('na');
  });
});

describe('coordinator rulings (2026-12-29)', () => {
  const FB = byId('facebook-recon-password');
  const allLater = () => {
    let s = simple();
    for (const k of visibleSteps(FB, s).map(stepKey)) s = markStep(s, FB.id, k, 'skipped');
    return s;
  };

  it('every step "for later": Paused, under For later with Resume, not the KEEP GOING card, not the next mission', () => {
    const s = allLater();
    expect(missionState(s, FB)).toBe('paused');
    expect(nextUp(s)?.mission.id).not.toBe(FB.id);
    expect(nextAvailableMission(s)?.id).not.toBe(FB.id);
    expect(pausedMissions(s).map((m) => m.id)).toContain(FB.id);
    const html = renderNext(s).split('<details class="guide-progress">')[0];
    expect(html).toContain(`data-paused-mission="${FB.id}"`);
    expect(html).not.toMatch(new RegExp(`data-next-card="resume" data-mission="${FB.id}"`));
  });

  it('Resume brings its steps back to do, and it is the card until it is filed', () => {
    const s = resumeMission(allLater(), FB.id, '2026-12-29T10:00:00.000Z');
    expect(Object.values(s.stepProgress[FB.id].marks)).not.toContain('skipped');
    expect(missionState(s, FB)).toBeNull();
    expect(pausedMissions(s).map((m) => m.id)).not.toContain(FB.id);
    expect(nextUp(s)).toMatchObject({ kind: 'resumed', mission: { id: FB.id } });
    expect(renderNext(s)).toContain('PICKED UP AGAIN');
  });

  it('a report filed with steps still for later: no confetti, "Report filed · 2 for later", and a Resume for them', () => {
    let s = simple();
    const keys = visibleSteps(FB, s).map(stepKey);
    s = markStep(s, FB.id, keys[0], 'done');
    s = markStep(s, FB.id, keys[1], 'done');
    s = markStep(s, FB.id, keys[2], 'skipped');
    s = markStep(s, FB.id, keys[3], 'skipped');
    s = updateMission(s, FB.id, { status: 'completed' });
    const html = renderNext(s, { filed: { id: FB.id, reaction: { line: 'Good.', feeling: 'happy' } } });
    expect(html).not.toContain('class="confetti"');
    expect(html).not.toContain('Nice work');
    expect(html).toContain('Report filed');
    expect(html).toContain('2 for later');
    expect(html).toContain(`data-action="resume-mission" data-mission="${FB.id}"`);
    // Later, it still waits under For later with the same words.
    expect(renderNext(s)).toContain('Report filed · 2 for later');
    // Without steps for later, the same filing still celebrates.
    const clean = updateMission(simple(), FB.id, { status: 'completed' });
    expect(renderNext(clean, { filed: { id: FB.id, reaction: { line: 'Good.', feeling: 'happy' } } })).toContain('class="confetti"');
  });
});

describe('persona replay, round 3 (2026-12-29)', () => {
  const FB = byId('facebook-recon-password');
  const filedWithLater = () => {
    let s = simple();
    for (const k of visibleSteps(FB, s).map(stepKey)) s = markStep(s, FB.id, k, 'skipped');
    return updateMission(s, FB.id, { status: 'completed', pw_status: 'pw-clean' });
  };

  it('N1: a report filed with every step for later reads "Report filed · 4 for later" with Resume in My progress and the district', () => {
    const s = filedWithLater();
    expect(missionState(s, FB)).toBe('paused');
    const mine = accountProgress(s, 'master-keys').split(`data-check="${FB.id}"`)[1].split('</li>')[0];
    expect(mine).toContain('Report filed · 4 for later');
    expect(mine).not.toContain('>Done<');
    expect(mine).toContain('data-action="resume-mission"');
    for (const level of ['simplest', 'full']) {
      const html = renderDistrict(setReadLevel(s, level), 'master-keys', 'recon');
      expect(html, level).toContain('Report filed · 4 for later');
    }
    expect(renderNext(s)).toContain(`data-paused-mission="${FB.id}"`);
    // Resume brings the steps back to do: no longer "for later", and not Done either (round 4).
    const back = resumeMission(s, FB.id);
    expect(missionState(back, FB)).toBeNull();
  });

  it('N2: Simple mode draws the plain picker at every width, with "I’m not sure"; Advanced keeps its rows', () => {
    const html = renderDistrict(simple(), 'master-keys', 'survey');
    expect(html).not.toContain('survey-rows');
    expect(html).not.toContain('TAP IF YES');
    expect(html).toContain('<div class="survey-chips">');
    expect(html).toContain('data-action="survey-unsure"');
    expect(renderDistrict(setReadLevel(createInitialState(), 'full'), 'master-keys', 'survey')).toContain('desktop-only survey-rows');
  });

  it('N5: DONE with untapped accounts asks once; nothing is switched off until the player answers', async () => {
    const plain = renderDistrict(simple(), 'marketplace', 'survey');
    expect(plain).toMatch(/data-action="survey-done" data-district="marketplace"/);
    expect(plain).not.toContain('data-survey-rest');
    const asked = renderDistrict(simple(), 'marketplace', 'survey', { surveyRest: 'marketplace' });
    expect(asked).toContain('What about the ones you didn’t tap?');
    expect(asked).toContain('I don’t have them');
    expect(asked).toContain('I’m not sure');

    const h = await bootApp({ state: simple(), hash: '#/district/marketplace?tab=survey' });
    await h.click('survey-have', { account: 'amazon' });
    await h.click('survey-done', { district: 'marketplace' });
    // Asking changed nothing: every untapped account is still on and unanswered.
    for (const id of ['ebay', 'uber', 'temu', 'shein']) {
      expect(h.state().accounts[id].enabled, id).toBe(true);
      expect(accountHave(h.state(), id), id).toBeNull();
    }
    expect(h.location.hash).not.toBe('#/milestone/marketplace');
    await h.click('survey-rest', { district: 'marketplace', value: 'no' });
    for (const id of ['ebay', 'uber', 'temu', 'shein']) expect(h.state().accounts[id].enabled, id).toBe(false);
    expect(accountHave(h.state(), 'amazon')).toBe('yes');
    expect(h.location.hash).toBe('#/district/marketplace?tab=recon');
  });

  it('N5: "I’m not sure" keeps them in play as Needs a look', async () => {
    const h = await bootApp({ state: simple(), hash: '#/district/marketplace?tab=survey' });
    await h.click('survey-done', { district: 'marketplace' });
    await h.click('survey-rest', { district: 'marketplace', value: 'unsure' });
    expect(h.state().accounts.ebay.enabled).toBe(true);
    expect(accountHave(h.state(), 'ebay')).toBe('unsure');
  });

  it('N7: "Choose another task" offers 2-3 real choices, none paused, each with its account and a plain line', () => {
    let s = simple();
    const first = nextAvailableMission(s);
    s = updateMission(s, first.id, { status: 'skipped', finding: 'skip' });
    const list = nextChoices(s);
    expect(list.length).toBe(3);
    expect(list.map((m) => m.id)).not.toContain(first.id);
    expect(new Set(list.map((m) => m.id)).size).toBe(3);
    const html = renderNext(s, { filed: { id: first.id, chose: 'another' } });
    expect(html).toContain('data-next-choices');
    for (const m of list) expect(html).toContain(`data-choice="${m.id}"`);
    expect(html).not.toContain(`data-choice="${first.id}"`);
    expect(html).not.toContain('data-next-card');
  });

  it('My progress shows every account worked on or answered, grouped by district, the current district first', () => {
    let s = simple();
    const amazon = MISSIONS.find((m) => m.accountId === 'amazon' && m.phase === 'recon' && !m.legacy);
    s = updateMission(s, amazon.id, { status: 'completed' });
    s = answerHave(s, 'ebay', 'no');
    const html = allAccountProgress(s, 'master-keys');
    expect(html.indexOf('data-progress-district="master-keys"')).toBe(html.indexOf('data-progress-district'));
    expect(html).toContain('data-progress-district="marketplace"');
    expect(html).toContain('data-account-progress="amazon"');
    expect(html).toContain('data-account-progress="ebay"');
    // Untouched accounts elsewhere are left out; default-off cars too.
    expect(html).not.toContain('data-account-progress="uber"');
    expect(html).not.toContain('data-progress-district="freeway"');
  });
});

describe('final replay, round 4 (2026-12-29): RESUME never makes unfinished work read as Done', () => {
  const FB = byId('facebook-recon-password');
  // Skip all 4 steps, file "Not flagged" / "No", tap RESUME, leave without doing anything.
  const sequence = () => {
    let s = simple();
    for (const k of visibleSteps(FB, s).map(stepKey)) s = markStep(s, FB.id, k, 'skipped');
    const answers = Object.fromEntries(FB.debriefQs.filter((q) => !q.showIf).map((q) => [q.id, (q.options.find((o) => o.severity === 'safe') || q.options[0]).value]));
    const filed = fileDebrief(s, findMission(s, FB.id), answers);
    expect(filed.state.missions[FB.id].status).toBe('completed');
    return resumeMission(filed.state, FB.id, '2026-12-29T12:00:00.000Z');
  };

  const check = (s) => {
    expect(missionState(s, FB)).not.toBe('done');
    // My progress
    const mine = accountProgress(s, 'master-keys').split(`data-check="${FB.id}"`)[1].split('</li>')[0];
    expect(mine).toContain('Report filed · 4 to do');
    expect(mine).not.toContain('>Done<');
    // District, both modes: not DONE, and not folded under Done
    for (const level of ['simplest', 'full']) {
      const html = renderDistrict(setReadLevel(s, level), 'master-keys', 'recon');
      expect(html, level).toContain('Report filed · 4 to do');
      const fold = html.split('data-done-fold')[1] || '';
      expect(fold, level).not.toContain(FB.id);
    }
    // What's next: the PICKED UP AGAIN card
    expect(nextUp(s)).toMatchObject({ kind: 'resumed', mission: { id: FB.id } });
    expect(renderNext(s)).toContain('PICKED UP AGAIN');
  };

  it('after RESUME the steps are back to do everywhere, and still so after a save and reload', () => {
    const s = sequence();
    check(s);
    const st = store();
    saveState(s, st);
    check(loadState(st));
  });

  it('putting the steps off again makes it "Report filed · 4 for later"; doing them makes it Done', () => {
    let s = sequence();
    const keys = visibleSteps(FB, s).map(stepKey);
    let later = s;
    for (const k of keys) later = markStep(later, FB.id, k, 'skipped');
    expect(missionState(later, FB)).toBe('paused');
    expect(accountProgress(later, 'master-keys')).toContain('Report filed · 4 for later');
    for (const k of keys) s = markStep(s, FB.id, k, 'done');
    expect(missionState(s, FB)).toBe('done');
    expect(nextUp(s)?.mission.id).not.toBe(FB.id);
  });

  it('a filed-with-later row is on show in the district, not inside the folded Done group', () => {
    let s = simple();
    for (const k of visibleSteps(FB, s).map(stepKey)) s = markStep(s, FB.id, k, 'skipped');
    s = updateMission(s, FB.id, { status: 'completed', pw_status: 'pw-clean' });
    s = updateMission(s, 'gmail-recon-breach', { status: 'completed', finding: 'no-breaches' });
    const html = renderDistrict(s, 'master-keys', 'recon');
    const [shown, fold = ''] = html.split('data-done-fold');
    expect(shown).toContain('Report filed · 4 for later');
    expect(fold).not.toContain(FB.id);
  });

  it('the briefing of a filed-with-later report: a full-size "Resume: 4 steps for later" where the steps start, no REPORT BACK', () => {
    let s = simple();
    for (const k of visibleSteps(FB, s).map(stepKey)) s = markStep(s, FB.id, k, 'skipped');
    s = updateMission(s, FB.id, { status: 'completed', pw_status: 'pw-clean' });
    const html = renderBriefing(s, FB.id);
    const card = html.split('data-step-card')[1] || '';
    expect(card).toMatch(/class="btn-primary focus-go btn-resume-big btn-resume" data-action="resume-mission" data-mission="facebook-recon-password">Resume: 4 steps for later</);
    expect(card).not.toContain('REPORT BACK');
    // Right after filing, What's next puts the same labelled button above Scout.
    const next = renderNext(s, { filed: { id: FB.id, reaction: { line: 'Good.', feeling: 'happy' } } });
    expect(next.indexOf('Resume: 4 steps for later')).toBeGreaterThan(-1);
    expect(next.indexOf('Resume: 4 steps for later')).toBeLessThan(next.indexOf('data-scout') === -1 ? Infinity : next.indexOf('data-scout'));
  });
});
