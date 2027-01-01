import { PHONE_CHOICE } from '../data/phone-routes.js';
import { briefSongs, stepSongCard } from '../components/song-card.js';
import { phoneParts, phonePosition, plainStep } from '../utils/phone.js';
import { reportChoice, reportLabel } from '../data/simple-report.js';
import { findMission } from '../data/custom-missions.js';
import { ACCOUNTS } from '../data/accounts.js';
import { DISTRICTS } from '../data/districts.js';
import { renderHud } from '../components/hud.js';
import { DISTRICT_DIALOGUE, PASSWORD_DIALOGUE } from '../data/dialogue.js';
import { missionDistrict, MISSIONS } from '../data/missions.js';
import { isMissionDoneIn, worthCelebrating, countsLine } from '../utils/mission-status.js';
import { stateBadge } from '../components/state-badge.js';
import { resumeButton, resumeLabel } from './next.js';
import { esc } from './stats.js';
import { missionSteps, questionOptions, showIfMatches } from '../utils/debrief.js';
import { isPasswordMission, passwordResetNeed, notNeededReasons, emailBreachRecord, isPmFlagged, passwordReconNotes, reopenReasonLine, PM_MISSION_ID } from '../utils/password-need.js';
import { PM_BURST_ID, pmBurstBriefingLine } from '../utils/bursts.js';
import { renderPasswordProgress } from '../components/password-progress.js';
import { scoutSprite } from '../components/scout.js';
import { deck, splitWords, countWords } from '../components/deck.js';
import { renderBankStep, renderBankLine } from '../components/bank-notes.js';
import { missionUsesBankNotes, bankStepIndex } from '../utils/bank-notes.js';
import { briefingLore } from '../utils/lore.js';
import { NO_REPORT_LINE } from '../data/password-finder.js';
import { readLevel, readLevelChosen, intelFor, visibleSteps, gearQuestions, progressFor, stepMarks, stepKey as stepKeyOf, canSayAlready, stepAnswers, readAloudOn, plainWords, READ_LEVELS, READ_LEVEL_LABELS, allHandledLine } from '../utils/reading.js';
import { topTools } from '../components/top-tools.js';
import { walkStepRow, walkProgress, gearAsk, passwordPlaceAsk, missionTrail, pathChips, helpPanel, devicesAsk, devicesAnswered, missionNeedsDevices, placeChip, placeSay } from '../components/walkthrough.js';
import { plainText } from '../utils/readability.js';
import { htmlLines } from '../utils/voice-line.js';
import { FIELD_KIT_URL, FIELD_CLASS_URL, FIELD_PLAYBOOK_TITLES } from '../data/missions-field-shared.js';
import { wasOpened, pageWasOpened } from '../utils/opened-steps.js';
import { notMineLabel } from '../data/not-mine.js';
import { fillBar } from '../components/fill-bar.js';
import { confetti } from '../components/celebrate.js';
import { stepReportAnswers } from '../utils/step-report.js';
import { sitePreview, sitePreviewHtml, sitePreviewSay, PREVIEW_MAX } from '../components/site-preview.js';

function notFound(state) {
  return `
  <div class="scanlines" style="min-height: 100vh; display: flex; flex-direction: column;">
    ${renderHud(state)}
    <div style="flex: 1; display: flex; align-items: center; justify-content: center; padding: 40px;">
      <div class="panel" style="padding: 36px 40px; text-align: center; max-width: 440px;">
        <div class="section-label" style="color: var(--magenta); margin-bottom: 14px;">SIGNAL LOST</div>
        <div style="font-family: var(--font-title); line-height: 1.2; font-size: 20px; font-weight: 800; color: var(--offwhite); letter-spacing: 0.5px; margin-bottom: 12px;">MISSION NOT FOUND</div>
        <div style="font-size: 13px; color: rgba(237,239,243,0.5); line-height: 1.6; margin-bottom: 24px;">No mission matches that call sign. Return to the city map to pick one up.</div>
        <a href="#/city" class="btn-secondary" style="text-decoration: none;">BACK TO CITY</a>
      </div>
    </div>
  </div>`;
}

const FLAGGED_NOTE = '<div style="font-size: 13px; font-weight: 600; color: var(--magenta); margin: -12px 0 20px;">Flagged by your password manager</div>';

const NO_RESET_BADGE = '<div style="font-family: var(--font-mono); font-size: 11px; font-weight: 600; color: var(--lime); background: rgba(198,255,0,0.08); border: 1px solid rgba(198,255,0,0.3); padding: 4px 12px; letter-spacing: 1px;">NO RESET NEEDED</div>';

