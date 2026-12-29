// Debrief questions: conditional follow-ups (showIf), questions whose options
// depend on the player (optionsFrom), multi-select answers, and what a set of
// answers records and tracks. Pure, so screens, app and restore share it.
import { MISSIONS, missionDistrict } from '../data/missions.js';
import { placesKey } from './password-places.js';
import { ACCOUNTS } from '../data/accounts.js';
import { twoFactorAction, twoFactorMethod } from './two-factor.js';
import { updateMission } from '../state.js';
import { isPasswordMission, passwordResetNeed, reopenStaleNotNeeded, PM_MISSION_ID } from './password-need.js';
import { pmNumbers, applyBurst } from './pm-numbers.js';
import { isMissionDone, answerState } from './mission-status.js';
import { checklistFor } from '../data/broker-checklists.js';
import { materializeLegacy, recordChecklist } from './broker-state.js';

const DEFERRED = new Set(['skip', 'later']);
const SENT_SAME_ADDRESS = /^(same-as-[a-z_]+|different-address|skip)$/;

export function questionOptions(q, state) {
  if (q.optionsFrom === 'password-accounts') {
    const accounts = pmReportAccounts(state);
    return [...accounts.map((id) => ({ value: id, text: ACCOUNTS[id]?.name || id })), ...q.options];
  }
  return q.options;
}

// The accounts the password-manager report can flag: every enabled account
// with a password the player could change (ruling 2026-10-07) — one with a
// password, passwords or lockdown mission, or a recon that asks about its
// password (Dropbox, Uber). Never data brokers, devices, cars, metadata or
// fingerprints.
const HAS_PASSWORD = /-fortify-(password|passwords|lockdown)$/;

function hasChangeablePassword(m) {
  return HAS_PASSWORD.test(m.id) || (m.phase === 'recon' && !m.legacy && m.debriefQs?.some((q) => q.id === 'pw_status'));
}

export function pmReportAccounts(state) {
  const accounts = [];
  for (const m of MISSIONS) {
    if (!ACCOUNTS[m.accountId] || !hasChangeablePassword(m)) continue;
    if (!state?.accounts?.[m.accountId]?.enabled || accounts.includes(m.accountId)) continue;
    accounts.push(m.accountId);
  }
  return accounts;
}

// Q-PW pre-filled from a filed password-manager report: flagged -> leaked,
// listed and not flagged -> not flagged. Nothing when the report never offered
// the account (an older report only listed password-reset accounts).
export function prefillAnswer(q, mission, state) {
  // A login check's "same address?" follows the breach check's answer (X4).
  if (q.prefill === 'same-address') {
    const v = state?.missions?.[`${mission.accountId}-recon-breach`]?.same_address;
    return q.options.some((o) => o.value === v && o.value !== 'skip') ? v : undefined;
  }
  if (state?.passwordManager === 'none' && q.options?.some((o) => o.value === 'pw-none')) return 'pw-none';
  if (q.prefill !== 'pm-report') return undefined;
  const report = state?.missions?.[PM_MISSION_ID];
  if (report?.status !== 'completed') return undefined;
  const id = mission.accountId;
  if ((state.pmFlagged || []).includes(id)) return 'pw-leaked';
  const offered = Array.isArray(report.flagged_offered)
    ? report.flagged_offered.includes(id)
    : MISSIONS.some((m) => m.id === `${id}-fortify-password`);
  return offered ? 'pw-clean' : undefined;
}

const answered = (v) => (Array.isArray(v) ? v.length > 0 : v !== undefined && v !== null && v !== '');

// Does a follow-up show for this answer to the question it depends on?
export function showIfMatches(showIf, answer) {
  if (showIf.values) return showIf.values.includes(answer);
  if (showIf.notValues) return answered(answer) && !showIf.notValues.includes(answer);
  return true;
}

// Questions shown for these answers, in order. A follow-up of a hidden
// question is hidden too, whatever answer is left on it.
export function visibleQuestions(mission, answers = {}) {
  const shown = new Set();
  return mission.debriefQs.filter((q) => {
    const show = !q.showIf || (shown.has(q.showIf.question) && showIfMatches(q.showIf, answers[q.showIf.question]));
    if (show) shown.add(q.id);
    return show;
  });
}

