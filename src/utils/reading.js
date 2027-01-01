import { forPhone } from './phone.js';
import { deviceWords } from './browser-check.js';
import { PHONE_LEADS } from '../data/phone-leads.js';
import { phoneStepsFor } from '../data/phone-routes.js';
// Reading levels, device filtering and step-by-step progress for a mission.
//
// Liz (2026-11-13): most Americans read at literacy Level 2 or 3 and multi-step tasks lose a
// lot of people. Don't talk down to strong readers; make the steps easy to follow for
// everyone else. So:
// - Simple is the default: a one-line plain lead, with the full intel one tap away under
//   "Why it matters", in the ten hundred most common words (plus phone words) where a mission
//   has that version. Full shows the intel as it always was. (Short and Simplest were merged
//   into Simple on 2026-11-17.)
// - Steps that only apply to one kind of phone or device are shown only to players who have
//   it, once they've said which (asked at the first mission that needs it, then remembered).
// - Each step can be ticked off or skipped, and the ticks are saved, so a player who goes off
//   to their phone's Settings comes back to "Step 3 of 5".
// Everything here stays in this browser. None of it is ever sent to track().

import { missionSteps } from './debrief.js';
import { answerState, stepState, stateCounts, countsLine, partnerAskGone } from './mission-status.js';
import { plainText } from './readability.js';

// Two levels (Liz 2026-11-17: "merge simple and simplest into a single view"). Simple is the
// old Simplest screen (one thing at a time, phone-app Back, OPEN before DONE) with the
// ten-hundred-word copy where a mission has it and the plain lead where it doesn't. The id stays
// 'simplest' so saves and the screens keep working; a save that says 'short' (the old default)
// reads as Simple.
export const READ_LEVELS = ['simplest', 'full'];
// Simple mode and Advanced mode (Liz 2026-11-18; Advanced was "Full intel"). The short words
// are for the top bar on a phone.
export const READ_LEVEL_LABELS = { simplest: 'Simple mode', full: 'Advanced mode' };
export const READ_LEVEL_SHORT = { simplest: 'Simple', full: 'Advanced' };
const LEGACY_LEVELS = { short: 'simplest' };

export function readLevel(state) {
  const l = state?.reading?.level;
  if (READ_LEVELS.includes(l)) return l;
  return (typeof l === 'string' && Object.hasOwn(LEGACY_LEVELS, l)) ? LEGACY_LEVELS[l] : 'simplest';
}

// Has the player picked a level yet (Scout asks once)?
export function readLevelChosen(state) {
  const l = state?.reading?.level;
  return READ_LEVELS.includes(l) || (typeof l === 'string' && Object.hasOwn(LEGACY_LEVELS, l));
}

// Read it to me, as a switch (Liz 2026-11-18): on, Scout reads each mission screen as it comes.
// Kept on this phone with the reading level; never sent.
export function readAloudOn(state) {
  return state?.reading?.aloud === true;
}

export function setReadAloud(state, on) {
  return { ...state, reading: { ...state.reading, aloud: Boolean(on) } };
}

export function setReadLevel(state, level) {
  if (!READ_LEVELS.includes(level)) return state;
  return { ...state, reading: { ...state.reading, level } };
}

// --- The intel at each level -------------------------------------------------------------

// What the intel panel shows: `intel` up front, and `why` (the full intel) behind a tap.
// Full shows the briefing as it was. A mission without a lead (a player's own account) shows
// its whole briefing at every level: there is nothing shorter to show.
export function intelFor(mission, level) {
  const lead = level === 'simplest' ? simpleLead(mission) : mission.lead;
  if (level === 'full' || !lead) return { intel: mission.briefing, why: '' };
  return { intel: lead, why: mission.briefing };
}

// A mission's name in Simple mode: its plain title when the mission data has one (simpleTitle),
// else the name after the phase words, as on its briefing ("Breach Recon: Gmail" is "Gmail").
export function simpleTitle(mission) {
  if (mission.simpleTitle) return mission.simpleTitle;
  const colon = mission.title.indexOf(':');
  return plainWords(colon > -1 ? mission.title.slice(colon + 1).trim() : mission.title);
}