// opts.resetAnyway: the player chose to reset a password recon showed is fine.
export function renderBriefing(state, missionId, opts = {}) {
  const mission = findMission(state, missionId);
  if (!mission) return notFound(state);

  const account = ACCOUNTS[mission.accountId];
  const districtId = missionDistrict(mission) || '';
  const district = DISTRICTS.find((d) => d.id === districtId);
  const level = readLevel(state);
  const { intel, why } = intelFor(mission, level);
  const allSteps = level === 'simplest' && mission.simple?.steps?.length ? mission.simple.steps : missionSteps(mission, state);
  const missionStepList = visibleSteps(mission, state, level);
  const progress = progressFor(state, mission.id, missionStepList);
  const marks = stepMarks(state, mission.id);
  const started = Boolean(state.startedMissions?.[mission.id]) || progress.handled > 0;
  // Where GO DO IT sends the player: the first step's link, else the account's security page. With
  // neither (the steps happen in an app, or in results the player already has), there is nothing to
  // open: the button is START, which keeps the steps on screen (Liz 2026-10-31: a "#" opened a second
  // copy of the game).
  // "Your bank", "your card", "your brokerage": the game can't know which, so the player's own bank
  // notes are the way out, a link to each saved bank (Liz 2026-11-01: "it doesn't link you
  // anywhere"). They sit on the step that needs the bank's address, not on the briefing and not
  // under every step (Liz 2026-11-20); the other steps get one line. Their addresses stay in
  // bank-note… elements (private to error reports), never in GO DO IT's data-url.
  const bankNotesHere = missionUsesBankNotes(mission) && !noResetFor(state, mission, opts);
  const bankAt = bankNotesHere ? bankStepIndex(missionStepList) : -1;
  // Once a step is ticked, GO DO IT AGAIN opens the next step's link when it has one.
  // A password report is never on the account's own site, and the account's other steps are
  // never on the report's.
  const here = missionStepList[progress.current];
  // Once something is ticked, the button opens the current step's own link (stepLink).
  const opening = here?.report && missionStepList.length === 1 ? here.url || '' : here?.url || here?.page || missionStepList.find((s) => s.url && !s.report)?.url || account?.securityUrl || '';
  const goUrl = progress.handled && here && !here.report ? stepLink(missionStepList, progress.current, account) : opening;
  const noReset = isPasswordMission(mission) && !opts.resetAnyway
    && passwordResetNeed(state, mission.accountId) === 'not-needed';
  const noResetFiled = noReset && state.missions[mission.id]?.status === 'not-needed';
  const targetTab = mission.phase ? `?tab=${mission.phase}` : '';

  const colon = mission.title.lastIndexOf(':');
  const titleTop = colon > -1 ? mission.title.slice(0, colon) : '';
  const fullName = colon > -1 ? mission.title.slice(colon + 1).trim() : mission.title;
  const titleBottom = readLevel(state) === 'simplest' ? plainWords(fullName) : fullName;

  // A step's row; `notes` lets a phone slide carry only the first note (the rest get slides).
  // The next step to do is lit with DONE, Help and Read it to me (components/walkthrough.js).
  // On the briefing the page's own GO DO IT / START is the one bright button (the colour
  // language, style.css), so the lit step's DONE is an outline here.
  const stepRow = (step, i, notes = step.note) => walkStepRow({
    mission, step, index: i, notes, stepNote,
    mark: marks[stepKeyOf(step)],
    current: !noReset && i === progress.current && missionStepList.length > 1,
    site: stepLink(missionStepList, i, account),
    ask: stepAsk(state, mission, step),
    lead: placeChip(missionStepList, i, { changesOnly: true }),
    extra: (i === bankAt ? renderBankStep(state, mission) : '') + modeSwitch(state, step, { primary: false }),
  }).replace('class="btn-primary walk-done"', 'class="btn-secondary walk-done"');
  const stepRows = missionStepList.map((step, i) => stepRow(step, i));
  const steps = stepRows.join('');

  const preview = account?.building && account?.buildingDark ? `
      <div class="section-label" style="color: rgba(0,229,255,0.4); margin-bottom: 12px;">THIS LIBERATES</div>
      <div style="display: flex; align-items: flex-end; gap: 12px;">
        <div style="text-align: center;">
          <img src="${account.buildingDark}" style="width: 48px; height: auto; filter: brightness(0.6);">
        </div>
        <div style="font-family: var(--font-mono); font-size: 14px; color: var(--cyan); padding-bottom: 18px; text-shadow: 0 0 6px rgba(0,229,255,0.4);">&#9654;</div>
        <div style="text-align: center;">
          <img src="${account.building}" style="width: 48px; height: auto; filter: brightness(1.1) drop-shadow(0 0 6px rgba(0,229,255,0.3));">
        </div>
      </div>
      <div style="font-family: var(--font-mono); font-size: 11px; font-weight: 600; color: var(--cyan); margin-top: 10px;">${account.name}</div>` : '';
  const loreData = loreEntry(state, mission.id);
  const lore = renderLoreSection(loreData);

  // The burst's line needs the password-manager report; until then (no numbers) the mission's own line.
  const scoutLine = noReset ? noResetScoutLine(state, mission) : (mission.id === PM_BURST_ID && pmBurstBriefingLine(state)) || reopenedLine(state, mission) || (level === 'simplest' && mission.simple?.scout) || mission.scoutDialog?.briefing || 'Follow the steps above and report back when you\u2019re done.';
  const scoutFeeling = noReset ? 'happy' : undefined;

  // Short and Simplest: one screen with the plain line and one START. Once started, a mission
  // with several steps is shown one step at a time (Liz 2026-11-13: "still hard to use").
  // Full intel keeps the long briefing below; a password reset that isn't needed keeps its panel.
  // What the long briefing's header carries besides the title: the bonus tag, the password
  // manager's flag, recon's notes for this reset, the password progress panel.
  const extras = `${sharesNote(state, mission)}${fieldCourseNote(mission)}${mission.optional ? '<div class="focus-bonus">BONUS &mdash; NEVER BLOCKS PROGRESS</div>' : ''}${isPasswordMission(mission) && isPmFlagged(state, mission.accountId) ? FLAGGED_NOTE.replace('margin: -12px 0 20px', 'margin: 8px 0') : ''}${isPasswordMission(mission) ? passwordReconNotes(state, mission.accountId).map((n) => `<div data-recon-note class="focus-recon-note">${n}</div>`).join('') : ''}${mission.id === PM_MISSION_ID || mission.id === PM_BURST_ID ? renderPasswordProgress(state) : ''}`;
  const page = { extras, state, mission, districtId, district, targetTab, titleTop, titleBottom, level, intel, why, scoutLine, missionStepList, progress, marks, allSteps, bankNotesHere, bankAt, loreData, account, goUrl };
  if (noReset && level === 'simplest') {
    const prompt = 'No reset needed unless you reused this password.';
    return pageShell(state, page, `${focusTitle('', titleBottom)}
      <p class="focus-lead">${prompt}</p>
      <div class="focus-actions">${renderNoResetActions(mission, districtId, targetTab, noResetFiled)}</div>
      <details class="brief-why"><summary>Why?</summary>${NO_RESET_BADGE}${briefingScout(scoutFeeling)}<p>${scoutLine}</p>${renderNoResetPanel(state, mission)}</details>`,
      'brief-simple', simpleTop({ href: '#/next' }), topTools(state, level, prompt));
  }
  if (!noReset && missionStepList.length > 1 && started && !opts.peek) return stepModePage(page);
  if (!noReset && (level !== 'full' || opts.peek)) return compactBriefingPage({ ...page, started });

  const header = `
        ${missionTrail(started ? 'steps' : 'brief', progress)}
        <div style="font-family: var(--font-title); font-size: 26px; font-weight: 800; line-height: 1.4; letter-spacing: 0.5px; margin-bottom: 14px; color: var(--offwhite);">
          ${titleTop ? `${titleTop}<br>` : ''}<span class="brief-title-name">${titleBottom}</span>
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 24px;">
          <div class="tag-quiet">${mission.phase.toUpperCase()} MISSION</div>
          ${mission.optional ? `<div class="tag-quiet">BONUS &mdash; NEVER BLOCKS PROGRESS</div>` : ''}
          <div class="tag-quiet">~${mission.estimatedMinutes} MIN</div>
          ${noReset ? NO_RESET_BADGE : ''}
        </div>
        ${sharesNote(state, mission)}
        ${fieldCourseNote(mission)}
        ${isPasswordMission(mission) && isPmFlagged(state, mission.accountId) ? FLAGGED_NOTE : ''}
        ${isPasswordMission(mission) ? passwordReconNotes(state, mission.accountId).map((n) => `<div data-recon-note style="font-size: 13px; color: var(--offwhite); line-height: 1.6; margin: -12px 0 20px; border-left: 2px solid var(--magenta); padding-left: 10px;">${n}</div>`).join('') : ''}

        ${mission.id === PM_MISSION_ID || mission.id === PM_BURST_ID ? renderPasswordProgress(state) : ''}`;

  // GO DO IT opens the first step's site: what to do there comes first, above the button (on a
  // phone the step slides are behind the player by then, and the site covers the game).
  // Not where YOUR MOVE lists every step on the same screen (one page, or the slides stacked on a
  // computer): it would only say them twice.
  // A briefing that fits one phone screen stays as it is; a longer one is slides on a phone.
  const stepWords = missionStepList.reduce((n, st) => n + countWords(st.text) + (st.note || []).reduce((k, x) => k + countWords(`${x.label} ${x.text}`), 0), 0);
  // Advanced is one scroll on a phone too (Liz 2026-11-20: a deck of up to 13 slides): the intel
  // trimmed to three lines, every step numbered, the button pinned to the bottom. The deck stays
  // for Read it to me, which steps through it slide by slide.
  const deckWanted = level !== 'full' || readAloudOn(state);
  const isDeck = deckWanted && countWords(intel) + (noReset ? 60 : stepWords) + countWords(scoutLine) > SHORT_WORDS;
  const goAt = isDeck && !started && !noReset && goUrl ? missionStepList.findIndex((st) => st.url === goUrl) : -1;
  const goPreview = goAt === -1 ? null : sitePreview(missionStepList, goAt);
  const goPreviewHtml = sitePreviewHtml(goPreview);
  // How much to read (Scout asks the first time), and Read it to me.
  const sayIntel = [intel, scoutLine, ...sitePreviewSay(goPreview)];
  const intelTools = '';
  // The device questions and how far along the steps are.
  const gearHtml = noReset ? '' : passwordPlaceAsk(state, mission) + gearAsk(state, gearQuestions(allSteps));
  const progressHtml = !noReset && missionStepList.length > 1 ? walkProgress(progress, { key: `steps:${mission.id}` }) : '';
  const movePanelTop = `${gearHtml}${progressHtml}`;

  const actions = `
        <div style="display: flex; gap: 16px; align-items: center; flex-wrap: wrap;">
          ${noReset ? renderNoResetActions(mission, districtId, targetTab, noResetFiled) : started
            ? `<a class="btn-primary" href="#/mission/${mission.id}/debrief" data-action="i-did-it" data-mission="${mission.id}" style="text-decoration: none;">I DID IT &#10003;</a>
          ${goUrl ? `<button class="btn-secondary" data-action="go-do-it" data-mission="${mission.id}" data-url="${goUrl}">GO DO IT AGAIN</button>` : ''}`
            : goUrl
              ? `<button class="btn-primary" data-action="go-do-it" data-mission="${mission.id}" data-url="${goUrl}">GO DO IT &#9654;</button>`
              : `<button class="btn-primary" data-action="start-mission" data-mission="${mission.id}">START &#9654;</button>`}
          ${!noReset && canSayAlready(mission) ? `<button class="btn-secondary" data-action="already-have" data-mission="${mission.id}">I ALREADY HAVE THIS</button>` : ''}
          ${noResetFiled ? '' : `<a class="focus-notnow" href="#/district/${districtId}${targetTab}" style="font-size: 13px;">NOT NOW</a>`}
        </div>`;

  const slides = isDeck
    ? briefingSlides({ header, briefing: intel, why, intelTools, gearHtml, progressHtml, stepRows, stepRow, missionStepList, noResetPanel: noReset ? renderNoResetPanel(state, mission) : '', scoutLine, scoutFeeling, preview, loreData })
    : null;

  const main = slides ? `${deck(slides, { label: 'Mission briefing', className: 'brief-deck' })}
        ${goPreviewHtml ? `<div class="phone-only" style="margin-top: 20px;">${goPreviewHtml}</div>` : ''}
        <div style="margin-top: 20px;">${actions}</div>${briefSongs(mission)}` : `${header}
        <div class="panel" style="padding: 20px; margin-bottom: 24px;">
          <div class="section-label" style="color: rgba(0,229,255,0.5); margin-bottom: 10px;">THREAT INTEL</div>
          ${intelHtml(intel, why)}
          ${whyHtml(why)}
          ${intelTools}
        </div>

        ${noReset ? renderNoResetPanel(state, mission) : `
        <div class="panel panel--active" style="padding: 20px; margin-bottom: 28px;">
          <div class="section-label" style="color: var(--cyan); margin-bottom: 14px; text-shadow: 0 0 8px rgba(0,229,255,0.3);">YOUR MOVE</div>
          ${movePanelTop}
          <div style="display: flex; flex-direction: column; gap: 14px;">
            ${steps}
          </div>
        </div>`}
<div class="pin-bottom brief-go">${actions}</div>${briefSongs(mission)}`;

  return `
  <div class="brief${slides ? ' brief--deck' : ' brief--onepage'} scanlines" style="min-height: 100vh; display: flex; flex-direction: column; background: linear-gradient(180deg, #090B10 0%, #0d1018 40%, #121828 100%);">
    ${renderHud(state, { tools: topTools(state, level, sayIntel, missionStepList.slice(0, 2).flatMap(stepSay)) })}
    <div style="flex: 1; display: flex; flex-wrap: wrap; align-items: stretch;">
      <div style="flex: 2 1 420px; min-width: 0; padding: 24px;">
        <div style="display: flex; align-items: center; gap: 8px; font-family: var(--font-mono); font-size: 11px; letter-spacing: 1px; margin-bottom: 20px;">
          <a href="#/district/${districtId}${targetTab}" style="color: var(--text-quiet); text-decoration: none;">${district?.name || districtId}</a>
          <span style="color: rgba(237,239,243,0.2);">/</span>
          <span style="color: rgba(237,239,243,0.6); text-transform: uppercase;">${mission.phase}</span>
        </div>
