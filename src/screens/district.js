import { prismTag, prismMark } from '../components/prism-tag.js';
import { fillBar } from '../components/fill-bar.js';
import { visibleSteps, progressFor, progressLabel, readLevel, simpleTitle, simpleLead, plainWords } from '../utils/reading.js';
import { DISTRICTS, haveAccount } from '../data/districts.js';
import { ACCOUNTS } from '../data/accounts.js';
import { getMissionsForDistrict, missionDistrict } from '../data/missions.js';
import { calcDistrictProgress, calcDistrictSecured, getAccountPhaseGate, getBuildingState, PART_NAMES } from '../utils/calc.js';
import { renderHud } from '../components/hud.js';
import { renderScout } from '../components/scout.js';
import { renderBuilding } from '../components/building.js';
import { hasInterior } from '../data/interiors/index.js';
import { controllableProgress } from '../utils/interior-state.js';
import { DISTRICT_DIALOGUE, PASSWORD_DIALOGUE, pick } from '../data/dialogue.js';
import { PASSWORD_MANAGERS } from '../data/missions-passwords.js';
import { passwordPlaces } from '../utils/password-places.js';
import { isMissionDone, isMissionDoneIn, isMissionInPlay, isPaused, ITEM_STATES, accountHave, missionState, missionStateWord, filedStepsToDo, needsAttention } from '../utils/mission-status.js';
import { stateBadge } from '../components/state-badge.js';
import { isPasswordMission, passwordResetNeed, isPmFlagged } from '../utils/password-need.js';
import { twoFactorMethod } from '../utils/two-factor.js';
import { renderPasswordProgress, renderCategoryAsk, renderCategoryQuiet } from '../components/password-progress.js';
import { neededResets } from '../utils/bursts.js';
import { checklistFor } from '../data/broker-checklists.js';
import { splitWords } from '../components/deck.js';
import { renderBankNotesCard } from '../components/bank-notes.js';
import { customMissionsFor } from '../data/custom-missions.js';
import { CURATED_MESSAGES } from '../data/phishing.js';
import { timelineNote, timelineRank, timelineLine } from '../utils/social-timeline.js';
import { TIMELINE_DOES } from './timeline.js';
import { isDistrictOn } from '../utils/opt-in.js';
import { nextAvailableMission, nextDistrictId } from './city-map.js';

// Has the player been to this district before this visit? A district they have filed or started a
// mission in counts, so a save from before visits were remembered isn't treated as new.
export function districtVisited(state, districtId) {
  if (state.districtVisits?.[districtId]) return true;
  return getMissionsForDistrict(districtId).some((m) => state.missions?.[m.id]?.status);
}

// Scout's welcome: open on the first visit to a district; after that it starts folded into one line
// (Liz's layout audit, 2026-11-20: three Scouts above the tabs pushed the next mission off the first
// screen). DISMISS still hides it for good.
function renderDistrictIntro(state, districtId, { open = true } = {}) {
  const dialogue = DISTRICT_DIALOGUE[districtId];
  if (!dialogue?.intro) return '';
  const seen = state.seenIntros?.[districtId];
  if (seen) return '';
  const block = `
    <div style="display: flex; gap: 14px; align-items: flex-start;">
      <div style="flex-shrink: 0; text-align: center;">
        <img src="assets/characters/scout_0.png" alt="" style="width: 52px; height: 52px; filter: drop-shadow(0 0 6px rgba(0,229,255,0.3));">
        <div class="scout-name">SCOUT</div>
      </div>
      <div style="flex: 1; background: rgba(26,31,43,0.8); border: 1px solid rgba(0,229,255,0.2); padding: 14px 16px;">
        ${introBody(dialogue)}
      </div>
    </div>
    <div style="text-align: right; margin-top: 8px;">
      <span data-action="dismiss-intro" data-district="${districtId}" role="button" tabindex="0" class="intro-dismiss">DISMISS</span>
    </div>`;
  if (open) return `
  <div data-district-intro style="padding: 12px 24px 4px;">${block}
  </div>`;
  return `
  <div data-district-intro style="padding: 12px 24px 4px;">
    <details class="intro-fold" data-intro-fold>
      <summary class="intro-fold-summary"><img src="assets/characters/scout_0.png" alt="" style="width: 24px; height: 24px;"> Scout’s welcome</summary>
      <div style="margin-top: 10px;">${block}
      </div>
    </details>
  </div>`;
}

