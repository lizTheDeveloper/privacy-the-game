// What counts as done, and which missions are in play for this player.
import { ACCOUNTS } from '../data/accounts.js';
import { MISSIONS } from '../data/missions.js';
import { twoFactorMethod } from './two-factor.js';
import { pmNumbers } from './pm-numbers.js';
// Used only inside functions (reading.js imports this file too).
import { visibleSteps, progressFor } from './reading.js';

// 'not-needed' is a password reset the player's own recon showed wasn't
// needed. It counts as done for progress, never as a security action.
export const DONE_STATUSES = new Set(['completed', 'not-needed']);

export function isMissionDone(record) {
  return DONE_STATUSES.has(record?.status);
}

// Done for progress: the mission itself, or the old mission it replaces
// (recon Phase 2), so a save that filed the old breach check keeps its
// district %, gates and buildings.
export function isMissionDoneIn(state, mission) {
  return isMissionDone(state?.missions?.[mission.id])
    || Boolean(mission.replaces && isMissionDone(state?.missions?.[mission.replaces]));
}

// Saves made from this moment on get the password check as a core Master Keys mission.
export const PASSWORD_CHECK_FOR_ALL_SINCE = '2026-11-17T12:00:00.000Z';

// Missions that only appear once something is true (mission.unlock).
export function isMissionAvailable(state, mission) {
  const u = mission.unlock;
  if (!u) return true;
  if (u.type === 'password-check') {
    if (isMissionDone(state.missions?.[mission.id])) return true;
    if (Boolean(state.passwordManager) && state.passwordManager !== 'none') return true;
    // Everyone's since the password check replaced the Pwned Passwords step (Liz 2026-11-17).
    // An older save keeps the rule it was finished under: only with a password manager.
    return !state.createdAt || state.createdAt >= PASSWORD_CHECK_FOR_ALL_SINCE;
  }
  if (u.type === 'password-manager') {
    // A finished report keeps counting if the answer later changes to "none".
    if (isMissionDone(state.missions?.[mission.id])) return true;
    return Boolean(state.passwordManager) && state.passwordManager !== 'none';
  }
  if (u.type === 'pm-burst') {
    if (isMissionDone(state.missions?.[mission.id])) return true;
    const hasManager = Boolean(state.passwordManager) && state.passwordManager !== 'none';
    return hasManager && (pmNumbers(state)?.left || 0) > 0;
  }
  const rec = state.missions?.[u.mission];
  if (rec?.status !== 'completed') return false;
  const method = twoFactorMethod(rec);
  if (u.type === '2fa-method') return u.methods.includes(method);
  // A save from before the method question (method unknown) had 2FA on.
  if (u.type === '2fa-done') return method !== 'none';
  return false;
}

// Enabled account (or a mission that belongs to no account) and unlocked.
// A legacy mission (replaced) is never in play: hidden from every list and
// never offered. Its record still loads, restores and counts through
// isMissionDoneIn on its replacement.
export function isMissionInPlay(state, mission) {
  if (mission.legacy) return false;
  // A mission for any of several accounts (the vehicle privacy report: any car).
  if (mission.inPlayIfAny) {
    return mission.inPlayIfAny.some((id) => state.accounts?.[id]?.enabled) && isMissionAvailable(state, mission);
  }
  const accountOn = ACCOUNTS[mission.accountId] ? Boolean(state.accounts?.[mission.accountId]?.enabled) : true;
  return accountOn && isMissionAvailable(state, mission);
}

// --- Four plain states (Simple-mode walkthrough, 2026-12) ---------------------------------
// A walkthrough player read "ALL 4 STEPS DONE (3 skipped)" with confetti, and a "Couldn't
// check" came straight back as the next mission. Every check, step and account now says one
// of four things, each with an icon and a word (never colour alone):
//   done   ✓ Done                 — it was done (or a reset the player's recon showed it didn't need: 'na')
//   paused ⏸ Come back later      — skipped, "couldn't check", "I'll come back"
//   na     — Doesn't apply to me  — the player doesn't have it
//   look   ! Needs a look         — "I'm not sure"
// No new store: they are read from what a save already holds (missions[id].status and its
// answers, stepProgress marks and answers, accounts[id].enabled / .have).
export const ITEM_STATES = {
  done: { icon: '✓', word: 'Done' },
  paused: { icon: '⏸', word: 'Come back later' },
  na: { icon: '—', word: 'Doesn’t apply to me' },
  look: { icon: '!', word: 'Needs a look' },
};

// THE one place an answer becomes a state. A report or step-card answer whose value is here
// says that state; an option can also say it itself (`state: 'na'` on the option), which wins.
// Any option marked severity 'skip' is paused, as debrief.js files it ('skipped').
// To add one (an answer meaning "I don't save passwords", say): its value here, or `state`
// on its option.
export const ANSWER_STATES = {
  skip: 'paused',
  later: 'paused',
  unsure: 'look',
  'not-sure': 'look',
  'no-account': 'na',
  // "I don't save passwords" on a password-report check (data/missions-recon-accounts.js NO_REPORT).
  'pw-none': 'na',
};

