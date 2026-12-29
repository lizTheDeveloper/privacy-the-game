import { topTools } from '../components/top-tools.js';
import { htmlLines } from '../utils/voice-line.js';
import { renderHud } from '../components/hud.js';
import { renderScout } from '../components/scout.js';
import { findMission } from '../data/custom-missions.js';
import { ACCOUNTS } from '../data/accounts.js';
import { DISTRICTS } from '../data/districts.js';
import { nextAvailableMission } from './city-map.js';
import { notMineButton } from './briefing.js';
import { missionsInProgress, visibleSteps, progressFor, intelFor, simpleTitle, plainWords, simpleLead, stepStates } from '../utils/reading.js';
import { esc } from './stats.js';
import { fillBar } from '../components/fill-bar.js';
import { confetti } from '../components/celebrate.js';
import { calcChapterProgress } from '../utils/calc.js';
import { browserStatus, saveNote } from '../components/browser-warning.js';
import { QUICK_QUESTS, isFeatured } from '../data/quests.js';
import { questTarget } from './quick-quest.js';
import { MISSIONS, missionDistrict } from '../data/missions.js';
import { isMissionDoneIn, isMissionInPlay, isPaused, isFiledForNow, missionState, missionStateWord, stateCounts, countsLine, allStepsForLater, stepsLeftForLater, isResumed, filedStepsToDo } from '../utils/mission-status.js';
import { stateBadge } from '../components/state-badge.js';

// Good news gets confetti (Liz 2026-11-18: "a little bit more celebration when things are good").
const GOOD = new Set(['happy', 'proud', 'hug']);

// The district's bar, filling from where it was: security as a process, one mission at a time.
// It counts the part of the district the player is in, not the whole district (Liz 2026-11-18:
// "yes, make the district bar count the current chapter only"), so one mission moves it a lot.
// Each part has its own bar key, so a new part fills from empty. filedId: the report just filed.
function districtBar(state, districtId, filedId) {
  const p = calcChapterProgress(state, districtId, { missionId: filedId });
  if (!p?.total) return '';
  const caption = !p.done
    ? 'Security is a process. Every mission fills this a little more.'
    : p.next
      ? `Part ${p.chapter} done! Next: part ${p.next.chapter}, ${esc(p.next.name.toLowerCase())}.`
      : 'All done here. You took it back.';
  return `<div class="next-progress" data-next-progress data-chapter="${p.chapter}"${p.done ? ' data-chapter-done' : ''}>
      <div class="fill-title">${esc(p.label)}</div>
      <div class="fill-name">${esc(p.name)}</div>
      ${fillBar({ key: `chapter:${districtId}:${p.chapter}`, done: p.completed, total: p.total, size: 'big', label: `${p.completed} of ${p.total} done` })}
      <p class="fill-caption">${caption}</p>
    </div>`;
}

// The bar counts the part the card's mission is in, so the two say the same thing (Liz's layout
// audit, 2026-11-20: the bar said "Part 1 · Check your accounts" over "Give your bank a new
// password"). Right after a report, it is the report's part, when the card is in the same district.
export function barMission(state, filed, up) {
  const filedMission = filed?.id ? findMission(state, filed.id) : null;
  if (filedMission) return filedMission.id;
  return up?.mission?.id || null;
}

// Simple mode's "What's next" (Liz 2026-11-18: "it just dumps you in the master keys and you're
// suddenly in recon again … make it really clear for the simple mode what we're doing next …
// card by card, and just assume we're going to lose people and that we're coming back").
// One card: what just happened (a report sent, an account taken off the list), then the one
// thing to do next, and that the game will be here when they come back.
// filed: { id, reaction } right after a report; notMine: an account id just taken off the list.

// "Breach Recon: Gmail" is "Gmail" in Simple mode, as on its briefing (utils/reading.js).
export { simpleTitle };