${main}
      </div>

      <div class="brief-side" style="flex: 1 1 240px; background: rgba(26,31,43,0.4); border-left: 1px solid rgba(0,229,255,0.1); padding: 24px; flex-direction: column; align-items: center;">
        ${briefingScout(scoutFeeling)}
        <div class="scout-name" style="font-size: 11px; margin-bottom: 16px; letter-spacing: 1px;">SCOUT</div>
        <div style="background: rgba(9,11,16,0.6); border: 1px solid rgba(0,229,255,0.15); padding: 14px; width: 100%; margin-bottom: 20px;">
          <div style="font-size: 13px; color: rgba(237,239,243,0.6); line-height: 1.6; font-style: italic;">${scoutLine}</div>
        </div>
        ${preview}
        ${lore}
      </div>
    </div>
  </div>`;
}

// The whole briefing (intel, steps, Scout) within this many words fits a phone's first screen.
const SHORT_WORDS = 60;
// Longer intel than this is trimmed to three lines on the one-page briefing, with More to open it.
const INTEL_TRIM_WORDS = 24;

// The one-page briefing's intel: three lines and More (style.css .brief-intel-more), the whole
// text in the summary so More shows the rest in place.
function intelHtml(intel, why) {
  const style = `font-size: ${why ? 15 : 14}px; color: rgba(237,239,243,${why ? 0.9 : 0.75}); line-height: 1.7;`;
  if (countWords(intel) <= INTEL_TRIM_WORDS) return `<div data-intel style="${style}">${intel}</div>`;
  return `<details class="brief-intel-more"><summary><span class="brief-intel-text" data-intel style="${style}">${intel}</span><span class="brief-intel-toggle" aria-hidden="true"></span></summary></details>`;
}

// A password reset recon showed isn't needed (renderBriefing's noReset), for what it hides.
function noResetFor(state, mission, opts) {
  return isPasswordMission(mission) && !opts.resetAnyway && passwordResetNeed(state, mission.accountId) === 'not-needed';
}
const MOVE_LABEL = '<div class="section-label" style="color: var(--cyan); margin-bottom: 14px; text-shadow: 0 0 8px rgba(0,229,255,0.3);">YOUR MOVE</div>';
const SLIDE_WORDS = 35;
// Scout and the closing slides: on a desktop the sidebar has them, so the whole section hides.
const PHONE_ONLY = 'slide--phone';
const MORE_INTEL_AFTER = 3; // intel slides before the rest goes behind "More intel"

// The slides, in order: title + first intel; up to two more intel; Scout; the steps; THIS
// LIBERATES + lore. At 900px and up they stack: the intel and step slides join into the
// panels they always were (style.css), and the Scout and last slides hide (the sidebar has them).
function briefingSlides({ header, briefing, why = '', intelTools = '', gearHtml = '', progressHtml = '', stepRows, stepRow, missionStepList, noResetPanel, scoutLine, scoutFeeling, preview, loreData }) {
  const slides = [];
  // Slide 1's title and badges come out of its word budget.
  // The reading switch sits under the title on a phone, so the intel's first words follow it.
  const firstBudget = Math.max(1, SLIDE_WORDS - countWords(header) - countWords(intelTools.replace(/<button[\s\S]*?<\/button>/g, ' ')));
  const [first = '', ...after] = splitWords(briefing, firstBudget);
  const rest = splitWords(after.join(''), SLIDE_WORDS);
  const shown = rest.slice(0, MORE_INTEL_AFTER - 1);
  const more = rest.slice(MORE_INTEL_AFTER - 1).join('');
  const intel = [first, ...shown];
  intel.forEach((chunk, i) => {
    const pos = `${i === 0 ? ' is-first' : ''}${i === intel.length - 1 ? ' is-last' : ''}`;
    // Later intel slides repeat the label on a phone from style.css, so the text reads on unbroken.
    const label = i === 0 ? '<div class="section-label" style="color: rgba(0,229,255,0.5); margin-bottom: 10px;">THREAT INTEL</div>' : '';
    const last = i === intel.length - 1;
    const moreHtml = `${last && more
      ? `<details class="brief-more" data-open-desktop><summary>More intel</summary><div style="font-size: 14px; color: rgba(237,239,243,0.75); line-height: 1.7;">${more}</div></details>`
      : ''}${last ? whyHtml(why) : ''}`;
    const panel = `<div class="panel brief-intel${pos}">${label}<div style="font-size: 14px; color: rgba(237,239,243,0.75); line-height: 1.7;" data-chunk>${chunk}</div>${moreHtml}</div>`;
    slides.push({ html: i === 0 ? `${header}${intelTools}${panel}` : panel });
  });

  // Scout, phone only (the sidebar shows the line on a desktop).
  splitWords(scoutLine, SLIDE_WORDS).forEach((chunk, i) => {
    slides.push({ className: PHONE_ONLY, html: `<div class="brief-scout">${i === 0 ? `${briefingScout(scoutFeeling)}<div class="section-label brief-scout-name">SCOUT</div>` : ''}<div class="brief-scout-bubble" data-chunk>${chunk}</div></div>` });
  });

  if (noResetPanel) slides.push({ html: noResetPanel });
  else {
    // Steps in order, at most SLIDE_WORDS a slide. A step with notes has a slide of its own
    // with its first note; each further note follows on its own slide(s), labelled "04 · WHO
    // RUNS IT", so the reasons all come before the next step.
    const groups = [];
    let words = SLIDE_WORDS + 1;
    stepRows.forEach((row, i) => {
      const st = missionStepList[i];
      if (st.note?.length) {
        groups.push({ rows: [stepRow(st, i, st.note.slice(0, 1))], alone: true });
        const num = String(i + 1).padStart(2, '0');
        for (const n of st.note.slice(1)) {
          splitWords(n.text, Math.max(1, SLIDE_WORDS - countWords(n.label))).forEach((chunk, k) => {
            groups.push({ note: stepNote(n, { num, chunk, first: k === 0 }), alone: true });
          });
        }
        words = SLIDE_WORDS + 1;
        return;
      }
      // The bank step carries the saved banks: a slide of its own.
      if (row.includes('data-bank-step')) {
        groups.push({ rows: [row], alone: true });
        words = SLIDE_WORDS + 1;
        return;
      }
      const n = countWords(st.text); // its words, not its buttons or Stuck? help
      if (words + n > SLIDE_WORDS || groups.at(-1)?.alone) {
        groups.push({ rows: [row] });
        words = n;
      } else {
        groups.at(-1).rows.push(row);
        words += n;
      }
    });
    // On a phone the device question is a slide of its own, just before the steps.
    if (gearHtml) slides.push({ html: `<div class="panel panel--active brief-steps is-first">${MOVE_LABEL}${gearHtml}</div>` });
    groups.forEach((g, i) => {
      const pos = `${i === 0 && !gearHtml ? ' is-first' : ''}${i === groups.length - 1 ? ' is-last' : ''}`;
      const label = i === 0 ? `${gearHtml ? '' : MOVE_LABEL}${progressHtml}` : '';
      slides.push({ html: g.note
        ? `<div class="panel panel--active brief-steps brief-note${pos}">${g.note}</div>`
        : `<div class="panel panel--active brief-steps${pos}">${label}<div style="display: flex; flex-direction: column; gap: 14px;">${g.rows.join('')}</div></div>` });
    });
  }

  if (preview) slides.push({ className: PHONE_ONLY, html: `<div class="brief-last">${preview}</div>` });
  for (const html of loreSlides(loreData)) slides.push({ className: PHONE_ONLY, html });
  return slides;
}

// One of a step's notes. On a phone slide of its own (num set) its label reads "04 · WHO RUNS
// IT" (the number from style.css, so the text is said once); a continuation names it the same way.
function stepNote(n, { num = '', chunk = n.text, first = true } = {}) {
  const label = `<span style="font-family: var(--font-mono); font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: rgba(0,229,255,0.6); text-transform: uppercase;"${num ? ` class="brief-note-label" data-step="${num} · "` : ''}>${n.label}</span><br>`;
  const cont = num && !first ? ` class="brief-note-cont" data-label="${num} · ${n.label}"` : '';
  return `
          <div${cont} style="font-size: 13px; color: rgba(237,239,243,0.7); line-height: 1.55;">
            ${first ? label : ''}${num ? `<span data-chunk>${chunk}</span>` : chunk}
          </div>`;
}

const BRIEFING_SCOUT = 'margin-bottom: 12px; filter: drop-shadow(0 0 8px rgba(0,229,255,0.3));';

// A Field mission comes from Field Opsec course playbooks (`playbooks`). Point at
// the full checklist in the course's kit (free, open to anyone), and at the class.
// New tab, no referrer: the school never learns which mission sent you.
export function fieldCourseNote(mission) {
  const ids = (mission.playbooks || []).filter((id) => FIELD_PLAYBOOK_TITLES[id]);
  if (!ids.length) return '';
  const ext = 'target="_blank" rel="noopener noreferrer" style="color: var(--cyan);"';
  const rows = ids.map((id) => `<li><a href="${FIELD_KIT_URL}#p${id}" ${ext}>${esc(FIELD_PLAYBOOK_TITLES[id])} &#8599;</a></li>`).join('');
  return `<div data-field-course style="margin: 0 0 20px; padding: 12px 14px; border-left: 2px solid var(--cyan); background: rgba(0,229,255,0.04);">
    <div style="font-family: var(--font-mono); font-size: 11px; letter-spacing: 1px; color: var(--cyan); margin-bottom: 6px;">FULL CHECKLIST &mdash; FIELD OPSEC KIT</div>
    <ul style="margin: 0; padding-left: 18px; font-size: 13px; line-height: 1.6;">${rows}</ul>
    <div style="font-size: 12px; color: rgba(237,239,243,0.5); margin-top: 6px;">Free, no account. Want to practice it with people? <a href="${FIELD_CLASS_URL}" ${ext}>Take the class &#8599;</a></div>
  </div>`;
}

// A Field mission whose job another district already does (`shares`): link to it
// rather than teach it twice. A shared mission you've done shows a tick.
function sharesNote(state, mission) {
  const shared = (mission.shares || []).map((id) => MISSIONS.find((m) => m.id === id)).filter(Boolean);
  if (!shared.length) return '';
  const rows = shared.map((m) => {
    const done = isMissionDoneIn(state, m);
    const where = DISTRICTS.find((d) => d.id === missionDistrict(m))?.name || '';
    return `<li><a href="#/mission/${m.id}/briefing" style="color: var(--cyan);">${done ? '&#10003; ' : ''}${esc(readLevel(state) === 'simplest' ? plainWords(m.title) : m.title)}</a> <span style="color: var(--text-dim);">(${esc(where)})</span></li>`;
  }).join('');
  return `<div data-shares style="margin: 0 0 20px; padding: 12px 14px; border-left: 2px solid var(--cyan); background: rgba(0,229,255,0.04);">
    <div style="font-family: var(--font-mono); font-size: 11px; letter-spacing: 1px; color: var(--cyan); margin-bottom: 6px;">ALREADY IN RECLAIM CITY &mdash; PART OF THIS JOB</div>
    <ul style="margin: 0; padding-left: 18px; font-size: 13px; line-height: 1.6;">${rows}</ul>
  </div>`;
}

// The briefing's big Scout. app.js swaps it for goDoIt when the player heads out.
export function briefingScout(feeling) {
  if (!feeling) return `<img src="assets/characters/scout_0.png" data-scout="briefing" style="width: 96px; height: 96px; ${BRIEFING_SCOUT}">`;
  return scoutSprite(feeling, { size: 96, style: BRIEFING_SCOUT, attrs: 'data-scout="briefing"' });
}

// A reset filed "not needed" that the player's new answer put back on.
function reopenedLine(state, mission) {
  const rec = state.missions?.[mission.id];
  if (!isPasswordMission(mission) || !rec?.reopened || rec.status) return null;
  return reopenReasonLine(rec.reopened);
}