// The state an answer says, or null for an ordinary answer. q: the question (may be null:
// then only the table is read).
export function answerState(q, value) {
  if (typeof value !== 'string') return null;
  const opt = q?.options?.find((o) => o.value === value);
  if (opt?.state && Object.hasOwn(ITEM_STATES, opt.state)) return opt.state;
  if (Object.hasOwn(ANSWER_STATES, value)) return ANSWER_STATES[value];
  if (opt?.severity === 'skip') return 'paused';
  return null;
}

// Paused: filed as skipped ("Couldn't check", "I'll come back") and not picked up again with
// RESUME (resumedAt; a new filing clears it, state.js updateMission). A paused mission is never
// the game's default next one (city-map.js nextAvailableMission) until the player resumes it.
export function isPaused(record) {
  return record?.status === 'skipped' && !record.resumedAt;
}

// For "what's half-done": a filing holds a mission still, except a paused one the player resumed.
export function isFiledForNow(record) {
  return Boolean(record?.status) && !(record.status === 'skipped' && record.resumedAt);
}

// Which of the four a mission is in, or null (not started, or resumed and not filed again).
export function missionState(state, mission) {
  const rec = state?.missions?.[mission.id];
  if (isPaused(rec)) return 'paused';
  if (rec?.status === 'not-needed') return 'na';
  // Resumed after filing, with steps back to do: not Done until they are (Liz's coordinator,
  // round 4: RESUME must never make unfinished work read as Done). No state yet: "Report filed ·
  // N to do" (missionStateWord's caller, filedStepsToDo), and the PICKED UP AGAIN card.
  if (rec?.status === 'completed' && filedStepsToDo(state, mission) > 0) return null;
  // A report filed with steps still for later is not Done yet (Liz's coordinator, 2026-12-29):
  // "Report filed · 2 for later", with RESUME, everywhere it is listed (missionStateWord).
  if (rec?.status === 'completed' && stepsLeftForLater(state, mission) > 0) return 'paused';
  if (rec?.status === 'completed') {
    // From every answer given: "Doesn't apply" only when every answered question says so. A real
    // answer (money moved, an order nobody made) wins over "I don't save passwords" on the same
    // report, so a finding is never hidden behind Doesn't apply.
    const answered = (mission.filedQs || mission.debriefQs || []).filter((q) => rec[q.id] !== undefined && rec[q.id] !== null && rec[q.id] !== '');
    const seen = answered.map((q) => answerState(q, rec[q.id]));
    if (seen.includes('look')) return 'look';
    if (seen.length && seen.every((x) => x === 'na')) return 'na';
    return 'done';
  }
  if (isMissionDoneIn(state, mission)) return 'done';
  // An account the player said they don't have: its checks don't apply.
  if (ACCOUNTS[mission.accountId] && state?.accounts?.[mission.accountId]?.enabled === false) return 'na';
  // Every step put off for later (Liz's coordinator, 2026-12-29): paused, under For later.
  if (allStepsForLater(state, mission)) return 'paused';
  return null;
}

// The word on a mission's state badge: the state's own word, except a filed report whose steps
// are still for later, which says so.
export function missionStateWord(state, mission, st = missionState(state, mission)) {
  if (st === 'paused' && state?.missions?.[mission.id]?.status === 'completed') {
    return `Report filed · ${stepsLeftForLater(state, mission)} for later`;
  }
  return ITEM_STATES[st]?.word || '';
}

// Not filed, and every step this player sees is marked "for later" (skipped). Such a mission is
// paused like a "Couldn't check" filing: not the KEEP GOING card, never the default next one, and
// listed under For later with RESUME (state.js resumeMission clears the marks).
export function allStepsForLater(state, mission) {
  const marks = state?.stepProgress?.[mission?.id]?.marks;
  if (!marks || typeof marks !== 'object' || !Object.values(marks).includes('skipped')) return false;
  if (state.missions?.[mission.id]?.status) return false;
  const p = progressFor(state, mission.id, visibleSteps(mission, state));
  return p.total > 0 && p.skipped === p.total;
}

// Steps marked "for later" on a mission the player has filed anyway (a report sent with steps
// still put off): how many, for "Report filed · 2 steps for later" and its RESUME.
export function stepsLeftForLater(state, mission) {
  const marks = state?.stepProgress?.[mission?.id]?.marks;
  if (!marks || typeof marks !== 'object' || !Object.values(marks).includes('skipped')) return 0;
  return progressFor(state, mission.id, visibleSteps(mission, state)).skipped;
}

// A filed report picked up again with RESUME: how many of its steps are back to do (0 when
// none, or it was never resumed). Done ticks count; steps put off again are "for later" instead.
export function filedStepsToDo(state, mission) {
  if (state?.missions?.[mission?.id]?.status !== 'completed' || !state?.stepProgress?.[mission.id]?.resumedAt) return 0;
  const p = progressFor(state, mission.id, visibleSteps(mission, state));
  return Math.max(0, p.total - p.handled);
}

// Not plain Done: paused, for later, or a filed report with steps back to do. District lists keep
// these out of their folded "Done" group (district.js).
export function needsAttention(state, mission) {
  return missionState(state, mission) === 'paused' || filedStepsToDo(state, mission) > 0;
}