// The mission to show, and how: half-done first (so nobody loses their place), then the next one.
export function nextUp(state) {
  // A resumed paused mission with new ticks is half-done again (isFiledForNow).
  for (const id of missionsInProgress(state, isFiledForNow)) {
    const mission = findMission(state, id);
    if (!mission) continue;
    // Every step for later: paused, under For later, not KEEP GOING (Liz's coordinator, 2026-12-29).
    if (allStepsForLater(state, mission)) continue;
    const progress = progressFor(state, id, visibleSteps(mission, state, 'simplest'));
    if (progress.handled) return { mission, progress, kind: 'resume' };
  }
  // Picked up again with RESUME and nothing ticked yet: it stays the card until it is filed (the
  // breaker: a resumed mission left without a tick vanished from What's next).
  const resumed = resumedMissions(state)[0];
  if (resumed) return { mission: resumed, progress: progressFor(state, resumed.id, visibleSteps(resumed, state, 'simplest')), kind: 'resumed' };
  const mission = nextAvailableMission(state);
  return mission ? { mission, progress: null, kind: 'next' } : null;
}

// Resumed and not filed since, newest first.
function resumedMissions(state) {
  const when = (id) => state.missions?.[id]?.resumedAt || state.stepProgress?.[id]?.resumedAt || '';
  const ids = new Set([...Object.keys(state?.missions || {}), ...Object.keys(state?.stepProgress || {})]);
  return [...ids].filter((id) => isResumed(state, id))
    .sort((a, b) => String(when(b)).localeCompare(String(when(a))))
    .map((id) => findMission(state, id))
    .filter((m) => m && !m.legacy && isMissionInPlay(state, m) && (!isMissionDoneIn(state, m) || filedStepsToDo(state, m) > 0));
}

// Paused missions ("Couldn't check", "I'll come back"), in the game's order: never the next one
// on their own (city-map.js nextAvailableMission), so each has its own RESUME here.
// Also: a mission whose every step is for later, and a filed report with steps still for later.
export function pausedMissions(state) {
  const ids = new Set(Object.entries(state?.missions || {}).filter(([, rec]) => isPaused(rec)).map(([id]) => id));
  for (const id of Object.keys(state?.stepProgress || {})) {
    const m = findMission(state, id);
    if (m && (allStepsForLater(state, m) || (state.missions?.[id]?.status && !isPaused(state.missions[id]) && stepsLeftForLater(state, m) > 0))) ids.add(id);
  }
  const order = new Map(MISSIONS.map((m, i) => [m.id, i]));
  return [...ids]
    .map((id) => findMission(state, id))
    .filter((m) => m && !m.legacy && isMissionInPlay(state, m))
    .sort((a, b) => (order.get(a.id) ?? 1e9) - (order.get(b.id) ?? 1e9));
}

// What the For later row says under the name: the mission's line, or "2 steps for later" on a
// report already filed.
function laterNote(state, m) {
  if (state.missions?.[m.id]?.status && !isPaused(state.missions[m.id])) {
    return missionStateWord(state, m, 'paused');
  }
  return simpleLead(m) || '';
}

// RESUME: full strength (the walkthrough's dim START on a skipped row looked switched off).
// big: a full-size button that says what it resumes ("Resume: 4 steps for later").
export function resumeButton(mission, { label = 'Resume', big = false } = {}) {
  return `<button type="button" class="${big ? 'btn-primary focus-go btn-resume-big' : 'btn-secondary'} btn-resume" data-action="resume-mission" data-mission="${mission.id}">${label}</button>`;
}

export function resumeLabel(n) {
  return `Resume: ${n} ${n === 1 ? 'step' : 'steps'} for later`;
}

function pausedList(state, list = pausedMissions(state)) {
  if (!list.length) return '';
  return `<section class="next-paused" data-next-paused>
      <h2 class="next-paused-head">${stateBadge('paused', { word: 'For later' })}</h2>
      <ul class="state-list">${list.map((m) => `<li data-paused-mission="${m.id}"><span class="state-list-name">${esc(simpleTitle(m))}<span class="state-list-what">${esc(laterNote(state, m))}</span></span>${resumeButton(m)}</li>`).join('')}</ul>
    </section>`;
}

