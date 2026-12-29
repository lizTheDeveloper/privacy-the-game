import { topTools } from '../components/top-tools.js';
import { htmlLines } from '../utils/voice-line.js';
import { renderHud } from '../components/hud.js';
import { renderScout } from '../components/scout.js';
import { findMission } from '../data/custom-missions.js';
import { ACCOUNTS } from '../data/accounts.js';
import { nextAvailableMission } from './city-map.js';
import { notMineButton } from './briefing.js';
import { missionsInProgress, visibleSteps, progressFor, intelFor, simpleTitle } from '../utils/reading.js';
import { esc } from './stats.js';
import { fillBar } from '../components/fill-bar.js';
import { confetti } from '../components/celebrate.js';
import { calcChapterProgress } from '../utils/calc.js';
import { browserStatus, saveNote } from '../components/browser-warning.js';
import { QUICK_QUESTS, isFeatured } from '../data/quests.js';
import { questTarget } from './quick-quest.js';
import { MISSIONS, missionDistrict } from '../data/missions.js';
import { isMissionDoneIn } from '../utils/mission-status.js';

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
  for (const id of missionsInProgress(state, (rec) => Boolean(rec?.status))) {
    const mission = findMission(state, id);
    if (!mission) continue;
    const progress = progressFor(state, id, visibleSteps(mission, state, 'simplest'));
    if (progress.handled) return { mission, progress, kind: 'resume' };
  }
  const mission = nextAvailableMission(state);
  return mission ? { mission, progress: null, kind: 'next' } : null;
}

function guideLead(mission) {
  return mission.simple?.quickCheck ? 'Was your email leaked?' : intelFor(mission, 'simplest').intel;
}

function nextCard(state, up, first) {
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
  const label = kind === 'resume' ? 'KEEP GOING' : first ? 'YOUR FIRST MISSION' : 'NEXT';
  // Bars, not numbers (Liz 2026-11-18): how far along, or how long it is.
  const meta = kind === 'resume'
    ? (progress.current === -1
      ? 'You did all the steps. Now tell Scout what you found.'
      : `${fillBar({ key: `steps:${mission.id}`, done: progress.handled, total: progress.total, size: 'big', label: `Step ${progress.current + 1} of ${progress.total}` })}Pick up where you left off.`)
    : `${steps > 1 && !mission.simple?.quickCheck ? fillBar({ key: `steps:${mission.id}`, done: 0, total: steps, label: `${steps} steps` }) : ''}About ${mission.estimatedMinutes} min`;
  const go = kind === 'resume' ? 'KEEP GOING' : 'START';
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

export function renderNext(state, { filed = null, notMine = null, now = new Date() } = {}) {
  const up = nextUp(state);
  const anyDone = Object.values(state.missions || {}).some((m) => m?.status);
  const good = Boolean(filed && GOOD.has(filed.reaction?.feeling));
  const clean = filed && state.missions?.[filed.id]?.finding === 'no-breaches' && findMission(state, filed.id)?.simple?.quickCheck;
  const sent = clean
    ? `<div class="next-sent" data-next-sent data-celebrate>${confetti()}<div class="next-cheer">Nice work!</div>
        <p>${simpleTitle(findMission(state, filed.id))} checked. You can stop here.</p></div>`
    : filed && state.missions?.[filed.id]?.status
    ? `<div class="next-sent" data-next-sent${good ? ' data-celebrate' : ''}>
        ${good ? `${confetti()}<div class="next-cheer celebrate-pop">Nice work!</div>` : ''}
        <div class="next-sent-head">${state.missions[filed.id].status === 'skipped' ? 'Saved for later' : '&#10003; Sent to Scout'}</div>
        ${filed.reaction ? renderScout(filed.reaction.line, { feeling: filed.reaction.feeling }) : ''}
      </div>`
    : '';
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
      ...htmlLines(sent || dropped), ...(up ? [simpleTitle(up.mission), guideLead(up.mission), up.kind === 'resume' ? 'Tap Keep going.' : 'Tap Start.'] : ['You did every mission.'])
    ]) })}
    <div class="focus-col">
      ${sent}${dropped}
      ${nextCard(state, up, !anyDone && !sent)}
      ${featuredNudge(state, now, up?.mission?.id)}
      ${browserStatus()?.kind ? `<p class="next-saved">${saveNote('next')}</p>` : ''}
      <details class="guide-progress"><summary>My progress</summary>${browserStatus()?.kind ? '' : `<p class="next-saved">${saveNote('next')}</p>`}${districtBar(state, missionDistrict(findMission(state, filed?.id) || up?.mission || {}) || '', barMission(state, filed, up))}
      <a class="focus-notnow next-city" href="#/city">See the whole city</a></details>
    </div>
  </div>`;
}