// Picked up again with RESUME and not filed since: a "Couldn't check" filing or a mission whose
// steps were all for later. What's next shows it until it is filed (next.js nextUp).
export function isResumed(state, missionId) {
  const rec = state?.missions?.[missionId];
  if (rec?.status === 'skipped') return Boolean(rec.resumedAt);
  if (rec?.status === 'completed') {
    const m = MISSIONS.find((x) => x.id === missionId);
    return Boolean(m && filedStepsToDo(state, m) > 0);
  }
  return !rec?.status && Boolean(state?.stepProgress?.[missionId]?.resumedAt);
}

// A step: its tick ('done' / 'skipped') and the state of the answer picked on it, if any.
export function stepState(mark, answer = null) {
  if (mark === 'skipped') return 'paused';
  if (mark === 'done') return answer || 'done';
  return null;
}

// Counts of each state over a list of state ids (nulls ignored).
export function stateCounts(states) {
  const c = { done: 0, paused: 0, na: 0, look: 0 };
  for (const s of states) if (s && Object.hasOwn(c, s)) c[s]++;
  return c;
}

// Celebrate only real work with nothing left hanging: at least one Done and none paused.
export function worthCelebrating(counts) {
  return (counts?.done || 0) >= 1 && !(counts?.paused || 0);
}

// "1 done, 3 for later": what a set of steps or checks came to, in plain words.
const COUNT_WORDS = { done: 'done', paused: 'for later', na: 'don’t apply', look: 'need a look' };
export function countsLine(counts) {
  return Object.keys(COUNT_WORDS).filter((k) => counts?.[k]).map((k) => `${counts[k]} ${k === 'look' && counts[k] === 1 ? 'needs a look' : k === 'na' && counts[k] === 1 ? 'doesn’t apply' : COUNT_WORDS[k]}`).join(', ');
}

// --- "Same address as your iCloud?" only when there is an iCloud check to lean on ---------------
// Recon X4: Apple ID, Google and Microsoft first ask whether they are the same address as iCloud,
// Gmail or Outlook. The walkthrough was asked that after skipping iCloud. When the partner account
// is off ("Doesn't apply") or its breach check is paused, the question is not asked: the check is
// done on this account's own address (its follow-ups show). Nothing is filed for the missing
// answer, which the collective job already reads as "one address" (build.sql rc_split).
// A sign-in check leans on the partner's sign-in check as well as its breach check: either one
// put off means there is nothing to lean on.
export function partnerAskGone(state, mission) {
  const q = mission?.debriefQs?.find((x) => x.id === 'same_address');
  const same = q?.options?.find((o) => /^same-as-[a-z_]+$/.test(o.value));
  if (!same) return false;
  const partner = same.value.slice('same-as-'.length);
  if (state?.accounts?.[partner]?.enabled === false) return true;
  const kind = /-recon-[a-z]+$/.exec(mission.id)?.[0];
  const checks = new Set([`${partner}-recon-breach`, kind ? `${partner}${kind}` : null].filter(Boolean));
  return [...checks].some((id) => isPaused(state?.missions?.[id]));
}

// The mission as this player is asked it (data/custom-missions.js findMission). The same object
// unless partnerAskGone; then without that question, its follow-ups always shown.
export function missionForPlayer(state, mission) {
  if (!partnerAskGone(state, mission)) return mission;
  const debriefQs = mission.debriefQs
    .filter((q) => q.id !== 'same_address')
    .map((q) => {
      if (q.showIf?.question !== 'same_address') return q;
      const { showIf: _s, ...rest } = q;
      return rest;
    });
  // filedQs: the questions as filed, so a report filed before (an old "it's my iCloud address")
  // still shows its answer when reopened (screens/debrief.js completedQuestions).
  return { ...mission, debriefQs, filedQs: mission.debriefQs, partnerAskGone: true };
}

// --- "Which of these do you have?" ----------------------------------------------------------
// The walkthrough found every Marketplace account already ticked before anyone answered. An
// account's answer now: 'yes' (tapped), 'no' (off), 'unsure' ("I'm not sure": Needs a look), or
// null (not asked yet). Kept as accounts[id].have beside .enabled; a save without it reads 'no'
// for an account that is off and 'yes' for one the player has already worked on, else null.
// An unanswered account stays on the list as before (its missions still come up, each with
// "I don't have it"): only the picker stops claiming an answer nobody gave.
export function accountHave(state, id) {
  const a = state?.accounts?.[id];
  if (!a) return null;
  if (a.enabled === false) return 'no';
  if (a.have === 'yes' || a.have === 'unsure') return a.have;
  const mine = (mid) => typeof mid === 'string' && mid.startsWith(`${id}-`);
  const worked = Object.keys(state.missions || {}).some(mine)
    || Object.keys(state.stepProgress || {}).some(mine)
    || Object.keys(state.startedMissions || {}).some(mine);
  return worked ? 'yes' : null;
}

// The four-state word for an account's answer: yes is none of them (it just has checks).
export const HAVE_STATE = { no: 'na', unsure: 'look' };