// What a check is called under its account in My progress: its plain line, else the start of its name.
function checkName(mission) {
  return simpleLead(mission) || plainWords(mission.title.split(':')[0]);
}

// My progress, account by account (the walkthrough: only a part bar, never which checks were done or
// skipped): each account in the district with each of its checks and the state it is in.
// only: which of the district's accounts to list (every one, by default).
export function accountProgress(state, districtId, { only = null } = {}) {
  if (!districtId) return '';
  const accounts = Object.entries(ACCOUNTS).filter(([id, a]) => a.district === districtId && (!only || only(id)));
  const rows = accounts.map(([id, account]) => {
    const missions = MISSIONS.filter((m) => m.accountId === id && !m.legacy && (isMissionInPlay(state, m) || state.missions?.[m.id]?.status));
    const off = state.accounts?.[id]?.enabled === false;
    if (off) {
      return `<li class="account-progress" data-account-progress="${id}"><div class="account-progress-head account-progress-head--off"><span>${esc(account.name)}</span>${stateBadge('na')}</div></li>`;
    }
    if (!state.accounts?.[id] || !missions.length) return '';
    const unsure = state.accounts[id].have === 'unsure';
    const states = missions.map((m) => missionState(state, m));
    const started = missions.map((m, i) => !states[i] && (isResumed(state, m.id) || progressFor(state, m.id, visibleSteps(m, state, 'simplest')).handled > 0));
    const checks = missions.map((m, i) => {
      const st = states[i];
      const toDo = filedStepsToDo(state, m);
      const none = toDo ? `Report filed · ${toDo} to do` : started[i] ? 'Started' : 'Not started';
      const badge = st ? `<span class="state-list-end">${stateBadge(st, { word: missionStateWord(state, m, st) })}${st === 'paused' ? resumeButton(m) : ''}</span>` : `<span class="state-none">${none}</span>`;
      return `<li data-check="${m.id}" data-check-state="${st || 'none'}"><span class="state-list-name">${esc(checkName(m))}</span>${badge}</li>`;
    }).join('');
    // Folded, one line each: the account and what its checks came to ("1 done, 1 for later, 3 to do").
    const todo = states.filter((x) => !x).length;
    const line = [countsLine(stateCounts(states)), todo ? `${todo} to do` : ''].filter(Boolean).join(', ');
    const open = states.some(Boolean) || started.some(Boolean);
    return `<li class="account-progress" data-account-progress="${id}"><details${open ? ' open' : ''}><summary class="account-progress-head"><span>${esc(account.name)}</span><span class="account-progress-line">${unsure ? stateBadge('look') : ''}${esc(line)}</span></summary><ul class="state-list">${checks}</ul></details></li>`;
  }).join('');
  return rows ? `<ul class="account-progress-list" data-account-progress-list>${rows}</ul>` : '';
}

// An account the player has worked on or answered about: any check filed, started or ticked, or
// a "do you have it?" answer. Default-off accounts nobody touched (cars, the Field) are not.
function touchedAccount(state, id) {
  const mine = (mid) => mid.startsWith(`${id}-`);
  return Boolean(state.accounts?.[id]?.have)
    || Object.keys(state.missions || {}).some(mine)
    || Object.keys(state.stepProgress || {}).some(mine)
    || Object.keys(state.startedMissions || {}).some(mine);
}

// My progress across the city: the current district first (every account), then each other
// district with the accounts the player has worked on or answered (the replay: Amazon's checks
// were missing once What's next had moved on to The Master Keys).
export function allAccountProgress(state, currentDistrict) {
  const order = [currentDistrict, ...DISTRICTS.map((d) => d.id).filter((id) => id !== currentDistrict)].filter(Boolean);
  return order.map((did) => {
    const html = did === currentDistrict ? accountProgress(state, did) : accountProgress(state, did, { only: (id) => touchedAccount(state, id) });
    if (!html) return '';
    const name = DISTRICTS.find((d) => d.id === did)?.name || did;
    return `<section class="account-progress-district" data-progress-district="${did}"><h3 class="account-progress-district-name">${esc(name)}</h3>${html}</section>`;
  }).join('');
}