// Simple's plain words for the jargon in a mission's name, wherever a side screen shows it in full
// (What you can do, the Big Check): 2FA is "Two-step sign-in", a sweep, an audit or a recon is a
// check. Advanced keeps the names as they are.
export function plainWords(text) {
  return String(text ?? '')
    .replace(/\bSecure Login:/g, 'Safer sign-in:')
    .replace(/\bSecure & Lock:/g, 'Protect your account:')
    .replace(/\bPrivacy Lockdown:/g, 'Privacy settings:')
    .replace(/\bLockdown & Device (Check|Audit):/g, 'Protect your account and check devices:')
    .replace(/\b(Full )?Lockdown:/g, 'Protect your account:')
    .replace(/\bHarden Your (\w+)/g, 'Make Your $1 Safer')
    .replace(/^Secure Your\b/, 'Protect Your')
    .replace(/\bIntel Brief:/g, 'Learn about:')
    .replace(/\bField opsec\b/g, 'Field safety')
    .replace(/\bPassword & Activity Recon:/g, 'Check password and activity:')
    .replace(/\bBreach Recon:/g, 'Check for leaks:')
    .replace(/\b(Password|Account|Claims) Recon:/g, (_, what) => `Check your ${what.toLowerCase()}:`)
    .replace(/^Audit\b/, 'Check')
    // The streaming mission's own name is left as it is.
    .replace(/(?<!Password )\bAudit\b/g, 'Check')
    .replace(/\b2FA\b/g, 'Two-step sign-in')
    .replace(/\bSWEEP\b/g, 'CHECK')
    .replace(/\bSweep\b/g, 'Check')
    .replace(/\bsweep\b/g, 'check');
}

// The one plain line under a mission's name in Simple mode (data/mission-simple.js, else
// data/mission-leads.js); '' for a mission with neither (an account the player added).
export function simpleLead(mission) {
  if (PHONE_LEADS[mission?.id]) return deviceWords(PHONE_LEADS[mission.id]);
  return mission.simple?.lead || mission.lead || '';
}

export function hasSimplest(mission) {
  return Boolean(mission?.simple?.lead);
}

// --- Devices -----------------------------------------------------------------------------

// A step that starts "iPhone: …" or "Fitbit: …" is for players with that device. The groups
// are the questions the briefing can ask; only a mission with steps for two or more options
// of a group asks (one lone "Fitbit:" step is just shown).
// An option no step is labelled with: it is only ever an answer.
const NO_STEP = /(?!)/;

export const GEAR_GROUPS = {
  phone: {
    question: 'Which phone do you use?',
    options: {
      iphone: { label: 'iPhone', match: /^(on (your |an )?)?(iphone|ios|ipad|apple health)\b/i },
      android: { label: 'Android', match: /^(on (your |an )?)?(android|samsung|pixel|google pixel)\b/i },
      // An answer to "About your devices" (Simple mode), never a step's label.
      none: { label: 'I don’t have one', match: NO_STEP, answerOnly: true },
    },
  },
  tracker: {
    question: 'Which tracker do you wear?',
    options: {
      fitbit: { label: 'Fitbit', match: /^fitbit\b/i },
      apple_watch: { label: 'Apple Watch', match: /^apple watch\b/i },
      garmin: { label: 'Garmin', match: /^garmin\b/i },
      whoop: { label: 'Whoop', match: /^whoop\b/i },
      oura: { label: 'Oura', match: /^oura\b/i },
    },
  },
  carrier: {
    question: 'Who is your phone company?',
    options: {
      att: { label: 'AT&T', match: /^at&(amp;)?t\b/i },
      verizon: { label: 'Verizon', match: /^verizon\b/i },
      tmobile: { label: 'T-Mobile', match: /^t-mobile\b/i },
    },
  },
  computer: {
    question: 'Which computer do you use?',
    options: {
      mac: { label: 'Mac', match: /^(on (your |a )?)?mac(os)?\b/i },
      windows: { label: 'Windows', match: /^(on (your |a )?)?windows\b/i },
      chromebook: { label: 'Chromebook', match: /^(on (your |a )?)?chromebook\b/i },
      shared: { label: 'I share one', match: NO_STEP, answerOnly: true },
      none: { label: 'I don’t have one', match: NO_STEP, answerOnly: true },
    },
  },
  camera: {
    question: 'Which camera do you have?',
    options: {
      ring: { label: 'Ring', match: /^ring\b/i },
      wyze: { label: 'Wyze', match: /^wyze\b/i },
      nest: { label: 'Nest', match: /^(google )?nest\b/i },
    },
  },
};