// A number answer (or one of the question's options, like "skip"), or
// undefined if it isn't a whole number in range. maxFrom caps rather than rejects.
function numberAnswer(q, raw, answers) {
  if (q.options?.some((o) => o.value === raw)) return raw;
  const s = String(raw ?? '').trim();
  if (!/^\d+$/.test(s)) return undefined;
  let n = Number(s);
  if (n < (q.min ?? 0) || (q.max !== undefined && n > q.max)) return undefined;
  if (q.maxFrom) n = Math.min(n, Number(answers[q.maxFrom]) || 0);
  return n;
}

// What a debrief records: { status, record, pmFlagged? }, or null while a
// shown question is still unanswered.
export function debriefRecord(mission, answers) {
  const shown = visibleQuestions(mission, answers);
  if (shown.length === 0 || !shown.every((q) => answered(answers[q.id]))) return null;
  const a = {};
  for (const q of shown) {
    a[q.id] = q.type === 'number' ? numberAnswer(q, answers[q.id], answers) : answers[q.id];
    if (a[q.id] === undefined) return null;
  }
  // Deferred: a "skip"/"later" value, or any option marked severity 'skip'
  // (like "Need to create an account first -- I'll come back").
  // Which answers pause a check is read from one table (mission-status.js answerState).
  const deferred = shown.some((q) => [a[q.id]].flat().some((v) => DEFERRED.has(v) || answerState(q, v) === 'paused'));
  let status = deferred ? 'skipped' : 'completed';
  // Every answered question is kept by its id, so a reopened debrief shows it.
  // Local only: missionEventData sends just its own keys.
  const record = { ...a, status, finding: a.finding, action: a.action };
  if (mission.debriefQs.some((q) => q.kind === 'two-factor')) record.action = twoFactorAction(a);
  const out = { status, record };
  if ('flagged_count' in a) {
    // The password manager's report. Its numbers stay in this browser.
    if (status === 'completed') {
      const ids = (a.flagged || []).filter((v) => v !== 'none');
      record.action = ids.length ? 'flagged' : 'none-flagged';
      record.flagged = a.flagged;
      record.flagged_count = a.flagged_count;
      record.throwaway_count = a.throwaway_count;
      out.pmFlagged = ids;
      out.pm = { pmFlaggedCount: a.flagged_count, pmThrowaway: Math.min(a.throwaway_count, a.flagged_count) };
    } else {
      record.action = 'skip';
      for (const k of ['flagged', 'flagged_count', 'throwaway_count']) delete record[k];
    }
  }
  if ('changed' in a) {
    // A burst of "Change the next 3".
    const changed = a.changed === 'more' ? a.changed_more : Number(a.changed) || 0;
    const junk = a.junk === 'yes' ? a.junk_count : 0;
    if (status === 'completed' && changed + junk === 0) status = 'skipped';
    record.status = status;
    out.status = status;
    out.burst = { changed, junk };
    delete record.action;
  }
  for (const k of Object.keys(record)) if (record[k] === undefined) delete record[k];
  return out;
}

// The mission-completed event data, the same live and on restore.
export function missionEventData(mission, record) {
  const data = {
    mission: mission.id,
    district: missionDistrict(mission),
    // Whether someone saves passwords at all stays on their device.
    finding: record.finding === 'pw-none' ? undefined : record.finding,
    phase: mission.phase,
    status: record.status,
    password_exposed: record.password_exposed,
    method: record.method ? twoFactorMethod(record) : undefined,
    // Recon X4 (ruling 2026-10-07): which address a Google / Apple ID /
    // Microsoft check is, so build.sql counts a different address on its own.
    // Only the answers the collective job reads; "I don't have iCloud" / "I'm not sure" stay here.
    same_address: SENT_SAME_ADDRESS.test(record.same_address ?? '') ? record.same_address : undefined,
  };
  for (const k of Object.keys(data)) if (data[k] === undefined || data[k] === null) delete data[k];
  return data;
}

// Apple on a Mac, or Google on a computer: the taps differ from the phone's ("About your
// devices"). Only missions that have such steps find them (reportStepsByManager).
function deviceKey(state) {
  const key = placesKey(state);
  const { phone, computer } = state?.gear || {};
  if (key === 'apple' && computer === 'mac' && phone !== 'iphone') return 'apple:mac';
  if (key === 'google' && phone !== 'android' && ['windows', 'mac', 'chromebook'].includes(computer)) return 'google:computer';
  return key;
}