function guideLead(mission) {
  return mission.simple?.quickCheck ? 'Was your email leaked?' : intelFor(mission, 'simplest').intel;
}

function nextCard(state, up, first) {
  if (!up && pausedMissions(state).length) {
    // Not "You did every mission": the ones for later are still there.
    return `<section class="next-card" data-next-card="paused-only">
      <div class="next-label">FOR LATER</div>
      <h1 class="focus-title"><span class="focus-title-main">The rest are for later.</span></h1>
      <p class="focus-lead">Everything else is done. Tap Resume on one when you are ready.</p>
    </section>`;
  }
  if (!up) {
    return `<section class="next-card" data-next-card="done">
      <div class="next-label">ALL DONE</div>
      <h1 class="focus-title"><span class="focus-title-main">You did every mission.</span></h1>
      <p class="focus-lead">The city is yours again.</p>
      <a class="btn-primary focus-go" href="#/stats">SEE WHAT YOU DID &#9654;</a>
    </section>`;
  }
  const { mission, progress, kind } = up;
  const href = `#/mission/${mission.id}/briefing`;
  const steps = visibleSteps(mission, state, 'simplest').length;
  const label = kind === 'resume' ? 'KEEP GOING' : kind === 'resumed' ? 'PICKED UP AGAIN' : first ? 'YOUR FIRST MISSION' : 'NEXT';
  // Bars, not numbers (Liz 2026-11-18): how far along, or how long it is.
  const toDo = kind === 'resumed' ? filedStepsToDo(state, mission) : 0;
  const meta = kind === 'resumed'
    ? (toDo ? `Report filed · ${toDo} ${toDo === 1 ? 'step' : 'steps'} to do. Pick up where you left off.` : 'You picked this up again. Start where it makes sense.')
    : kind === 'resume'
    ? (progress.current === -1
      ? (progress.skipped ? `${countsLine(stepCountsOf(state, mission))}. Tell Scout what you found so far.` : 'You did all the steps. Now tell Scout what you found.')
      : `${fillBar({ key: `steps:${mission.id}`, done: progress.handled, total: progress.total, size: 'big', label: `Step ${progress.current + 1} of ${progress.total}` })}Pick up where you left off.`)
    : `${steps > 1 && !mission.simple?.quickCheck ? fillBar({ key: `steps:${mission.id}`, done: 0, total: steps, label: `${steps} steps` }) : ''}About ${mission.estimatedMinutes} min`;
  const go = kind === 'resume' || kind === 'resumed' ? 'KEEP GOING' : 'START';
  return `<section class="next-card" data-next-card="${kind}" data-mission="${mission.id}">
      <div class="guide-heading"><img src="assets/characters/scout_0.png" alt="" width="52" height="52"><div class="next-label">${label}</div></div>
      <h1 class="focus-title"><span class="focus-title-main">${simpleTitle(mission)}</span></h1>
      <p class="focus-lead">${guideLead(mission)}</p>
      ${mission.simple?.quickCheck && kind === 'next' ? '' : `<div class="next-meta">${meta}</div>`}
      <div class="focus-actions">
        <a class="btn-primary focus-go" href="${href}"${steps > 1 ? ` data-action="start-guide" data-mission="${mission.id}"` : ''}>${go}</a>
        ${kind === 'next' ? notMineButton(state, mission, '#/next') : ''}
      </div>
    </section>`;
}