// The device a step is for, from its "Label:" opening or its first word; null for a step for everyone.
export function gearTag(step) {
  const t = plainText(step?.text || '');
  // "Fitbit: open…" or a step that starts with the device ("Fitbit accounts are now…").
  const head = t.match(/^([^:]{1,40}):\s/)?.[1] ?? t;
  for (const [group, g] of Object.entries(GEAR_GROUPS)) {
    for (const [option, o] of Object.entries(g.options)) {
      if (o.match.test(head)) return { group, option };
    }
  }
  return null;
}

// The device questions this list of steps needs: a group with steps for 2+ options.
export function gearQuestions(steps) {
  const seen = {};
  for (const st of steps) {
    const tag = gearTag(st);
    if (!tag) continue;
    (seen[tag.group] ||= new Set()).add(tag.option);
  }
  return Object.entries(seen)
    .filter(([, opts]) => opts.size >= 2)
    .map(([group, opts]) => ({ group, options: Object.keys(GEAR_GROUPS[group].options).filter((o) => opts.has(o)) }));
}

// 'all', an option id, or undefined (not asked yet: every step shows).
export function gearChoice(state, group) {
  return state?.gear?.[group];
}

export function setGear(state, group, value) {
  if (!GEAR_GROUPS[group]) return state;
  if (value !== 'all' && !GEAR_GROUPS[group].options[value]) return state;
  return { ...state, gear: { ...state.gear, [group]: value } };
}

// --- The steps ---------------------------------------------------------------------------

export { stepKey } from './step-key.js';
import { stepKey } from './step-key.js';

// The "same address as your iCloud?" step, in Advanced and in Simple (data/missions.js, mission-simple.js).
const SAME_ADDRESS_STEP = /^(Same address as your|Is this the same (email )?address as your)\b/;

// The steps this player sees, in order: the Simplest ones where the mission has them, minus
// steps for devices the player said they don't have.
export function visibleSteps(mission, state, level = readLevel(state)) {
  // A saved phone + computer pairing can outlive the user's computer.
  const simple = level === 'simplest';
  const phoneOnly = simple && gearChoice(state, 'computer') === 'none';
  const profile = phoneOnly ? { ...state, passwordPlaces: [] } : state;
  const original = simple && mission.simple?.steps?.length ? mission.simple.steps : missionSteps(mission, profile) || [];
  const phone = gearChoice(state, 'phone');
  const all = simple ? phoneStepsFor(mission, original, phone).map(st => forPhone(st, phone)) : original;
  const hasOtherSteps = phoneOnly && mission.id !== 'device_security-fortify-computer' && all.some(step => gearTag(step)?.group !== 'computer');
  const asked = Object.fromEntries(gearQuestions(all).map((q) => [q.group, q.options]));
  // No "Same address as your iCloud?" step when that question isn't asked (mission-status.js).
  const noPartnerAsk = Boolean(mission.partnerAskGone) || partnerAskGone(state, mission);
  return all.filter((st) => {
    if (noPartnerAsk && (st.ask === 'same_address' || SAME_ADDRESS_STEP.test(plainText(st.text || '')))) return false;
    const tag = gearTag(st);
    if (hasOtherSteps && tag?.group === 'computer') return false;
    if (!tag || !asked[tag.group]) return true;
    const choice = gearChoice(state, tag.group);
    // A remembered answer this mission has no steps for (an Apple Watch, here only Fitbit and
    // Garmin): show them all rather than none.
    if (!choice || choice === 'all' || !asked[tag.group].includes(choice)) return true;
    return choice === tag.option;
  });
}

// --- Progress ----------------------------------------------------------------------------

export function stepMarks(state, missionId) {
  const marks = state?.stepProgress?.[missionId]?.marks;
  return marks && typeof marks === 'object' ? marks : {};
}

// mark: 'done', 'skipped', or null to clear.
export function markStep(state, missionId, key, mark, now = new Date().toISOString()) {
  const prev = state.stepProgress?.[missionId] || {};
  const marks = { ...stepMarks(state, missionId) };
  if (mark === 'done' || mark === 'skipped') marks[key] = mark;
  else delete marks[key];
  return { ...state, stepProgress: { ...state.stepProgress, [missionId]: { ...prev, phone: undefined, marks, at: now } } };
}