// Scout's welcome opens with its first line or two; the rest (and any lore)
// waits behind MORE, so the phase work stays on the first screen (Liz,
// 2026-10-21). A lead ends at a paragraph break, or at the first sentence
// end once it has run 60 characters.
export function splitIntro(text) {
  const para = text.indexOf('\n\n');
  const re = /[.!?]["”’]?(?=\s)/g;
  let end = -1;
  let m;
  while ((m = re.exec(text))) {
    if (m.index + m[0].length >= 60) { end = m.index + m[0].length; break; }
  }
  if (para !== -1 && (end === -1 || para < end)) end = para;
  if (end === -1) return { lead: text, rest: '' };
  return { lead: text.slice(0, end), rest: text.slice(end).trim() };
}

const INTRO_TEXT = 'font-size: 13px; color: rgba(237,239,243,0.7); line-height: 1.7; font-style: italic;';
const INTRO_LORE = 'font-size: 12px; color: rgba(237,239,243,0.5); line-height: 1.6; margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(0,229,255,0.1);';

// On a phone the lead stops at its first sentence: the rest of the lead opens with MORE,
// first thing (.intro-lead-phone); from 900px the lead shows whole, as it always did.
function introBody(dialogue) {
  const { lead, rest } = splitIntro(dialogue.intro);
  const lore = dialogue.introLore ? `<div style="${INTRO_LORE}">${dialogue.introLore}</div>` : '';
  if (!rest && !lore) return `<div style="${INTRO_TEXT}">${dialogue.intro}</div>`;
  const [first, ...more] = splitWords(lead, 1);
  const leadMore = more.join('').trim();
  const summaryLead = leadMore ? `${first.trim()}<span class="intro-lead-more"> ${leadMore}</span>` : lead;
  return `
        <details class="intro-more">
          <summary style="${INTRO_TEXT}">${summaryLead} <span class="intro-more-toggle"></span></summary>
          ${leadMore ? `<div class="intro-lead-phone" style="${INTRO_TEXT} margin-top: 8px;">${leadMore}</div>` : ''}
          ${rest ? `<div style="${INTRO_TEXT} margin-top: 8px;">${rest}</div>` : ''}
          ${lore}
        </details>`;
}

function renderAlliesSection(districtId) {
  const dialogue = DISTRICT_DIALOGUE[districtId];
  if (!dialogue?.allies?.length) return '';
  const links = dialogue.allies.map(a =>
    `<a href="${a.url}" target="_blank" rel="noopener" style="display: flex; gap: 10px; align-items: flex-start; padding: 8px 12px; background: rgba(26,31,43,0.4); border: 1px solid rgba(0,229,255,0.1); text-decoration: none; margin-bottom: 4px;">
      <div style="font-family: var(--font-title); line-height: 1.2; font-size: 11px; font-weight: 700; color: var(--cyan); letter-spacing: 0.5px; white-space: nowrap;">${a.name}</div>
      <div style="font-size: 12px; color: rgba(237,239,243,0.5); line-height: 1.4;">${a.description}</div>
    </a>`
  ).join('');
  return `
  <div style="padding: 12px 24px;">
    <div class="section-label" style="color: rgba(198,255,0,0.5); margin-bottom: 10px;">ALLIED ORGANIZATIONS</div>
    <div style="font-size: 12px; color: rgba(237,239,243,0.45); margin-bottom: 10px; line-height: 1.5;">These organizations fight for your digital rights. Your opt-outs create the paper trail. Their lawsuits turn it into enforcement.</div>
    ${links}
  </div>`;
}

// simple: the tab's name in Simple mode (Liz 2026-11-20, "Simple only"), the same words as What's
// next's parts (utils/calc.js PART_NAMES). The tab URLs stay ?tab=recon and so on.
const PHASES = [
  { id: 'survey', label: 'SURVEY', simple: 'Your accounts' },
  { id: 'recon', label: 'RECON', simple: PART_NAMES.recon },
  { id: 'fortify', label: 'FORTIFY', simple: PART_NAMES.fortify },
  { id: 'reclaim', label: 'RECLAIM', simple: PART_NAMES.reclaim },
];

const isSimple = (state) => readLevel(state) === 'simplest';

// A mission's name on the district: in Simple mode its Simple name (utils/reading.js), with its plain
// line under it to say what it does ("Gmail" / "Find out if your Gmail address or password has
// leaked."); a mission with no plain line (an account the player added) keeps its whole title.
function missionName(state, mission) {
  return isSimple(state) && simpleLead(mission) ? simpleTitle(mission) : mission.title;
}

// A building is tappable when it has an interior and the player has it.
function interiorHref(state, id) {
  return hasInterior(id) && state.accounts?.[id]?.enabled ? `#/building/${id}` : undefined;
}

// A building takes centre stage once the player has it (Survey) and has
// finished its Recon and Fortify missions; until then the phase work is the
// main thing on the screen and the building stays a small tile (Liz, 2026-10-21).
function isBuildingCleared(state, districtId, id) {
  if (!state.accounts?.[id]?.enabled) return false;
  return ['recon', 'fortify'].every((phase) => getAccountPhaseGate(state, districtId, id, phase).unlocked);
}

// One building in the skyline: a full card once cleared, else a small tile.
// Everything the badges need comes along only when it can be entered; its
// glow follows the share of doors within reach that are sealed.
function skylineBuilding(state, districtId, id) {
  const cleared = isBuildingCleared(state, districtId, id);
  const href = interiorHref(state, id);
  if (!href) return renderBuilding(id, getBuildingState(state, id), cleared ? 64 : 32);
  const { sealed, controllable } = controllableProgress(state, id);
  return renderBuilding(id, getBuildingState(state, id), cleared ? 64 : 32, {
    href,
    glow: controllable > 0 ? sealed / controllable : 0,
    sealed,
    controllable,
    isNew: !state.interior?.[id]?.visited,
    compact: !cleared,
  });
}

// Shown over a skyline with at least one cleared building you can go inside.
function skylineHint(state, districtId, accountIds) {
  if (!accountIds.some((id) => interiorHref(state, id) && isBuildingCleared(state, districtId, id))) return '';
  return `<div class="skyline-hint">Buildings you’ve cleared open up. Tap <b>INSIDE ▸</b> to walk through one.</div>`;
}

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function optionText(mission, value) {
  if (!value) return null;
  for (const question of mission.debriefQs) {
    // Old saves answered questions that have since changed (question.legacy).
    for (const q of [question, question.legacy].filter(Boolean)) {
      const option = q.options.find((o) => o.value === value);
      if (option) return option.text;
    }
  }
  return null;
}

function missionSummary(mission, record) {
  const parts = [optionText(mission, record.finding), optionText(mission, record.password_exposed)];
  // "Same address as my Gmail" (X4): the answer is the whole report.
  if (record.same_address && !record.finding) parts.push(optionText(mission, record.same_address));
  if (record.method) parts.push(optionText(mission, twoFactorMethod(record)));
  else if (Array.isArray(record.flagged)) {
    const names = record.flagged.filter((v) => ACCOUNTS[v]).map((v) => ACCOUNTS[v].name);
    parts.push(names.length ? `Flagged: ${names.join(', ')}` : optionText(mission, 'none'));
  } else parts.push(optionText(mission, record.action));
  return parts.filter(Boolean).join(' — ');
}

const NO_RESET_STYLE = 'letter-spacing: 1px; color: var(--lime); background: rgba(198,255,0,0.08); border-color: rgba(198,255,0,0.2);';

// A mission with no account (the password-manager report) has no building.
function missionIcon(state, mission) {
  if (ACCOUNTS[mission.accountId]) return renderBuilding(mission.accountId, getBuildingState(state, mission.accountId), 32, { showName: false }); // the title names it
  const icon = mission.inPlayIfAny ? '&#128663;' : '&#128273;';
  return `<div aria-hidden="true" style="width: 32px; text-align: center; font-size: 20px; color: var(--cyan); flex-shrink: 0;">${icon}</div>`;
}

function renderNotFound() {
  return `
  <div class="scanlines">
    <div class="panel" style="margin: 48px 24px; padding: 48px 24px; text-align: center;">
      <div style="font-family: var(--font-title); line-height: 1.2; font-size: 18px; font-weight: 800; color: var(--cyan); letter-spacing: 0.5px; text-shadow: 0 0 20px rgba(0,229,255,0.4);">DISTRICT NOT FOUND</div>
      <div style="font-size: 13px; color: rgba(237,239,243,0.5); margin-top: 12px;">This part of the city does not exist yet.</div>
      <div style="margin-top: 28px;">
        <a class="btn-secondary" style="text-decoration: none;" href="#/city">← CITY</a>
      </div>
    </div>
  </div>`;
}

// Simple: the plain names, in the body font, on up to two lines, four across a phone.
function renderTabs(state, districtId, activeTab) {
  const simple = isSimple(state);
  const type = simple
    ? 'padding: 6px 4px; font-size: 13px; font-weight: 600; line-height: 1.2;'
    : 'padding: 10px 4px; font-family: var(--font-title); font-size: 11px; font-weight: 600; letter-spacing: 0.5px;';
  const tabs = PHASES.map((phase) => {
    const active = phase.id === activeTab;
    return `
    <a href="#/district/${districtId}?tab=${phase.id}" class="panel district-tab${simple ? ' district-tab--simple' : ''}${active ? ' panel--active' : ''}"${active ? ' aria-current="page"' : ''} style="flex: 1 1 0; min-width: 0; text-align: center; ${type} text-decoration: none; border-bottom: 2px solid ${active ? 'var(--cyan)' : 'transparent'}; color: ${active ? 'var(--cyan)' : simple ? 'var(--text-quiet)' : 'var(--text-dim)'}; background: ${active ? 'rgba(0,229,255,0.04)' : 'transparent'};">${simple ? esc(phase.simple) : phase.label}</a>`;
  });
  return `
  <div style="display: flex; flex-wrap: wrap; gap: 6px; padding: 16px 24px 0;">
    ${tabs.join('')}
  </div>`;
}

function renderDisabledPanel(districtId) {
  return `
  <div style="padding: 12px 24px 24px;">
    <div class="panel" style="padding: 32px; text-align: center;">
      <div style="font-family: var(--font-title); line-height: 1.2; font-size: 13px; font-weight: 700; color: var(--cyan); letter-spacing: 0.5px; text-shadow: 0 0 12px rgba(0,229,255,0.3);">ALL ACCOUNTS FOR THIS DISTRICT ARE DISABLED</div>
      <div style="font-size: 13px; color: rgba(237,239,243,0.55); margin-top: 12px;">Re-enable them in <a href="#/district/${districtId}?tab=survey" style="color: var(--cyan); font-weight: 600;">Survey</a>.</div>
    </div>
  </div>`;
}

// Next up (Liz 2026-11-19, "district yes if its nav"): on a phone the lead mission's bright
// START sat under the intro, the tabs and the missions already done, so the one thing to tap
// next was off the first screen. When the screen's bright button takes you somewhere, it comes up
// here, under the tab bar (or, on a district without tabs, under its fill bar), with the
// mission's name; the row in the list keeps its lit edge and an outlined START. A bright button
// that does something in place (TURN ON THE FIELD, a switch, a chip) stays where it is.
// Simple reads "Next: <mission>"; Advanced keeps the NEXT UP label.
export function renderNextUp(state, { name, label, href, where = '', kind = 'mission' }) {
  const simple = isSimple(state);
  const plain = label.charAt(0) + label.slice(1).toLowerCase();
  const whereNote = where ? `<span class="next-up-where">${esc(where)}</span>` : '';
  return `
  <div class="next-up${simple ? ' next-up--simple' : ''}" data-next-up="${kind}">
    <div class="next-up-text">${simple
      ? `<span class="next-up-label">Next:</span> <span class="next-up-name">${esc(name)}</span>${whereNote}`
      : `<span class="next-up-label">NEXT UP${where ? ` · ${esc(where.toUpperCase())}` : ''}</span><span class="next-up-name">${esc(name)}</span>`}</div>
    <a class="btn-primary btn-sm next-up-go" href="${href}" aria-label="${esc(`${plain} ${name}`)}">${esc(label)}</a>
  </div>`;
}

// Secured shown with flagged passwords left (display only): "96% · 2 passwords to change".
function resetsLeftNote(progress) {
  const n = progress.resets?.left ?? 0;
  if (n <= 0) return '';
  return `<div class="resets-left-note" data-resets-left>${progress.percent}% · ${n} password${n === 1 ? '' : 's'} to change</div>`;
}

const nextUpAfterTab = (state, after) => (after ? renderNextUp(state, after) : '');

// Next up is for a bright button that would be off the first screen. Drawn, the page measures
// where the list's own button sits without it: on the first screen anyway, Next up is hidden and
// the list's button is the bright one (as before 7.34.1); below it, Next up shows and the list's
// button is outlined. Either way there is one bright button. It runs after every draw of a district,
// before the browser paints, and again when a picture or the warning bar moves the page
// (app.js), so it can be undone: nothing is removed.
export function settleNextUp(root, fold) {
  const row = root?.querySelector?.('[data-next-up]');
  const twin = root?.querySelector?.('[data-next-up-twin]');
  const go = row?.querySelector?.('.next-up-go');
  if (!row || !twin || !go || typeof twin.getBoundingClientRect !== 'function') return;
  row.style.display = 'none';
  const inView = twin.getBoundingClientRect().bottom + (globalThis.scrollY || 0) <= fold;
  row.style.display = inView ? 'none' : '';
  bright(twin, inView);
  bright(go, !inView);
}

function bright(el, on) {
  el.classList.toggle('btn-primary', on);
  el.classList.toggle('btn-secondary', !on);
}

// lead: the one mission to do next gets the bright button; the rest are quieter (Liz 2026-11-17).
// hoisted: its bright button is in Next up at the top of the tab (renderNextUp), so the row keeps
// its lit edge and an outlined twin, which becomes the bright one again when the row is on the
// first screen anyway (settleNextUp).
function renderMissionRow(state, mission, { lead = true, hoisted = false } = {}) {
  const simple = isSimple(state);
  const record = state.missions[mission.id];
  const notNeeded = record?.status === 'not-needed';
  const completed = isMissionDone(record);
  // Paused ("Couldn't check", "I'll come back"): not dimmed, so its RESUME reads as a button
  // (the walkthrough: a dim START on a SKIPPED row looked switched off). A resumed one is open again.
  // Steps still for later (a report filed with some put off, or every step put off): paused too,
  // "Report filed · 2 for later" with RESUME (Liz's coordinator, 2026-12-29).
  const laterSteps = !isPaused(record) && missionState(state, mission) === 'paused';
  const skipped = isPaused(record) || laterSteps;
  // A filed report picked up again: its steps are back to do, never "DONE" (round 4).
  const toDo = filedStepsToDo(state, mission);
  const dimmed = completed && !laterSteps && !toDo;
  const summary = completed && !notNeeded ? missionSummary(mission, record) : '';
  const timeline = completed ? '' : timelineLine(timelineNote(state, mission));
  const noResetYet = !completed && isPasswordMission(mission) && passwordResetNeed(state, mission.accountId) === 'not-needed';
  // How far along the steps are (utils/reading.js), for a mission not filed yet.
  const steps = completed ? null : progressFor(state, mission.id, visibleSteps(mission, state));
  const stepsStarted = Boolean(steps?.handled);

  let statusCell;
  if (notNeeded && passwordResetNeed(state, mission.accountId) === 'not-needed') {
    // A link, so the player can still choose "Reset it anyway" from the briefing.
    statusCell = `<a class="badge" style="${NO_RESET_STYLE} text-decoration: none;" href="#/mission/${mission.id}/briefing">NO RESET NEEDED</a>`;
  } else if (notNeeded) {
    // Filed "not needed" on evidence that no longer says so (an old email
    // re-check): it keeps its status and progress, but no longer claims it.
    statusCell = `<a class="badge" style="letter-spacing: 1px; color: rgba(237,239,243,0.55); background: rgba(255,255,255,0.03); border-color: rgba(255,255,255,0.12); text-decoration: none;" href="#/mission/${mission.id}/briefing">FILED</a>`;
  } else if (toDo) {
    statusCell = `
      <span class="state-none state-todo">Report filed · ${toDo} to do</span>
      <a class="btn-secondary btn-sm btn-resume" href="#/mission/${mission.id}/briefing">KEEP GOING</a>`;
  } else if (laterSteps) {
    statusCell = `
      ${stateBadge('paused', { word: missionStateWord(state, mission, 'paused') })}
      <a class="btn-secondary btn-sm btn-resume" href="#/mission/${mission.id}/briefing" data-action="resume-mission" data-mission="${mission.id}">RESUME</a>`;
  } else if (completed) {
    statusCell = `<div class="badge" style="letter-spacing: 1px; color: var(--lime); background: rgba(198,255,0,0.08); border-color: rgba(198,255,0,0.2);">${isSimple(state) ? 'DONE' : 'SECURED'}</div>`;
  } else if (skipped) {
    statusCell = `
      ${stateBadge('paused')}
      <a class="btn-secondary btn-sm btn-resume" href="#/mission/${mission.id}/briefing" data-action="resume-mission" data-mission="${mission.id}">RESUME</a>`;
  } else {
    statusCell = lead && !hoisted
      ? `<a class="btn-primary btn-sm" href="#/mission/${mission.id}/briefing">${stepsStarted ? 'CONTINUE' : 'START'}</a>`
      : `<a class="btn-secondary btn-sm"${lead ? ' data-next-up-twin' : ''} href="#/mission/${mission.id}/briefing">${stepsStarted ? 'CONTINUE' : 'START'}</a>`;
  }

  return `
  <div class="mission-row${dimmed ? ' mission-row--done' : skipped || toDo ? ' mission-row--paused' : lead ? ' mission-row--lead' : ' mission-row--rest'}" style="display: flex; align-items: center; gap: 12px; padding: 12px 14px;">
    ${missionIcon(state, mission)}
    <div class="mission-text" style="flex: 1; min-width: 0;">
      <div style="font-size: ${simple ? 16 : 14}px; font-weight: ${dimmed ? 400 : 600}; color: ${dimmed ? 'rgba(237,239,243,0.6)' : 'var(--offwhite)'};">${esc(missionName(state, mission))}</div>
      ${simple && !completed && simpleLead(mission) ? `<div class="mission-about">${esc(simpleLead(mission))}</div>` : ''}
      ${summary ? `<div style="font-size: 11px; color: rgba(237,239,243,0.35); margin-top: 2px;">${esc(summary)}</div>` : ''}
      ${stepsStarted ? missionProgressLine(steps, mission.id) : ''}
      ${timeline ? `<div data-timeline-note class="mission-note" style="font-size: 11px; margin-top: 2px;">${esc(timeline)}</div>` : ''}
      ${noResetYet ? `<div style="font-size: 11px; color: var(--lime); margin-top: 2px;">No reset needed &mdash; open it to see why.</div>` : ''}
      ${!completed && mission.replaces && isMissionDone(state.missions[mission.replaces]) ? `<div style="font-size: 11px; color: rgba(237,239,243,0.45); margin-top: 2px;">Your earlier email check still counts toward progress. This one checks the account itself.</div>` : ''}
      ${!completed && isPasswordMission(mission) && isPmFlagged(state, mission.accountId) ? `<div style="font-size: 11px; color: var(--amber); margin-top: 2px;">Flagged by your password manager</div>` : ''}
    </div>
    ${mission.optional
      ? `<div class="badge badge--bonus" style="letter-spacing: 1px;">BONUS</div>`
      : ''}
    <div class="mission-min" style="font-family: var(--font-mono); font-size: 11px; white-space: nowrap;">~${mission.estimatedMinutes} min</div>
    ${statusCell}
  </div>`;
}

const PHASE_PREREQ = { fortify: 'recon', reclaim: 'fortify' };

// The missions for accounts the player added by hand, under the game's own: bonus
// missions that never count toward progress. `custom-account` keeps the names out of
// error-report breadcrumbs (PRIVATE_UI).
function renderCustomMissions(state, districtId, activeTab) {
  const missions = customMissionsFor(state, districtId).filter((m) => m.phase === activeTab);
  if (!missions.length) return '';
  // One bright button per screen: the game's next mission has it when there is one; else the
  // first of these not done yet.
  const open = (m) => !isMissionDone(state.missions[m.id]) && !isPaused(state.missions[m.id]);
  const leadId = tabLeadMission(state, districtId, activeTab) ? null : missions.find(open)?.id;
  return `
  <div class="custom-account" style="padding: 0 24px 24px;">
    <div class="section-label" style="color: rgba(0,229,255,0.4); margin-bottom: 6px;">ACCOUNTS YOU ADDED</div>
    <div style="font-size: 12px; color: rgba(237,239,243,0.45); line-height: 1.5; margin-bottom: 10px;">The game doesn’t know these services, so their missions are steps that work on almost any account. They stay in this browser and don’t count toward the district’s progress.</div>
    <div class="panel" style="padding: 4px;">
      ${missions.map((m) => renderMissionRow(state, m, { lead: m.id === leadId })).join('')}
    </div>
  </div>`;
}

function renderMissionList(state, districtId, activeTab, { hoisted = false, openLists = null } = {}) {
  const hasCustom = customMissionsFor(state, districtId).some((m) => m.phase === activeTab);
  return renderGameMissionList(state, districtId, activeTab, { hasCustom, hoisted, showAll: Boolean(openLists?.has?.(listKey(districtId, activeTab))) })
    + renderCustomMissions(state, districtId, activeTab);
}

// The key a tab's "Show all" is remembered by (app.js keeps the open ones in memory, never in the save).
export function listKey(districtId, tab) {
  return `${districtId}:${tab}`;
}

// The game's missions on a tab, in list order: bonus ones last; on Reclaim, the Social Timeline's
// answers put the platforms and eras the player posted most in first (utils/social-timeline.js).
function tabMissions(state, districtId, activeTab) {
  const missions = getMissionsForDistrict(districtId).filter(
    (m) => m.phase === activeTab && isMissionInPlay(state, m),
  );
  const rank = activeTab === 'reclaim' ? (m) => timelineRank(state, m) : () => 0;
  return missions.sort((a, b) => (a.optional ? 1 : 0) - (b.optional ? 1 : 0) || rank(b) - rank(a));
}

// The mission to do next on a tab: one already begun, else the first not filed (bonus ones last).
// Only a mission with a row of its own counts: one behind a "Complete RECON first" gate has no
// button to light.
export function tabLeadMission(state, districtId, activeTab) {
  const prereq = PHASE_PREREQ[activeTab];
  const missions = tabMissions(state, districtId, activeTab)
    .filter((m) => !prereq || getAccountPhaseGate(state, districtId, m.accountId, prereq).unlocked);
  const open = (m) => !isMissionDone(state.missions[m.id]) && !isPaused(state.missions[m.id]);
  const begun = (m) => progressFor(state, m.id, visibleSteps(m, state)).handled > 0;
  return missions.find((m) => open(m) && begun(m)) || missions.find((m) => open(m) && !m.optional) || missions.find(open) || null;
}

// A "Complete RECON first" row: the account's missions on this tab wait on the phase before it.
// Simple names the tab by its plain name and says it in two short lines.
function gateRow(state, districtId, activeTab, accountId, gate) {
  const prereq = PHASE_PREREQ[activeTab];
  const accountName = esc(ACCOUNTS[accountId]?.name || accountId);
  const simple = isSimple(state);
  const plainPrereq = PHASES.find((p) => p.id === prereq).simple;
  const title = simple ? `First: “${esc(plainPrereq)}” for ${accountName}` : `Complete ${prereq.toUpperCase()} for ${accountName} first`;
  const note = simple
    ? `${gate.remaining} more mission${gate.remaining === 1 ? '' : 's'} there, then these open.`
    : `Finish the remaining ${gate.remaining} ${prereq} mission${gate.remaining === 1 ? '' : 's'} for ${accountName} to unlock ${activeTab.toUpperCase()} for this building. Buildings you have fully cleared in ${prereq.toUpperCase()} stay open.`;
  return `
      <div class="mission-row mission-row--gate" style="display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-bottom: 1px solid rgba(0,229,255,0.05);">
        ${renderBuilding(accountId, getBuildingState(state, accountId), 32, simple ? { showName: false } : {})}
        <div style="flex: 1; min-width: 0;">
          <div style="font-size: ${simple ? 15 : 13}px; font-weight: 600; color: ${simple ? 'var(--offwhite)' : 'rgba(237,239,243,0.6)'};">${title}</div>
          <div style="font-size: ${simple ? 14 : 11}px; color: ${simple ? 'var(--text-quiet)' : 'rgba(237,239,243,0.35)'}; margin-top: 2px;">${note}</div>
        </div>
        <a class="btn-secondary" style="padding: 8px 16px; font-size: 11px; text-decoration: none; white-space: nowrap;" href="#/district/${districtId}?tab=${prereq}">${simple ? 'GO THERE' : `GO TO ${prereq.toUpperCase()}`}</a>
      </div>`;
}

// A tab's list, as items in list order: a mission's row, or (on Fortify and Reclaim) one row for an
// account whose missions wait on the phase before.
function tabItems(state, districtId, activeTab, missions, row) {
  const prereq = PHASE_PREREQ[activeTab];
  if (!prereq) return missions.map((m) => ({ mission: m, html: row(m) }));
  const byAccount = new Map();
  for (const m of missions) {
    if (!byAccount.has(m.accountId)) byAccount.set(m.accountId, []);
    byAccount.get(m.accountId).push(m);
  }
  return [...byAccount.entries()].flatMap(([accountId, accountMissions]) => {
    const gate = getAccountPhaseGate(state, districtId, accountId, prereq);
    if (gate.unlocked) return accountMissions.map((m) => ({ mission: m, html: row(m) }));
    return [{ gate: accountId, html: gateRow(state, districtId, activeTab, accountId, gate) }];
  });
}

// How many missions a Simple tab shows before "Show all": the lit one and the next two.
export const SIMPLE_LIST_SHOWN = 3;

// Simple mode's list (Liz 2026-11-20, "Simple only"): a tab held up to 18 rows that all looked the
// same. It shows the lit mission and the next two not done yet; "Show all N" opens today's list in
// place (showAll), and the missions already done wait in a folded "Done (N)" at the end.
// Nothing is removed: every mission is one tap away.
function simpleFolded(state, districtId, activeTab, missions, items, leadId) {
  // Paused, for later or picked up again: never folded under Done, and always on show (round 4:
  // a "Report filed · 4 for later" row sat inside a collapsed "Done (1)").
  const attention = (item) => item.mission && needsAttention(state, item.mission);
  const isDone = (item) => item.mission && isMissionDone(state.missions[item.mission.id]) && !attention(item);
  const open = items.filter((item) => !isDone(item));
  const done = items.filter(isDone);
  const at = open.findIndex((item) => item.mission?.id === leadId);
  const order = at > -1 ? [...open.slice(at), ...open.slice(0, at)] : open;
  const first = order.slice(0, SIMPLE_LIST_SHOWN);
  const shown = [...first, ...order.slice(SIMPLE_LIST_SHOWN).filter(attention)];
  const hidden = open.length - shown.length;
  const bonusShown = shown.some((item) => item.mission?.optional);
  const list = shown.length
    ? `<div class="panel" style="padding: 4px;">${shown.map((item) => item.html).join('')}</div>`
    : `<div class="list-all-done" data-list-all-done>You did every mission here.</div>`;
  const more = hidden > 0
    ? `<button type="button" class="list-more" data-action="show-all-missions" data-list="${listKey(districtId, activeTab)}" aria-expanded="false">Show all ${missions.length}</button>`
    : '';
  const doneFold = done.length
    ? `<details class="done-fold" data-fold="done:${listKey(districtId, activeTab)}" data-done-fold>
        <summary>Done (${done.length})</summary>
        <div class="panel" style="padding: 4px; margin-top: 8px;">${done.map((item) => item.html).join('')}</div>
      </details>`
    : '';
  return { list, more, doneFold, bonusShown };
}

function renderGameMissionList(state, districtId, activeTab, { hasCustom = false, hoisted = false, showAll = false } = {}) {
  const missions = tabMissions(state, districtId, activeTab);
  if (missions.length === 0) {
    if (hasCustom) return '';
    return `
    <div style="padding: 12px 24px 24px;">
      <div class="panel" style="padding: 32px; text-align: center; font-family: var(--font-mono); font-size: 12px; color: rgba(237,239,243,0.4);">No missions available in this phase yet.</div>
    </div>`;
  }
  const leadId = tabLeadMission(state, districtId, activeTab)?.id;
  const row = (m) => renderMissionRow(state, m, { lead: m.id === leadId, hoisted });
  // Said once for the list, not on every bonus row.
  const bonusNote = missions.some((m) => m.optional)
    ? '<div data-bonus-note class="quiet-note" style="font-size: 12px; margin: 0 0 8px;"><span class="bonus-word" style="font-family: var(--font-title); font-size: 11px; letter-spacing: 0.5px;">BONUS</span> missions are optional. They never block progress or Secured.</div>'
    : '';
  const items = tabItems(state, districtId, activeTab, missions, row);
  if (isSimple(state) && !showAll) {
    const { list, more, doneFold, bonusShown } = simpleFolded(state, districtId, activeTab, missions, items, leadId);
    return `
    <div class="mission-list mission-list--folded" data-mission-list="folded" style="padding: 12px 24px 24px;">
      ${bonusShown ? bonusNote : ''}
      ${list}
      ${more}
      ${doneFold}
    </div>`;
  }
  // Today's list: every mission in order. In Simple, opened with "Show all", it can fold back.
  const fewer = isSimple(state)
    ? `<button type="button" class="list-more" data-action="show-fewer-missions" data-list="${listKey(districtId, activeTab)}" aria-expanded="true">Show fewer</button>`
    : '';
  return `
    <div class="mission-list" data-mission-list="all" style="padding: 12px 24px 24px;">
      ${bonusNote}
      <div class="panel" style="padding: 4px;">
        ${items.map((item) => item.html).join('')}
      </div>
      ${fewer}
    </div>`;
}

// The one question over a phone's chip grid: what each row asks, of all of them at once.
// A question that ends on the name ("Do you use X?") asks "… any of these?"; any other shape
// (a vehicle question, say) gets the plain "Which of these do you have?".
export function surveyAsk(questionFn) {
  if (questionFn === haveAccount) return 'Which of these accounts do you have?';
  const MARK = '\u0000';
  const q = String(questionFn(MARK));
  const at = q.indexOf(MARK);
  return at > 0 && q.slice(at) === `${MARK}?` ? `${q.slice(0, at)}any of these?` : 'Which of these do you have?';
}

// On a phone the accounts are chips under one question; each chip is a button, pressed when
// the account is on, named with its own full question. From 900px, the rows as before.
// Nothing starts ticked (the walkthrough: all seven Marketplace accounts were, before any answer).
// A chip is pressed once the player said yes (utils/mission-status.js accountHave); tapped again
// it is "Don't have". "I'm not sure" leaves the rest on the list as Needs a look.
const HAVE_MARK = { yes: '✓', no: ITEM_STATES.na.icon, unsure: ITEM_STATES.look.icon };
const HAVE_WORD = { no: 'Don’t have', unsure: 'Not sure' };
// everywhere: Simple mode's plain picker at every width (no desktop rows with their tags).
function surveyChips(state, districtAccounts, questionFn, districtId, { everywhere = false } = {}) {
  let unanswered = 0;
  const chips = districtAccounts.map(([id, account]) => {
    if (!state.accounts[id]) {
      return `<button type="button" class="survey-chip survey-chip--soon" disabled>${esc(account.name)} <span class="survey-chip-soon">COMING SOON</span></button>`;
    }
    const have = accountHave(state, id);
    if (!have) unanswered++;
    const on = have === 'yes';
    const word = HAVE_WORD[have] ? ` <span class="survey-chip-word">${HAVE_WORD[have]}</span>` : '';
    return `<button type="button" class="survey-chip${on ? ' is-on' : ''}${have ? ` survey-chip--${have}` : ''}" data-action="survey-have" data-account="${id}" aria-pressed="${on}" aria-label="${esc(questionFn(account.name))}"><span class="survey-chip-mark" aria-hidden="true">${HAVE_MARK[have] || ''}</span>${esc(account.name)}${word}${prismMark(id)}</button>`;
  }).join('');
  const unsure = unanswered
    ? `<button type="button" class="btn-secondary survey-unsure" data-action="survey-unsure" data-district="${districtId}">I’m not sure about the rest</button>`
    : '';
  return `<div class="${everywhere ? '' : 'phone-only '}survey-chips"><div class="survey-ask">${esc(surveyAsk(questionFn))} <span class="survey-ask-how">Tap each one.</span></div><div class="survey-chip-grid">${chips}</div>${unsure}</div><!-- /survey-chips -->`;
}

// DONE with accounts nobody tapped asks once what they are (Liz's coordinator, 2026-12-29: no
// silent assumption either way). "I don't have them" switches them off, as "Don't have" does;
// "I'm not sure" keeps them in play as Needs a look.
function surveyRestAsk(districtId) {
  return `<div class="survey-rest" data-survey-rest role="group" aria-labelledby="survey-rest-q">
      <p id="survey-rest-q" class="survey-rest-q">What about the ones you didn’t tap?</p>
      <div class="survey-rest-opts">
        <button type="button" class="btn-secondary survey-rest-opt" data-action="survey-rest" data-district="${districtId}" data-value="no">I don’t have them</button>
        <button type="button" class="btn-secondary survey-rest-opt" data-action="survey-rest" data-district="${districtId}" data-value="unsure">I’m not sure</button>
      </div>
    </div>`;
}

function renderSurvey(state, districtId, districtAccounts, allDisabled, restAsk = false) {
  const district = DISTRICTS.find((d) => d.id === districtId);
  const questionFn = district?.surveyQuestion || haveAccount;
  const unanswered = districtAccounts.filter(([id]) => state.accounts[id] && !accountHave(state, id)).length;

  const rows = districtAccounts
    .map(([id, account]) => {
      if (!state.accounts[id]) {
        return `
      <div class="panel" style="display: flex; align-items: center; gap: 12px; padding: 12px 14px; margin-bottom: 8px; opacity: 0.55;">
        <div style="flex: 1; font-size: 14px; color: rgba(237,239,243,0.5);">${esc(account.name)}</div>
        <div class="badge" style="letter-spacing: 1px; color: rgba(237,239,243,0.4); background: rgba(255,255,255,0.03); border-color: rgba(255,255,255,0.08);">COMING SOON</div>
      </div>`;
      }
      // As the chips: nothing reads YES until the player says so.
      const have = accountHave(state, id);
      const enabled = have === 'yes';
      const label = { yes: 'YES ✓', no: 'NO —', unsure: 'NOT SURE !' }[have] || 'TAP IF YES';
      return `
      <div class="panel" style="display: flex; align-items: center; gap: 12px; padding: 12px 14px; margin-bottom: 8px;">
        <div style="flex: 1; font-size: 14px; color: ${have !== 'no' ? 'var(--offwhite)' : 'rgba(237,239,243,0.45)'};">${esc(questionFn(account.name))}${prismTag(id, { simple: isSimple(state) })}</div>
        <span data-action="survey-have" data-account="${id}" role="button" tabindex="0" aria-pressed="${enabled}" style="cursor: pointer; font-family: var(--font-mono); font-size: 11px; font-weight: 700; letter-spacing: 1px; padding: 6px 14px; border: 1px solid ${enabled ? 'rgba(198,255,0,0.4)' : 'rgba(237,239,243,0.3)'}; background: ${enabled ? 'rgba(198,255,0,0.08)' : 'rgba(255,255,255,0.02)'}; color: ${enabled ? 'var(--lime)' : 'var(--text-quiet)'};">${label}</span>
      </div>`;
    })
    .join('');

  const customAccounts = (state.customAccounts?.[districtId] || []);
  const customRows = customAccounts.map((name, i) => `
    <div class="panel custom-account" style="display: flex; align-items: center; gap: 12px; padding: 12px 14px; margin-bottom: 8px;">
      <div style="flex: 1; font-size: 14px; color: var(--offwhite);">${esc(name)}</div>
      <span data-action="remove-custom-account" data-district="${districtId}" data-index="${i}" style="cursor: pointer; font-family: var(--font-mono); font-size: 11px; font-weight: 700; letter-spacing: 1px; padding: 6px 14px; border: 1px solid rgba(255,45,155,0.3); background: rgba(255,45,155,0.05); color: var(--magenta);">REMOVE</span>
    </div>`).join('');

  return `
  <div style="padding: 12px 24px 24px;">
    <div class="section-label" style="color: rgba(0,229,255,0.4); margin-bottom: 14px;">${isSimple(state) ? 'WHICH DO YOU HAVE?' : 'INVENTORY SURVEY'}</div>
    ${allDisabled ? `<div class="panel" style="padding: 14px 16px; margin-bottom: 12px; font-family: var(--font-mono); font-size: 11px; line-height: 1.6; color: rgba(237,239,243,0.5);">All accounts for this district are disabled. Turn any of them back on to start recon.</div>` : ''}
    ${isSimple(state) ? '' : `<div class="desktop-only survey-rows">${rows}</div>`}
    ${surveyChips(state, districtAccounts, questionFn, districtId, { everywhere: isSimple(state) })}
    ${district?.askPasswordManager ? renderPasswordManagerQuestion(state) : ''}
    ${customRows}
    ${customAccounts.length ? `<div style="font-size: 12px; color: rgba(237,239,243,0.45); line-height: 1.5; margin: 4px 0 8px;">Each account you add gets its own missions under ${isSimple(state) ? `“${PART_NAMES.recon}”, “${PART_NAMES.fortify}” and “${PART_NAMES.reclaim}”` : 'Recon, Fortify and Reclaim'}: steps that work on almost any account. Its name stays in this browser.</div>` : ''}
    <div class="panel" style="display: flex; align-items: center; gap: 8px; padding: 10px 14px; margin-bottom: 8px; margin-top: 16px;">
      <input id="custom-account-input" type="text" placeholder="Add another account..." style="flex: 1; background: transparent; border: 1px solid rgba(237,239,243,0.15); color: var(--offwhite); font-size: 14px; padding: 8px 12px; font-family: inherit; outline: none;" />
      <span data-action="add-custom-account" data-district="${districtId}" class="btn-secondary" style="cursor: pointer; padding: 8px 16px; font-family: var(--font-title); font-size: 11px; font-weight: 700; letter-spacing: 0.5px;">+ ADD</span>
    </div>
    ${restAsk ? surveyRestAsk(districtId) : ''}
    <div class="${pinSurveyDone(state, district) && !restAsk ? 'pin-bottom ' : ''}survey-done" style="margin-top: 20px; text-align: right;">
      <a class="btn-primary" style="text-decoration: none; display: inline-block; max-width: 100%;" href="#/district/${districtId}?tab=recon"${unanswered ? ` data-action="survey-done" data-district="${districtId}"` : ''}>${isSimple(state) ? 'DONE WITH SURVEY — CHECK YOUR ACCOUNTS' : 'DONE WITH SURVEY — START RECON'}</a>
    </div>
  </div>`;
}

// DONE WITH SURVEY sticks to the bottom of a phone, except over the passwords question while it is
// unanswered: pinned, it covered the chips (Liz's layout audit, 2026-11-20). Until then it sits after it.
export function pinSurveyDone(state, district) {
  return !district?.askPasswordManager || passwordPlaces(state).length > 0;
}

// The per-category password-manager ask, under a district's mission list.
function categoryAskBlock(state, districtId) {
  const html = renderCategoryAsk(state, districtId);
  return html ? `<div style="padding: 0 24px;">${html}</div>` : '';
}

// Master Keys always; other districts while one of their resets is needed.
function showsPasswordProgress(state, districtId) {
  if (districtId === 'master-keys') return true;
  return neededResets(state).some((m) => missionDistrict(m) === districtId);
}

function renderPasswordManagerQuestion(state) {
  const chosen = state.passwordManager;
  // Two places from the finder: both are lit (utils/password-places.js).
  const places = passwordPlaces(state);
  const chips = PASSWORD_MANAGERS.map((pm) => {
    const on = places.includes(pm.value);
    return `<span class="pm-chip" data-action="set-password-manager" data-pm="${pm.value}" role="button" tabindex="0" aria-pressed="${on}" style="cursor: pointer; font-size: 14px; padding: 7px 12px; border: 1px solid ${on ? 'rgba(198,255,0,0.4)' : 'rgba(237,239,243,0.15)'}; background: ${on ? 'rgba(198,255,0,0.08)' : 'rgba(255,255,255,0.02)'}; color: ${on ? 'var(--lime)' : 'rgba(237,239,243,0.7)'};">${esc(pm.text)}</span>`;
  }).join('');
  const line = chosen === 'none' ? PASSWORD_DIALOGUE.noManager : chosen ? PASSWORD_DIALOGUE.hasManager : '';
  return `
    <div class="panel" data-pm-ask style="padding: 14px; margin: 16px 0 8px;">
      <div class="district-q" data-pm-question>Where are your passwords saved?</div>
      <div style="display: flex; flex-wrap: wrap; gap: 6px;">${chips}</div>
      ${line ? `<div style="display: flex; gap: 10px; align-items: flex-start; margin-top: 14px;">
        <img src="assets/characters/scout_0.png" alt="" style="width: 32px; height: 32px; flex-shrink: 0;">
        <div style="font-size: 13px; color: rgba(237,239,243,0.65); line-height: 1.6; font-style: italic;">${esc(line)}</div>
      </div>` : ''}
    </div>`;
}

// The facility badge: what its listed missions say. Nothing here is gated (every row has
// START), so an untouched facility is READY, not locked.
export function facilityBadge(completed, total) {
  if (total > 0 && completed === total) return 'SECURED';
  return completed > 0 ? `${completed}/${total}` : 'READY';
}

// A facility's (or the training's) status. READY is plain grey text: in a bordered box it looked like a
// button (Liz's layout audit, 2026-11-20, both modes). A count or SECURED keeps its badge.
function statusTag(text, color, attrs = '') {
  if (text === 'READY') return `<div class="status-quiet"${attrs}>READY</div>`;
  return `<div class="badge"${attrs} style="letter-spacing: 1px; color: ${color}; background: rgba(0,229,255,0.04); border-color: rgba(0,229,255,0.15);">${text}</div>`;
}

// The phishing quiz's badge counts right answers, not answers: a wrong answer is
// practice, not progress. "n/12 RIGHT" until the curated set is answered; then
// TRAINED only with every message right, else the score stands as it is.
export function quizBadge(quiz) {
  const total = CURATED_MESSAGES.length;
  const records = Object.values(quiz?.curated || {});
  const correct = records.filter((a) => a.correct).length;
  if (records.length === 0) return 'READY';
  if (records.length >= total && correct === total) return 'TRAINED';
  return `${correct}/${total} RIGHT`;
}

function quizButtonLabel(quiz) {
  const answered = Object.keys(quiz?.curated || {}).length;
  if (answered >= CURATED_MESSAGES.length) return 'QUIZ MODE — KEEP PRACTICING';
  return answered > 0 ? 'CONTINUE TRAINING' : 'START TRAINING';
}

// Scam Defense's training: the curated quiz and quiz mode (they don't count toward % SECURED).
// lead: nothing else in the district is left to start, so training is the bright button.
function renderQuizPanel(state, lead = false, hoisted = false) {
  const quiz = state.phishingQuiz || { curated: {} };
  const total = CURATED_MESSAGES.length;
  const answered = Object.keys(quiz.curated).length;
  const correct = Object.values(quiz.curated).filter(a => a.correct).length;
  const badge = quizBadge(quiz);
  const statusColor = badge === 'TRAINED' ? 'var(--lime)' : 'var(--text-quiet)';
  const btnLabel = quizButtonLabel(quiz);

  return `
      <div data-quiz-panel style="padding: 16px; text-align: center; border-top: 1px solid rgba(0,229,255,0.08);">
        <div style="display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap; margin-bottom: 10px;">
          <div style="font-family: var(--font-title); line-height: 1.2; font-size: 11px; font-weight: 700; color: var(--offwhite); letter-spacing: 0.5px;">PHISHING TRAINING</div>
          ${statusTag(badge, statusColor, ' data-quiz-badge')}
        </div>
        <div style="font-size: 13px; color: rgba(237,239,243,0.55); line-height: 1.6; margin-bottom: 14px;">
          Real or fake? Identify phishing emails, texts, calls, and push notifications.
          ${answered > 0 ? `<span style="font-family: var(--font-mono); color: var(--offwhite);">${correct}/${answered} correct so far.</span>` : ''}
        </div>
        <a class="${lead && !hoisted ? 'btn-primary' : 'btn-secondary'}"${lead && hoisted ? ' data-next-up-twin' : ''} style="display: inline-block; text-decoration: none; font-size: 11px; padding: 12px 24px;" href="#/quiz/phishing">${btnLabel}</a>
      </div>`;
}

// The facility mission to do next, for the one bright button: one already begun, else the
// game's next mission when it is here, else the first one not done (in facility order).
export function facilityLeadId(state, district) {
  const order = district.facilityOrder || Object.entries(ACCOUNTS).filter(([, a]) => a.district === district.id).map(([id]) => id);
  const rows = order.flatMap((id) => getMissionsForDistrict(district.id).filter((m) => m.accountId === id && !m.legacy));
  const open = rows.filter((m) => !isMissionDone(state.missions[m.id]) && !isPaused(state.missions[m.id]));
  const begun = open.find((m) => progressFor(state, m.id, visibleSteps(m, state)).handled > 0);
  const next = nextAvailableMission(state);
  return (begun || open.find((m) => m.id === next?.id) || open[0])?.id || null;
}

// only: Simple's short list (a Set of mission ids): just those rows, and nothing when none of them
// is in this facility. The facility's bar and count still say the whole of it.
function renderFacilitySection(state, facilityId, district, leadId = null, hoisted = false, only = null) {
  const account = ACCOUNTS[facilityId];
  if (!account) return '';
  const missions = getMissionsForDistrict(district.id).filter((m) => m.accountId === facilityId && !m.legacy);
  const rowsShown = only ? missions.filter((m) => only.has(m.id)) : missions;
  if (!rowsShown.length) return '';
  const completed = missions.filter((m) => isMissionDoneIn(state, m)).length;
  const total = missions.length;
  const allDone = total > 0 && completed === total;
  const buildingState = getBuildingState(state, facilityId);
  const connection = district.facilityConnections?.[facilityId];

  const pctWidth = total > 0 ? Math.round((completed / total) * 100) : 0;
  const statusColor = allDone ? 'var(--lime)' : 'var(--text-quiet)';
  const simple = isSimple(state);
  const badge = facilityBadge(completed, total);
  const statusText = simple && badge === 'SECURED' ? 'DONE' : badge;

  const missionRows = rowsShown.map((m) => {
    const record = state.missions[m.id];
    const later = missionState(state, m) === 'paused';
    const toDo = filedStepsToDo(state, m);
    const done = isMissionDone(record) && !later && !toDo;
    const skipped = later;
    const summary = done ? missionSummary(m, record) : '';

    // A done row is dimmed piece by piece, so RE-CHECK stays full strength like RETRY.
    const dim = done ? 'opacity: 0.5;' : '';
    let action;
    if (done) {
      action = `<div class="badge" style="${dim} letter-spacing: 1px; color: var(--lime); background: rgba(198,255,0,0.08); border-color: rgba(198,255,0,0.2);">DONE</div>`;
      // A filed broker mission can be filed again: main's re-check mode.
      if (record.status === 'completed' && checklistFor(m.id)) {
        action = `<div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">${action}<a class="btn-secondary btn-xs" href="#/mission/${m.id}/recheck">RE-CHECK</a></div>`;
      }
    } else if (toDo) {
      action = `<div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0; flex-wrap: wrap; justify-content: flex-end;"><span class="state-none state-todo">Report filed · ${toDo} to do</span><a class="btn-secondary btn-xs btn-resume" href="#/mission/${m.id}/briefing">KEEP GOING</a></div>`;
    } else if (skipped) {
      action = `<div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0; flex-wrap: wrap; justify-content: flex-end;">${stateBadge('paused', { word: missionStateWord(state, m, 'paused') })}<a class="btn-secondary btn-xs btn-resume" href="#/mission/${m.id}/briefing" data-action="resume-mission" data-mission="${m.id}">RESUME</a></div>`;
    } else {
      const begun = progressFor(state, m.id, visibleSteps(m, state)).handled > 0;
      const lit = m.id === leadId && !hoisted;
      action = `<a class="${lit ? 'btn-primary' : 'btn-secondary'} btn-xs"${m.id === leadId && hoisted ? ' data-next-up-twin' : ''} href="#/mission/${m.id}/briefing">${begun ? 'CONTINUE' : 'START'}</a>`;
    }

    return `
    <div class="facility-row${m.id === leadId ? ' facility-row--lead' : ''}" style="display: flex; align-items: center; gap: 10px; padding: 10px 14px;">
      <div style="${dim} font-family: var(--font-mono); font-size: 11px; color: ${done ? 'var(--lime)' : 'var(--text-dim)'}; width: 16px; text-align: center;">${done ? '✓' : skipped ? ITEM_STATES.paused.icon : '▸'}</div>
      <div style="${dim} flex: 1; min-width: 0;">
        <div style="font-size: ${simple ? 16 : 13}px; font-weight: ${done ? 400 : 500}; color: ${done ? 'rgba(237,239,243,0.5)' : 'var(--offwhite)'};">${esc(missionName(state, m))}</div>
        ${simple && !done && simpleLead(m) ? `<div class="mission-about">${esc(simpleLead(m))}</div>` : ''}
        ${summary ? `<div class="quiet-note" style="font-size: 11px; margin-top: 2px;">${esc(summary)}</div>` : ''}
      </div>
      <div class="mission-min" style="${dim} font-family: var(--font-mono); font-size: 11px;">~${m.estimatedMinutes}m</div>
      ${action}
    </div>`;
  }).join('');

  return `
  <div style="margin-bottom: 16px;">
    ${connection ? `<div style="padding: 0 24px 6px; font-family: var(--font-mono); font-size: 11px; color: rgba(255,159,0,0.5); letter-spacing: 1px;">↳ ${esc(connection)}</div>` : ''}
    <div class="panel" style="margin: 0 16px; overflow: hidden;">
      <div style="display: flex; align-items: center; gap: 12px; padding: 14px 16px; background: rgba(26,31,43,0.6); border-bottom: 1px solid rgba(0,229,255,0.1);">
        <span class="facility-icon">${renderBuilding(facilityId, buildingState, 40)}</span>
        <div style="flex: 1; min-width: 0;">
          <div style="font-family: var(--font-title); line-height: 1.2; font-size: 11px; font-weight: 700; color: var(--offwhite); letter-spacing: 0.5px;">${esc(account.name)}${prismTag(facilityId, { simple })}</div>
          <div style="margin-top: 6px; height: 3px; background: rgba(255,255,255,0.06); overflow: hidden;">
            <div style="width: ${pctWidth}%; height: 100%; background: ${allDone ? 'var(--lime)' : 'var(--cyan)'}; transition: width 300ms;"></div>
          </div>
        </div>
        ${statusTag(statusText, statusColor)}
      </div>
      <div>
        ${missionRows}
      </div>
      ${facilityId === 'scam_defense' && (!only || only.has(QUIZ_ROW)) ? renderQuizPanel(state, !leadId, hoisted) : ''}
    </div>
  </div>`;
}

// The phishing training panel under Scam Defense, as a row of Simple's short list.
const QUIZ_ROW = 'scam_defense:quiz';

// Simple mode's facility district (The Perimeter, The Reclamation, The Clinic, The Trail, The Field),
// like a tabbed district's list (simpleFolded, 7.39.0): the lit mission and the next two not done,
// each under its facility's name; "Show all N" opens every facility in place, and the done ones wait
// in a folded "Done (N)". Nothing is removed: every mission is one tap away.
function facilityShortList(state, district, facilityOrder, leadId, hoisted, showAll) {
  const key = listKey(district.id, 'facilities');
  const rows = facilityOrder.flatMap((id) => getMissionsForDistrict(district.id).filter((m) => m.accountId === id && !m.legacy));
  const total = rows.length;
  const section = (id, only) => renderFacilitySection(state, id, district, leadId, hoisted, only);
  if (showAll) {
    return `<div data-facility-list="all">${facilityOrder.map((id) => section(id, null)).join('')}
      <div style="padding: 0 16px;"><button type="button" class="list-more" data-action="show-fewer-missions" data-list="${key}" aria-expanded="true">Show fewer</button></div></div>`;
  }
  const doneNow = (m) => isMissionDoneIn(state, m) && !needsAttention(state, m);
  const done = rows.filter(doneNow);
  const open = rows.filter((m) => !doneNow(m));
  const at = open.findIndex((m) => m.id === leadId);
  const order = at > -1 ? [...open.slice(at), ...open.slice(0, at)] : open;
  const shown = new Set([...order.slice(0, SIMPLE_LIST_SHOWN), ...order.slice(SIMPLE_LIST_SHOWN).filter((m) => needsAttention(state, m))].map((m) => m.id));
  // With every mission done, the phishing training is what's left to do here.
  if (!open.length && facilityOrder.includes('scam_defense')) shown.add(QUIZ_ROW);
  const list = open.length || shown.size
    ? facilityOrder.map((id) => section(id, shown)).join('')
    : '<div class="list-all-done" data-list-all-done style="padding: 0 24px;">You did every mission here.</div>';
  const more = open.length > shown.size || done.length
    ? `<button type="button" class="list-more" data-action="show-all-missions" data-list="${key}" aria-expanded="false">Show all ${total}</button>`
    : '';
  const doneIds = new Set(done.map((m) => m.id));
  const doneFold = done.length
    ? `<details class="done-fold" data-fold="done:${key}" data-done-fold>
        <summary>Done (${done.length})</summary>
        <div style="margin-top: 8px;">${facilityOrder.map((id) => section(id, doneIds)).join('')}</div>
      </details>`
    : '';
  return `<div class="mission-list--folded" data-facility-list="folded">${list}<div style="padding: 0 16px;">${more}${doneFold}</div></div>`;
}

// Scout's reaction to the report just filed (app.js passes it on the landing
// visit only): the same line and feeling the debrief shows when reopened.
// After "I don't have Gmail" on a Simple briefing: Scout says it's off the list, and one tap
// puts it back (the same switch as the list below).
export function notMineBlock(state, id) {
  const account = ACCOUNTS[id];
  if (!account || state.accounts?.[id]?.enabled !== false) return '';
  return `<div class="not-mine-done" data-not-mine>
    ${renderScout(`Got it. I took ${esc(account.name)} off your list.`, { feeling: 'happy' })}
    <button class="btn-secondary" data-action="toggle-account" data-account="${id}">Put ${esc(account.name)} back</button>
  </div>`;
}

function reactionBlock(reaction) {
  if (!reaction) return '';
  return `<div data-scout-reaction style="padding: 16px 24px 0;">
    <div class="section-label" style="color: rgba(0,229,255,0.5); margin-bottom: 8px;">REPORT FILED</div>
    ${renderScout(reaction.line, { feeling: reaction.feeling })}
    ${reaction.progressLine || ''}
  </div>`;
}

// The Reclamation's way up to the Broker Constellation: the night sky above the city, where the
// player's data drifted (Liz, 2026-10-24). Controller ruling: the label is LOOK UP.
const MAP_WAY_IN = `
    <div style="padding: 16px 16px 4px;">
      <a class="map-way-in" href="#/reclamation/map" style="display: flex; align-items: center; gap: 14px; min-height: 44px; padding: 14px 16px; text-decoration: none; background: linear-gradient(180deg, #090B10 0%, #121826 100%); border: 1px solid rgba(198,255,0,0.3); box-shadow: 0 0 18px rgba(198,255,0,0.08);">
        <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" style="flex-shrink: 0;"><path d="M6 12 L18 7 L30 14 L24 26" fill="none" stroke="#00E5FF" stroke-opacity=".5" stroke-width="1"/><circle cx="6" cy="12" r="2" fill="#3a4256"/><circle cx="18" cy="7" r="2.5" fill="#C6FF00"/><circle cx="30" cy="14" r="2" fill="#3a4256"/><circle cx="24" cy="26" r="1.8" fill="#C6FF00"/><path d="M0 40 V33 H6 V30 H12 V35 H18 V28 H24 V34 H30 V31 H36 V36 H40 V40 Z" fill="#1A1F2B"/></svg>
        <span style="flex: 1; min-width: 0;">
          <span style="display: block; font-family: var(--font-title); line-height: 1.2; font-size: 14px; font-weight: 800; color: var(--lime); letter-spacing: 1px;">LOOK UP</span>
          <span style="display: block; font-size: 13px; color: var(--offwhite); margin-top: 4px; line-height: 1.5;">Your data drifted up out of the city. Go find it.</span>
          <span style="display: block; font-size: 11px; color: rgba(237,239,243,0.5); margin-top: 2px; line-height: 1.5;">Every data broker we could find, and which ones your opt-outs reach.</span>
        </span>
        <span aria-hidden="true" style="color: var(--lime); font-size: 18px;">↑</span>
      </a>
    </div>`;

// An opt-in district (The Field) that's off: who it's for, and one button. Nothing
// in it counts toward the city until it's on, and turning it off keeps progress.
function renderOptInPanel(district) {
  return `
  <div style="padding: 12px 24px 24px;">
    <div class="panel" style="padding: 28px; max-width: 640px; margin: 0 auto;">
      <div style="font-family: var(--font-title); line-height: 1.2; font-size: 13px; font-weight: 700; color: var(--cyan); letter-spacing: 0.5px; text-shadow: 0 0 12px rgba(0,229,255,0.3);">${esc(district.optInQuestion.toUpperCase())}</div>
      <div style="font-size: 13px; color: rgba(237,239,243,0.65); line-height: 1.6; margin-top: 12px;">${esc(district.optInWho)}</div>
      <div style="font-size: 12px; color: rgba(237,239,243,0.45); line-height: 1.6; margin-top: 10px;">The Field is optional. Until you turn it on, it never counts toward your city. You can turn it off again and keep your progress.</div>
      <div style="margin-top: 18px;"><button class="btn-primary" data-action="district-opt-in" data-district="${esc(district.id)}">TURN ON ${esc(district.name.toUpperCase())}</button></div>
    </div>
  </div>`;
}

function renderOptOutLink(district) {
  return `
  <div style="padding: 0 24px 24px; text-align: center;">
    <button class="btn-secondary" style="font-size: 11px;" data-action="district-opt-out" data-district="${esc(district.id)}">TURN OFF ${esc(district.name.toUpperCase())} (KEEPS YOUR PROGRESS)</button>
  </div>`;
}

// A facility district's Next up: its lead mission, else (Scam Defense, every mission done) the
// phishing training. Nothing when there is nothing to do next.
function facilityNextUp(state, district, facilityOrder, leadId) {
  if (leadId) {
    const m = getMissionsForDistrict(district.id).find((x) => x.id === leadId);
    const begun = progressFor(state, m.id, visibleSteps(m, state)).handled > 0;
    return renderNextUp(state, { name: missionName(state, m), label: begun ? 'CONTINUE' : 'START', href: `#/mission/${m.id}/briefing` });
  }
  if (facilityOrder.includes('scam_defense') && ACCOUNTS.scam_defense) {
    return renderNextUp(state, { name: 'Phishing training', label: quizButtonLabel(state.phishingQuiz), href: '#/quiz/phishing' });
  }
  return '';
}

function renderFacilityDistrict(state, district, reaction, notMine, firstVisit, openLists = null) {
  const districtAccounts = Object.entries(ACCOUNTS).filter(([, a]) => a.district === district.id);
  const progress = calcDistrictSecured(state, district.id);

  const buildings = districtAccounts
    .map(([id]) => skylineBuilding(state, district.id, id))
    .join('');

  const facilityOrder = district.facilityOrder || districtAccounts.map(([id]) => id);
  const leadId = facilityLeadId(state, district);
  // Off, an opt-in district's one bright button is TURN ON: it acts in place, so it stays put.
  const off = district.optIn && !isDistrictOn(state, district.id);
  const nextUp = off ? '' : facilityNextUp(state, district, facilityOrder, leadId);
  const facilities = isSimple(state)
    ? facilityShortList(state, district, facilityOrder, leadId, Boolean(nextUp), Boolean(openLists?.has?.(listKey(district.id, 'facilities'))))
    : facilityOrder
      .map((id) => renderFacilitySection(state, id, district, leadId, Boolean(nextUp)))
      .join('');

  return `
  <div class="scanlines district-page">
    ${renderHud(state)}
    ${reactionBlock(reaction)}
    ${notMineBlock(state, notMine)}
    <div style="display: flex; align-items: center; gap: 16px; padding: 16px 24px;">
      <a class="btn-secondary district-back" style="flex-shrink: 0; padding: 8px 14px; text-decoration: none;" href="#/city">← CITY</a>
      <div style="flex: 1; min-width: 0;">
        <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
          <div class="district-name">${esc(district.name)}</div>
          <div class="badge badge--quiet" style="letter-spacing: 1px;">CHAPTER ${district.chapter}</div>
        </div>
        <div class="district-desc">${esc(isSimple(state) ? plainWords(district.description) : district.description)}</div>
        ${fillBar({ key: `district:${district.id}`, done: progress.completed, total: progress.total, size: 'mid', label: `${progress.percent}% ${isSimple(state) ? 'done' : 'secured'}` })}${resetsLeftNote(progress)}
        ${renderCategoryQuiet(state, district.id)}
      </div>
      <div class="hud-stat hud-stat--progress" style="flex-shrink: 0;">
        <span class="stat-value">${progress.percent}%</span>
        <span class="stat-label">${isSimple(state) ? 'DONE' : 'SECURED'}</span>
      </div>
    </div>
    ${nextUp}
    ${categoryAskBlock(state, district.id)}
    <div style="padding: 20px 24px 16px; border-bottom: 1px solid rgba(0,229,255,0.08); background: rgba(26,31,43,0.3);">
      <div class="section-label" style="color: rgba(0,229,255,0.4); margin-bottom: 14px;">DISTRICT FACILITIES</div>
      ${skylineHint(state, district.id, districtAccounts.map(([id]) => id))}
      <div style="display: flex; gap: 8px; align-items: flex-end; justify-content: center; flex-wrap: wrap; padding-bottom: 4px;">
        ${buildings}
      </div>
    </div>
    ${district.id === 'reclamation' ? MAP_WAY_IN : ''}
    ${renderDistrictIntro(state, district.id, { open: firstVisit })}
    ${district.facilityIntro && (state.seenIntros?.[district.id]) ? `
    <div style="padding: 16px 24px 8px;">
      <div style="font-size: 13px; color: rgba(237,239,243,0.55); line-height: 1.6; max-width: 640px;">${esc(district.facilityIntro)}</div>
    </div>` : ''}
    ${off ? renderOptInPanel(district) : `
    <div style="padding: 8px 0 24px;">
      ${facilities}
    </div>
    ${progress.percent >= 100 ? renderAlliesSection(district.id) : ''}
    ${district.optIn ? renderOptOutLink(district) : ''}`}
  </div>`;
}

// What a district says around its missions (the password-manager ask, the password resets, Scout's
// welcome, the bank notes): after the tabs and the list, so the next mission comes first (Liz's layout
// audit, 2026-11-20). None of it gates a mission: a mission that needs to know where the passwords
// are asks for itself ("Before you start", 7.30.0).
function districtNotes(state, districtId, first) {
  const notes = [
    categoryAskBlock(state, districtId),
    showsPasswordProgress(state, districtId) ? `<div style="padding: 12px 24px 0;">${renderPasswordProgress(state, { withBurst: true })}</div>` : '',
    renderDistrictIntro(state, districtId, { open: first }),
    districtId === 'vault' ? renderBankNotesCard(state) : '',
  ].filter((html) => html.trim());
  return notes.length ? `<div class="district-notes" data-district-notes>${notes.join('')}</div>` : '';
}

const TAB_ORDER = PHASES.map((p) => p.id).filter((id) => id !== 'survey');

// The milestone screen for a district: shown once on taking it back (afterMissionRecorded, which
// also marks 100% seen), and remembered since this release when it is drawn.
export function milestoneSeen(state, districtId) {
  return Boolean(state.seenMilestones?.[districtId] || state.seenProgress?.[districtId]?.includes(100));
}

// A tab with nothing left to do still says what's next (Liz's layout audit, 2026-11-20: "a finished
// tab is a dead end"): the lead of the next tab that has one (then an earlier one), else the
// milestone if it hasn't been seen, else What's next (Simple) or the district the next mission is in.
// A district already taken back doesn't send the player to a bonus mission first.
// A tab whose missions wait on the phase before ("Complete RECON first", Liz 2026-11-20: "Yes") points
// to that phase's lead first, so the one bright button leads to what opens this tab.
export function afterTab(state, district, activeTab, progress = calcDistrictProgress(state, district.id)) {
  const at = TAB_ORDER.indexOf(activeTab);
  let order = [...TAB_ORDER.slice(at + 1), ...TAB_ORDER.slice(0, Math.max(at, 0))];
  const prereq = PHASE_PREREQ[activeTab];
  if (prereq && tabMissions(state, district.id, activeTab).some((m) => !getAccountPhaseGate(state, district.id, m.accountId, prereq).unlocked)) {
    order = [prereq, ...order.filter((tab) => tab !== prereq)];
  }
  const secured = progress.total > 0 && progress.percent >= 100;
  for (const tab of order) {
    const m = tabLeadMission(state, district.id, tab);
    if (!m || (secured && m.optional)) continue;
    const begun = progressFor(state, m.id, visibleSteps(m, state)).handled > 0;
    const phase = PHASES.find((p) => p.id === tab);
    const where = isSimple(state) ? `On “${phase.simple}”` : `${phase.label.charAt(0)}${phase.label.slice(1).toLowerCase()} tab`;
    return { name: missionName(state, m), label: begun ? 'CONTINUE' : 'START', href: `#/mission/${m.id}/briefing`, where, kind: 'tab' };
  }
  if (secured && !milestoneSeen(state, district.id)) {
    return { name: `You took back ${district.name}`, label: 'SEE IT', href: `#/milestone/${district.id}`, kind: 'milestone' };
  }
  // Every mission done but flagged passwords left (Q1): their SAVE, in place, is the next thing.
  if (calcDistrictSecured(state, district.id).resets.left > 0) return null;
  if (isSimple(state)) return { name: 'What’s next', label: 'GO', href: '#/next', kind: 'next' };
  const nextId = nextDistrictId(state);
  const next = nextId && nextId !== district.id ? DISTRICTS.find((d) => d.id === nextId) : null;
  if (next) return { name: next.name, label: 'GO', href: `#/district/${next.id}`, kind: 'district' };
  return { name: 'Your city', label: 'SEE IT', href: '#/stats', kind: 'stats' };
}

// firstVisit: this is the player's first visit to the district (app.js knows; else the save says).
// openLists: the tabs whose Simple list the player opened with "Show all" (listKey; app.js).
export function renderDistrict(state, districtId, activeTab, { reaction = null, notMine = null, firstVisit, openLists = null, surveyRest = null } = {}) {
  const district = DISTRICTS.find((d) => d.id === districtId);
  if (!district) return renderNotFound();
  const first = firstVisit ?? !districtVisited(state, districtId);

  if (district.type === 'facility') {
    return renderFacilityDistrict(state, district, reaction, notMine, first, openLists);
  }

  const districtAccounts = Object.entries(ACCOUNTS).filter(([, a]) => a.district === districtId);
  const knownAccounts = districtAccounts.filter(([id]) => state.accounts[id]);
  const allDisabled = knownAccounts.length > 0 && knownAccounts.every(([id]) => !state.accounts[id].enabled);
  const progress = calcDistrictSecured(state, districtId);

  if (!activeTab) {
    // A filed legacy record counts too: an old save opens on Recon, not Survey.
    const filed = (id) => state.missions[id]?.status === 'completed';
    const hasCompletedAny = getMissionsForDistrict(districtId).some((m) => filed(m.id) || (m.replaces && filed(m.replaces)));
    activeTab = hasCompletedAny ? 'recon' : 'survey';
  }

  const buildings = districtAccounts
    .map(([id]) => skylineBuilding(state, districtId, id))
    .join('');

  // Next up: the tab's lead mission, on a tab that shows its mission list (not Survey, and not
  // with every account switched off).
  const listTab = activeTab !== 'survey' && !(allDisabled && !(districtId === 'square' && activeTab === 'reclaim'));
  const lead = listTab ? tabLeadMission(state, districtId, activeTab) : null;
  const leadBegun = lead && progressFor(state, lead.id, visibleSteps(lead, state)).handled > 0;
  const nextUp = lead
    ? renderNextUp(state, { name: missionName(state, lead), label: leadBegun ? 'CONTINUE' : 'START', href: `#/mission/${lead.id}/briefing` })
    : listTab ? nextUpAfterTab(state, afterTab(state, district, activeTab)) : '';
  const hoisted = Boolean(lead);

  let content;
  if (district.hasGarage && activeTab === 'survey') {
    const vehicleCount = (state.vehicles || []).length;
    content = `
    <div style="padding: 12px 24px 24px;">
      <div class="panel" style="padding: 32px; text-align: center;">
        <div style="font-family: var(--font-title); line-height: 1.2; font-size: 13px; font-weight: 700; color: var(--cyan); letter-spacing: 0.5px; margin-bottom: 12px;">VEHICLE GARAGE</div>
        <div style="font-size: 13px; color: rgba(237,239,243,0.55); line-height: 1.6; margin-bottom: 20px;">${vehicleCount > 0 ? `You have ${vehicleCount} vehicle${vehicleCount === 1 ? '' : 's'} in your garage. Add more or start missions.` : 'Add your vehicles to see what data they collect and how to opt out.'}</div>
        <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
          <a class="btn-primary" style="text-decoration: none;" href="#/garage">OPEN GARAGE</a>
          ${vehicleCount > 0 ? `<a class="btn-secondary" style="text-decoration: none;" href="#/district/freeway?tab=recon">${isSimple(state) ? 'CHECK YOUR ACCOUNTS' : 'START RECON'}</a>` : ''}
        </div>
      </div>
    </div>`;
  } else if (districtId === 'square' && activeTab === 'reclaim') {
    const timelineConfigured = Object.keys(state.socialHistory || {}).length;
    const timelineBanner = `
    <div style="padding: 12px 24px 0;">
      <div style="background: rgba(0,229,255,0.04); border: 1px solid rgba(0,229,255,0.15); padding: 16px 20px; display: flex; align-items: center; gap: 16px; flex-wrap: wrap;">
        <div style="flex: 1; min-width: 200px;">
          <div style="font-family: var(--font-title); line-height: 1.2; font-size: 11px; font-weight: 700; color: var(--cyan); letter-spacing: 0.5px; margin-bottom: 6px;">SOCIAL TIMELINE</div>
          <div style="font-size: 12px; color: rgba(237,239,243,0.55); line-height: 1.5;">${timelineConfigured > 0 ? `${timelineConfigured} platform${timelineConfigured === 1 ? '' : 's'} mapped. ${esc(TIMELINE_DOES)}` : `Map your social media history first. ${esc(TIMELINE_DOES)}`}</div>
        </div>
        <a href="#/timeline" style="font-family: var(--font-title); font-size: 11px; font-weight: 700; letter-spacing: 1px; color: #00E5FF; padding: 10px 18px; border: 1px solid rgba(0,229,255,0.3); background: rgba(0,229,255,0.08); text-decoration: none;">${timelineConfigured > 0 ? 'EDIT TIMELINE' : 'SET UP TIMELINE'}</a>
      </div>
    </div>`;
    content = timelineBanner + renderMissionList(state, districtId, activeTab, { hoisted, openLists });
  } else if (allDisabled && activeTab !== 'survey') {
    content = renderDisabledPanel(districtId) + renderCustomMissions(state, districtId, activeTab);
  } else if (activeTab === 'survey') {
    content = renderSurvey(state, districtId, districtAccounts, allDisabled, surveyRest === districtId);
  } else {
    content = renderMissionList(state, districtId, activeTab, { hoisted, openLists });
  }

  return `
  <div class="scanlines district-page">
    ${renderHud(state)}
    ${reactionBlock(reaction)}
    ${notMineBlock(state, notMine)}
    <div style="display: flex; align-items: center; gap: 16px; padding: 16px 24px;">
      <a class="btn-secondary district-back" style="flex-shrink: 0; padding: 8px 14px; text-decoration: none;" href="#/city">← CITY</a>
      <div style="flex: 1; min-width: 0;">
        <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
          <div class="district-name">${esc(district.name)}</div>
          <div class="badge badge--quiet" style="letter-spacing: 1px;">CHAPTER ${district.chapter}</div>
        </div>
        <div class="district-desc">${esc(isSimple(state) ? plainWords(district.description) : district.description)}</div>
        ${fillBar({ key: `district:${district.id}`, done: progress.completed, total: progress.total, size: 'mid', label: `${progress.percent}% ${isSimple(state) ? 'done' : 'secured'}` })}${resetsLeftNote(progress)}
        ${renderCategoryQuiet(state, district.id)}
      </div>
      <div class="hud-stat hud-stat--progress" style="flex-shrink: 0;">
        <span class="stat-value">${progress.percent}%</span>
        <span class="stat-label">${isSimple(state) ? 'DONE' : 'SECURED'}</span>
      </div>
    </div>
    ${nextUp}
    <div class="district-buildings" style="padding: 20px 24px 16px; border-bottom: 1px solid rgba(0,229,255,0.08); background: rgba(26,31,43,0.3);">
      <div class="section-label" style="color: rgba(0,229,255,0.4); margin-bottom: 14px;">DISTRICT BUILDINGS</div>
      ${skylineHint(state, district.id, districtAccounts.map(([id]) => id))}
      <div style="display: flex; gap: 8px; align-items: flex-end; justify-content: center; flex-wrap: wrap; padding-bottom: 4px;">
        ${buildings}
      </div>
    </div>
    ${renderTabs(state, districtId, activeTab)}
    ${content}
    ${districtNotes(state, districtId, first)}
    ${progress.percent >= 100 ? renderAlliesSection(districtId) : ''}
  </div>`;
}

// "Step 3 of 5" and a thin bar under a mission the player has started ticking off.
export function missionProgressLine(p, missionId = '') {
  return `<div class="mission-progress" data-mission-progress>${progressLabel(p)}${fillBar({ key: `steps:${missionId}`, done: p.handled, total: p.total, size: 'small', label: progressLabel(p) })}</div>`;
}