// A featured Quick Quest (Thanksgiving with Grandma) gets one quiet line under the card, while it is
// featured and its mission isn't done, so Simple players find it from their home screen. The card's
// START stays the one bright button. Not when the card is already that mission (shownId).
export function featuredNudge(state, now = new Date(), shownId = null) {
  return QUICK_QUESTS.filter((q) => isFeatured(q, now) && q.featured.nudge).map((q) => {
    const to = questTarget(state, q);
    const mission = to.missionId && MISSIONS.find((m) => m.id === to.missionId);
    if (!mission || mission.id === shownId || isMissionDoneIn(state, mission)) return '';
    return `<a class="focus-notnow next-featured" href="${esc(to.href)}" data-featured-quest="${esc(q.id)}">${esc(q.featured.nudge)} &#9654;</a>`;
  }).join('');
}

function stepCountsOf(state, mission) {
  return stateCounts(stepStates(state, mission, visibleSteps(mission, state, 'simplest')));
}

// Right after a "Couldn't check" / "I'll come back": two plain ways on, not the next card at once.
// "Choose another task": a few real choices, never a paused one. Each later choice is the one the
// game would offer next if the ones before it were put off too (so the order is the game's own).
export function nextChoices(state, n = 3) {
  const out = [];
  let t = state;
  for (let i = 0; i < n; i++) {
    const m = nextAvailableMission(t);
    if (!m || out.some((x) => x.id === m.id)) break;
    out.push(m);
    t = { ...t, missions: { ...t.missions, [m.id]: { status: 'skipped' } } };
  }
  return out.map((m) => findMission(state, m.id) || m);
}

function choiceList(state) {
  const list = nextChoices(state);
  if (!list.length) {
    return `<p class="next-sent-text">Nothing else is waiting. Tap Resume on one under “For later” when you are ready.</p>`;
  }
  return `<ul class="state-list next-choice-list" data-next-choices>${list.map((m) => {
    const account = ACCOUNTS[m.accountId]?.name || simpleTitle(m);
    const steps = visibleSteps(m, state, 'simplest').length;
    return `<li data-choice="${m.id}"><span class="state-list-name"><b>${esc(account)}</b><span class="state-list-what">${esc(simpleLead(m) || guideLead(m) || '')}</span></span><a class="btn-secondary btn-resume next-choice-go" href="#/mission/${m.id}/briefing"${steps > 1 ? ` data-action="start-guide" data-mission="${m.id}"` : ''}>Start</a></li>`;
  }).join('')}</ul>`;
}

function deferredChoice(state, filed) {
  if (filed.chose === 'another') {
    return `<div class="next-sent" data-next-sent data-deferred="another">
        <div class="next-sent-head next-sent-head--paused">${stateBadge('paused', { word: 'Saved for later' })}</div>
        <p class="next-sent-text">Pick one of these:</p>
        ${choiceList(state)}
      </div>`;
  }
  if (filed.chose === 'later') {
    return `<div class="next-sent" data-next-sent data-deferred="later">
        <div class="next-sent-head next-sent-head--paused">${stateBadge('paused', { word: 'Saved for later' })}</div>
        <p class="next-sent-text">You can stop here. It waits under “For later”, with a Resume button.</p>
        <button type="button" class="btn-secondary next-choice" data-action="next-choose">Choose another task</button>
      </div>`;
  }
  return `<div class="next-sent" data-next-sent data-deferred="ask">
        <div class="next-sent-head next-sent-head--paused">${stateBadge('paused', { word: 'Saved for later' })}</div>
        ${filed.reaction ? renderScout(filed.reaction.line, { feeling: filed.reaction.feeling }) : ''}
        <div class="next-choices">
          <button type="button" class="btn-primary next-choice" data-action="next-choose">Choose another task</button>
          <button type="button" class="btn-secondary next-choice" data-action="next-later">Come back to this later</button>
        </div>
      </div>`;
}