// Answers picked on a step card (a step's `ask`). Kept beside the ticks, on this device
// only; the report starts from them, and only filing the report sends anything.
export function stepAnswers(state, missionId) {
  const a = state?.stepProgress?.[missionId]?.answers;
  return a && typeof a === 'object' && !Array.isArray(a) ? a : {};
}

export function setStepAnswer(state, missionId, questionId, value, now = new Date().toISOString()) {
  const prev = state.stepProgress?.[missionId] || {};
  const answers = { ...stepAnswers(state, missionId) };
  if (value === null || value === undefined) delete answers[questionId];
  else answers[questionId] = value;
  return { ...state, stepProgress: { ...state.stepProgress, [missionId]: { ...prev, answers, at: now } } };
}

// Where the player is: how many steps are handled, and which one is next (-1 when all are).
// counts: the four plain states over the steps (utils/mission-status.js): a skipped step is
// "for later", a step whose answer says so is "needs a look" or "doesn't apply".
export function progressFor(state, missionId, steps) {
  const marks = stepMarks(state, missionId);
  const answers = stepAnswers(state, missionId);
  let done = 0;
  let skipped = 0;
  let current = -1;
  const states = [];
  steps.forEach((st, i) => {
    const m = marks[stepKey(st)];
    if (m === 'done') done++;
    else if (m === 'skipped') skipped++;
    else if (current === -1) current = i;
    states.push(stepState(m, st.ask ? answerState(null, answers[st.ask]) : null));
  });
  return { done, skipped, total: steps.length, handled: done + skipped, current, counts: stateCounts(states) };
}

// Each step's state (or null while it is still to do), in order.
export function stepStates(state, mission, steps) {
  const marks = stepMarks(state, mission.id);
  const answers = stepAnswers(state, mission.id);
  const q = (id) => mission.debriefQs?.find((x) => x.id === id) || null;
  return steps.map((st) => stepState(marks[stepKey(st)], st.ask ? answerState(q(st.ask), answers[st.ask]) : null));
}

// Every step handled, said honestly: "All steps done" only when they all were; else the counts,
// like "1 done, 3 for later" (the walkthrough read "ALL 4 STEPS DONE (3 skipped)").
export function allHandledLine(p) {
  const c = p.counts || { done: p.done, paused: p.skipped };
  return c.done === p.total ? 'All steps done' : countsLine(c);
}

// The short line for a mission row or the city's "pick up where you left off".
export function progressLabel(p) {
  if (!p.total || !p.handled) return '';
  if (p.current === -1) return `${allHandledLine(p)} — file your report`;
  return `Step ${p.current + 1} of ${p.total}`;
}

// The missions the player has ticked at least one step of and not filed, newest first.
export function missionsInProgress(state, isFiled) {
  return Object.entries(state?.stepProgress || {})
    .filter(([id, p]) => p && typeof p === 'object' && p.marks && typeof p.marks === 'object'
      && Object.keys(p.marks).length && !isFiled(state.missions?.[id]))
    .sort((a, b) => String(b[1].at).localeCompare(String(a[1].at)))
    .map(([id]) => id);
}

// --- "I already have this" ---------------------------------------------------------------

// The answer a mission's report has for "it was already done", if any: the first question's
// option that says "already" and is safe.
export function alreadyOption(mission) {
  const q = mission?.debriefQs?.[0];
  const opt = q?.options?.find((o) => /\balready\b/i.test(plainText(o.text)) && o.severity === 'safe');
  return opt ? { question: q.id, value: opt.value } : null;
}

// Who can say "I already have this": any mission with an "already" answer, and any fortify
// or reclaim mission (a change the player may have made before the game; its report then
// asks what they have). Never a recon mission without one: a look has to be taken.
export function canSayAlready(mission) {
  // noAlready: a mission with nothing you could "already have" (Easy Money).
  if (!mission?.debriefQs?.length || mission.noAlready) return false;
  return Boolean(alreadyOption(mission)) || mission.phase === 'fortify' || mission.phase === 'reclaim';
}

export function markAlready(state, missionId, now = new Date().toISOString()) {
  const prev = state.stepProgress?.[missionId] || {};
  return { ...state, stepProgress: { ...state.stepProgress, [missionId]: { ...prev, already: true, at: now } } };
}

export function saidAlready(state, missionId) {
  return Boolean(state?.stepProgress?.[missionId]?.already);
}