// "Clean record" only when the breach check found nothing.
// Only an email address has a breach check that means anything here; any
// other account's not-needed came from its own evidence (pw-clean).
function noResetScoutLine(state, mission) {
  const breach = emailBreachRecord(state, mission.accountId);
  if (breach?.status === 'completed' && breach.finding === 'no-breaches') return PASSWORD_DIALOGUE.notNeeded;
  if (breach?.status === 'completed' && breach.finding) return PASSWORD_DIALOGUE.notNeededAfterLeak;
  return PASSWORD_DIALOGUE.notNeededPm;
}

function renderNoResetPanel(state, mission) {
  const reasons = notNeededReasons(state, mission.accountId)
    .map((r) => `<li style="margin-bottom: 6px;">${r}</li>`).join('');
  return `
        <div class="panel" style="padding: 20px; margin-bottom: 28px; border-color: rgba(198,255,0,0.25);">
          <div class="section-label" style="color: var(--lime); margin-bottom: 12px;">WHY NO RESET</div>
          <ul style="margin: 0; padding-left: 18px; font-size: 14px; color: var(--offwhite); line-height: 1.5;">${reasons}</ul>
          <div style="font-size: 13px; color: rgba(237,239,243,0.55); line-height: 1.6; margin-top: 10px;">A password only needs changing when it has leaked, been flagged, or someone else has been in the account.</div>
          <div style="font-size: 13px; color: rgba(237,239,243,0.75); line-height: 1.6; margin-top: 8px;">Unless you use this same password somewhere else — then change it here, because a leak there opens this door too.</div>
        </div>`;
}

function renderNoResetActions(mission, districtId, targetTab, filed) {
  const primary = filed
    ? `<a class="btn-primary" href="#/district/${districtId}${targetTab}" style="text-decoration: none;">BACK TO DISTRICT</a>`
    : `<button class="btn-primary" data-action="password-not-needed" data-mission="${mission.id}">GOT IT &#10003;</button>`;
  return `${primary}
          <span data-action="reset-anyway" data-mission="${mission.id}" role="button" tabindex="0" style="cursor: pointer; font-size: 13px; color: var(--cyan); text-decoration: underline;">Reset it anyway</span>`;
}

// The district lore this briefing shows: the next one not yet seen (utils/lore.js).
function loreEntry(state, missionId) {
  const lore = briefingLore(state, missionId);
  return lore ? DISTRICT_DIALOGUE[lore.districtId].lore[lore.key] || null : null;
}

const LORE_LABEL = '<div class="section-label" style="color: rgba(255,159,0,0.5); margin-bottom: 8px;">INTEL</div>';
const loreTitle = (lore) => `<div class="section-label brief-lore-title" style="font-family: var(--font-title); font-size: 11px; font-weight: 700; color: rgba(255,159,0,0.7); letter-spacing: 0.5px; margin-bottom: 6px;">${lore.title}</div>`;
const loreText = (text, attrs = '') => `<div style="font-size: 12px; color: rgba(237,239,243,0.5); line-height: 1.6;"${attrs}>${text}</div>`;

function renderLoreSection(lore) {
  if (!lore) return '';
  return `
    <div style="width: 100%; margin-top: 16px; border-top: 1px solid rgba(0,229,255,0.1); padding-top: 14px;">
      ${LORE_LABEL}
      ${loreTitle(lore)}
      ${loreText(lore.text)}
    </div>`;
}

// Simple: the lore is a story for later, one tap away under the briefing (Liz 2026-11-20).
function storySection(lore) {
  if (!lore) return '';
  return `
    <details class="brief-story" data-story><summary>Story</summary>
      ${loreTitle(lore)}
      ${loreText(lore.text)}
    </details>`;
}

// The lore on phone slides, split at sentence ends like the intel.
function loreSlides(lore) {
  if (!lore) return [];
  return splitWords(lore.text, SLIDE_WORDS).map((chunk, i) => `<div class="brief-last brief-lore">${i === 0 ? `${LORE_LABEL}${loreTitle(lore)}` : ''}${loreText(chunk, ' data-chunk')}</div>`);
}

// The full intel behind one tap, for the Short and Simplest levels.
function whyHtml(why) {
  if (!why) return '';
  return `<details class="brief-why" data-why><summary>Why it matters</summary><div style="font-size: 14px; color: rgba(237,239,243,0.75); line-height: 1.7;">${why}</div></details>`;
}

// ---- The compact briefing and step mode --------------------------------------------------

const attrEsc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const hostOf = (url) => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return 'the page'; } };

function pageShell(state, { districtId, district, targetTab, mission }, body, cls = '', top = '', tools = '') {
  return `
  <div class="brief brief-focus ${cls} scanlines" style="min-height: 100vh; display: flex; flex-direction: column; background: linear-gradient(180deg, #090B10 0%, #0d1018 40%, #121828 100%);">
    ${renderHud(state, { tools })}
    <div class="focus-col">
      ${top || `<div class="focus-crumb">
        <a href="#/district/${districtId}${targetTab}">${district?.name || districtId}</a>
        <span>/</span>
        <span>${mission.phase}</span>
      </div>`}
      ${body}
    </div>
  </div>`;
}

function focusTitle(titleTop, titleBottom) {
  return `<h1 class="focus-title">${titleTop ? `<span class="focus-title-top">${titleTop}</span>` : ''}<span class="focus-title-main">${titleBottom}</span></h1>`;
}

// Scout's line, small, beside the sprite.
function scoutBubble(line) {
  return `<div class="focus-scout"><img src="assets/characters/scout_0.png" data-scout="briefing" alt="Scout" width="48" height="48"><div class="focus-scout-line">${line}</div></div>`;
}

// Simplest: the top of the screen works like a phone app's. A big Back at the top left (Liz
// 2026-11-17: "the back button is really tiny text"), and where you are on the right.
// back: { href } for a link, or { action, mission } for a button.
function simpleTop(back, right = '') {
  const inner = '<span aria-hidden="true">&#8249;</span> Back';
  const btn = back.href
    ? `<a class="simple-back" href="${back.href}">${inner}</a>`
    : `<button class="simple-back" data-action="${back.action}" data-mission="${back.mission}">${inner}</button>`;
  return `<div class="simple-top">${btn}${right ? `<div class="simple-count">${right}</div>` : ''}</div>`;
}