export function renderNext(state, { filed = null, notMine = null, now = new Date() } = {}) {
  const up = nextUp(state);
  // Just paused: the choice comes first; the next card waits until "Choose another task".
  const deferred = Boolean(filed && isPaused(state.missions?.[filed.id]));
  const anyDone = Object.values(state.missions || {}).some((m) => m?.status);
  // A report filed with steps still for later: no confetti; it says so and keeps a Resume for them
  // (Liz's coordinator, 2026-12-29).
  const filedMission = filed && findMission(state, filed.id);
  const leftLater = filedMission && !deferred && state.missions?.[filed.id]?.status ? stepsLeftForLater(state, filedMission) : 0;
  const good = Boolean(filed && GOOD.has(filed.reaction?.feeling)) && !leftLater;
  const clean = !leftLater && filed && state.missions?.[filed.id]?.finding === 'no-breaches' && filedMission?.simple?.quickCheck;
  const sent = deferred
    ? deferredChoice(state, filed)
    : leftLater
    ? `<div class="next-sent" data-next-sent data-steps-later="${leftLater}">
        <div class="next-sent-head next-sent-head--paused">&#10003; Report filed · ${stateBadge('paused', { word: `${leftLater} for later` })}</div>
        ${resumeButton(filedMission, { label: resumeLabel(leftLater), big: true })}
        ${filed.reaction ? renderScout(filed.reaction.line, { feeling: filed.reaction.feeling }) : ''}
      </div>`
    : clean
    ? `<div class="next-sent" data-next-sent data-celebrate>${confetti()}<div class="next-cheer">Nice work!</div>
        <p>${simpleTitle(findMission(state, filed.id))} checked. You can stop here.</p></div>`
    : filed && state.missions?.[filed.id]?.status
    ? `<div class="next-sent" data-next-sent${good ? ' data-celebrate' : ''}>
        ${good ? `${confetti()}<div class="next-cheer celebrate-pop">Nice work!</div>` : ''}
        <div class="next-sent-head">${state.missions[filed.id].status === 'skipped' ? 'Saved for later' : '&#10003; Sent to Scout'}</div>
        ${filed.reaction ? renderScout(filed.reaction.line, { feeling: filed.reaction.feeling }) : ''}
      </div>`
    : '';
  const progressDistrict = missionDistrict(findMission(state, filed?.id) || up?.mission || {}) || '';
  const account = notMine && ACCOUNTS[notMine];
  const dropped = account && state.accounts?.[notMine]?.enabled === false
    ? `<div class="next-sent" data-not-mine>
        ${renderScout(`Got it. I took ${esc(account.name)} off your list.`, { feeling: 'happy' })}
        <button class="btn-secondary next-undo" data-action="toggle-account" data-account="${notMine}">Put ${esc(account.name)} back</button>
      </div>`
    : '';
  return `
  <div class="brief brief-focus brief-simple next-page scanlines" style="min-height: 100vh; display: flex; flex-direction: column; background: linear-gradient(180deg, #090B10 0%, #0d1018 40%, #121828 100%);">
    ${renderHud(state, { nextLink: false, tools: topTools(state, 'simplest', [
      ...htmlLines(sent || dropped), ...(deferred ? [] : up ? [simpleTitle(up.mission), guideLead(up.mission), up.kind === 'resume' || up.kind === 'resumed' ? 'Tap Keep going.' : 'Tap Start.'] : pausedMissions(state).length ? ['The rest are for later.'] : ['You did every mission.'])
    ]) })}
    <div class="focus-col">
      ${sent}${dropped}
      ${deferred ? '' : nextCard(state, up, !anyDone && !sent)}
      ${deferred ? '' : featuredNudge(state, now, up?.mission?.id)}
      ${deferred && filed.chose !== 'later' ? '' : pausedList(state, pausedMissions(state).filter((m) => !leftLater || m.id !== filed.id))}
      ${browserStatus()?.kind ? `<p class="next-saved">${saveNote('next')}</p>` : ''}
      <details class="guide-progress"><summary>My progress</summary>${browserStatus()?.kind ? '' : `<p class="next-saved">${saveNote('next')}</p>`}${districtBar(state, progressDistrict, barMission(state, filed, up))}
      ${allAccountProgress(state, progressDistrict)}
      <a class="focus-notnow next-city" href="#/city">See the whole city</a></details>
    </div>
  </div>`;
}