// "I don't save passwords": there is no password report, so the report question's answer is
// already known (pw-none, "doesn't apply"). {} otherwise.
export function notApplicableAnswers(state, mission) {
  if (state?.passwordManager !== 'none') return {};
  const q = mission?.debriefQs?.find((x) => x.options?.some((o) => o.value === 'pw-none'));
  return q ? { [q.id]: 'pw-none' } : {};
}

// A mission's steps for this player (the password-manager report is tailored).
export function missionSteps(mission, state) {
  // Two places: the steps that cover both (utils/password-places.js), else the first place's.
  if (mission.stepsByManager) return mission.stepsByManager[deviceKey(state)] || mission.stepsByManager[placesKey(state)] || mission.stepsByManager[state?.passwordManager] || mission.steps;
  if (mission.stepsBuilder === 'pm-burst') return pmBurstSteps(mission, state);
  return mission.steps;
}

// The steps "Change the next 3" always ends with. Fixed words, so they are on Scout's list
// (scripts/voice-lines.mjs); the in-city line names the player's own accounts and never is.
export const PM_BURST_STEPS = [
  'Change the next 3, in this order: 1) email accounts, 2) bank, payment and money apps, 3) anything you use to sign in to other things (Apple, Google, Microsoft or Facebook logins), 4) shopping with saved cards, 5) social, 6) the rest',
  'Within your manager, do compromised or leaked passwords before reused ones, and reused before weak',
  'Test logins and joke passwords with nothing real behind them? Delete the entry (or close the account) instead of changing it',
];

// "Change the next 3": open the report, then the order to work in. Accounts
// here that the manager flagged come first (they're among the email/money ones).
function pmBurstSteps(mission, state) {
  const report = mission.reportSteps[placesKey(state)] || mission.reportSteps[state?.passwordManager] || mission.reportSteps.other;
  const steps = report.filter((st) => !/^Note which of your accounts/.test(st.text));
  // Only accounts that have a Password Reset mission to file.
  const inCity = (state?.pmFlagged || [])
    .filter((id) => ACCOUNTS[id] && MISSIONS.some((m) => m.id === `${id}-fortify-password`)
      && !isMissionDone(state.missions?.[`${id}-fortify-password`]))
    .map((id) => ACCOUNTS[id].name);
  if (inCity.length) {
    // Its words change as resets are filed: a fixed key keeps its tick (utils/step-key.js).
    steps.push({ key: 'pm-burst-in-city', text: `Start with the ones that are in the city too: ${inCity.join(', ')} — and file each one’s Password Reset mission as you go` });
  }
  for (const text of PM_BURST_STEPS) steps.push({ text });
  return steps;
}

// same_address: cleared on every new filing and re-check even when the question isn't asked now
// (iCloud off or paused, mission-status.js missionForPlayer), so an old "same as iCloud" never
// outlives the player's own new result.
const ANSWER_KEYS = ['finding', 'action', 'password_exposed', 'method', 'method_setup', 'flagged', 'flagged_count', 'throwaway_count', 'same_address'];

// Filing a debrief: { state, event } — event is what to track as
// mission-completed ({ status }), or null when nothing should be sent — or
// null while the form is incomplete. Answers replace the previous ones.
export function fileDebrief(state, mission, answers, now = new Date().toISOString()) {
  const r = debriefRecord(mission, answers);
  if (!r) return null;
  if (r.burst) {
    const n = pmNumbers(state);
    if (!n) return null;
    if (r.status !== 'completed') {
      return { state: updateMission(state, mission.id, { status: 'skipped' }), event: { status: 'skipped' } };
    }
    const nums = applyBurst(n, r.burst.changed, r.burst.junk);
    let next = { ...state, ...nums, pmBurstAt: now };
    // The mission stays open for the next burst until every real one is changed.
    const allDone = pmNumbers(next).left === 0;
    // The last burst's answers, for the filed debrief (local; never tracked —
    // missionEventData doesn't read them).
    // The option picked ('1'-'3', '0', or 'more' with changed_more), so the
    // reopened debrief shows it.
    const more = r.record.changed === 'more';
    const last = {
      changed: more ? 'more' : String(r.burst.changed),
      changed_more: more ? r.burst.changed : undefined,
      junk: r.burst.junk > 0 ? 'yes' : 'no',
      junk_count: r.burst.junk > 0 ? r.burst.junk : undefined,
    };
    next = updateMission(next, mission.id, { status: allDone ? 'completed' : undefined, ...last });
    // One event for the whole job, when it's done — not one per burst — so the
    // count of actions matches what restore would resend.
    return { state: next, event: allDone ? { status: 'completed' } : null };
  }
  const keys = [...ANSWER_KEYS, ...mission.debriefQs.flatMap((q) => (q.legacy ? [q.id, q.legacy.id] : [q.id]))];
  const update = Object.fromEntries(keys.map((k) => [k, undefined]));
  // Which accounts the report offered, so a later Q-PW pre-fill can tell
  // "not flagged" from "never listed". Local only, never tracked.
  if (r.pmFlagged) update.flagged_offered = pmReportAccounts(state);
  let next = updateMission(state, mission.id, { ...update, ...r.record });
  if (r.pmFlagged) next = { ...next, pmFlagged: r.pmFlagged };
  if (r.pm) next = { ...next, ...r.pm, pmChanged: Math.min(next.pmChanged || 0, r.pm.pmFlaggedCount - r.pm.pmThrowaway) };
  return { state: reopenStaleNotNeeded(next), event: { status: r.record.status } };
}