function compactBriefingPage(p) {
  const { state, mission, districtId, targetTab, titleTop, titleBottom, level, intel, why, scoutLine, missionStepList, progress, allSteps, loreData, started, goUrl } = p;
  const n = missionStepList.length;
  const many = n > 1;
  // The steps, each with its own site, so the briefing always has somewhere to go.
  const stepList = missionStepList.map((st) => `<li>${pathText(level === 'simplest' ? plainStep(st.text) : st.text)}${st.url ? ` <a href="${st.url}" target="_blank" rel="noopener" data-action="mission-step" data-mission="${mission.id}">${hostOf(st.url)} &#8599;</a>` : ''}</li>`).join('');
  // One step: it is shown, and GO DO IT works as it always has. Several: START opens step mode.
  const primary = started && !many
    ? `<a class="btn-primary focus-go" href="#/mission/${mission.id}/debrief" data-action="i-did-it" data-mission="${mission.id}">I DID IT &#10003;</a>`
    : many
      ? `<button class="btn-primary focus-go" data-action="${started ? 'show-steps' : 'start-mission'}" data-mission="${mission.id}">${started ? `BACK TO STEP ${Math.max(1, progress.current + 1)}` : 'START'} &#9654;</button>`
      : goUrl
        ? `<button class="btn-primary focus-go" data-action="go-do-it" data-mission="${mission.id}" data-url="${goUrl}">GO DO IT &#9654;</button>`
        : `<button class="btn-primary focus-go" data-action="start-mission" data-mission="${mission.id}">START &#9654;</button>`;
  const simple = level === 'simplest';
  // Simple, several steps: "Where are your passwords saved?" is asked once, on the "Before you
  // start" card after START (setupCard), and the step screens say what was picked. Here it would
  // be the same question twice, right above START. Kept when that card was skipped.
  const setupSkipped = state?.stepProgress?.[mission.id]?.setup === 'skipped';
  // A lone "no report" step says it itself, with its own Change.
  const placeAsk = (simple && many && !setupSkipped) || (!many && missionStepList[0]?.none) ? '' : passwordPlaceAsk(state, mission);
  if (simple && many) {
    const defer = /^(device_security-fortify-computer|border_prep-reclaim-travel-device|smart_|the_meet-|the_crossing-|quiet_lines-|who_is_after_you-|hostile_ground-|lockdown-|the_door-|burn_protocol-|the_crew-|(?:apple_id|icloud)-fortify-2fa-)/.test(mission.id);
    const later = `<a class="focus-notnow" href="#/district/${districtId}${targetTab}">${defer ? 'Not now' : 'NOT NOW'}</a>`;
    const body = `
      ${focusTitle('', mission.simpleTitle || titleBottom)}
      <p class="focus-lead" data-intel>${intel}</p>
      ${fillBar({ key: `steps:${mission.id}`, done: progress.handled, total: n, label: `${n} steps` })}
      <div class="focus-actions">${primary}${notMineButton(state, mission, '#/next')}${defer ? later : ''}</div>
      ${briefSongs(mission)}
      <details class="focus-steps-peek"><summary>Details</summary>
        ${why ? `<details class="brief-why" data-why><summary>Why it matters</summary><div class="focus-why">${why}</div></details>` : ''}
        ${p.extras}${scoutBubble(scoutLine)}
        <div class="focus-meta">About ${mission.estimatedMinutes} min</div>
        <details><summary>See the steps</summary><ol style="overflow-wrap: anywhere;">${stepList}</ol></details>
        ${accountSite(mission, missionStepList, goUrl)}${placeAsk}
        ${canSayAlready(mission) ? alreadyButton(mission, true) : ''}
        ${defer ? '' : later}
        ${storySection(loreData)}
      </details>`;
    return pageShell(state, p, body, 'brief-simple', simpleTop({ href: `#/district/${districtId}${targetTab}` }),
      topTools(state, level, [intel], phoneParts(missionStepList[0]).slice(0, 2)));
  }
  const body = `
      ${simple ? focusTitle('', mission.simpleTitle || titleBottom) : focusTitle(titleTop, titleBottom)}
      <p class="focus-lead" data-intel>${intel}</p>
      ${why ? `<details class="brief-why" data-why><summary>Why it matters</summary><div class="focus-why">${why}</div></details>` : ''}
      ${simple && p.extras ? `<details class="brief-why"><summary>More info</summary>${p.extras}</details>` : p.extras}
      ${simple ? `<details class="brief-why"><summary>Scout’s tip</summary>${scoutBubble(scoutLine)}</details>` : scoutBubble(scoutLine)}
      ${many ? `${simple ? `${fillBar({ key: `steps:${mission.id}`, done: progress.handled, total: n, label: `${n} steps` })}<div class="focus-meta">About ${mission.estimatedMinutes} min</div>` : `<div class="focus-meta">${n} steps &middot; about ${mission.estimatedMinutes} min</div>`}
      <details class="focus-steps-peek"><summary>See the steps</summary><ol style="overflow-wrap: anywhere;">${stepList}</ol></details>
      ${accountSite(mission, missionStepList, goUrl)}` : `<div class="focus-one-step">${missionStepList[0] ? stepCardText(mission, missionStepList[0]) : ''}</div>`}
      ${simple && many ? placeAsk : placeAsk + gearAsk(state, gearQuestions(allSteps))}
      <div class="focus-actions">
        ${primary}
        ${simple ? notMineButton(state, mission, '#/next') : ''}
        ${canSayAlready(mission) ? alreadyButton(mission, simple) : ''}
        <a class="focus-notnow" href="#/district/${districtId}${targetTab}">NOT NOW</a>
      </div>
      ${briefSongs(mission)}
      ${simple ? storySection(loreData) : renderLoreSection(loreData)}`;
  // Back at the top left replaces the breadcrumb at every level (Liz 2026-11-17).
  return pageShell(state, p, body, simple ? 'brief-simple' : '', simpleTop({ href: `#/district/${districtId}${targetTab}` }), topTools(state, level, simple ? [intel] : [intel, scoutLine], missionStepList.slice(0, 2).flatMap(stepSay)));
}

// "I already have this". On a Simple password reset it read as "I changed it already": there it
// says the report's own answer ("It was already unique and strong") in plain words.
function alreadyButton(mission, simple) {
  const plain = simple && isPasswordMission(mission);
  return `<button class="btn-secondary${plain ? ' already-plain' : ''}" data-action="already-have" data-mission="${mission.id}">${plain ? ALREADY_STRONG : 'I ALREADY HAVE THIS'}</button>`;
}
export const ALREADY_STRONG = 'My password is already strong, and I don’t use it anywhere else';

// Simple: "I don't have Gmail", in big words on a quiet button (Liz 2026-11-18: big words, but
// the secondary button so it isn't as big and blue as START).
// It turns the account off and goes to What's next (href), where Scout says so.
export function notMineButton(state, mission, href) {
  const label = state.accounts?.[mission.accountId]?.enabled ? notMineLabel(mission.accountId) : null;
  return label ? `<button class="btn-secondary not-mine" data-action="not-mine" data-account="${mission.accountId}" data-href="${href}">${esc(label)}</button>` : '';
}

// "Settings → Health → Data Access" as chips when it is a plain path, else the words.
function pathText(text) {
  const path = pathChips(text);
  return path ? `${path.lead}${path.lead ? '<span class="walk-chip-sep"> → </span>' : ''}<span class="walk-path">${path.chips}</span>` : text;
}

// No step has a link of its own: the account's own security page (what GO DO IT opened).
function accountSite(mission, steps, goUrl) {
  if (!goUrl || steps.some((st) => st.url)) return '';
  return `<a class="btn-secondary focus-open" href="${goUrl}" target="_blank" rel="noopener" data-action="mission-step" data-mission="${mission.id}">OPEN ${hostOf(goUrl).toUpperCase()} &#8599;</a>`;
}

// A step's OPEN link: its own page (`url`, or `page` for a step done on the card). A step with
// neither carries on where the one before left the player, so it keeps that link exactly (front
// page or address book, "Look for devices you don't recognize" is on the page already open). A
// step that names a new destination gets only the site's front page: never another step's page,
// which sent "Check your saved cards" to Amazon's address book. A step that happens elsewhere (an
// app, the phone's Settings) moves the player off that site, so the steps after it get no link. A
// password report step is on the report's site, or in an app, never the account's (nor the reverse).
const NEW_PLACE = /^(?:(?:also|then|next|now|separately)[,:]? )?(?:open|go to|visit|(?:tap|click) (?:on )?(?:your )?(?:account|settings)\b)/i;

export function stepLink(steps, i, account = null) {
  const step = steps[i];
  if (!step) return '';
  if (step.url || step.page) return step.url || step.page;
  if (step.elsewhere) return '';
  const inReport = Boolean(step.report);
  let j = i - 1;
  while (j >= 0 && !(Boolean(steps[j].report) === inReport
    && (steps[j].url || steps[j].page || steps[j].elsewhere || NEW_PLACE.test(steps[j].text)))) j -= 1;
  // Nothing before it: the account's own page, which is the mission's (what GO DO IT opens).
  if (j < 0) return inReport ? '' : account?.securityUrl || '';
  const link = steps[j].elsewhere ? '' : stepLink(steps, j, account);
  return NEW_PLACE.test(step.text) ? siteHome(link) : link;
}

// A form service many companies share: its front page is nobody's site, so no link there.
const SHARED_FORM_HOSTS = ['privacyportal.onetrust.com'];

function siteHome(url) {
  try {
    const u = new URL(url);
    return !u.protocol.startsWith('http') || SHARED_FORM_HOSTS.includes(u.hostname) ? '' : `${u.origin}/`;
  } catch { return ''; }
}

// A step's report question, right on the step, in as few words as it can be:
// Yes / No first, and "How many?" only after a Yes (Liz: "fewer words — yes and no,
// if so how many?"). Each tap stores a real report answer (data/missions.js askSteps);
// the "yes" before "how many" is kept as `<question>:yes` and never reaches the report.
const SHORT_ASKS = {
  breach: { label: 'Were you in any leaks?', none: 'no-breaches', more: 'How many?', some: [['1-2-breaches', '1 or 2'], ['3plus-breaches', '3 or more']] },
  login: { label: 'Any you don’t know?', none: 'no-breaches', more: 'Are you sure it wasn’t you?', some: [['1-2-breaches', 'Not sure'], ['3plus-breaches', 'Sure. It wasn’t me']] },
  // Orders (Liz 2026-11-18): after a Yes, ask the people at home who use the account. The
  // question's own label ("Did you see any orders you don’t remember ordering?") is the first ask.
  orders: { none: 'orders-clean', lead: 'Ask the other people in your home who use this account.', more: 'Did one of them order it?', some: [['orders-household', 'Yes, it was them'], ['orders-unknown', 'No, nobody did']] },
};
const SHORT_FOLLOW = { password_exposed: 'Did a leak have your password in it?' };
// The step card's words for a report question, where they stand alone (Simple's report asks one
// question per card in them, screens/debrief.js). "Any you don’t know?" needs its step, so not that.
export function shortQuestionLabel(mission, q) {
  if (SHORT_FOLLOW[q.id]) return SHORT_FOLLOW[q.id];
  if (q.id === 'finding' && /-recon-breach$/.test(mission.id)) return SHORT_ASKS.breach.label;
  return null;
}
// "Yes — passwords were in the leaked data" → "Yes".
const shortText = (t) => t.split(' — ')[0].replace(/^Couldn’t check right now$/, 'Couldn’t check');

// The step's question (one the card can ask), its follow-ups showing now, and whether all are
// answered. null when the step asks nothing the card can show.
function askOf(state, mission, step) {
  if (!step?.ask) return null;
  const qs = mission.debriefQs || [];
  const q = qs.find((x) => x.id === step.ask);
  if (!q || q.multi || q.type === 'number') return null;
  const answers = stepAnswers(state, mission.id);
  const follow = qs.filter((f) => f.showIf?.question === q.id && !f.multi && f.type !== 'number' && showIfMatches(f.showIf, answers[q.id]));
  const done = answers[q.id] !== undefined && follow.every((f) => answers[f.id] !== undefined);
  return { q, answers, follow, done };
}

// The step's question is on its card and not answered yet: DONE waits as an outline until it is
// (it still works if tapped; the report asks again). Then it is the screen's one bright button.
export function stepAskPending(state, mission, step) {
  const a = askOf(state, mission, step);
  return Boolean(a && !a.done);
}

function stepAsk(state, mission, step, sends = false, direct = false, phone = false) {
  const a = askOf(state, mission, step);
  if (!a) return '';
  const { q, answers, follow, done } = a;
  // keep: the answers a Yes leaves in place (the ones that come after it), for app.js.
  const btn = (qid, value, text, on, keep = '') => `<button class="focus-ask-opt${on ? ' is-picked' : ''}" data-action="step-answer" data-mission="${mission.id}" data-question="${qid}" data-value="${attrEsc(value)}"${keep ? ` data-keep="${attrEsc(keep)}"` : ''} aria-pressed="${on}">${on ? '&#10003; ' : ''}${text}</button>`;
  const group = (id, label, buttons, hint = '') => `
        <fieldset class="focus-ask-q" data-ask-q="${id}">
          <legend>${label}</legend>${hint ? `<p class="focus-ask-hint">${hint}</p>` : ''}
          <div class="focus-ask-opts">${buttons.join('')}</div>
        </fieldset>`;
  const kind = q.id === 'orders' ? 'orders' : q.id !== 'finding' ? null : /-recon-breach$/.test(mission.id) ? 'breach' : 'login';
  const spec = SHORT_ASKS[kind];
  const valid = (v) => q.options.some((o) => o.value === v);
  const parts = [];
  if (phone && (kind === 'orders' || kind === 'login') && spec.some.every(([v]) => valid(v)) && valid(spec.none)) {
    const value = answers[q.id];
    const further = answers[`${q.id}:yes`] || spec.some.some(([v]) => v === value);
    const skip = q.options.find(o => o.severity === 'skip');
    if (further) {
      if (spec.lead) parts.push(`<p class="focus-ask-lead">${spec.lead}</p>`);
      parts.push(group(q.id, spec.more, spec.some.map(([v, label]) => btn(q.id, v, label, value === v))));
      parts.push(`<button class="walk-link" data-action="phone-revise" data-mission="${mission.id}" data-question="${q.id}">Change answer</button>`);
    } else {
      parts.push(group(q.id, kind === 'orders' ? reportLabel(q) : 'Any sign-ins you don’t recognize?', [
        btn(`${q.id}:yes`, 'yes', 'Yes', false, spec.some.map(([v]) => v).join(' ')),
        btn(q.id, spec.none, 'No', value === spec.none),
      ]));
    }
    if (skip) parts.push(`<details${value === skip.value ? ' open' : ''}><summary>Can’t check?</summary>${btn(q.id, skip.value, 'Try later', value === skip.value)}</details>`);
  } else if (phone && kind !== 'breach') {
    const value = answers[q.id];
    const choices = questionOptions(q, state);
    const later = choices.find(o => o.severity === 'skip');
    const main = choices.filter(o => o !== later);
    const title = reportLabel(q, mission.id, state.passwordManager);
    const options = main.map(o => btn(q.id, o.value, reportChoice(o.text), value === o.value));
    parts.push(group(q.id, title, options));
    if (later) parts.push(`<details${value === later.value ? ' open' : ''}><summary>Can’t check?</summary>${btn(q.id, later.value, 'Try later', value === later.value)}</details>`);
  } else if ((direct || phone) && kind === 'breach') {
    const value = answers[q.id];
    if (!follow.length && answers['finding:yes'] === 'yes') {
      parts.push(group(q.id, 'How many breaches?', [
        ...spec.some.map(([v, label]) => btn(q.id, v, label, false)),
      ]));
    } else if (!follow.length) {
      parts.push(group(q.id, 'Did you see “Good news”?', [
        btn(q.id, spec.none, 'Yes', value === spec.none),
        btn('finding:yes', 'yes', 'No', false),
      ]));
    }
    if (phone) {
      if (follow.length || answers['finding:yes']) parts.push(`<button class="walk-link" data-action="guide-back" data-mission="${mission.id}">Change answer</button>`);
      parts.push(`<details${value === 'skip' ? ' open' : ''}><summary>Can’t check?</summary>${btn(q.id, 'skip', 'Try later', value === 'skip')}</details>`);
    }
  } else if (spec && spec.some.every(([v]) => valid(v)) && valid(spec.none)) {
    const a = answers[q.id];
    const yes = answers[`${q.id}:yes`] === 'yes' || spec.some.some(([v]) => v === a);
    const skip = q.options.find((o) => o.severity === 'skip');
    parts.push(group(q.id, spec.label || q.label, [
      btn(`${q.id}:yes`, 'yes', 'Yes', yes, spec.some.map(([v]) => v).join(' ')),
      btn(q.id, spec.none, 'No', a === spec.none),
      ...(skip ? [btn(q.id, skip.value, 'Couldn’t check', a === skip.value)] : []),
    ]));
    if (yes && spec.lead) parts.push(`<p class="focus-ask-lead">${spec.lead}</p>`);
    if (yes) parts.push(group(`${q.id}-how`, spec.more, spec.some.map(([v, t]) => btn(q.id, v, t, a === v))));
  } else {
    parts.push(group(q.id, q.label, questionOptions(q, state).map((o) => btn(q.id, o.value, shortText(o.text), answers[q.id] === o.value))));
  }
  for (const f of follow) {
    const label = (direct || phone) && f.id === 'password_exposed' ? 'Did you see “Passwords”?' : SHORT_FOLLOW[f.id] || f.label;
    parts.push(group(f.id, label, questionOptions(f, state).map((o) => btn(f.id, o.value, shortText(o.text), answers[f.id] === o.value)),
      !direct && !phone && f.id === 'password_exposed' ? 'Look for “Passwords” in the list.' : ''));
  }
  return `
      <div class="focus-ask" data-step-ask="${q.id}">${parts.join('')}
        ${done && !direct && !phone ? `<p class="focus-ask-note">${sends ? 'Saved. Tap DONE to send it to Scout.' : 'Saved. Now tap DONE.'}</p>` : ''}
      </div>`;
}

// simple: { opened, where } for the Simplest card. Until the step's site has been opened, OPEN
// is the big button (and DONE waits, see stepModePage); after, it is a quiet "open it again".
// `where` is the site a step without a link happens on, named under the words as a small "Open
// haveibeenpwned.com again" link (Liz 2026-11-17: so "the box" is never read as a box on this
// page). Under, not above: the card's first words are what to do, not "leave" (layout audit
// 2026-11-20).
// preview: what to do once the site opens (components/site-preview.js), before its button.
function stepCardText(mission, step, simple = null, preview = null) {
  const key = stepKeyOf(step);
  const big = simple && !simple.opened;
  const open = (cls, inner) => `<a class="${cls}" href="${step.url}" target="_blank" rel="noopener" data-action="mission-step" data-mission="${mission.id}" data-step="${key}">${inner}</a>`;
  // Simplest names the site underneath in plain lower case, as the phone's address bar shows it.
  const link = !step.url ? ''
    : !simple ? open('btn-secondary focus-open', namesSite(step) ? 'OPEN &#8599;' : `OPEN ${hostOf(step.url).toUpperCase()} &#8599;`)
    : big ? open('btn-primary focus-go focus-open simple-open', `OPEN THE WEBSITE &#8599;<span class="simple-host">${hostOf(step.url)}</span>`) + BACK_HINT
    : open('simple-pill simple-again', '<span aria-hidden="true">&#8599;</span> Open the website again');
  const where = simple?.where && !step.url
    ? `<a class="simple-where" href="${simple.where}" target="_blank" rel="noopener" data-action="mission-step" data-mission="${mission.id}" data-step="${key}"><span aria-hidden="true">&#8599;</span> Open <b>${hostOf(simple.where)}</b>${pageWasOpened(mission.id, simple.where) ? ' again' : ''}</a>${BACK_HINT}`
    : '';
  const notes = (step.note || []).map((n) => `<details class="focus-note"${n.open ? ' open' : ''}><summary>${n.label}</summary><p>${n.text}</p></details>`).join('');
  // No password report to open (data/missions-passwords.js): say why this can change, and how.
  const none = step.none
    ? `<p class="focus-step-none" data-no-report>${NO_REPORT_LINE} <button type="button" class="walk-link" data-action="set-password-manager" data-pm="">Change</button></p>`
    : '';
  return `<div class="focus-step-text">${pathText(simple ? plainStep(step.text) : step.text)}</div>${none}${where}${step.url ? sitePreviewHtml(preview, { simple: Boolean(simple) }) : ''}${link}${notes}`;
}

// A step that turns a reading mode on (step.mode; Thanksgiving with Grandma's "Show Grandma Simple
// mode", Liz 2026-11-25): the same switch as under More, one tap from the step. Once it is on, the
// step says so, and DONE is the bright button. Local only, like every reading choice.
export function modeSwitch(state, step, { primary = true } = {}) {
  if (!step?.mode || !READ_LEVELS.includes(step.mode)) return '';
  const label = READ_LEVEL_LABELS[step.mode];
  if (readLevel(state) === step.mode) {
    return `<p class="focus-mode-on" data-mode-on="${step.mode}">&#10003; ${label} is on. <span>You can change it under More.</span></p>`;
  }
  return `<div class="focus-mode"><button type="button" class="${primary ? 'btn-primary focus-go' : 'btn-secondary'}" data-action="read-level" data-level="${step.mode}" data-mode-switch>TURN ON ${label.toUpperCase()}</button></div>`;
}

// The site opens in a new tab, which on a phone looks like leaving the game; say how to get
// back (Liz 2026-11-18). Phones: Back closes the new tab and comes back here. Computers: the tab.
const BACK_HINT = `<p class="simple-tab-hint" data-tab-hint><span class="on-touch">Tap <b>Back</b> to return.</span><span class="on-mouse">Return to this tab.</span></p>`;

// "Open haveibeenpwned.com": the step's words already name the site its button opens.
function namesSite(step) {
  const t = plainText(step.text).toLowerCase();
  return /^open\b/.test(t) && t.includes(hostOf(step.url).toLowerCase());
}

// What Read it to me reads for a step: its words, and any note shown open on its card.
function stepSay(step) {
  return [step.text, ...(step.none ? [NO_REPORT_LINE] : []), ...(step.note || []).filter((n) => n.open).flatMap((n) => [n.label, n.text])];
}

// What a Simple mission asks before its first step: the player's devices (once, for a mission
// whose steps depend on them), where the passwords are saved, and any other device question.
// '' when everything is answered.
function setupLines(html) {
  return htmlLines(html.replace(/<details[^>]*>[\s\S]*?<\/details>/g, ''));
}

function setupCard(state, mission, allSteps) {
  // Never a gate: "Skip this" shows every step, as before (kept with the mission's ticks).
  if (state?.stepProgress?.[mission.id]?.setup === 'skipped') return '';
  const skip = `<button class="walk-link focus-setup-skip" data-action="setup-skip" data-mission="${mission.id}">Show all steps</button>`;
  const questions = gearQuestions(allSteps);
  // A trip to the password report already behind the player: nothing left to ask about it.
  const marks = stepMarks(state, mission.id);
  const trip = allSteps.filter((st) => st.report);
  if (trip.length && trip.every((st) => marks[stepKeyOf(st)])) return '';
  const onlyPhone = PHONE_CHOICE.has(mission.id) || (!mission.stepsByManager && questions.some(q => q.group === 'phone') && !questions.some(q => q.group === 'computer'));
  if (onlyPhone && !state.gear?.phone) return devicesAsk(state, true) + skip;
  if (!onlyPhone && missionNeedsDevices(mission, questions) && !devicesAnswered(state)) return devicesAsk(state, true) + skip;
  const unanswered = questions.filter((q) => !state?.gear?.[q.group]);
  const place = mission.stepsByManager && !state?.passwordManager ? passwordPlaceAsk(state, mission) : '';
  if (!place && !unanswered.length) return '';
  // The top of the screen says "Before you start".
  return `${place || gearAsk(state, unanswered.slice(0, 1))}${skip}`;
}

// What Read it to me says on a Simple mission's "Before you start" card, line by line
// (scripts/voice-lines.mjs lists the lines of a card with nothing answered yet).
export function setupSay(state, mission) {
  const allSteps = mission.simple?.steps?.length ? mission.simple.steps : missionSteps(mission, state);
  return setupLines(setupCard(state, mission, allSteps));
}

// Simple: where the passwords are. Two places: the steps' chips say it, and the first card keeps
// the way to change it. One place (or none yet): the line as before.
function simplePlaceAsk(state, mission, steps, current) {
  const step = steps[current];
  if (!step?.place) return passwordPlaceAsk(state, mission);
  const first = !steps.slice(0, current).some((st) => st.place);
  return first ? passwordPlaceAsk(state, mission, { saidOnStep: true }) : '';
}

// A single trip to the check site. Keep old partial saves on their original steps.
function quickCheckPage(p) {
  const { state, mission, missionStepList: steps, level } = p;
  const id = mission.id;
  const key = stepKeyOf(steps[0]);
  const answers = stepAnswers(state, id);
  const opened = wasOpened(id, key) || Boolean(answers.finding || answers['finding:yes']);
  const lines = ['Type your email.', 'Tap “Check”.'];
  // The way back, on the card and in the floating window (data-after: shown, not read aloud).
  const after = 'Scroll down to see your answer. Then come back to Reclaim City and tap what it said.';
  const instructions = `<ol>${[...lines, after].map(line => `<li>${line}</li>`).join('')}</ol>`;
  const result = stepAsk(state, mission, steps[2], true, true);
  const ready = stepReportAnswers(state, mission);
  const link = `href="${steps[0].url}" target="_blank" rel="noopener" data-action="mission-step" data-mission="${id}" data-step="${key}"`;
  const body = `<div class="focus-card guide-card" data-step-card data-step-key="${key}">
    <div class="guide-heading"><img src="assets/characters/scout_0.png" alt="" width="52" height="52">${p.titleBottom}</div>
    ${opened ? `${result}
      ${answers.finding === 'skip' ? '<p>Try again later.</p>' : ''}
      ${ready ? `<button class="btn-primary focus-go" data-action="file-from-steps" data-mission="${id}">Save</button>` : ''}
      <details><summary>Show steps</summary>${instructions}
        <a class="simple-pill simple-again" ${link}>Open again</a></details>`
    : `
      ${instructions}
      <p class="guide-safe">Never enter your password.</p>
      <a class="btn-primary focus-go focus-open simple-open" ${link}>Open website<span class="simple-host">haveibeenpwned.com</span></a>
      <button hidden class="simple-pill" data-action="float-guide" data-lines="${attrEsc(JSON.stringify(lines))}" data-after="${after}">Float steps</button>
      <p role="status"></p>`}
    <details><summary>${opened ? 'Help' : 'Why?'}</summary>
      <p>${opened ? '“Good news” means no leaks were found.' : 'This site checks your email against lists of stolen information.'}</p>
      ${opened && !answers.finding ? `<button class="simple-pill" data-action="step-answer" data-mission="${id}" data-question="finding" data-value="skip">I couldn’t check</button>` : ''}
    </details>
  </div>`;
  const question = ['Did you see “Good news”?', 'Yes or no.'];
  let say = question;
  if (!opened) say = ['Tap Open website.', 'Never enter your password.'];
  else if (ready) say = ['Tap Save.'];
  else if (answers.finding) say = ['Did you see “Passwords”?', 'Yes, no, or not sure.'];
  else if (answers['finding:yes']) say = ['How many breaches?', 'One or two, or three or more.'];
  const back = answers['finding:yes'] || ['1-2-breaches', '3plus-breaches'].includes(answers.finding)
    ? { action: 'guide-back', mission: id } : { href: '#/next' };
  return pageShell(state, p, body, 'brief-steps-mode brief-simple', simpleTop(back,
    readAloudOn(state) ? '<button class="simple-pill" data-action="repeat-guide">Hear again</button>' : ''), topTools(state, level, say, opened ? [] : question));
}

// Ask once. A different address needs its own check, so don't ask about its result yet.
// The head of the all-handled card: "ALL 4 STEPS DONE ✓" only when all four were done; else what
// they came to, each with its icon ("1 done ✓ · 3 for later ⏸").
function allDoneHead(progress) {
  const c = progress.counts || { done: progress.done, paused: progress.skipped, na: 0, look: 0 };
  if (c.done === progress.total) {
    return `<div class="focus-card-head">ALL ${progress.total} STEPS DONE &#10003;</div>`;
  }
  const parts = ['done', 'paused', 'na', 'look'].filter((k) => c[k]).map((k) => stateBadge(k, { word: countsLine({ [k]: c[k] }) }));
  return `<div class="focus-card-head focus-card-head--counts" data-step-counts>${parts.join(' ')}</div>`;
}

function sharedAddressPage(p, step) {
  const { mission, state, level } = p;
  const { q, answers } = askOf(state, mission, step);
  const value = answers[q.id];
  const key = stepKeyOf(step);
  const finish = value !== 'different-address' && stepReportAnswers(state, mission);
  const choices = q.options.filter(o => o.severity !== 'skip').map(o => `<button class="focus-ask-opt${value === o.value ? ' is-picked' : ''}"
      data-action="step-answer" data-mission="${mission.id}" data-question="${q.id}" data-value="${attrEsc(o.value)}"
      aria-pressed="${value === o.value}">${shortText(o.text)}</button>`).join('');
  const body = `<div class="focus-card guide-card" data-step-card data-step-key="${key}">
    <div class="guide-heading"><img src="assets/characters/scout_0.png" alt="" width="52" height="52">${p.titleBottom}</div>
    <fieldset class="focus-ask-q"><legend>${q.label}</legend><div class="focus-ask-opts">${choices}</div></fieldset>

    ${value === 'skip' ? '<p>Try again later.</p>' : ''}
    ${!value ? `<details><summary>Help</summary><p>${q.hint}</p><button class="simple-pill" data-action="step-answer" data-mission="${mission.id}" data-question="${q.id}" data-value="skip">I couldn’t check</button></details>` : ''}
    ${value ? `<button class="btn-primary focus-go" data-action="${finish ? 'file-from-steps' : 'step-done'}" data-mission="${mission.id}" data-step="${key}">${finish ? 'Save' : 'Continue'}</button>` : ''}
  </div>`;
  return pageShell(state, p, body, 'brief-steps-mode brief-simple', simpleTop({ href: '#/next' }),
    topTools(state, level, value ? [finish ? 'Tap Save.' : 'Tap Continue.'] : [q.label, 'Yes or no.']));
}

// Each instruction or question gets its own card. Only the final card can mark
// the original step done. The rest are local navigation, never report answers.
function phoneCard(p, step, opened, sends, bank) {
  const { mission, state, missionStepList: steps, progress: { current } } = p;
  const id = mission.id;
  const key = stepKeyOf(step);
  const parts = phoneParts(step);
  const ask = askOf(state, mission, step);
  const replacesInstruction = ask && (step.text.startsWith('Read what it says.') || (opened && step.url && parts.length === 1));
  const total = replacesInstruction ? 1 : parts.length + Number(Boolean(ask));
  const index = phonePosition(state, id, step, total);
  const last = index === total - 1;
  const question = Boolean(ask && last);
  const text = parts[index];
  const linked = step.url && index === 0;
  // `pages`: a step split into several cards on a phone, each with its own page.
  const own = step.pages?.[index];
  const where = own || stepLink(steps, current);
  const simple = { opened, where: index ? own || step.url || where : where };
  const piece = { ...step, text, key, url: linked ? step.url : '', note: index ? [] : step.note, none: !index && step.none };
  if (piece.note?.length && /^(Now update |Agree when to ask)/.test(step.text)) {
    piece.note = piece.note.map(note => ({ ...note, open: false }));
  }
  if (piece.url === 'https://haveibeenpwned.com/Passwords') {
    // Make the address check visible and audible before leaving. Keep the full explanation available.
    piece.note = [
      { label: 'Safety', text: 'Check the address first. Only use haveibeenpwned.com. Never enter a password here.', open: true },
      ...(step.note || []).map(note => ({ ...note, open: false })),
    ];
  }
  const info = !question && index === 0 && parts.join(' ') !== step.text
    ? `<details class="focus-note"><summary>Full instructions</summary><p>${pathText(plainStep(step.text))}</p></details>` : '';
  const answers = question ? stepAsk(state, mission, step, sends, false, true) : '';
  const pending = question && !ask.done;
  const action = last ? 'step-done' : 'phone-next';
  const label = !last ? 'Next' : sends ? 'DONE &#10003; SEND TO SCOUT' : 'DONE &#10003;';
  const button = opened || index
    ? `<button class="${pending ? 'btn-secondary' : 'btn-primary'} focus-go focus-done" data-action="${action}" data-mission="${id}" data-step="${key}"${sends && last ? ' data-sends' : ''}>${label}</button>` : '';
  const passkey = index === step.passkeyChoice;
  const site = own || stepLink(steps, current, p.account);
  const next = steps[current + 1];
  const following = next && !next.url && !next.elsewhere ? phoneParts(next)[0] : '';
  // A link can be the whole task. Float the first instruction at the destination
  // in that case, without also reading a list of later steps.
  const openOnly = linked && /^(?:open|visit|go to)\b/i.test(text) && !/→| > |\band\b|\bthen\b/i.test(text);
  const hint = openOnly && !question ? (parts[1] || (!ask && following) || text) : text;
  const preview = openOnly && !opened && hint !== text
    ? `<details class="focus-note" data-phone-preview><summary>Once there</summary><p>${pathText(hint)}</p></details>` : '';
  const comeBack = hostOf(step.url || where) === 'haveibeenpwned.com'
    ? 'Scroll down to see your answer. Then come back to Reclaim City.' : 'Then come back to Reclaim City.';
  const floating = !question && !step.mode ? `<button hidden class="simple-pill" data-action="float-guide" data-lines="${attrEsc(JSON.stringify([plainText(hint)]))}" data-after="${comeBack}">Float steps</button><p role="status"></p>` : '';
  const say = question ? htmlLines(answers.replace(/<details[\s\S]*?<\/details>|<button class="walk-link"[\s\S]*?<\/button>/g, '').replace(/&#10003;/g, '')) : [
    ...(index ? [] : placeSay(steps, current)), ...stepSay(piece),
  ];
  return { index, say, upcoming: [...parts.slice(index + 1), ...steps.slice(current + 1, current + 3).flatMap(phoneParts)].slice(0, 2), html: `
      <div class="focus-card" data-step-card data-step-key="${key}" data-phone-index="${index}" data-phone-total="${total}">
        ${question ? answers : (index ? '' : placeChip(steps, current)) + stepCardText(mission, piece, simple)}
        ${preview}
        ${!index ? bank + modeSwitch(state, step) : ''}
        ${passkey ? `<button class="btn-primary focus-go" data-action="step-done" data-mission="${id}" data-step="${key}">Passkey ready</button>
          <button class="btn-secondary focus-go" data-action="phone-next" data-mission="${id}">Use an app instead</button>` : button}
        <div class="simple-pills">
          <button class="simple-pill" data-action="step-stuck" data-mission="${id}" data-step="${key}" aria-expanded="false" aria-controls="stuck-${key}"><span aria-hidden="true">?</span> Help</button>
          ${floating}
        </div>${helpPanel({ mission, step, key, site })}
        ${info}
      </div>` };
}

function stepModePage(p) {
  if (p.level === 'simplest' && p.mission.simple?.quickCheck && !p.progress.handled && !p.state.missions?.[p.mission.id]?.status) return quickCheckPage(p);
  const { state, mission, titleTop, titleBottom, level, missionStepList, progress, marks, allSteps, bankNotesHere, bankAt } = p;
  const { total, current } = progress;
  const allDone = current === -1;
  const step = allDone ? null : missionStepList[current];
  const key = step ? stepKeyOf(step) : '';
  // Simplest: one thing to do on the screen at a time. A step with a link shows OPEN first;
  // DONE comes once the site has been opened (or the step was ticked before).
  const simple = level === 'simplest';
  const opened = Boolean(step && (!step.url || wasOpened(mission.id, key) || marks[key] === 'done'));
  if (simple && step?.ask === 'same_address' && askOf(state, mission, step)) return sharedAddressPage(p, step);
  // A mode step (step.mode) whose mode is still off: its switch is the bright button, DONE waits.
  const askWaiting = Boolean(step) && (stepAskPending(state, mission, step) || Boolean(step.mode && readLevel(state) !== step.mode));
  // A step that opens a site says first what to do there (the site covers the game on a phone).
  const preview = step ? sitePreview(missionStepList, current, { max: PREVIEW_MAX[level] || PREVIEW_MAX.full }) : null;
  // Read it to me: the step, any note shown open on its card (the password check's "Is this
  // safe?"), and what to do once the site opens, read before the player leaves.
  // A two-places step says where it happens first ("Now do the same on your computer.").
  const sayAt = (i) => [...placeSay(missionStepList, i), ...stepSay(missionStepList[i])];
  const say = step ? [...sayAt(current), ...sitePreviewSay(preview)] : [];
  // The next two steps, fetched ahead while Read it to me is on.
  const upcoming = allDone ? [] : [current + 1, current + 2].filter((i) => i < missionStepList.length).flatMap(sayAt);
  // The bank: its saved banks on the step that needs the address, one line on the rest.
  const bankHere = bankNotesHere && step && current === bankAt ? renderBankStep(state, mission) : '';
  const bankLine = bankNotesHere && step && current !== bankAt ? renderBankLine(state, mission) : '';
  // The step cards already asked everything the report asks: the last DONE sends it to Scout.
  const report = stepReportAnswers(state, mission);
  const sends = Boolean(report && (allDone || progress.handled === total - 1));
  const phone = simple && step ? phoneCard(p, step, opened, sends, bankHere) : null;
  // Confetti and "Nice work" only for real work with nothing left for later.
  const celebrate = worthCelebrating(progress.counts);
  // The report is already filed (a filed report's steps for later, or picked up again): no REPORT
  // BACK; the steps for later get a full-size RESUME that says what it resumes (round 4).
  const filedAlready = state.missions?.[mission.id]?.status === 'completed';
  const card = phone ? phone.html : allDone
    ? `
      <div class="focus-card is-done" data-step-card>
        ${allDoneHead(progress)}
        ${filedAlready
          ? (progress.skipped
            ? `${resumeButton(mission, { label: resumeLabel(progress.skipped), big: true })}
        <p class="focus-step-text">Your report is filed. ${progress.skipped === 1 ? 'One step is' : `${progress.skipped} steps are`} for later.</p>
        <a class="walk-link" href="#/next">What’s next</a>`
            : `<p class="focus-step-text">${celebrate ? 'Nice work. ' : ''}Your report is already filed.</p>
        <a class="btn-primary focus-go" href="#/next">WHAT’S NEXT &#9654;</a>`)
          : sends
          ? `<p class="focus-step-text">${celebrate ? 'Nice work. ' : ''}Scout has your answers.</p>
        <button class="btn-primary focus-go" data-action="file-from-steps" data-mission="${mission.id}">SEND IT TO SCOUT &#9654;</button>`
          : `<p class="focus-step-text">${celebrate ? 'Nice work. Now tell Scout what you found.' : progress.counts?.paused ? 'Tell Scout what you found so far. The steps for later stay on your list.' : 'Now tell Scout what you found.'}</p>
        <a class="btn-primary focus-go" href="#/mission/${mission.id}/debrief" data-action="i-did-it" data-mission="${mission.id}">REPORT BACK &#9654;</a>`}
        ${simple ? '' : `<button class="walk-link" data-action="step-back" data-mission="${mission.id}">&#8592; Back to the last step</button>`}
      </div>`
    : `
      <div class="focus-card" data-step-card data-step-key="${key}">
        ${placeChip(missionStepList, current)}${stepCardText(mission, step, null, preview)}
        ${bankHere}
        ${accountSite(mission, missionStepList, p.goUrl)}
        ${modeSwitch(state, step)}
        ${stepAsk(state, mission, step, sends)}
        <button class="${askWaiting ? 'btn-secondary' : 'btn-primary'} focus-go focus-done" data-action="step-done" data-mission="${mission.id}" data-step="${key}"${sends ? ' data-sends' : ''}>${sends ? 'DONE &#10003; SEND TO SCOUT' : 'DONE &#10003;'}</button>
        <div class="simple-pills">
          <button class="simple-pill" data-action="step-stuck" data-mission="${mission.id}" data-step="${key}" aria-expanded="false" aria-controls="stuck-${key}"><span aria-hidden="true">?</span> Help</button>
        </div>${helpPanel({ mission, step, key, site: stepLink(missionStepList, current, p.account) })}
      </div>`;
  const list = missionStepList.map((st, i) => {
    const m = marks[stepKeyOf(st)];
    const cls = m === 'done' ? 'is-done' : m === 'skipped' ? 'is-skipped' : i === current ? 'is-current' : '';
    return `<li class="${cls}"><button class="walk-check" data-action="step-toggle" data-mission="${mission.id}" data-step="${stepKeyOf(st)}" aria-pressed="${m === 'done'}" aria-label="${m === 'done' ? `Step ${i + 1} done. Tap to undo.` : `Mark step ${i + 1} done`}">${m === 'done' ? '&#10003;' : m === 'skipped' ? '&#8631;' : i + 1}</button><span>${plainText(st.text)}${st.url ? ` <a href="${st.url}" target="_blank" rel="noopener" data-action="mission-step" data-mission="${mission.id}">${hostOf(st.url)} &#8599;</a>` : ''}</span></li>`;
  }).join('');
  // Back: the step before, or the briefing from the first step. "Step 2 of 4" beside it is the
  // one place the screen counts (no trail, no count on the card or the list).
  const back = phone?.index ? { action: 'phone-back', mission: mission.id } : progress.handled ? { action: 'step-back', mission: mission.id } : { action: 'show-briefing', mission: mission.id };
  // Simple: the questions come before the doing, on their own card (Liz 2026-11-18: "separate
  // information gathering and signal gathering from action taking"). Never mid-step.
  const setup = simple && !allDone ? setupCard(state, mission, allSteps) : '';
  // Simple mode shows the bar, not the numbers (Liz 2026-11-18).
  const top = simpleTop(back, setup ? 'Before you start' : level === 'simplest' ? '' : allDone ? 'All done' : `Step ${current + 1} of ${total}`);
  if (simple && setup) {
    return pageShell(state, p, `
      <div class="focus-card focus-setup" data-setup-card>${setup}</div>
`, 'brief-steps-mode brief-simple', top, topTools(state, level, setupLines(setup), upcoming));
  }
  if (simple) {
    const settings = simplePlaceAsk(state, mission, missionStepList, current) + gearAsk(state, gearQuestions(allSteps)) + accountSite(mission, missionStepList, p.goUrl);
    const simpleBody = `
      ${walkProgress(progress, { bare: true, key: `steps:${mission.id}`, size: 'big' })}
      ${allDone && celebrate ? confetti() : ''}
      ${card}
      ${stepSongCard(mission, step)}
      ${settings ? `<details class="focus-steps-peek"><summary>Options</summary>${settings}</details>` : ''}
      ${p.extras ? `<details class="focus-steps-peek"><summary>More info</summary>${p.extras}</details>` : ''}
      ${bankLine}
      ${allDone ? '' : `<div class="focus-actions focus-actions--quiet"><a class="walk-link" href="#/mission/${mission.id}/debrief" data-action="i-did-it" data-mission="${mission.id}">Finished already? Report back</a></div>`}
`;
    return pageShell(state, p, simpleBody, 'brief-steps-mode brief-simple', top, topTools(state, level, phone?.say || [`${allHandledLine(progress)}.`], phone?.upcoming || []));
  }
  const body = `
      <div class="focus-mission">${titleTop ? `${titleTop}: ` : ''}${titleBottom}</div>
      ${(step?.none ? '' : passwordPlaceAsk(state, mission)) + gearAsk(state, gearQuestions(allSteps))}
      ${walkProgress(progress, { bare: true, key: `steps:${mission.id}` })}
      ${card}
      ${stepSongCard(mission, step)}
      ${bankLine}
      ${p.extras}
      <details class="focus-steps-peek"><summary>All steps</summary><ol class="focus-all">${list}</ol></details>
      <div class="focus-actions focus-actions--quiet">
        ${allDone ? '' : `<a class="walk-link" href="#/mission/${mission.id}/debrief" data-action="i-did-it" data-mission="${mission.id}">Finished already? Report back</a>`}
        <button class="walk-link" data-action="show-briefing" data-mission="${mission.id}">Read the briefing again</button>
      </div>
`;
  return pageShell(state, p, body, 'brief-steps-mode', top, topTools(state, level, say, upcoming));
}