// Re-checking a completed mission: the answers are checked again so the
// building's freshness bars refresh. Writes the record directly (updateMission
// would clear completedAt) and sends nothing. null unless the mission is
// completed and the answers are a valid, still-completed debrief.
export function applyRecheck(state, mission, answers, now = new Date().toISOString()) {
  const stored = state?.missions?.[mission.id];
  if (stored?.status !== 'completed' || !canRecheck(mission)) return null;
  const r = debriefRecord(mission, answers);
  // The password-manager missions carry numbers and flags a re-check can't redo.
  if (!r || r.status !== 'completed' || r.burst || r.pmFlagged) return null;
  const { status: _status, ...fresh } = r.record;
  // Drop every earlier answer first (as fileDebrief does), so a follow-up the
  // new answers hide, like password_exposed, doesn't linger.
  const kept = { ...stored };
  const answerKeys = new Set(ANSWER_KEYS);
  for (const q of mission.debriefQs) {
    answerKeys.add(q.id);
    if (q.legacy) answerKeys.add(q.legacy.id);
  }
  for (const k of answerKeys) delete kept[k];
  // findingAt dates what the filing says: it moves only when an answer
  // changed, so a sweep that found the same thing leaves a later password
  // reset still answering it.
  const changed = [...answerKeys].some((k) => JSON.stringify(stored[k]) !== JSON.stringify(fresh[k]));
  const findingAt = changed ? now : stored.findingAt;
  // A re-check can turn up something new (a stranger in the login history):
  // a "no reset needed" it contradicts reopens, as after any filing. Local only.
  const record = { ...kept, ...fresh, rechecked: now };
  if (findingAt) record.findingAt = findingAt;
  return reopenStaleNotNeeded({
    ...state,
    missions: { ...state.missions, [mission.id]: record },
  });
}

// A broker mission's re-check: a legacy "all" filing becomes dated lines
// first (before applyRecheck can rewrite the answer), then only the ticked
// lines get today's date. since is always set afterwards, so the stored
// answer never lights or unlights a star again. null when applyRecheck
// refuses; nothing is saved then, the materialized base included.
// Local only: no track(), no event.
export function recheckWithChecklist(state, mission, answers, ticks, day, now) {
  if (!checklistFor(mission.id)) return applyRecheck(state, mission, answers, now);
  const base = materializeLegacy(state, mission.id);
  const next = applyRecheck(base, mission, answers, now);
  if (!next) return null;
  return recordChecklist(next, mission.id, ticks, day, { first: true });
}

// A re-check confirms a filing: "skip" / "later" / severity-skip answers
// would un-file it, so the re-check form leaves them out.
export function isSkipOption(opt) {
  return DEFERRED.has(opt?.value) || opt?.severity === 'skip';
}

// Password-manager report and burst keep their own numbers: no re-check.
export function canRecheck(mission) {
  return mission.id !== PM_MISSION_ID && mission.stepsBuilder !== 'pm-burst';
}

// "GOT IT" on a password reset the player's recon showed isn't needed.
export function recordNotNeeded(state, missionId) {
  const mission = MISSIONS.find((m) => m.id === missionId);
  if (!isPasswordMission(mission) || passwordResetNeed(state, mission.accountId) !== 'not-needed') return state;
  return updateMission(state, missionId, { status: 'not-needed', action: undefined });
}
