import { movePhone, plainScreen } from './utils/phone.js';
import { floatGuide, syncGuide, finishGuide } from './components/float-guide.js';
import { isAnalyticsOff, setAnalyticsOff, getOptedOutAt, setOptedOutAt, getOptedOutNonce, newNonce } from './utils/analytics-pref.js';
import { sendRestore, clearConfirmed } from './utils/restore-send.js';
import { track, trackNow, trackPageview, trackThenStop, waitForTracker } from './utils/analytics.js';
import { restoreEvents, deletedKinds } from './utils/restore.js';
import { GHOST_DIALOGUE, RESTORE_DIALOGUE } from './data/dialogue.js';
import { fetchCollective, lookUpWhoami, shouldAutoWhoami, shouldAutoLoad } from './utils/collective.js';
import { setChosenPod } from './utils/pod-pref.js';
import { initRouter, navigate, parseRoute, tracksPageview, RENDER_CAUSE } from './router.js';
import { setDistrictOn } from './utils/opt-in.js';
import { localDay, hasSavedState, loadState, saveState, updateMission, updateStreak, streakAfterFiling, toggleAccount, markMissionStarted, resumeMission, answerHave } from './state.js';
import { calcDistrictProgress, calcDistrictSecured, calcIntegrity, districtBreachedAddresses } from './utils/calc.js';
import { missionDistrict } from './data/missions.js';
import { findMission, isCustomMission, cleanCustomName } from './data/custom-missions.js';
import { fileDebrief, applyRecheck, recheckWithChecklist, recordNotNeeded, missionEventData, visibleQuestions } from './utils/debrief.js';
import { ensureBurst, startBurst } from './utils/bursts.js';
import { applyCategoryAction } from './utils/pm-categories.js';
import { isMissionDone, accountHave } from './utils/mission-status.js';
import { keyActivationTarget } from './utils/keyboard.js';
import { ACCOUNTS } from './data/accounts.js';
import { DISTRICTS } from './data/districts.js';
import { hasInterior } from './data/interiors/index.js';
import { generateMilestoneCard, loadCardFonts, shareMilestoneCard, shareStatCard, shareStatusText } from './utils/milestone-card.js';
import { renderCityMap } from './screens/city-map.js';
import { renderDistrict, settleNextUp, districtVisited } from './screens/district.js';
import { renderBuildingInterior } from './screens/building.js';
import { renderSaints, saintsOrigin } from './screens/saints.js';
import { renderPrism } from './screens/prism.js';
import { renderGovernment } from './screens/government.js';
import { renderLeak, leakOrigin } from './screens/leak.js';
import { leakById, GOV_DATA } from './data/leaks/index.js';
import { renderBrokerMap } from './screens/broker-map.js';
import { renderBigCheck } from './screens/big-check.js';
import { initDecks, deckPositions, openFolds, restoreFolds, applyOpenDesktop, recordHandToggle, desktopFoldKey, rectOnScreen } from './components/deck.js';
import { nameMatches } from './utils/big-check.js';
import { loadBrokerData, brokerDataStatus, brokerData } from './utils/broker-data.js';
import { addDevice, removeDevice, newlySealed, markSealedSeen, setFloorOpen, lightCandle, putOutCandle, isCandleLit } from './utils/interior-state.js';
import { pageviewUrl, errorContext } from './utils/pageview-url.js';
import { renderBriefing } from './screens/briefing.js';
import { markLoreShown } from './utils/lore.js';
import { renderBankNotesScreen } from './components/bank-notes.js';
import { addBankNote, updateBankNote, removeBankNote } from './utils/bank-notes.js';
import { applyChecklistFiling, markMapSeen, markScoutSeen, markScoutPending, newlyLitIds, setBigCheck, setHome, homeOf, setPrescreen } from './utils/broker-state.js';
import { guessFromWhoami } from './components/location-quiz.js';
import { mapScoutLine, mapScoutTriggers, cardScoutLine, bigCheckScoutLine } from './utils/broker-scout.js';
import { brokerLighting } from './utils/broker-lighting.js';
import { litIds, initialView, withRatio, zoomViewBox, zoomView, zoomAnchor, nearestStarId, fitView, satelliteView, VIEW_BOUNDS } from './utils/broker-view.js';
import { ladder } from './utils/sky-ladder.js';
import { SATELLITE_IDS, satelliteBand } from './utils/satellites.js';
import { isTap, isWidest, keepStarInView, panView, pinchView, wheelView, wheelZooms, TAP_MAX_PX } from './utils/map-gestures.js';
import { HIT_PX } from './components/constellation.js';
import { checklistTicksFor } from './components/broker-checklist.js';
import { STUDIO_URL, initHudMenu } from './components/hud.js';
import { mountBugReporter } from './components/bug-reporter.js';
import { initBrowserWarning, syncBrowserWarning } from './components/browser-warning.js';
import { checklistFor } from './data/broker-checklists.js';
import { stepReportAnswers } from './utils/step-report.js';
import { renderDebrief, debriefReaction, questionsLeftText, syncDebriefCards, showDebriefCard, moveDebriefCard, changeToldAnswer } from './screens/debrief.js';
import { setPasswordPlaces } from './utils/password-places.js';
import { readLevel, setReadLevel, readAloudOn, setReadAloud, setGear, markStep, stepMarks, markAlready, visibleSteps, progressFor, stepAnswers, setStepAnswer } from './utils/reading.js';
import { recordSignal, markOffered, OFFER_LINES } from './utils/reading-signals.js';
import { stopSpeaking, sayNow, unlockAudio, audioUnlocked, prefetch } from './utils/read-aloud.js';
import { playMusic, pauseMusic, isPlayingHere, toggleMusic, onMusicChange, nowPlayingText, showNowPlaying } from './utils/focus-music.js';
import { stepKey } from './utils/reading.js';
import { markOpened, markPageOpened } from './utils/opened-steps.js';
import { renderStats } from './screens/stats.js';
import { renderCityTogether, cityStats } from './screens/city-together.js';
import { renderGhost, renderGhostDone, renderGhostEarly } from './screens/ghost.js';
import { isCityComplete, hasGoneGhost, markGoneGhost, clearGhost, getGhostInfo, isGhostPending, notYetRun } from './utils/ghost.js';
import { renderMilestone } from './screens/milestone.js';
import { renderNext } from './screens/next.js';
import { toggleSeeEverything } from './components/see-everything.js';
import { renderPasswordFinder } from './screens/password-finder.js';
import { setFinderAnswer, finderBack } from './data/password-finder.js';
import { renderQuickQuest } from './screens/quick-quest.js';
import { renderSong } from './screens/song.js';
import { shareSong, songShareText } from './utils/song-share.js';
import { renderPhishingQuiz, recordQuizVerdict, nextQuizMessage, keepPracticing, showsCuratedResult } from './screens/phishing-quiz.js';
import { renderGarage, renderAddForm, threatAssessment, vehicleFromForm } from './screens/garage.js';
import { renderTimeline, renderEraQuestions, getEras } from './screens/timeline.js';
import { socialProfileFromForm } from './utils/social-timeline.js';
import { CAR_MANUFACTURERS } from './data/accounts-freeway.js';
import { initErrorTracking, captureError, captureStorageWriteError } from './utils/errors.js';
import { announceReady } from './utils/cabinet.js';
import { newScreenVisit, feelingDuration } from './components/scout.js';
import { noteFirstTwoFactor, twoFactorHugDue, markTwoFactorHugSeen } from './utils/scout-feelings.js';
import { briefingScout } from './screens/briefing.js';
import { shouldAskPermission, requestPermission, checkStreakReminder } from './utils/notifications.js';

initErrorTracking();

let state = ensureBurst(loadState());
let started = hasSavedState();

const app = document.getElementById('app');
// Folds the player set by hand this screen visit (see applyOpenDesktop), and the desktop width test.
let handFolds = new Map();
const desktopQuery = typeof matchMedia === 'function' ? matchMedia('(min-width: 900px)') : null;
function isDesktopWide() { return !!desktopQuery?.matches; }

let collectiveView = { status: 'idle' };
let whoamiView = { status: 'idle' };
let podPickerOpen = false;
// THAT'S RIGHT on Your City was pressed (memory only; a pod change asks again).
let whoamiConfirmed = false;
// One line of feedback from a cancel/restore, shown only on the screen it belongs to.
let notice = { hash: null, text: '' };
let restoring = false;
// "Reset it anyway" on a password recon showed is fine (until the page reloads).
let resetAnywayMission = null;
// "I don't have Gmail" (the Simple briefing): the district it went back to says so, once.
let notMine = { hash: null, id: null };
// Simple mode: the report just sent, shown on What's next (#/next) once it lands there.
let justFiled = null;
// The district whose survey DONE is asking "What about the ones you didn't tap?".
let surveyRest = null;
// Read it to me (the switch): the lines last read, so a re-draw of the same screen (an answer
// picked) doesn't start Scout over; a new screen or step reads from the top.
let lastSaid = null;
// A started mission shows one step at a time; "Read the briefing again" peeks at the briefing.
let briefingPeek = null;
// The last route drawn, and the building #/saints was opened from (memory only).
let lastRoute = null;
let saintsFrom = null;
let leakFrom = null;
// The screen a song was opened from (its Back), and the last hash drawn. In memory only.
let songBack = null;
let lastHash = null;
// The garage car whose REMOVE is asking "are you sure?" (in memory; gone on leaving the garage).
let garageAsk = null;
// The Social Timeline's open form (Advanced), Simple's one-question-at-a-time steps and its chips.
// In memory only; forgotten on leaving the screen.
let timelineUi = {};
// The broker map's view state (memory only, never in the URL).
let selectedId = null;
let view = null;
let newlyLit = [];
// The map's drawn size in CSS px ({ w, h }), measured after a render; it fills the phone's height.
let mapStage = null;
// This visit's bloom is still to be drawn (the data can arrive after the pageview render).
let mapVisitPending = false;
let mapFirstVisit = false;
let mapScoutDismissed = false;
// Scout's one-time lines (broker-scout.js), held for the visit (or the open card) that shows them:
// the map's { key, line }, the card's { id, line } and the Big Check's line. Each is marked seen in
// the save after the render that showed it, so a reload never repeats it.
let mapScout = null;
// This visit's triggered map lines that aren't the one shown: saved as pending (ruling T3-b).
let mapScoutPending = [];
let cardScout = null;
let bigCheckScout = null;
let editingResidency = false;
let mapListOpen = false;
// The sky ladder: the open rung (a list index) and whether the phone's sheet is pulled up. Memory only.
let selectedRung = null;
let ladderOpen = false;
// The open government satellite's index (SATELLITES), or null. Memory only.
let selectedSat = null;
// The government map's open file (a node id). Memory only, never the URL.
let govSelected = null;
// Simple's last-opened origin or pipe (its agencies stay drawn), and the node a file was opened from.
let govFocus = null;
let govReturn = null;
// When the player last saw the city map before this visit (Scout waves after a while away).
let cityArrival;
// The welcome-back note about the streak, for the first city visit after the game opens.
let welcomeBack = null;
let welcomeBackShown = false;
// The first-2FA hug was on screen this visit; it counts as seen once they leave.
let twoFactorHugShown = false;
// Scout is cheering the player out of the briefing; ignore further clicks.
let leavingBriefing = false;
// Scout's reaction to the report just filed, shown on the district the player
// lands on: { districtId, reaction, landed }. Kept for that one visit.
let landingReaction = null;
// The district being visited, and whether this is the player's first visit to it: Scout's welcome is
// open on the first visit and folded after. Switching tabs is the same visit. In memory only.
let districtVisit = null;

function loadBrokerMapData() {
  loadBrokerData().then(() => renderCurrentRoute(), () => renderCurrentRoute());
}

function setNotice(text, hash = location.hash) {
  notice = { hash, text };
}

function currentNotice() {
  return notice.hash === location.hash ? notice.text : '';
}

function collectiveData() {
  return collectiveView.status === 'ready' ? collectiveView.data : null;
}

function loadCollective() {
  if (collectiveView.status === 'loading' || collectiveView.status === 'ready') return;
  collectiveView = { status: 'loading' };
  fetchCollective().then((r) => {
    collectiveView = r.ok ? { status: 'ready', data: r.data } : { status: 'error' };
    renderCurrentRoute();
  });
}

// Looking the player up without asking: never once they've turned sharing off or gone ghost.
function guessAllowed() {
  return !isAnalyticsOff() && !hasGoneGhost();
}

// With sharing off or gone ghost nothing is sent: the view is the browser's own report.
function loadWhoami() {
  if (whoamiView.status === 'loading') return;
  const allowed = guessAllowed();
  if (allowed) {
    whoamiView = { status: 'loading' };
    renderCurrentRoute();
  }
  lookUpWhoami({ allowed }).then((view) => {
    whoamiView = view;
    renderCurrentRoute();
  });
}

// The district tabs whose Simple list was opened with "Show all" (screens/district.js listKey). In
// memory only: a new visit to the game starts with the short list.
const openLists = new Set();

const screens = {
  city: () => renderCityMap(state, { collective: collectiveView, whoami: whoamiView, arrival: cityArrival, welcomeBack }),
  district: ({ id, tab }) => renderDistrict(state, id, tab, {
    reaction: landingReaction?.landed && landingReaction.districtId === id ? landingReaction.reaction : null,
    notMine: notMine.hash === location.hash ? notMine.id : null,
    firstVisit: districtVisit?.id === id ? districtVisit.first : undefined,
    openLists,
    surveyRest,
  }),
  passwords: ({ from }) => renderPasswordFinder(state, { from: from && findMission(state, from) ? from : null }),
  next: () => renderNext(state, { filed: justFiled, notMine: notMine.hash === location.hash ? notMine.id : null }),
  building: ({ id }) => renderBuildingInterior(state, id),
  saints: () => renderSaints(state, { from: saintsFrom }),
  prism: () => renderPrism(state),
  government: () => renderGovernment(state, GOV_DATA, { selected: govSelected, focus: govFocus }),
  leak: ({ id }) => renderLeak(state, leakById(id), { from: leakFrom }),
  'broker-map': () => {
    if (brokerDataStatus() === 'idle') loadBrokerMapData();
    const data = brokerDataStatus() === 'ready' ? brokerData() : null;
    if (data) {
      const lighting = brokerLighting(data.map, state, localDay());
      // The first draw of this visit blooms what the player hasn't seen lit yet (on a first
      // visit, every lit star). markMapSeen runs after it, and later re-draws pass none.
      if (mapVisitPending) {
        newlyLit = newlyLitIds(state, litIds(lighting));
        mapFirstVisit = !Array.isArray(state.brokerMap?.seenLit);
        // The first visit has Liz's line; the one-time lines start from the second.
        mapScout = mapFirstVisit ? null : mapScoutLine(state, data.map, lighting, newlyLit);
        mapScoutPending = mapScoutTriggers(state, data.map, lighting, newlyLit).filter((k) => k !== mapScout?.key);
      }
      if (!view && mapStage) view = initialView(data.map, data.layout, lighting, mapStage.h / mapStage.w);
    }
    return renderBrokerMap(state, {
      status: brokerDataStatus(), data, selectedId, view, newlyLit, stage: mapStage,
      firstVisit: mapFirstVisit && !mapScoutDismissed, editingResidency, listOpen: mapListOpen,
      quiz: { guess: guessFromWhoami(whoamiView), guessAllowed: guessAllowed(), guessStatus: whoamiView.status },
      rung: selectedRung, ladderOpen, selectedSat,
      scoutLine: mapScoutDismissed ? null : mapScout?.line ?? null,
      cardScoutLine: cardScout && cardScout.id === selectedId ? cardScout.line : null,
    });
  },
  'big-check': () => {
    if (brokerDataStatus() === 'idle') loadBrokerMapData();
    return renderBigCheck(state, { status: brokerDataStatus(), data: brokerDataStatus() === 'ready' ? brokerData() : null, today: localDay(), scoutLine: bigCheckScout });
  },
  briefing: ({ id }) => renderBriefing(state, id, { resetAnyway: resetAnywayMission === id, peek: briefingPeek === id }),
  debrief: ({ id }) => renderDebrief(state, id),
  recheck: ({ id }) => renderDebrief(state, id, { recheck: true }),
  milestone: ({ districtId }) => renderMilestone(state, districtId),
  quickquest: () => renderQuickQuest(state),
  song: ({ slug }) => renderSong(state, slug, { back: songBack }),
  phishing: () => renderPhishingQuiz(state),
  garage: () => renderGarage(state, { confirmRemove: garageAsk }),
  timeline: () => renderTimeline(state, timelineUi),
  together: () => renderCityTogether(state, { collective: collectiveView, whoami: whoamiView, notice: currentNotice() }),
  ghost: () => renderGhost(state, { whoami: whoamiView, collective: collectiveView, podPickerOpen, whoamiConfirmed }),
  'ghost-done': () => renderGhostDone(state, { whoami: whoamiView, collective: collectiveView, podPickerOpen, whoamiConfirmed, notice: currentNotice() }),
  'ghost-early': () => renderGhostEarly(state, { whoami: whoamiView, collective: collectiveView, podPickerOpen, whoamiConfirmed, notice: currentNotice() }),
  stats: () => renderStats(state, { whoami: whoamiView, collective: collectiveView, podPickerOpen, whoamiConfirmed, notice: currentNotice() }),
  'bank-notes': ({ from }) => renderBankNotesScreen(state, { from, ...bankForm }),
};

// The bank-notes form between draws: which note is being edited, what was typed when a save was
// refused, and why. In memory only, and forgotten on leaving the screen. PRIVATE: no track(), no
// captureError context, nothing in the URL (utils/bank-notes.js).
let bankForm = {};

function readBankForm() {
  const form = app.querySelector('form[data-bank-note-form]');
  if (!form) return null;
  const field = (k) => form.querySelector(`[data-field="${k}"]`)?.value ?? '';
  return { form, editId: form.dataset.edit || null, input: { name: field('name'), loginUrl: field('loginUrl'), resetUrl: field('resetUrl') } };
}

function saveBankForm() {
  const read = readBankForm();
  if (!read) return;
  const result = read.editId ? updateBankNote(state, read.editId, read.input) : addBankNote(state, read.input);
  if (result.error) {
    bankForm = { editId: result.error === 'missing' ? null : read.editId, error: result.error, draft: read.input };
    renderCurrentRoute();
    const bad = { name: 'name', loginUrl: 'loginUrl', resetUrl: 'resetUrl' }[result.error];
    if (bad) app.querySelector(`form[data-bank-note-form] [data-field="${bad}"]`)?.focus();
    return;
  }
  // Saved: the way back to the mission becomes the bright button (renderBankNotesScreen).
  bankForm = { saved: true };
  setState(result.state);
  renderCurrentRoute();
  (app.querySelector('[data-bank-back].btn-primary') || app.querySelector('form[data-bank-note-form] [data-field="name"]'))?.focus({ preventScroll: true });
}

// The Social Timeline. Advanced: SET UP/EDIT opens the whole form inside that card. Simple: chips for
// which platforms, then one question at a time inside the card. Saved exactly as before
// (socialProfileFromForm); nothing here is tracked.
function saveTimeline(platformId, year, values) {
  const result = socialProfileFromForm(year, values);
  if (result.error) return result;
  if (!state.socialHistory) state.socialHistory = {};
  state.socialHistory[platformId] = result.profile;
  setState(state);
  return result;
}

function timelineAction(action, el) {
  const card = (id) => app.querySelector(`[data-timeline-card="${id}"]`);
  const sayMissing = (text) => {
    const msg = app.querySelector('[data-social-msg]');
    if (msg) { msg.textContent = text; msg.hidden = false; }
    app.querySelector('#social-join-year')?.focus();
  };
  const show = (id) => {
    renderCurrentRoute();
    const c = card(id);
    c?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    c?.querySelector('#social-join-year, input[type="radio"], [data-action="tl-next"]')?.focus({ preventScroll: true });
  };
  const simple = readLevel(state) === 'simplest';
  const id = el.dataset.platform;
  if (action === 'edit-social-profile') {
    const profile = state.socialHistory?.[id];
    timelineUi = simple
      ? { ...timelineUi, wiz: { queue: [id], at: 0, step: 'year', draft: { joinYear: profile?.joinYear ?? null, eras: [...(profile?.eras || [])] } }, edit: null }
      : { ...timelineUi, edit: id, wiz: null };
    show(id);
  } else if (action === 'tl-pick') {
    const picked = new Set(timelineUi.picked || []);
    if (picked.has(id)) picked.delete(id); else picked.add(id);
    timelineUi = { ...timelineUi, picked: [...picked] };
    renderCurrentRoute();
    app.querySelector(`[data-action="tl-pick"][data-platform="${id}"]`)?.focus({ preventScroll: true });
  } else if (action === 'tl-start') {
    const queue = (timelineUi.picked || []).filter((p) => state.accounts[p]?.enabled && !state.socialHistory?.[p]?.joinYear);
    if (!queue.length) return;
    timelineUi = { ...timelineUi, wiz: { queue, at: 0, step: 'year', draft: { joinYear: null, eras: [] } } };
    show(queue[0]);
  } else if (action === 'tl-back') {
    const wiz = timelineUi.wiz;
    if (!wiz) return;
    const i = typeof wiz.step === 'number' ? wiz.step : 0;
    timelineUi = { ...timelineUi, wiz: { ...wiz, step: i === 0 ? 'year' : i - 1 } };
    show(wiz.queue[wiz.at]);
  } else if (action === 'tl-next') {
    const wiz = timelineUi.wiz;
    if (!wiz) return;
    const pid = wiz.queue[wiz.at];
    const draft = { ...wiz.draft, eras: [...(wiz.draft.eras || [])] };
    let step = wiz.step;
    if (step === 'year') {
      const year = parseInt(app.querySelector('#social-join-year')?.value, 10);
      if (!year) { sayMissing('Pick the year you joined first. The questions after it come from it.'); return; }
      // A different year means different eras: the answers for the old ones don't carry over.
      if (year !== draft.joinYear) draft.eras = [];
      draft.joinYear = year;
      step = getEras(year).length ? 0 : 'save';
    } else {
      // A question left blank stays blank: never saved as an answer the player didn't give.
      draft.eras[step] = app.querySelector(`input[name="era-${step}"]:checked`)?.value ?? null;
      step = step + 1 < getEras(draft.joinYear).length ? step + 1 : 'save';
    }
    if (step !== 'save') {
      timelineUi = { ...timelineUi, wiz: { ...wiz, step, draft } };
      show(pid);
      return;
    }
    const eras = getEras(draft.joinYear);
    saveTimeline(pid, String(draft.joinYear), eras.map((_, i) => draft.eras[i] ?? null));
    const at = wiz.at + 1;
    if (at < wiz.queue.length) {
      timelineUi = { ...timelineUi, wiz: { ...wiz, at, step: 'year', draft: { joinYear: null, eras: [] } } };
      show(wiz.queue[at]);
    } else {
      timelineUi = { picked: [] };
      renderCurrentRoute();
      card(pid)?.querySelector('[data-action="edit-social-profile"]')?.focus({ preventScroll: true });
    }
  } else if (action === 'cancel-social-profile') {
    const open = timelineUi.edit || timelineUi.wiz?.queue?.[timelineUi.wiz.at] || id;
    timelineUi = { ...timelineUi, edit: null, wiz: null };
    renderCurrentRoute();
    card(open)?.querySelector('[data-action="edit-social-profile"]')?.focus({ preventScroll: true });
  } else if (action === 'save-social-profile') {
    const yearSelect = app.querySelector('#social-join-year');
    const eraCount = app.querySelectorAll('#era-container [data-era]').length;
    // An era left blank stays blank: never saved as an answer the player didn't give.
    const values = Array.from({ length: eraCount }, (_, i) => app.querySelector(`input[name="era-${i}"]:checked`)?.value ?? null);
    const result = saveTimeline(id, yearSelect?.value, values);
    if (result.error) { sayMissing(result.error); return; }
    timelineUi = { ...timelineUi, edit: null };
    renderCurrentRoute();
    card(id)?.querySelector('[data-action="edit-social-profile"]')?.focus({ preventScroll: true });
  }
}

// Advanced: a new join year redraws its era questions, keeping the saved answers for the saved year.
function timelineYearChange(e) {
  const select = e.target;
  if (!(select instanceof HTMLSelectElement) || select.id !== 'social-join-year' || !select.closest('#social-profile-form')) return;
  const year = parseInt(select.value, 10);
  const eraDiv = app.querySelector('#era-questions');
  const eraContainer = app.querySelector('#era-container');
  if (!eraDiv || !eraContainer) return;
  const profile = state.socialHistory?.[select.dataset.platform];
  eraContainer.innerHTML = year ? renderEraQuestions(year, year === profile?.joinYear ? profile.eras : []) : '';
  eraDiv.hidden = !year;
}

// Simple mode or Advanced mode: the same as the switch in the top bar, so it can change any time.
function modeChoice() {
  return `<div class="mode-choice" data-mode-choice>
      <button type="button" class="btn-primary mode-pick" data-action="begin-game" data-level="simplest">Simple mode</button>
      <button type="button" class="btn-secondary mode-pick" data-action="begin-game" data-level="full">Advanced mode</button>
      <label class="voice-pick"><input type="checkbox" data-voice-choice> Read Simple mode aloud</label>
    </div>`;
}

function renderWelcome() {
  return `
  <div class="scanlines" style="min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 32px 24px;">
    <img class="guide-mascot" src="assets/characters/scout_0.png" alt="" width="100" height="100">
    <div class="welcome-logo" style="font-family: var(--font-logo);">RECLAIM CITY</div>
    <p class="guide-intro">Let’s make your accounts safer.</p>
    ${modeChoice()}
    <details class="guide-note"><summary>More</summary>
    <a href="${STUDIO_URL}welcome" target="_blank" rel="noopener" data-studio-link="welcome" style="font-family: var(--font-mono); font-size: 11px; color: var(--text-dim); margin-top: 40px; letter-spacing: 2px; text-decoration: none;">A FOLKFORK STUDIOS GAME &middot; MORE FREE GAMES&nbsp;&#8599;</a>
    <button type="button" data-bug-report style="font-family: var(--font-mono); font-size: 11px; color: var(--text-dim); margin-top: 16px; letter-spacing: 2px; background: none; border: 0; min-height: 44px; padding: 8px 12px; cursor: pointer;">🐞 REPORT A BUG</button></details>
  </div>`;
}

// The building screen only counts as visited when it drew an actual interior.
const hasInteriorScreen = (route) => route.screen === 'building' && hasInterior(route.params.id) && state.accounts?.[route.params.id]?.enabled;

// The switch is on: read this screen's lines (the top bar's Read it to me says which), once.
// A screen without them (the map, a district) stops Scout. Before any tap since the page
// loaded, a phone won't play sound: the first tap starts it (below).
function autoRead() {
  if (!readAloudOn(state)) return;
  const el = app.querySelector('[data-read-tools] [data-say-lines]');
  if (!el) {
    if (lastSaid !== null) { stopSpeaking(); lastSaid = null; }
    return;
  }
  if (!audioUnlocked()) return;
  const key = el.dataset.sayLines;
  if (key === lastSaid) return;
  lastSaid = key;
  let lines = null;
  try { lines = JSON.parse(key); } catch { lines = null; }
  if (Array.isArray(lines) && lines.length) sayNow(lines);
  // The next steps' lines, into the buffer while this screen is read.
  let upcoming = null;
  try { upcoming = JSON.parse(el.dataset.sayNext || 'null'); } catch { upcoming = null; }
  if (Array.isArray(upcoming) && upcoming.length) setTimeout(() => prefetch(upcoming), 0);
}

// Simple mode says the trade's words in plain ones, on every screen (utils/phone.js plainScreen).
const simpleWords = (html) => (readLevel(state) === 'simplest' ? plainScreen(html) : html);

function render(route, cause = RENDER_CAUSE.REFRESH) {
  // A browser that won't keep the save says so: in full on the start page, a slim bar elsewhere.
  // A shared song works before anything is saved (screens/song.js); every other screen waits for
  // the welcome screen's choice.
  const landing = route.screen === 'song';
  syncBrowserWarning({ start: !started && !landing, simple: readLevel(state) === 'simplest', compact: route.screen === 'briefing' });
  if (!started && !landing) {
    app.innerHTML = simpleWords(renderWelcome());
    return;
  }
  if (shouldAutoLoad(route.screen, collectiveView.status)) loadCollective();
  if (shouldAutoLoad(route.screen, collectiveView.status, ['ghost', 'ghost-done', 'ghost-early'])) loadCollective();
  // Your City needs the published file's date to tell a pending deletion from one that went through.
  if ((getGhostInfo()?.early || getOptedOutAt()) && shouldAutoLoad(route.screen, collectiveView.status, ['stats'])) loadCollective();
  // The ghost screen's count and the sky's quiz start from a guess, only for players who haven't turned sharing off or gone ghost.
  if (shouldAutoWhoami(route.screen, whoamiView.status, { allowed: guessAllowed(), homeKnown: homeOf(state) !== null })) loadWhoami();
  // A screen visit is what a pageview counts: arriving, not a re-draw.
  if (tracksPageview(cause)) startScreenVisit(route);
  try {
    // The saints gallery's back link: the building it was opened from. Kept
    // in memory only, never in the URL (pageviews read the URL).
    if (route.screen !== 'briefing' || route.params?.id !== briefingPeek) briefingPeek = null;
    // A leak page's back link: the screen its badge was on (like the saints gallery's, below).
    leakFrom = leakOrigin(route, lastRoute, leakFrom);
    if (route.screen !== 'garage') garageAsk = null;
    if (route.screen !== 'timeline') timelineUi = {};
    // The phishing set's result is shown once: leaving it, the quiz goes on to practice mode.
    if (lastRoute?.screen === 'phishing' && route.screen !== 'phishing' && state.phishingQuiz && showsCuratedResult(state.phishingQuiz)) {
      keepPracticing(state);
      setState(state);
    }
    if (route.screen === 'song' && lastRoute && lastRoute.screen !== 'song') songBack = lastHash;
    else if (route.screen !== 'song') songBack = null;
    lastHash = location.hash;
    saintsFrom = saintsOrigin(route, lastRoute, saintsFrom);
    if (route.screen !== 'bank-notes') bankForm = {};
    lastRoute = route;
    const screen = screens[route.screen] || screens.city;
    const renderFn = (params) => simpleWords(screen(params));
    if (tracksPageview(cause)) noteVisit(route);
    // The seal animation and Scout's line are in this render; remember they were seen
    // so a later re-render (a device add) does not replay them.
    const watched = hasInteriorScreen(route) ? newlySealed(state, route.params.id) : null;
    // The map re-draws on every zoom and tap: no screen fade on those (it flashes the sky).
    app.classList.toggle('map-refresh', route.screen === 'broker-map' && !tracksPageview(cause));
    // Arriving at a screen: its one bright button pulses once (style.css), not on every re-draw.
    app.classList.toggle('is-arriving', tracksPageview(cause));
    // A re-draw (an action, data arriving) keeps each slide deck on its slide; arriving starts at slide 1.
    const decksBefore = tracksPageview(cause) ? null : deckPositions(app);
    // So does every fold the player opened (a saint's story, a full slip, an entry).
    const foldsBefore = tracksPageview(cause) ? null : openFolds(app);
    app.innerHTML = renderFn(route.params);
    if (route.screen === 'broker-map') afterBrokerMapRender(renderFn, route.params);
    restoreFolds(app, foldsBefore);
    // Arriving forgets the folds the player set by hand on the last screen.
    if (tracksPageview(cause)) handFolds = new Map();
    applyOpenDesktop(app, isDesktopWide(), handFolds);
    // A district's Next up stays only when the list's own bright button is off the first screen.
    if (route.screen === 'district') settleNextUp(app, window.innerHeight);
    // The share card is drawn as the milestone opens, not left an empty frame until SHARE CARD.
    if (route.screen === 'milestone') drawMilestonePreview(route.params.districtId);
    if (route.screen === 'together') loadCardFonts();
    initDecks(app, decksBefore);
    syncNowPlaying(route);
    // The Big Check's line is drawn once the data is in; then it's seen.
    if (route.screen === 'big-check' && bigCheckScout && brokerDataStatus() === 'ready') {
      const seen = markScoutSeen(state, 'bigCheck');
      if (seen !== state) setState(seen);
    }
    // The briefing's INTEL entry was on screen: the next briefing in the district shows the next one.
    if (route.screen === 'briefing' && markLoreShown(state, route.params.id)) setState(state);
    if (watched) {
      const seen = markSealedSeen(state, route.params.id, watched ?? []);
      if (seen !== state) setState(seen);
    }
    if (tracksPageview(cause)) trackPageview(pageviewUrl(route, location.href), route.screen);
    // Landing after SUBMIT REPORT: start at Scout's reaction, not the debrief's scroll position.
    if (tracksPageview(cause) && route.screen === 'district' && landingReaction?.landed) app.querySelector('[data-scout-reaction]')?.scrollIntoView({ block: 'start' });
    syncGuide(app);
    if (route.screen === 'city') {
      state.lastCityVisit = new Date().toISOString();
      setState(state);
    }
    autoRead();
  } catch (error) {
    captureError(error, errorContext(route));
    app.innerHTML = `<div style="padding: 40px; text-align: center;">
      <h2 style="color: var(--magenta);">Something broke</h2>
      <p>The error has been reported. <a href="#/city">Return to city</a></p>
    </div>`;
  }
}

// Arriving on a district (a new one, not a tab of the same one): remember the visit, and whether it was
// the first. Arriving on a milestone: it has been seen (a finished tab's Next up stops pointing there).
function noteVisit(route) {
  const id = route.params?.id;
  if (route.screen === 'district' && id && districtVisit?.id !== id) {
    districtVisit = { id, first: !districtVisited(state, id) };
    if (!state.districtVisits?.[id]) setState({ ...state, districtVisits: { ...state.districtVisits, [id]: true } });
  } else if (route.screen !== 'district') {
    districtVisit = null;
  }
  const done = route.params?.districtId;
  if (route.screen === 'milestone' && done && DISTRICTS.some((d) => d.id === done) && !state.seenMilestones?.[done]) {
    setState({ ...state, seenMilestones: { ...state.seenMilestones, [done]: true } });
  }
}

// Re-draw the current screen (data arrived, an action changed state). Not a
// pageview unless the caller says this is the player arriving on the screen.
// A new screen visit: Scout's feelings may play again, and the map remembers
// when the player last saw it.
function startScreenVisit(route) {
  newScreenVisit();
  leavingBriefing = false;
  if (twoFactorHugShown) {
    twoFactorHugShown = false;
    setState(markTwoFactorHugSeen(state));
  }
  if (route.screen === 'city') cityArrival = { before: state.lastCityVisit || null };
  // Leaving the map (or the game opening elsewhere) ends the welcome-back note.
  if (route.screen !== 'city' || welcomeBackShown) welcomeBack = null;
  if (route.screen === 'city' && welcomeBack) welcomeBackShown = true;
  // Each visit to the map opens fresh: zoomed in on the player's stars, nothing selected.
  if (route.screen === 'government') { govSelected = null; govFocus = null; govReturn = null; }
  if (route.screen === 'broker-map') {
    selectedId = null;
    cardReturn = null;
    view = null;
    newlyLit = [];
    editingResidency = false;
    mapListOpen = false;
    selectedRung = null;
    ladderOpen = false;
    selectedSat = null;
    mapFirstVisit = false;
    mapScoutDismissed = false;
    mapScout = null;
    mapScoutPending = [];
    cardScout = null;
    mapVisitPending = true;
  }
  if (route.screen === 'big-check') bigCheckScout = bigCheckScoutLine(state);
  if (landingReaction) {
    const arriving = !landingReaction.landed && route.screen === 'district' && route.params.id === landingReaction.districtId;
    landingReaction = arriving ? { ...landingReaction, landed: true } : null;
  }
  if (surveyRest && !(route.screen === 'district' && route.params.id === surveyRest)) surveyRest = null;
  if (justFiled) justFiled = route.screen === 'next' ? { ...justFiled, landed: true } : justFiled.landed ? null : justFiled;
  if (route.screen === 'debrief' && twoFactorHugDue(state, route.params.id)) twoFactorHugShown = true;
}

// Scout cheers the player off (goDoIt on the briefing), then the game moves on.
function cheerThenGo(hash) {
  // A phone shows the Scout slide's sprite, a desktop the sidebar's: cheer with the one on
  // screen. A Scout slide scrolled out of its deck is not on screen: then go straight on.
  const slots = [...app.querySelectorAll('[data-scout="briefing"]')];
  const slot = slots.find((el) => rectOnScreen(el.getBoundingClientRect?.(), window.innerWidth, window.innerHeight));
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (!slot || still) return navigate(hash);
  leavingBriefing = true;
  slot.outerHTML = briefingScout('goDoIt');
  setTimeout(() => {
    if (leavingBriefing) navigate(hash);
  }, feelingDuration('goDoIt') + 150);
}

// The map fills the viewport height below its header on a phone (Liz: "too tiny"), and stays
// about square on a wide screen. Measured after the draw; a changed size draws once more, in the
// same task, so nothing paints in between. Then this visit's bloom is marked seen.
function afterBrokerMapRender(renderFn, params) {
  const stage = app.querySelector('.map-stage');
  if (!stage) return;
  const w = stage.clientWidth;
  const top = stage.getBoundingClientRect().top + window.scrollY;
  const fill = window.innerHeight - top - 8;
  // Simple on a phone: a short banner (about 220px), with the next opt-out under it.
  const banner = readLevel(state) === 'simplest' && window.innerWidth < 900;
  const h = banner ? 220 : Math.round(Math.max(320, window.innerWidth >= 900 ? Math.min(fill, w) : fill));
  if (w > 0 && (!mapStage || Math.abs(mapStage.w - w) > 1 || Math.abs(mapStage.h - h) > 1)) {
    mapStage = { w, h };
    if (view) view = withRatio(view, h / w);
    app.innerHTML = renderFn(params);
  }
  sizeSheet();
  if (mapVisitPending && brokerDataStatus() === 'ready') {
    const data = brokerData();
    let seen = markMapSeen(state, litIds(brokerLighting(data.map, state, localDay())));
    // This draw showed the visit's one-time line (if any): it never shows on a later visit.
    // The other lines this visit triggered wait for a later visit.
    seen = markScoutPending(seen, mapScoutPending);
    if (mapScout) seen = markScoutSeen(seen, mapScout.key);
    setState(seen);
    mapVisitPending = false;
    newlyLit = [];
  }
}

// A tap on the sky selects the nearest star within a 44px target (24 css px) and opens its card.
// A miss closes an open card; with no card open, a miss at the widest view zooms in on that point.
// The layout without the 12 agencies' old star positions (they're drawn as satellites), indices kept.
let skyLayoutCache = null;
function skyLayout(layout) {
  if (skyLayoutCache?.from !== layout) skyLayoutCache = { from: layout, value: { ...layout, stars: layout.stars.map((s) => (SATELLITE_IDS.has(s?.[0]) ? null : s)) } };
  return skyLayoutCache.value;
}

// The satellite under a tap (map units; u = map units per CSS px, as the drawing scales them), or null.
function satelliteAt(x, y, maxDist, u) {
  let best = null;
  let bestD = maxDist * maxDist;
  for (const s of satelliteBand(1000, u)) {
    const d = (s.x - x) ** 2 + (s.y + 4 * u - y) ** 2;
    if (d <= bestD) { best = s.index; bestD = d; }
  }
  return best;
}

function openSat(index, returnTo) {
  selectedSat = index;
  selectedId = null;
  selectedRung = null;
  ladderOpen = false;
  mapScoutDismissed = true;
  cardReturn = returnTo;
  renderCurrentRoute();
  focusCard();
}

function tapSky(svg, clientX, clientY) {
  const data = brokerData();
  const ctm = svg.getScreenCTM?.();
  if (!data || !ctm || !ctm.a) return;
  const p = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
  // Whichever is nearer, a satellite or a drawn star (the band sits just above the field's top stars).
  const reach = (HIT_PX + 2) / ctm.a;
  const sat = satelliteAt(p.x, p.y, reach, 1 / ctm.a);
  const id = nearestStarId(skyLayout(data.layout), p.x, p.y, reach);
  if (sat !== null) {
    const s = satelliteBand(1000, 1 / ctm.a)[sat];
    const st = id ? data.layout.stars.find((x) => x?.[0] === id) : null;
    const satD = (s.x - p.x) ** 2 + (s.y + 4 / ctm.a - p.y) ** 2;
    if (!st || satD < (st[1] - p.x) ** 2 + (st[2] - p.y) ** 2) {
      openSat(sat, '.map-stage');
      return;
    }
  }
  if (id) {
    openCard(id, selectedId ? cardReturn : '.map-stage');
    return;
  }
  if (selectedId || selectedSat !== null) {
    closeCard();
    return;
  }
  const v = mapViewNow(data);
  if (isWidest(v)) {
    view = zoomView(v, 'in', p.x, p.y, VIEW_BOUNDS);
    renderCurrentRoute();
  }
}

// The star card. On a phone (<900px) it is a bottom sheet over the map (CSS: fixed, at most 60%
// of the screen, scrolls inside); from 900px it sits beside the map. Opening never scrolls the
// page: focus moves into the card, and on a phone the sky pans so the star shows above the sheet.
// Closing returns focus to whatever opened it (the stage, a zoom button or a list item).
let cardReturn = null;
const isPhone = () => !window.matchMedia?.('(min-width: 900px)').matches;

function openCard(id, returnTo) {
  selectedId = id;
  // One sheet at a time: a star's card replaces the ladder or a satellite's card.
  selectedRung = null;
  ladderOpen = false;
  selectedSat = null;
  // Tapping a star is what Scout's first-visit note asks for; the note then gives the sky back.
  mapScoutDismissed = true;
  cardReturn = returnTo;
  // The first no-opt-out card carries Scout's line (in the card's flow); seen once it's drawn.
  const data = brokerData();
  const line = data ? cardScoutLine(state, brokerLighting(data.map, state, localDay()), id) : null;
  if (line) cardScout = { id, line };
  else if (cardScout?.id !== id) cardScout = null;
  renderCurrentRoute();
  if (line) setState(markScoutSeen(state, 'noOptOut'));
  keepSelectedInView();
  focusCard();
}

function closeCard() {
  const back = cardReturn;
  selectedId = null;
  selectedSat = null;
  cardReturn = null;
  cardScout = null;
  cardFocusPending = false;
  renderCurrentRoute();
  const el = (back && app.querySelector(back)) || app.querySelector('.map-stage');
  el?.focus({ preventScroll: true });
}

function keepSelectedInView() {
  if (!isPhone() || !selectedId) return;
  const data = brokerData();
  const svg = stageSvg();
  const card = app.querySelector('.star-card');
  const s = data?.layout?.stars?.find((x) => x?.[0] === selectedId);
  if (!s || !card || !svg) return;
  const r = svg.getBoundingClientRect();
  const visTop = Math.max(0, r.top);
  const visBottom = Math.min(r.bottom, card.getBoundingClientRect().top);
  let v = mapViewNow(data);
  // Screen point of the star for a view drawn in the same box (meet, same ratio).
  const onScreen = (w) => {
    const k = r.width / w.w;
    return { x: r.left + (s[1] - w.x) * k, y: r.top + (s[2] - w.y) * k };
  };
  let next = keepStarInView(v, r, onScreen(v), visTop, visBottom, VIEW_BOUNDS);
  if (!next) return;
  // The whole sky in view can't pan (it is centred on the map): step in on the star, then pan.
  const p0 = onScreen(next);
  if (p0.y > visBottom - 24 || p0.y < visTop + 24) {
    v = zoomView(v, 'in', s[1], s[2], VIEW_BOUNDS);
    next = keepStarInView(v, r, onScreen(v), visTop, visBottom, VIEW_BOUNDS) ?? v;
  }
  view = next;
  renderCurrentRoute();
}

// On a phone the sheet takes at most 60% of the map's visible height (and of the screen), so the
// sky above it always shows the selected star.
function sizeSheet() {
  const card = app.querySelector('.star-card');
  const stage = app.querySelector('.map-stage');
  if (!card || !stage) return;
  if (!isPhone()) { card.style.maxHeight = ''; return; }
  const r = stage.getBoundingClientRect();
  const visible = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
  card.style.maxHeight = `${Math.round(Math.max(200, Math.min(window.innerHeight * 0.6, visible * 0.6)))}px`;
}

// Focus moves to the card. A touch tap's compatibility mouse events land after pointerup and would
// blur it, so it is focused again when the tap's click is swallowed.
let cardFocusPending = false;
function focusCard() {
  cardFocusPending = true;
  app.querySelector('.star-card')?.focus({ preventScroll: true });
}

// Swipe the sheet's grab handle down to close it (phones).
let sheetDrag = null;
function sheetPointerDown(e) {
  const grab = e.target.closest?.('.star-card-grab');
  if (!grab || !app.contains(grab)) return;
  sheetDrag = { id: e.pointerId, y0: e.clientY, dy: 0 };
  try { grab.setPointerCapture(e.pointerId); } catch { /* the pointer may already be gone */ }
}
function sheetPointerMove(e) {
  if (!sheetDrag || e.pointerId !== sheetDrag.id) return;
  e.preventDefault();
  sheetDrag.dy = Math.max(0, e.clientY - sheetDrag.y0);
  const card = app.querySelector('.star-card');
  if (card) card.style.transform = `translateY(${sheetDrag.dy}px)`;
}
function sheetPointerUp(e) {
  if (!sheetDrag || e.pointerId !== sheetDrag.id) return;
  const { dy } = sheetDrag;
  sheetDrag = null;
  if (e.type === 'pointerup' && dy > SHEET_CLOSE_PX) {
    swallowClickUntil = performance.now() + 400;
    closeCard();
  } else {
    const card = app.querySelector('.star-card');
    if (card) card.style.transform = '';
  }
}
const SHEET_CLOSE_PX = 60;

// Pinch-zoom and pan on the map stage (Liz: "I can't zoom"), with Pointer Events: up to two
// pointers. The stage has touch-action: none, so the page neither scrolls nor zooms on it; the
// rest of the page scrolls as usual. A drag writes the viewBox directly (no re-render); when the
// gesture ends the map re-draws once so labels and hit targets fit the new view. A press that
// stays within TAP_MAX_PX for under TAP_MAX_MS is a tap and selects; a drag never selects.
// Memory only: nothing here calls navigate, track or history.
let gesture = null;
// The click a handled press makes is swallowed (in the capture phase), so that a tap that
// scrolls the card under the finger never also clicks a link on it.
let swallowClickUntil = 0;
let wheelTimer = null;

const stageSvg = () => app.querySelector('.map-stage svg.constellation');
const pt = (e) => ({ x: e.clientX, y: e.clientY });

function drawViewBox(v) {
  const svg = stageSvg();
  if (svg) svg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h ?? v.w}`);
}

function mapPointerDown(e) {
  const stage = e.target.closest?.('.map-stage');
  if (!stage || !app.contains(stage) || e.target.closest('.constellation-controls, .constellation-scout')) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const data = brokerData();
  if (!data || !stageSvg()) return;
  if (!gesture) {
    gesture = { pointers: new Map(), start: { ...pt(e), t: e.timeStamp }, maxMoved: 0, multi: false, dragging: false, view: mapViewNow(data) };
  } else if (gesture.pointers.size >= 2) return;
  gesture.pointers.set(e.pointerId, pt(e));
  if (gesture.pointers.size > 1) gesture.multi = true;
  try { stage.setPointerCapture(e.pointerId); } catch { /* the pointer may already be gone */ }
}

function mapPointerMove(e) {
  if (!gesture || !gesture.pointers.has(e.pointerId)) return;
  const svg = stageSvg();
  if (!svg) return;
  e.preventDefault();
  const rect = svg.getBoundingClientRect();
  const prev = gesture.pointers.get(e.pointerId);
  const next = pt(e);
  if (gesture.pointers.size === 2) {
    const [ida, idb] = [...gesture.pointers.keys()];
    const before = [gesture.pointers.get(ida), gesture.pointers.get(idb)];
    gesture.pointers.set(e.pointerId, next);
    const after = [gesture.pointers.get(ida), gesture.pointers.get(idb)];
    gesture.view = pinchView(gesture.view, rect, before, after, VIEW_BOUNDS);
    gesture.dragging = true;
  } else {
    gesture.pointers.set(e.pointerId, next);
    if (!gesture.multi) gesture.maxMoved = Math.max(gesture.maxMoved, Math.hypot(next.x - gesture.start.x, next.y - gesture.start.y));
    if (!gesture.dragging && (gesture.multi || gesture.maxMoved >= TAP_MAX_PX)) {
      // Past the tap slop: the map catches up with the whole move so far.
      gesture.dragging = true;
      const from = gesture.multi ? prev : gesture.start;
      gesture.view = panView(gesture.view, rect, next.x - from.x, next.y - from.y, VIEW_BOUNDS);
    } else if (gesture.dragging) {
      gesture.view = panView(gesture.view, rect, next.x - prev.x, next.y - prev.y, VIEW_BOUNDS);
    }
  }
  if (gesture.dragging) {
    view = gesture.view;
    drawViewBox(view);
    app.querySelector('.map-stage')?.classList.add('is-dragging');
  }
}

function mapPointerUp(e) {
  if (!gesture || !gesture.pointers.has(e.pointerId)) return;
  gesture.pointers.delete(e.pointerId);
  if (gesture.pointers.size > 0) return; // one finger of a pinch lifted: the other pans on
  const g = gesture;
  gesture = null;
  swallowClickUntil = performance.now() + 400; // the click that follows this press is handled here
  const tap = e.type === 'pointerup' && !g.multi && isTap(g.start, { ...pt(e), t: e.timeStamp }, g.maxMoved);
  const svg = stageSvg();
  if (tap && svg) tapSky(svg, e.clientX, e.clientY);
  else if (g.dragging) renderCurrentRoute();
}

// Ctrl/cmd + wheel over the stage zooms about the pointer (a trackpad pinch arrives as a ctrl+wheel
// with small deltas). A plain wheel scrolls the page as usual; the +/- buttons are always there.
function mapWheel(e) {
  const stage = e.target.closest?.('.map-stage');
  if (!stage || !app.contains(stage)) return;
  const svg = stageSvg();
  const data = brokerData();
  if (!svg || !data || !wheelZooms(e)) return;
  e.preventDefault();
  const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
  const dy = e.deltaY * unit * (e.ctrlKey ? 4 : 1);
  view = wheelView(mapViewNow(data), svg.getBoundingClientRect(), dy, e.clientX, e.clientY, VIEW_BOUNDS);
  drawViewBox(view);
  clearTimeout(wheelTimer);
  wheelTimer = setTimeout(() => {
    if (parseRoute(location.hash).screen === 'broker-map') renderCurrentRoute();
  }, 180);
}

function mapViewNow(data) {
  if (view) return view;
  const ratio = mapStage ? mapStage.h / mapStage.w : 1;
  return initialView(data.map, data.layout, brokerLighting(data.map, state, localDay()), ratio);
}

// Map controls: in-memory only. No track(), no navigate(), nothing in the URL.
function mapAction(action, el) {
  const data = brokerData();
  if (action === 'map-zoom') {
    if (!data) return;
    const dir = el.dataset.dir;
    if (dir === 'reset') view = initialView(data.map, data.layout, brokerLighting(data.map, state, localDay()), mapStage ? mapStage.h / mapStage.w : 1);
    else {
      // About the selected star, else the lit bunch, else the centre: the player's stars stay in frame.
      const v = mapViewNow(data);
      const at = zoomAnchor(v, data.layout, brokerLighting(data.map, state, localDay()), selectedId);
      view = zoomViewBox(v, dir === 'in' ? 2 : 0.5, at?.x, at?.y, VIEW_BOUNDS);
    }
    renderCurrentRoute();
    app.querySelector(`[data-action="map-zoom"][data-dir="${dir === 'out' ? 'out' : dir === 'in' ? 'in' : 'reset'}"]`)?.focus();
  } else if (action === 'select-star') {
    const index = Number(el.dataset.star);
    const s = data?.layout?.stars?.[index];
    if (!s) return;
    const v = mapViewNow(data);
    const h = v.h ?? v.w;
    view = zoomViewBox({ ...v, x: s[1] - v.w / 2, y: s[2] - h / 2 }, 1, s[1], s[2], VIEW_BOUNDS);
    // Focus moves into the card (on a phone, the sheet) and comes back to this row on close.
    openCard(s[0], `[data-action="select-star"][data-star="${index}"]`);
  } else if (action === 'close-star') {
    closeCard();
  } else if (action === 'dismiss-scout') {
    mapScoutDismissed = true;
    renderCurrentRoute();
    app.querySelector('.map-stage')?.focus({ preventScroll: true });
  } else if (action === 'map-list') {
    mapListOpen = !mapListOpen;
    renderCurrentRoute();
    app.querySelector('[data-action="map-list"]')?.focus();
  } else if (QUIZ_ACTIONS.has(action)) {
    quizAction(action, el);
  } else if (LADDER_ACTIONS.has(action)) {
    ladderAction(action, el, data);
  } else if (action === 'select-sat') {
    const index = Number(el.dataset.sat);
    if (Number.isInteger(index) && satelliteBand()[index]) openSat(index, `[data-action="select-sat"][data-sat="${index}"]`);
  } else if (action === 'close-sat') {
    const back = cardReturn;
    selectedSat = null;
    cardReturn = null;
    renderCurrentRoute();
    ((back && app.querySelector(back)) || app.querySelector('.map-stage'))?.focus({ preventScroll: true });
  } else if (action === 'map-sats') {
    view = satelliteView(mapStage ? mapStage.h / mapStage.w : 1);
    renderCurrentRoute();
    app.querySelector('[data-action="map-sats"]')?.focus();
  }
}

// A Big Check tick, on the Big Check or on a star's card. Saved in the game only: no track(), no
// navigate(), nothing in the URL. The Big Check isn't re-drawn (its scroll and open groups stay);
// its group count changes in place. The map re-draws (a REFRESH), so the star lights.
function bigCheckChange(e) {
  const box = e.target;
  if (!(box instanceof HTMLInputElement) || box.type !== 'checkbox' || !box.matches('[data-big-check]')) return;
  const id = box.dataset.bigCheck;
  setState(setBigCheck(state, id, box.checked, localDay()));
  const screen = parseRoute(location.hash).screen;
  if (screen === 'big-check') {
    // Recounted from the boxes: only rows without a mission count (a stale mission-row tick doesn't).
    const details = box.closest('details');
    const count = details?.querySelector('[data-big-check-count]');
    const ticked = details?.querySelectorAll('.big-check-row:not(.big-check-row-mission) [data-big-check]:checked').length ?? 0;
    if (count) count.textContent = String(ticked);
    // Its bar fills from where it was to where it is now.
    const bar = details?.querySelector('summary .fill-bar');
    if (bar) {
      const total = Number(bar.getAttribute('aria-valuemax')) || 0;
      const pct = total ? `${Math.round((ticked / total) * 1000) / 10}%` : '0%';
      bar.style.setProperty('--from', bar.style.getPropertyValue('--to') || '0%');
      bar.style.setProperty('--to', pct);
      bar.setAttribute('aria-valuenow', String(ticked));
      bar.classList.toggle('is-full', total > 0 && ticked >= total);
      bar.classList.toggle('is-empty', ticked <= 0);
      bar.classList.toggle('has-some', ticked > 0 && ticked < total);
    }
    // The title turns lime with the first tick, neutral again with none.
    app.querySelector('.big-check-head')?.classList.toggle('big-check-head--none', !app.querySelector('.big-check [data-big-check]:checked'));
  } else if (screen === 'broker-map') {
    // The re-draw builds a new card: keep the sheet where it was, so the tapped box stays in view.
    const scrollTop = app.querySelector('.star-card')?.scrollTop ?? 0;
    renderCurrentRoute();
    const card = app.querySelector('.star-card');
    if (card) card.scrollTop = scrollTop;
    card?.querySelector(`[data-big-check="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
  }
}

// The Big Check's filter hides rows in place (nothing is re-drawn, nothing leaves the page). While
// it holds a query, groups with a match open; clearing it puts each group back as it was. The work
// runs in an animation frame, one pending at a time, so fast typing over ~950 rows lays out once
// per frame; the frame reads the input's value then, so the last keystroke always wins.
let filterFrame = 0;
function bigCheckFilter(e) {
  const input = e.target;
  if (!(input instanceof HTMLInputElement) || !input.matches('[data-big-check-filter]')) return;
  if (filterFrame) return;
  filterFrame = requestAnimationFrame(() => {
    filterFrame = 0;
    if (input.isConnected) applyBigCheckFilter(input);
  });
}

function applyBigCheckFilter(input) {
  const screen = input.closest('.big-check');
  if (!screen) return;
  const query = input.value;
  const active = query.trim() !== '';
  let any = false;
  for (const details of screen.querySelectorAll('details')) {
    let shown = 0;
    for (const row of details.querySelectorAll('.big-check-row')) {
      const hit = nameMatches(row.querySelector('.big-check-name')?.textContent, query);
      row.hidden = !hit;
      if (hit) shown += 1;
    }
    details.hidden = shown === 0;
    if (active) {
      if (details.dataset.wasOpen === undefined) details.dataset.wasOpen = details.open ? '1' : '';
      details.open = shown > 0;
    } else if (details.dataset.wasOpen !== undefined) {
      details.open = details.dataset.wasOpen === '1';
      delete details.dataset.wasOpen;
    }
    if (shown) any = true;
  }
  const empty = screen.querySelector('.big-check-empty');
  if (empty) empty.hidden = any;
}

// The location quiz: saved in the game only (setHome). No track(), nothing in the URL.
const QUIZ_ACTIONS = new Set(['quiz-yes', 'quiz-pick', 'quiz-outside', 'quiz-unsaid', 'quiz-guess', 'change-home']);
function quizAction(action, el) {
  let value = null;
  if (action === 'quiz-yes') value = el.dataset.value;
  else if (action === 'quiz-pick') value = el.closest('.residency')?.querySelector('.residency-select')?.value || null;
  else if (action === 'quiz-outside') value = 'outside-us';
  else if (action === 'quiz-unsaid') value = 'unsaid';
  if (action === 'quiz-guess') {
    loadWhoami();
    return;
  }
  if (action === 'change-home') {
    editingResidency = true;
    // The quiz is drawn in the side panel, where an open card would hide it: close the card.
    selectedId = null;
    selectedSat = null;
    cardScout = null;
    cardReturn = null;
    // The quiz moves to the top of the ladder: on a phone, pull the sheet up to show it.
    ladderOpen = true;
    selectedRung = null;
    renderCurrentRoute();
    app.querySelector('.residency-select')?.focus();
    return;
  }
  if (!value) {
    app.querySelector('.residency-select')?.focus();
    return;
  }
  setState(setHome(state, value));
  editingResidency = false;
  renderCurrentRoute();
  app.querySelector('[data-action="change-home"]')?.focus();
}

// The sky ladder: selecting a rung previews its stars (the camera fits them). Memory only, except
// I DID THIS on OptOutPrescreen, which saves the day in the game. No track(), nothing in the URL.
const LADDER_ACTIONS = new Set(['select-rung', 'close-rung', 'ladder-toggle', 'prescreen-did', 'prescreen-undo']);
function ladderAction(action, el, data) {
  if (action === 'select-rung') {
    const index = Number(el.dataset.rung);
    const rungs = data ? ladder(data.map, state, brokerLighting(data.map, state, localDay())) : [];
    if (!rungs[index]) return;
    selectedRung = index;
    selectedId = null;
    cardReturn = `[data-action="select-rung"][data-rung="${index}"]`;
    view = fitView(data.layout, rungs[index].starIds, mapStage ? mapStage.h / mapStage.w : 1);
    renderCurrentRoute();
    // On a phone the sheet covers the bottom of the screen: bring the sky up so the preview shows.
    if (isPhone()) app.querySelector('.map-stage')?.scrollIntoView({ block: 'start' });
    app.querySelector('.sky-rung-card')?.focus({ preventScroll: true });
  } else if (action === 'close-rung') {
    const back = cardReturn;
    selectedRung = null;
    cardReturn = null;
    renderCurrentRoute();
    ((back && app.querySelector(back)) || app.querySelector('.sky-ladder-bar'))?.focus({ preventScroll: true });
  } else if (action === 'ladder-toggle') {
    if (selectedRung !== null) {
      selectedRung = null;
      ladderOpen = true;
    } else ladderOpen = !ladderOpen;
    renderCurrentRoute();
    app.querySelector('.sky-ladder-bar')?.focus({ preventScroll: true });
  } else if (action === 'prescreen-did' || action === 'prescreen-undo') {
    setState(setPrescreen(state, action === 'prescreen-did' ? localDay() : null));
    renderCurrentRoute();
    app.querySelector('[data-action="prescreen-did"],[data-action="prescreen-undo"]')?.focus({ preventScroll: true });
  }
}

// The government map: open or close a node's file. In memory only; no track(), nothing in the URL.
// On a phone the file is a sheet over the map: the page stays where it was, and closing it puts focus
// back on the node that opened it.
function govAction(action, el) {
  const opening = action === 'gov-select' && el.dataset.node !== govSelected;
  if (opening) {
    govReturn = { node: el.dataset.node, inList: Boolean(el.closest('.gov-list')) };
    if (/^[op]-/.test(el.dataset.node)) govFocus = el.dataset.node;
  }
  govSelected = opening ? el.dataset.node : null;
  const phone = window.matchMedia?.('(max-width: 700px)').matches;
  const y = window.scrollY;
  renderCurrentRoute();
  if (phone) window.scrollTo?.(0, y);
  if (govSelected) { app.querySelector('.gov-file')?.focus({ preventScroll: Boolean(phone) }); return; }
  const back = govReturn;
  govReturn = null;
  if (!back) return;
  const sel = `[data-node="${CSS.escape(back.node)}"]`;
  const target = back.inList ? app.querySelector(`.gov-list ${sel}`) : app.querySelector(`.gov-map ${phone ? '.narrow' : '.wide'} ${sel}`) || app.querySelector(`.gov-list ${sel}`);
  target?.focus({ preventScroll: Boolean(phone) });
}

const MAP_ACTIONS = new Set(['map-zoom', 'select-star', 'close-star', 'map-list', 'dismiss-scout', 'select-sat', 'close-sat', 'map-sats', ...QUIZ_ACTIONS, ...LADDER_ACTIONS]);

function renderCurrentRoute(cause = RENDER_CAUSE.REFRESH) {
  render(parseRoute(location.hash), cause);
}

function setState(next) {
  state = next;
  try {
    saveState(state);
  } catch (error) {
    captureStorageWriteError(error, { screen: 'saveState' });
  }
}

function submitDebrief(missionId) {
  const mission = findMission(state, missionId);
  if (!mission) return navigate('#/city');

  // Nothing is filed until every question on screen is answered: say so, and go to the first one
  // left (Liz 2026-10-31: a silent SUBMIT read as a broken button).
  const filed = fileDebrief(state, mission, readAnswers(app, mission));
  if (!filed) {
    const msg = app.querySelector('[data-debrief-msg]');
    if (msg) msg.hidden = false;
    const open = [...app.querySelectorAll('[data-question]')].find((g) => !g.hidden
      && !g.querySelector('input:checked') && !g.querySelector('input[type="number"]')?.value);
    // Simple's report cards: go to that question's card.
    if (open && app.querySelector('[data-debrief][data-cards]')) {
      open.removeAttribute('data-told');
      showDebriefCard(app, open);
      return autoRead();
    }
    open?.scrollIntoView({ block: 'center' });
    open?.querySelector('input')?.focus({ preventScroll: true });
    return;
  }
  // The "which did you file?" ticks stay in this browser: no track(), no event.
  const ticks = [...app.querySelectorAll('[data-broker-checklist] input[name="filed"]:checked')].map((el) => el.value);
  const withTicks = applyChecklistFiling(filed.state, missionId, filed.event?.status, ticks, localDay());
  setState(ensureBurst(streakAfterFiling(noteFirstTwoFactor(withTicks, mission, withTicks.missions[missionId]), filed.event)));
  finishGuide();
  afterMissionRecorded(mission, filed.event);
}

// The report from the step cards' answers (utils/step-report.js), filed like SUBMIT REPORT.
// false: the steps didn't answer all of it, so the report screen asks.
function fileFromSteps(mission) {
  const answers = stepReportAnswers(state, mission);
  const filed = answers && fileDebrief(state, mission, answers);
  if (!filed) return false;
  setState(ensureBurst(streakAfterFiling(noteFirstTwoFactor(filed.state, mission, filed.state.missions[mission.id]), filed.event)));
  finishGuide();
  afterMissionRecorded(mission, filed.event);
  return true;
}

// Re-check: the answers are confirmed again, nothing is reopened or sent.
// No afterMissionRecorded, no track.
function submitRecheck(missionId) {
  const mission = findMission(state, missionId);
  if (!mission) return navigate('#/city');
  // A broker mission's ticked lines get today's date; the rest keep theirs.
  const ticks = [...app.querySelectorAll('[data-broker-checklist] input[name="filed"]:checked')].map((el) => el.value);
  const next = checklistFor(missionId)
    ? recheckWithChecklist(state, mission, readAnswers(app, mission), ticks, localDay())
    : applyRecheck(state, mission, readAnswers(app, mission));
  if (!next) {
    // Unanswered, or an answer that would un-file it: say so, change nothing.
    const msg = app.querySelector('[data-recheck-msg]');
    if (msg) msg.hidden = false;
    const missing = [...app.querySelectorAll('[data-cards] [data-question]')].find(g => !g.hidden
      && !g.querySelector('input:checked') && !g.querySelector('input[type="number"]')?.value);
    if (missing) {
      showDebriefCard(app, missing);
      autoRead();
    }
    return;
  }
  setState(next);
  navigate(hasInterior(mission.accountId) ? `#/building/${mission.accountId}` : `#/district/${missionDistrict(mission)}`);
}

// What the debrief form says now: radio values, pick-all lists, numbers
// (or the option beside a number, like "couldn't check").
function readAnswers(root, mission) {
  const answers = {};
  for (const q of mission.debriefQs) {
    const checked = [...root.querySelectorAll(`input[name="q_${q.id}"]:checked`)].map((el) => el.value);
    if (q.type === 'number') {
      const typed = root.querySelector(`input[type="number"][name="q_${q.id}"]`)?.value;
      if (checked.length) answers[q.id] = checked[0];
      else if (typed !== undefined && typed !== '') answers[q.id] = typed;
    } else if (q.multi) {
      if (checked.length) answers[q.id] = checked;
    } else if (checked.length) answers[q.id] = checked[0];
  }
  return answers;
}

// "GOT IT" on a password reset the player's own recon showed isn't needed.
function markNotNeeded(missionId) {
  const mission = findMission(state, missionId);
  if (!mission) return;
  const next = recordNotNeeded(state, missionId);
  if (next === state) return;
  setState(ensureBurst(updateStreak(next)));
  afterMissionRecorded(mission, { status: 'not-needed' });
}

// Shared tail of filing a mission: progress check-ins, the event, the
// district milestone or back to the district.
// event: what to track ({ status }), or null to send nothing.
const SKIPPED_LINE = "Noted. I've kept this one open. Start it again when you can check it.";

function afterMissionRecorded(mission, event) {
  const missionId = mission.id;
  const record = state.missions[missionId];
  const status = event?.status;
  const districtId = missionDistrict(mission);
  // Already taken back before this filing (a bonus mission in a finished
  // district): no second district-completed, no second milestone.
  const wasComplete = Boolean(state.seenProgress?.[districtId]?.includes(100));
  // Scout's reaction, before this filing's progress check-in is marked seen
  // below; picked once so a re-draw doesn't change the line.
  let reaction = debriefReaction(state, mission);
  // "Couldn't check" / "I'll come back": filed as skipped, the mission stays open. Its step ticks and
  // step answers were left in place, so START opened on "SEND IT TO SCOUT" with the same answers and
  // filed the same skip again, with nothing said (the "send to scout" loop players reported). Start
  // it from step 1 next time, and say what happened.
  if (status === 'skipped') {
    const { [missionId]: _spent, ...rest } = state.stepProgress || {};
    setState({ ...state, stepProgress: rest });
    reaction = { line: SKIPPED_LINE, feeling: 'thinkingA', progressLine: '' };
  }

  // Track progress milestones for Scout check-ins
  if (districtId && isMissionDone(record)) {
    const progress = calcDistrictProgress(state, districtId);
    if (!state.seenProgress) state.seenProgress = {};
    if (!state.seenProgress[districtId]) state.seenProgress[districtId] = [];
    for (const m of [25, 50, 75, 100]) {
      if (progress.percent >= m && !state.seenProgress[districtId].includes(m)) {
        state.seenProgress[districtId].push(m);
      }
    }
    setState(state);
  }

  // "Change the next 3" sends one event, when the whole job is done (not per
  // burst); no counts are ever sent.
  // A custom account's missions send nothing (data/custom-missions.js).
  if (event && !isCustomMission(mission)) track('mission-completed', missionEventData(mission, { ...record, status: event.status }));
  // Never true until push arrives with the app (REMINDERS_DELIVERABLE in utils/notifications.js):
  // asking for permission now would promise reminders the game can't deliver.
  if (status === 'completed' && shouldAskPermission(state)) {
    requestPermission();
  }

  const progress = calcDistrictProgress(state, districtId);
  if (progress.total > 0 && progress.percent === 100 && !wasComplete) {
    track('district-completed', { district: districtId });
    navigate(`#/milestone/${districtId}`);
  } else if (readLevel(state) === 'simplest') {
    // Simple mode: not the district's tabs, but one card saying it was sent and what's next.
    justFiled = { id: missionId, reaction, landed: false };
    if (reaction?.feeling === 'hug') setState(markTwoFactorHugSeen(state));
    navigate('#/next');
  } else {
    const targetTab = mission.phase ? `?tab=${mission.phase}` : '';
    landingReaction = reaction ? { districtId, reaction, landed: false } : null;
    // The first-2FA hug plays on the landing screen, so it counts as seen.
    if (reaction?.feeling === 'hug') setState(markTwoFactorHugSeen(state));
    navigate(`#/district/${districtId}${targetTab}`);
  }
}

function districtCardStats(districtId) {
  const addressesBreached = districtBreachedAddresses(state, districtId);
  const accountsSecured = Object.entries(ACCOUNTS).filter(
    ([id, a]) => a.district === districtId && state.accounts[id]?.enabled,
  ).length;
  return { accountsSecured, addressesBreached, integrityPercent: calcIntegrity(state) };
}

// Turn sharing back on and wait for the analytics script to be able to send.
async function reconnectAnalytics() {
  setAnalyticsOff(false);
  if (typeof window.__rcLoadAnalytics === 'function') window.__rcLoadAnalytics();
  return waitForTracker({ timeoutMs: 3000 });
}

// Call off an early ghost before tonight's run. The ghost flag clears either way.
async function cancelGhost() {
  // The cancel carries the nonce sent with went-ghost-early: only that matches.
  const nonce = getGhostInfo()?.nonce;
  const sent = Boolean(nonce) && (await reconnectAnalytics()) && (await trackNow('ghost-cancelled', { nonce }, { timeoutMs: 1500 }));
  clearGhost();
  // From the finale, go where the ghost state (and any failure) is shown.
  const hash = parseRoute(location.hash).screen === 'ghost-done' ? '#/city-together' : location.hash;
  setNotice(sent ? '' : GHOST_DIALOGUE.cancelFailed, hash);
  if (hash !== location.hash) navigate(hash);
  else renderCurrentRoute();
}

// Sharing back on while an opt-out is still pending: tell tonight's run not to delete.
async function cancelOptOut() {
  const nonce = getOptedOutNonce();
  const sent = Boolean(nonce) && (await reconnectAnalytics()) && (await trackNow('opt-out-cancelled', { nonce }, { timeoutMs: 1500 }));
  if (sent) setOptedOutAt(null);
  else setNotice(GHOST_DIALOGUE.cancelFailed);
}

// Re-send this browser's saved game after tonight's run deleted it.
// Which deletion a restore belongs to: its confirmed-event list is kept
// only while these stay the same (re-review 1).
function restoreStamp() {
  return `optedOut:${getOptedOutAt() || ''}|ghost:${getGhostInfo()?.at || ''}`;
}

async function restoreData() {
  if (restoring) return;
  const kinds = deletedKinds({ ghostInfo: getGhostInfo(), optedOutAt: getOptedOutAt(), collective: collectiveData() });
  if (kinds.length === 0) return;
  restoring = true;
  const wasOff = isAnalyticsOff();
  try {
    if (!(await reconnectAnalytics())) {
      // Nothing was sent: leave sharing as the player had it.
      setAnalyticsOff(wasOff);
      setNotice(RESTORE_DIALOGUE.failed);
      return;
    }
    // Restore's own confirmed sender (reviewer I1): each event is posted and
    // counted only when the analytics server answers ok, one at a time, oldest
    // filing first, each request aborted after 15 s. The first failure stops
    // the restore with the ghost and opt-out flags kept, so RESTORE stays on
    // offer and a retry continues from the last confirmed event.
    const events = [...kinds.map((kind) => ({ name: 'data-restored', data: { kind } })), ...restoreEvents(state)];
    const result = await sendRestore(events, {
      stamp: restoreStamp(),
      onProgress: (n, total) => {
        if (n % 10 === 0 || n === total) {
          setNotice(RESTORE_DIALOGUE.progress(n, total));
          renderCurrentRoute();
        }
      },
    });
    if (!result.ok) {
      setNotice(RESTORE_DIALOGUE.stopped(result.sent, result.total));
      return;
    }
    clearConfirmed();
    clearGhost();
    setOptedOutAt(null);
    if (parseRoute(location.hash).screen === 'ghost-done') {
      setNotice(RESTORE_DIALOGUE.done, '#/stats');
      navigate('#/stats');
      return;
    }
    setNotice(RESTORE_DIALOGUE.done);
  } finally {
    restoring = false;
    renderCurrentRoute();
  }
}

// Every flagged password from a district changed: a moment on its panel, in this browser only
// (no event, no navigation). Gone on the next draw.
function celebrateAllChanged(districtId) {
  const panel = app.querySelector(`[data-pm-category="${CSS.escape(districtId)}"]`);
  if (!panel) return;
  const note = document.createElement('div');
  note.className = 'pm-all-changed';
  note.setAttribute('role', 'status');
  note.textContent = 'All changed ✓';
  panel.classList.add('pm-celebrate');
  panel.prepend?.(note);
}

// The milestone's share card, drawn into its frame (generateMilestoneCard is synchronous). Drawn
// again once the web fonts are in, so the card's words aren't in a fallback font.
function drawMilestonePreview(districtId) {
  const district = DISTRICTS.find((d) => d.id === districtId);
  const preview = document.getElementById('milestone-card-preview');
  if (!district || !preview) return;
  // Fonts that land after this draw fire 'loadingdone', which draws the preview again.
  loadCardFonts();
  try {
    const canvas = generateMilestoneCard(district.name, districtCardStats(districtId));
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.objectFit = 'contain';
    preview.replaceChildren(canvas);
    preview.dataset.drawn = '';
  } catch {
    preview.replaceChildren();
  }
}

async function handleShareCard(districtId) {
  const district = DISTRICTS.find((d) => d.id === districtId);
  if (!district) return;
  const cardStats = districtCardStats(districtId);
  drawMilestonePreview(districtId);
  showShareStatus(app.querySelector('[data-share-status]'), await shareMilestoneCard(district.name, cardStats));
}

// What happened to a shared card, under its button (it was silent before).
function showShareStatus(el, result) {
  if (el) el.textContent = shareStatusText(result);
}

app.addEventListener('click', async (e) => {
  const sky = e.target.closest?.('svg.constellation');
  if (sky && app.contains(sky)) {
    // Pointer presses are handled on pointerup (tap vs drag) and their clicks swallowed; a click
    // with no press before it (an older browser, a synthetic click) still selects.
    tapSky(sky, e.clientX, e.clientY);
    return;
  }
  const studio = e.target.closest?.('a[data-studio-link]');
  if (studio && app.contains(studio)) {
    track('studio-link', { from: studio.dataset.studioLink });
    return;
  }
  const el = e.target.closest('[data-action]');
  if (!el || !app.contains(el)) return;
  const action = el.dataset.action;
  if (action === 'gov-select' || action === 'gov-close') {
    govAction(action, el);
    return;
  }
  if (MAP_ACTIONS.has(action)) {
    mapAction(action, el);
    return;
  }

  if (leavingBriefing && (action === 'go-do-it' || action === 'i-did-it')) {
    e.preventDefault();
    return;
  }
  // From a song straight into its quest: a first visit starts here, as the welcome screen would
  // (the level stays unpicked, so the mission still asks which). The link then goes on.
  if (action === 'song-quest') {
    if (!started) {
      started = true;
      try {
        saveState(state);
      } catch (error) {
        captureStorageWriteError(error, { screen: 'saveState' });
      }
    }
    return;
  }
  if (action === 'song-share') {
    const result = await shareSong(el.dataset.song);
    const status = app.querySelector('[data-song-status]');
    if (status) status.textContent = songShareText(result);
    return;
  }
  if (action === 'phone-next' || action === 'phone-back') {
    const card = app.querySelector('[data-phone-index]');
    if (!card) return;
    const index = Number(card.dataset.phoneIndex) + (action === 'phone-next' ? 1 : -1);
    if (index < 0 || index >= Number(card.dataset.phoneTotal)) return;
    setState(movePhone(state, el.dataset.mission, card.dataset.stepKey, index));
    stopSpeaking();
    lastSaid = null;
    renderCurrentRoute();
    focusCurrentStep();
    return;
  }
  if (action === 'phone-revise') {
    const { mission, question } = el.dataset;
    const next = setStepAnswer(state, mission, question, null);
    setState(setStepAnswer(next, mission, question + ':yes', null));
    renderCurrentRoute();
    app.querySelector('.focus-ask-opt')?.focus();
    return;
  }
  if (action === 'guide-back') {
    const id = el.dataset.mission;
    const fromPassword = Boolean(stepAnswers(state, id).finding);
    let next = setStepAnswer(state, id, 'password_exposed', null);
    next = setStepAnswer(next, id, 'finding', null);
    setState(setStepAnswer(next, id, 'finding:yes', fromPassword ? 'yes' : null));
    renderCurrentRoute();
    app.querySelector('.focus-ask-opt')?.focus();
    return;
  }
  if (action === 'float-guide') {
    floatGuide(el);
    return;
  }
  if (action === 'repeat-guide') {
    unlockAudio();
    lastSaid = null;
    autoRead();
    return;
  }
  if (action === 'start-guide') {
    const id = el.dataset.mission;
    const mission = findMission(state, id);
    if (mission && !state.startedMissions?.[id]) {
      setState(markMissionStarted(state, id));
      if (!isCustomMission(id)) track('mission-started', { mission: id, phase: mission.phase });
    }
    briefingPeek = null;
    return;
  }
  if (action === 'add-device') {
    // Local only: no track(), nothing about devices leaves this phone.
    const input = el.closest('[data-devices]')?.querySelector('[data-device-input]');
    const next = addDevice(state, el.dataset.building, input?.value);
    if (next !== state) setState(next);
    renderCurrentRoute();
    app.querySelector('[data-device-input]')?.focus();
  } else if (action === 'light-candle') {
    // Local only: no track(); which saints you honor stays on this phone.
    const next = isCandleLit(state, el.dataset.saint) ? putOutCandle(state, el.dataset.saint) : lightCandle(state, el.dataset.saint);
    if (next !== state) {
      setState(next);
      renderCurrentRoute();
      app.querySelector(`[data-action="light-candle"][data-saint="${CSS.escape(el.dataset.saint)}"]`)?.focus();
    }
  } else if (action === 'remove-device') {
    setState(removeDevice(state, el.dataset.building, Number(el.dataset.index)));
    renderCurrentRoute();
  } else if (action === 'go-do-it') {
    const mission = findMission(state, el.dataset.mission);
    // Save first: on phones the new tab can get this one reloaded.
    setState(markMissionStarted(state, el.dataset.mission));
    if (el.dataset.url) window.open(el.dataset.url, '_blank', 'noopener');
    markPageOpened(el.dataset.mission, el.dataset.url);
    // A custom account's missions stay in this browser (data/custom-missions.js): no event.
    if (!isCustomMission(el.dataset.mission)) track('mission-started', { mission: el.dataset.mission, phase: mission?.phase });
    // More than one step: stay on the steps, so the player can tick them off as they go and
    // finds "Step 2 of 5" when they come back (the report screen doesn't show the steps).
    if (mission && visibleSteps(mission, state).length > 1) {
      renderCurrentRoute();
      focusCurrentStep();
    } else {
      cheerThenGo(`#/mission/${el.dataset.mission}/debrief`);
    }
  } else if (action === 'start-mission') {
    // Nothing to open: the steps are right here. Remember the start and draw the briefing again, which
    // now offers I DID IT under the same steps.
    const mission = findMission(state, el.dataset.mission);
    setState(markMissionStarted(state, el.dataset.mission));
    if (!isCustomMission(el.dataset.mission)) track('mission-started', { mission: el.dataset.mission, phase: mission?.phase });
    briefingPeek = null;
    renderCurrentRoute();
    window.scrollTo?.(0, 0);
    (app.querySelector('[data-step-card] .focus-done') || app.querySelector('[data-action="i-did-it"]'))?.focus({ preventScroll: true });
  } else if (action === 'read-level') {
    // Local only: how much someone likes to read stays on this phone (utils/reading.js).
    setState(setReadLevel(state, el.dataset.level));
    const fromStep = 'modeSwitch' in el.dataset;
    renderCurrentRoute();
    // From a step's own switch (Thanksgiving with Grandma): the step's DONE is next.
    if (fromStep) (app.querySelector('[data-step-card] .focus-done') || app.querySelector('[data-mode-on]'))?.focus?.({ preventScroll: true });
    else app.querySelector(`[data-action="read-level"][data-level="${CSS.escape(el.dataset.level)}"]`)?.focus({ preventScroll: true });
  } else if (action === 'read-offer') {
    const offer = OFFER_LINES[el.dataset.offer];
    if (offer) {
      let next = markOffered(state, el.dataset.offer);
      if (el.dataset.answer === 'yes') next = setReadLevel(next, offer.level);
      setState(next);
      renderCurrentRoute();
    }
  } else if (action === 'focus-music') {
    // Nothing is sent: the loop is a file in the game, played by the browser. On a computer it
    // pops out into a window of its own that plays on through every screen (utils/focus-music.js).
    await toggleMusic();
    renderCurrentRoute();
  } else if (action === 'read-aloud') {
    // A switch (Liz 2026-11-18): on, Scout reads this screen now and each one after it as it
    // comes, in his recorded voice, else the browser's own (utils/read-aloud.js). The lines are
    // the game's own words: nothing about the player is sent. Off stops him.
    const on = !readAloudOn(state);
    lastSaid = null;
    if (on) {
      unlockAudio();
      setState(recordSignal(setReadAloud(state, true), 'readAloud'));
    } else {
      stopSpeaking();
      setState(setReadAloud(state, false));
    }
    // Redrawing a live form would discard the answers and restart at card one.
    if (app.querySelector('[data-debrief][data-cards]')) {
      el.setAttribute('aria-checked', String(on));
      el.classList.toggle('is-on', on);
      if (on) autoRead();
    } else renderCurrentRoute();
    app.querySelector('[data-action="read-aloud"]')?.focus({ preventScroll: true });
  } else if (action === 'setup-skip') {
    // Simple's "Before you start" card, skipped: every step shows. Local only.
    const id = el.dataset.mission;
    const prev = state.stepProgress?.[id] || {};
    setState({ ...state, stepProgress: { ...state.stepProgress, [id]: { ...prev, setup: 'skipped' } } });
    renderCurrentRoute();
  } else if (action === 'gear-pick' || action === 'gear-reset') {
    // Local only: which phone or tracker someone has never leaves this browser.
    const next = action === 'gear-pick' ? setGear(state, el.dataset.group, el.dataset.value) : { ...state, gear: { ...state.gear, [el.dataset.group]: undefined } };
    setState(next);
    renderCurrentRoute();
    app.querySelector('[data-walk-progress], [data-gear-ask], [data-gear-set]')?.focus?.({ preventScroll: true });
  } else if (action === 'step-done' || action === 'step-toggle' || action === 'step-skip') {
    const id = el.dataset.mission;
    const key = el.dataset.step;
    const was = stepMarks(state, id)[key];
    const mark = action === 'step-done' ? 'done' : action === 'step-skip' ? 'skipped' : was ? null : 'done';
    let next = markStep(state, id, key, mark);
    // The first tick starts the mission, like opening a step's link: that start is the one
    // thing sent (mission-started, as before). Which steps, skips and Stuck? never are.
    if (!next.startedMissions?.[id]) {
      next = markMissionStarted(next, id);
      if (!isCustomMission(id)) track('mission-started', { mission: id, phase: findMission(state, id)?.phase });
    }
    if (action === 'step-skip') next = recordSignal(next, 'skip');
    setState(next);
    stopSpeaking();
    // The last step, and the step cards already answered the whole report: that DONE sends it.
    const mission = action === 'step-done' && findMission(state, id);
    if (mission && progressFor(state, id, visibleSteps(mission, state)).current === -1 && fileFromSteps(mission)) return;
    renderCurrentRoute();
    focusCurrentStep();
  } else if (action === 'file-from-steps') {
    const mission = findMission(state, el.dataset.mission);
    if (!mission || !fileFromSteps(mission)) navigate(`#/mission/${el.dataset.mission}/debrief`);
  } else if (action === 'step-back') {
    // Back one step: the last one handled before the current step is open again.
    const mission = findMission(state, el.dataset.mission);
    if (mission) {
      const steps = visibleSteps(mission, state);
      const marks = stepMarks(state, mission.id);
      const p = progressFor(state, mission.id, steps);
      const upTo = p.current === -1 ? steps.length : p.current;
      const prev = [...steps.slice(0, upTo)].reverse().find((st) => marks[stepKey(st)]);
      if (prev) setState(markStep(state, mission.id, stepKey(prev), null));
      stopSpeaking();
      renderCurrentRoute();
      focusCurrentStep();
    }
  } else if (action === 'show-briefing' || action === 'show-steps') {
    briefingPeek = action === 'show-briefing' ? el.dataset.mission : null;
    renderCurrentRoute();
    window.scrollTo?.(0, 0);
  } else if (action === 'step-answer') {
    // An answer picked on the step card: kept here, never sent; the report starts from it.
    // Tapping the picked one again un-picks it.
    // "Yes" before "How many?" is `<question>:yes`; picking No or Couldn't check clears it.
    // A Yes keeps only the answers that come after it (data-keep, screens/briefing.js stepAsk).
    const { mission: mid, question: qid, value } = el.dataset;
    const keep = new Set((el.dataset.keep || '').split(' ').filter(Boolean));
    const same = stepAnswers(state, mid)[qid] === value;
    let next = setStepAnswer(state, mid, qid, same ? null : value);
    if (qid.endsWith(':yes')) {
      const base = qid.slice(0, -4);
      if (same) next = setStepAnswer(next, mid, base, null);
      else if (!keep.has(stepAnswers(next, mid)[base])) next = setStepAnswer(next, mid, base, null);
    } else if (!same) next = setStepAnswer(next, mid, `${qid}:yes`, null);
    setState(next);
    renderCurrentRoute();
    app.querySelector(`[data-action="step-answer"][data-question="${CSS.escape(qid)}"][aria-pressed="true"]`)?.focus?.({ preventScroll: true });
  } else if (action === 'step-stuck') {
    const help = app.querySelector(`#stuck-${CSS.escape(el.dataset.step)}`);
    if (help) {
      const open = help.hidden;
      help.hidden = !open;
      el.setAttribute('aria-expanded', String(open));
      if (open) setState(recordSignal(state, 'stuck'));
    }
  } else if (action === 'already-have') {
    // Straight to the report with its "already" answer picked (screens/debrief.js).
    setState(markAlready(state, el.dataset.mission));
    cheerThenGo(`#/mission/${el.dataset.mission}/debrief`);
  } else if (action === 'i-did-it') {
    // A plain link without JS; here Scout cheers first.
    e.preventDefault();
    cheerThenGo(`#/mission/${el.dataset.mission}/debrief`);
  } else if (action === 'bank-note-open') {
    // A saved bank's page opens itself (default action left alone). Remember the start so the
    // briefing offers I DID IT; no track(): nothing about the player's banks leaves this browser.
    setState(markMissionStarted(state, el.dataset.mission));
    setTimeout(() => renderCurrentRoute(), 0);
  } else if (action === 'bank-note-save') {
    e.preventDefault();
    saveBankForm();
  } else if (action === 'bank-note-edit') {
    bankForm = { editId: el.dataset.note };
    renderCurrentRoute();
    app.querySelector('form[data-bank-note-form]')?.scrollIntoView?.({ block: 'start' });
    app.querySelector('form[data-bank-note-form] [data-field="name"]')?.focus({ preventScroll: true });
  } else if (action === 'bank-note-cancel') {
    bankForm = {};
    renderCurrentRoute();
  } else if (action === 'bank-note-delete') {
    if (bankForm.editId === el.dataset.note) bankForm = {};
    setState(removeBankNote(state, el.dataset.note));
    renderCurrentRoute();
  } else if (action === 'mission-step') {
    // A step link opens the real site itself (default action is left alone);
    // just remember the start so the briefing offers "I did it" on return.
    // Simplest holds DONE back until the step's site has been opened (utils/opened-steps.js).
    if (el.dataset.step) markOpened(el.dataset.mission, el.dataset.step);
    markPageOpened(el.dataset.mission, el.getAttribute?.('href'));
    if (readAloudOn(state)) {
      const guide = el.closest('[data-step-card]')?.querySelector('[data-action="float-guide"]');
      if (guide) sayNow(JSON.parse(guide.dataset.lines));
      else if (el.closest('.guide-card')) sayNow(['Type your email.', 'Tap “Check”.']);
    }
    const firstTime = !state.startedMissions?.[el.dataset.mission];
    setState(markMissionStarted(state, el.dataset.mission));
    if (firstTime && !isCustomMission(el.dataset.mission)) {
      const mission = findMission(state, el.dataset.mission);
      track('mission-started', { mission: el.dataset.mission, phase: mission?.phase });
    }
    // Keep the instructions and audio alive while the other tab is in front.
    setTimeout(() => {
      const resume = () => {
        if (app.contains(el)) renderCurrentRoute();
      };
      if (document.hidden) document.addEventListener('visibilitychange', resume, { once: true });
      else resume();
    }, 250);
  } else if (action === 'debrief-next' || action === 'debrief-back') {
    // Simple's report cards: only which question shows changes (screens/debrief.js).
    moveDebriefCard(app, action === 'debrief-next' ? 1 : -1);
    autoRead();
  } else if (action === 'debrief-change') {
    changeToldAnswer(app, el.dataset.question);
    autoRead();
  } else if (action === 'submit-debrief') {
    submitDebrief(el.dataset.mission);
  } else if (action === 'retry-broker-data') {
    loadBrokerMapData();
    renderCurrentRoute();
  } else if (action === 'submit-recheck') {
    submitRecheck(el.dataset.mission);
  } else if (action === 'password-not-needed') {
    markNotNeeded(el.dataset.mission);
  } else if (action === 'reset-anyway') {
    resetAnywayMission = el.dataset.mission;
    renderCurrentRoute();
  } else if (action === 'line-up-burst') {
    setState(startBurst(state));
    renderCurrentRoute();
  } else if (action.startsWith('pm-cat-')) {
    // The per-category ask. Local only: nothing here is ever tracked.
    const districtId = el.dataset.district;
    const kind = { 'pm-cat-flag': 'flag', 'pm-cat-changed': 'changed', 'pm-cat-none': 'clear', 'pm-cat-clear': 'clear', 'pm-cat-reopen': 'reopen' }[action];
    const raw = app.querySelector(`#pm-cat-num-${districtId}`)?.value;
    const next = applyCategoryAction(state, districtId, kind, raw);
    if (next !== state) {
      // Display only (security review, 2026-11-20): these numbers change what the player sees,
      // never what is tracked or where the game goes. No milestone, no navigation, no event: the
      // milestone already showed when the missions were done. The last one changed gets a local
      // celebration on the panel, nothing more.
      const leftBefore = calcDistrictSecured(state, districtId).resets.left;
      setState(next);
      renderCurrentRoute();
      if (kind === 'changed' && leftBefore > 0 && calcDistrictSecured(state, districtId).resets.left === 0) celebrateAllChanged(districtId);
    } else if (kind === 'flag' || kind === 'changed') {
      // No number (or not a whole number from 1 up): say so and put the cursor in the box.
      const msg = app.querySelector(`[data-pm-cat-msg="${CSS.escape(districtId)}"]`);
      if (msg) msg.hidden = false;
      app.querySelector(`#pm-cat-num-${CSS.escape(districtId)}`)?.focus();
    }
  } else if (action === 'district-opt-in' || action === 'district-opt-out') {
    // An opt-in district (The Field). Off keeps every record: turning it back on restores progress.
    setState(setDistrictOn(state, el.dataset.district, action === 'district-opt-in'));
    renderCurrentRoute();
  } else if (action === 'finder-answer' || action === 'finder-back') {
    // "Where are my passwords?": local only, like the answer it ends in (never tracked).
    setState(action === 'finder-back' ? finderBack(state) : setFinderAnswer(state, el.dataset.key, el.dataset.value));
    stopSpeaking();
    renderCurrentRoute();
    window.scrollTo?.(0, 0);
  } else if (action === 'finder-done') {
    // Two places stay two places (Liz 2026-11-18): both are remembered, nothing is moved.
    // Local only, never tracked.
    const places = el.dataset.places ? el.dataset.places.split(',') : [el.dataset.pm];
    setState({ ...setPasswordPlaces(state, places), passwordFinder: { ...state.passwordFinder, done: el.dataset.pm } });
    const from = el.closest('[data-from]')?.dataset.from;
    navigate(from ? `#/mission/${from}/briefing` : '#/next');
  } else if (action === 'set-password-manager') {
    setState(setPasswordPlaces(state, [el.dataset.pm]));
    renderCurrentRoute();
  } else if (action === 'resume-mission') {
    // RESUME on a paused mission: picked up again, so it can be the next one again (state.js
    // resumeMission). Local only. A link goes on to its briefing by itself; a button navigates.
    const id = el.dataset.mission;
    setState(resumeMission(state, id));
    if (el.tagName !== 'A') {
      const to = `#/mission/${id}/briefing`;
      // From its own briefing (the filed report's "Resume: 4 steps for later"): draw it again.
      if (location.hash === to) {
        renderCurrentRoute();
        window.scrollTo?.(0, 0);
      } else navigate(to);
    }
  } else if (action === 'next-choose') {
    // After a "Couldn't check" / "I'll come back": two or three real choices, never the paused one
    // (next.js nextChoices). With nothing filed just now, the plain card.
    justFiled = justFiled ? { ...justFiled, chose: 'another' } : null;
    renderCurrentRoute();
    app.querySelector('[data-next-choices] a, [data-next-card] .focus-go')?.focus?.({ preventScroll: true });
  } else if (action === 'next-later') {
    if (justFiled) justFiled = { ...justFiled, chose: 'later' };
    renderCurrentRoute();
    app.querySelector('[data-next-sent] .next-choice')?.focus?.({ preventScroll: true });
  } else if (action === 'not-mine') {
    const id = el.dataset.account;
    if (state.accounts[id]?.enabled) {
      setState(toggleAccount(state, id, false));
      track('account-toggled', { account: id, enabled: false });
    }
    notMine = { hash: el.dataset.href, id };
    justFiled = null;
    if (location.hash === el.dataset.href) renderCurrentRoute();
    else location.hash = el.dataset.href;
  } else if (action === 'survey-done') {
    // DONE with accounts nobody tapped: ask once, never assume (district.js surveyRestAsk).
    const id = el.dataset.district;
    const left = Object.entries(ACCOUNTS).some(([aid, a]) => a.district === id && state.accounts[aid] && !accountHave(state, aid));
    if (!left) return;
    e.preventDefault?.();
    surveyRest = id;
    renderCurrentRoute();
    app.querySelector('[data-survey-rest] button')?.focus?.({ preventScroll: true });
  } else if (action === 'survey-rest') {
    const id = el.dataset.district;
    const have = el.dataset.value === 'no' ? 'no' : 'unsure';
    let next = state;
    for (const [aid, a] of Object.entries(ACCOUNTS)) {
      if (a.district !== id || !next.accounts[aid] || accountHave(next, aid)) continue;
      const was = Boolean(next.accounts[aid].enabled);
      next = answerHave(next, aid, have);
      if (Boolean(next.accounts[aid].enabled) !== was) track('account-toggled', { account: aid, enabled: !was });
    }
    surveyRest = null;
    setState(next);
    navigate(`#/district/${id}?tab=recon`);
  } else if (action === 'survey-have' || action === 'survey-unsure') {
    // "Which of these do you have?": a chip says yes, tapped again "don't have"; "I'm not sure about
    // the rest" keeps the unanswered ones on the list as Needs a look. Only on/off is tracked.
    const ids = action === 'survey-have'
      ? [el.dataset.account]
      : Object.entries(ACCOUNTS).filter(([id, a]) => a.district === el.dataset.district && state.accounts[id] && !accountHave(state, id)).map(([id]) => id);
    let next = state;
    for (const id of ids) {
      if (!next.accounts[id]) continue;
      const have = action === 'survey-unsure' ? 'unsure' : accountHave(next, id) === 'yes' ? 'no' : 'yes';
      const was = Boolean(next.accounts[id].enabled);
      next = answerHave(next, id, have);
      if (Boolean(next.accounts[id].enabled) !== was) track('account-toggled', { account: id, enabled: !was });
      if (next.accounts[id].enabled && notMine.id === id) notMine = { hash: null, id: null };
    }
    setState(next);
    renderCurrentRoute();
    if (action === 'survey-have') [...app.querySelectorAll(`[data-action="survey-have"][data-account="${CSS.escape(el.dataset.account)}"]`)].find((b) => b.offsetParent !== null)?.focus();
  } else if (action === 'toggle-account') {
    const id = el.dataset.account;
    if (state.accounts[id]) {
      const enabled = !state.accounts[id].enabled;
      if (enabled && notMine.id === id) notMine = { hash: null, id: null };
      setState(toggleAccount(state, id, enabled));
      track('account-toggled', { account: id, enabled });
      renderCurrentRoute();
      // A survey chip (a button, on a phone) keeps focus across the redraw.
      if (el.tagName === 'BUTTON') [...app.querySelectorAll(`button[data-action="toggle-account"][data-account="${CSS.escape(id)}"]`)].find((b) => b.offsetParent !== null)?.focus();
    }
  } else if (action === 'toggle-analytics') {
    if (isAnalyticsOff()) {
      const optedOutAt = getOptedOutAt();
      if ((optedOutAt || getGhostInfo()?.early) && collectiveView.status !== 'ready') {
        // Pending or already deleted depends on the published file: never
        // cancel (or forget the opt-out) before it has loaded.
        loadCollective();
        renderCurrentRoute();
        return;
      }
      if (isGhostPending(getGhostInfo(), collectiveData())) {
        // Sharing back on is calling off the early ghost too.
        await cancelGhost();
        return;
      } else if (optedOutAt && notYetRun(optedOutAt, collectiveData())) {
        // The farewell is already on our server; without this, tonight's run still deletes.
        await cancelOptOut();
      } else {
        setAnalyticsOff(false);
        // Turning it back on in a session that never loaded the script: load it now.
        if (typeof window.__rcLoadAnalytics === 'function') window.__rcLoadAnalytics();
      }
    } else {
      // Say goodbye first so tonight's job can find and delete this browser's data.
      const nonce = newNonce();
      await trackThenStop('opted-out', nonce ? { nonce } : undefined);
      setOptedOutAt(new Date().toISOString(), nonce);
    }
    renderCurrentRoute();
  } else if (action === 'share-card') {
    handleShareCard(el.dataset.district);
  } else if (action === 'share-stat') {
    const stat = cityStats(collectiveData()?.city).find((st) => st.key === el.dataset.stat);
    if (stat) showShareStatus(app.querySelector(`[data-share-status="${CSS.escape(stat.key)}"]`), await shareStatCard(stat));
  } else if (action === 'quiz-verdict' || action === 'quiz-bank-verdict') {
    // The answer is saved and the message stays up with its reveal until NEXT.
    const msgId = Number(el.dataset.msgId);
    const bank = action === 'quiz-bank-verdict';
    const tell = app.querySelector(`[${bank ? 'data-quiz-bank-tell' : 'data-quiz-tell'}="${msgId}"]`)?.value || '';
    if (!recordQuizVerdict(state, bank ? 'bank' : 'curated', msgId, el.dataset.verdict, tell)) return;
    setState(state);
    renderCurrentRoute();
    // The verdict, the tells and NEXT, from the top of the verdict: NEXT was below the screen.
    app.querySelector('[data-quiz-reveal]')?.scrollIntoView?.({ block: 'start' });
  } else if (action === 'quiz-next' || action === 'quiz-bank-next') {
    nextQuizMessage(state);
    setState(state);
    renderCurrentRoute();
  } else if (action === 'quiz-keep-practicing') {
    keepPracticing(state);
    setState(state);
    renderCurrentRoute();
  } else if (action === 'add-custom-account') {
    const districtId = el.dataset.district;
    const input = app.querySelector('#custom-account-input');
    // No markup characters, one space between words, at most CUSTOM_NAME_MAX long.
    const name = cleanCustomName(input?.value);
    if (!name) {
      // Nothing typed: put the cursor in the box rather than doing nothing.
      input?.setAttribute('placeholder', 'Type the account’s name, then + ADD');
      input?.focus();
      return;
    }
    if (!state.customAccounts) state.customAccounts = {};
    if (!state.customAccounts[districtId]) state.customAccounts[districtId] = [];
    // The same account twice would share its missions: add it once.
    const have = state.customAccounts[districtId].some((n) => cleanCustomName(n).toLowerCase() === name.toLowerCase());
    if (!have) state.customAccounts[districtId].push(name);
    setState(state);
    renderCurrentRoute();
  } else if (action === 'see-everything') {
    // Simple's "See everything" (components/see-everything.js): opens or folds in place, no re-draw.
    // Kept in memory for this visit; never tracked.
    const on = toggleSeeEverything(el.dataset.foldKey);
    el.setAttribute('aria-expanded', String(on));
    const body = el.closest('[data-see-everything]')?.querySelector(':scope > .see-all-body');
    if (body) body.hidden = !on;
  } else if (action === 'show-all-missions' || action === 'show-fewer-missions') {
    // The rest of the list opens (or folds back) in place: the page re-draws where it is.
    if (action === 'show-all-missions') openLists.add(el.dataset.list);
    else openLists.delete(el.dataset.list);
    renderCurrentRoute();
    if (action === 'show-fewer-missions') app.querySelector('[data-action="show-all-missions"]')?.focus?.();
  } else if (action === 'dismiss-intro') {
    const districtId = el.dataset.district;
    if (!state.seenIntros) state.seenIntros = {};
    state.seenIntros[districtId] = true;
    setState(state);
    renderCurrentRoute();
  } else if (action === 'remove-custom-account') {
    const districtId = el.dataset.district;
    const index = Number(el.dataset.index);
    if (state.customAccounts?.[districtId]) {
      state.customAccounts[districtId].splice(index, 1);
      setState(state);
      renderCurrentRoute();
    }
  } else if (action === 'show-add-vehicle') {
    const container = app.querySelector('#add-form-container');
    if (container) {
      container.innerHTML = renderAddForm();
      // The form is open: the ADD VEHICLE card that opened it goes until CANCEL.
      const card = app.querySelector('[data-add-vehicle-card]');
      if (card) { card.hidden = true; card.style.display = 'none'; }
      container.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // Picking a make fills THREAT ASSESSMENT from the car data; "Other" asks for its name.
      const makeSelect = container.querySelector('#vehicle-make');
      const other = container.querySelector('#vehicle-make-other');
      const update = () => {
        if (other) other.hidden = makeSelect.value !== 'Other';
        const text = threatAssessment(makeSelect.value === 'Other' ? (other?.value.trim() || 'Other') : makeSelect.value);
        const box = container.querySelector('#threat-preview');
        const out = container.querySelector('#threat-text');
        if (box && out) { out.textContent = text; box.hidden = !text; }
      };
      makeSelect?.addEventListener('change', () => { update(); if (makeSelect.value === 'Other') other?.focus(); });
      other?.addEventListener('input', update);
    }
  } else if (action === 'cancel-add-vehicle') {
    const container = app.querySelector('#add-form-container');
    if (container) container.innerHTML = '';
    const card = app.querySelector('[data-add-vehicle-card]');
    if (card) { card.hidden = false; card.style.display = 'flex'; }
  } else if (action === 'add-vehicle') {
    const val = (sel) => app.querySelector(sel)?.value ?? '';
    const result = vehicleFromForm({ make: val('#vehicle-make'), otherMake: val('#vehicle-make-other'), model: val('#vehicle-model'), year: val('#vehicle-year'), nickname: val('#vehicle-nickname') });
    if (result.error) {
      const msg = app.querySelector('[data-vehicle-msg]');
      if (msg) { msg.textContent = result.error; msg.hidden = false; }
      return;
    }
    const { make, year } = result.vehicle;
    if (!state.vehicles) state.vehicles = [];
    state.vehicles.push({ ...result.vehicle, addedAt: new Date().toISOString() });
    const mfr = CAR_MANUFACTURERS.find((m) => m.makes.some((n) => n.toLowerCase() === make.toLowerCase()));
    if (mfr && state.accounts[mfr.id]) {
      state.accounts[mfr.id].enabled = true;
    }
    state.accounts.car_broker_lexisnexis = { ...state.accounts.car_broker_lexisnexis, enabled: true };
    state.accounts.car_broker_verisk = { ...state.accounts.car_broker_verisk, enabled: true };
    setState(state);
    // A make the game doesn't list is the player's own words: it is sent as "Other".
    track('vehicle-added', { make: mfr ? make : 'Other', year });
    renderCurrentRoute();
  } else if (action === 'remove-vehicle-ask') {
    garageAsk = Number(el.dataset.index);
    renderCurrentRoute();
    app.querySelector('[data-remove-confirm] button')?.focus();
  } else if (action === 'remove-vehicle-keep') {
    garageAsk = null;
    renderCurrentRoute();
  } else if (action === 'remove-vehicle') {
    const index = Number(el.dataset.index);
    garageAsk = null;
    if (state.vehicles && state.vehicles[index]) {
      state.vehicles.splice(index, 1);
      setState(state);
      renderCurrentRoute();
    }
  } else if (action === 'edit-social-profile' || action === 'tl-pick' || action === 'tl-start' || action === 'tl-next' || action === 'tl-back'
    || action === 'cancel-social-profile' || action === 'save-social-profile') {
    timelineAction(action, el);
  } else if (action === 'begin-game') {
    state = setReadLevel(state, el.dataset.level);
    if (el.dataset.level === 'simplest' && app.querySelector('[data-voice-choice]')?.checked) {
      unlockAudio();
      state = setReadAloud(state, true);
    }
    started = true;
    // Simple mode starts on one card: the first mission.
    if (el.dataset.level === 'simplest') history.replaceState(null, '', '#/next');
    try {
      saveState(state);
    } catch (error) {
      captureStorageWriteError(error, { screen: 'saveState' });
    }
    // Leaving the welcome screen is the first real view of the game.
    renderCurrentRoute(RENDER_CAUSE.NAVIGATE);
    // From the top: the won't-save warning can make the welcome screen scroll.
    window.scrollTo?.(0, 0);
  } else if (action === 'whoami-open') {
    loadCollective();
    loadWhoami();
  } else if (action === 'go-ghost') {
    if (!isCityComplete(state) || hasGoneGhost()) return;
    if (isAnalyticsOff()) {
      // Sharing was already off: nothing to send, nothing to count.
      markGoneGhost({ silent: true });
    } else {
      markGoneGhost();
      await trackThenStop('went-ghost');
    }
    navigate('#/ghost/done');
  } else if (action === 'go-ghost-early') {
    if (isCityComplete(state) || hasGoneGhost() || isAnalyticsOff()) return;
    const nonce = newNonce();
    markGoneGhost({ early: true, nonce });
    await trackThenStop('went-ghost-early', nonce ? { nonce } : undefined);
    navigate('#/ghost/done');
  } else if (action === 'ghost-cancel') {
    if (!isGhostPending(getGhostInfo(), collectiveData())) return;
    await cancelGhost();
  } else if (action === 'restore-data') {
    await restoreData();
  } else if (action === 'collective-retry') {
    loadCollective();
    renderCurrentRoute();
  } else if (action === 'pod-pick-open') {
    podPickerOpen = true;
    whoamiConfirmed = false;
    loadCollective();
    renderCurrentRoute();
  } else if (action === 'pod-pick') {
    setChosenPod(el.dataset.pod);
    podPickerOpen = false;
    renderCurrentRoute();
  } else if (action === 'pod-pick-clear') {
    setChosenPod(null);
    podPickerOpen = false;
    renderCurrentRoute();
  } else if (action === 'whoami-confirm') {
    podPickerOpen = false;
    whoamiConfirmed = true;
    renderCurrentRoute();
    app.querySelector('[data-whoami-confirmed]')?.scrollIntoView?.({ block: 'nearest' });
  }
});

// <details data-open-desktop>: closed on a phone, open from 900px (set after every render and
// on a breakpoint change). A fold the player opens or closes by hand keeps that this screen visit.
desktopQuery?.addEventListener?.('change', () => applyOpenDesktop(app, isDesktopWide(), handFolds));
app.addEventListener('toggle', (e) => {
  const d = e.target;
  if (!(d instanceof HTMLDetailsElement) || !d.hasAttribute('data-open-desktop')) return;
  recordHandToggle(d, [...app.querySelectorAll('details[data-open-desktop]')].indexOf(d), handFolds);
}, true);

// A building floor folded or unfolded. <details> toggle does not bubble, so
// listen in the capture phase. Local state only: no track().
app.addEventListener('toggle', (e) => {
  const details = e.target;
  if (!(details instanceof HTMLDetailsElement) || !details.dataset.floor) return;
  // A floor the script opened or folded for the screen width (data-open-desktop) is not the player's choice.
  if (details.hasAttribute('data-open-desktop')) {
    const all = [...app.querySelectorAll('details[data-open-desktop]')];
    if (!handFolds.has(desktopFoldKey(details, all.indexOf(details)))) return;
  }
  const id = details.closest('[data-building]')?.dataset.building;
  if (!id) return;
  const next = setFloorOpen(state, id, details.dataset.floor, details.open);
  if (next !== state) setState(next);
}, true);

// role="button" actions answer Enter and Space like real buttons.
app.addEventListener('keydown', (e) => {
  // Enter in a per-category number box files it, like its button.
  if (e.key === 'Enter' && e.target?.matches?.('[data-device-input]')) {
    e.preventDefault();
    e.target.closest('[data-devices]')?.querySelector('[data-action="add-device"]')?.click();
    return;
  }
  if (e.key === 'Enter' && e.target?.id?.startsWith?.('pm-cat-num-')) {
    const btn = e.target.closest('[data-pm-category]')?.querySelector('[data-action="pm-cat-flag"], [data-action="pm-cat-changed"]');
    if (btn) { e.preventDefault(); btn.click(); }
    return;
  }
  if (e.key === 'Escape' && govSelected && app.querySelector('.gov-file')) {
    e.preventDefault();
    govAction('gov-close', e.target);
    return;
  }
  if (e.key === 'Escape' && selectedRung !== null && app.querySelector('.sky-rung-card')) {
    e.preventDefault();
    app.querySelector('[data-action="close-rung"]')?.click();
    return;
  }
  if (e.key === 'Escape' && (selectedId || selectedSat !== null) && app.querySelector('.star-card')) {
    // Straight to closeCard: a click on CLOSE could be swallowed by a tap's click window.
    e.preventDefault();
    swallowClickUntil = 0;
    closeCard();
    return;
  }
  const el = keyActivationTarget(e);
  if (!el || !app.contains(el)) return;
  e.preventDefault();
  // An SVG element (the government map's nodes) has no click(): send one.
  if (typeof el.click === 'function') el.click();
  else el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
});

// Debrief follow-ups appear once the answers they depend on are given; in a
// pick-all-that-apply list, "none" and "couldn't check" stand alone, and a
// "couldn't check" beside a number clears the number (and the other way round).
function refreshDebriefForm(e) {
  const input = e.target;
  if (!(input instanceof HTMLInputElement) || !input.name.startsWith('q_')) return;
  const form = input.closest('[data-debrief]');
  if (!form) return;
  if (input.type === 'checkbox' && input.checked) {
    const alone = input.value === 'none' || input.value === 'skip';
    for (const other of form.querySelectorAll(`input[name="${input.name}"]`)) {
      if (other === input) continue;
      if (other.type === 'number') { if (alone) other.value = ''; continue; }
      if (alone || other.value === 'none' || other.value === 'skip') other.checked = false;
    }
  }
  if (input.type === 'number' && input.value !== '') {
    for (const other of form.querySelectorAll(`input[type="checkbox"][name="${input.name}"]`)) other.checked = false;
  }
  const mission = findMission(state, form.dataset.debrief);
  if (!mission) return;
  // The first question changing ticks or clears the boxes once; the player can still change them.
  if (input.name === `q_${mission.debriefQs[0]?.id}`) {
    const ticks = checklistTicksFor(mission.debriefQs[0].id, input.value);
    // Not on a re-check: there only the lines the player ticks get a new date.
    const boxes = [...form.querySelectorAll('[data-broker-checklist]:not([data-mode="recheck"]) input[name="filed"]')];
    // Moving off an "all" answer clears the boxes only if they still exactly match what "all" ticked.
    const wasAll = form.dataset.prevAll === '1';
    form.dataset.prevAll = ticks === 'all' ? '1' : '';
    if (ticks) for (const box of boxes) box.checked = ticks === 'all';
    else if (wasAll && boxes.length && boxes.every((b) => b.checked)) for (const box of boxes) box.checked = false;
  }
  const shown = new Set(visibleQuestions(mission, readAnswers(form, mission)).map((q) => q.id));
  for (const group of form.querySelectorAll('[data-question]')) group.hidden = !shown.has(group.dataset.question);
  // SUBMIT REPORT lights once every question showing has an answer; until then it says how many
  // are left (screens/debrief.js submitReportButton). Only a count: no answer goes anywhere.
  const left = [...form.querySelectorAll('[data-question]')].filter((g) => !g.hidden
    && !g.querySelector('input:checked') && !g.querySelector('input[type="number"]')?.value).length;
  const submit = app.querySelector('[data-action="submit-debrief"]');
  if (submit) {
    submit.classList.toggle('btn-primary', !left);
    submit.classList.toggle('btn-secondary', Boolean(left));
  }
  const leftEl = app.querySelector('[data-debrief-left]');
  if (leftEl) {
    leftEl.hidden = !left;
    leftEl.textContent = questionsLeftText(left);
  }
  if (!left) app.querySelector('[data-debrief-msg]')?.setAttribute('hidden', '');
  syncDebriefCards(app);
}
document.addEventListener('click', (e) => {
  if (!swallowClickUntil) return;
  const late = performance.now() > swallowClickUntil;
  swallowClickUntil = 0;
  const refocus = cardFocusPending;
  cardFocusPending = false;
  if (late) return;
  // A deliberate CLOSE right after a tap is never eaten.
  if (e.target?.closest?.('[data-action="close-star"]')) return;
  e.preventDefault();
  e.stopPropagation();
  if (refocus) app.querySelector('.star-card')?.focus({ preventScroll: true });
}, true);
app.addEventListener('pointerdown', mapPointerDown);
app.addEventListener('pointerdown', sheetPointerDown);
app.addEventListener('pointermove', sheetPointerMove, { passive: false });
app.addEventListener('pointerup', sheetPointerUp);
app.addEventListener('pointercancel', sheetPointerUp);
app.addEventListener('pointermove', mapPointerMove, { passive: false });
app.addEventListener('pointerup', mapPointerUp);
app.addEventListener('pointercancel', mapPointerUp);
app.addEventListener('wheel', mapWheel, { passive: false });
// Older Safari pinch-zooms the page on its own gesture events; not on the map.
app.addEventListener('gesturestart', (e) => {
  if (e.target.closest?.('.map-stage')) e.preventDefault();
});

// Enter in a bank-notes field saves, the same as the button. Local only: no track().
app.addEventListener('submit', (e) => {
  if (!e.target.matches?.('form[data-bank-note-form]')) return;
  e.preventDefault();
  saveBankForm();
});
app.addEventListener('change', refreshDebriefForm);
app.addEventListener('input', refreshDebriefForm);
app.addEventListener('change', bigCheckChange);
app.addEventListener('change', timelineYearChange);
app.addEventListener('input', bigCheckFilter);

window.reclaimCity = {
  navigate,
  get state() {
    return state;
  },
  saveState,
  updateMission,
  updateStreak,
  toggleAccount,
  setState,
};

// A rotated phone or a resized window re-measures the map (not the URL bar sliding on scroll).
let lastSize = { w: window.innerWidth, h: window.innerHeight };
let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const size = { w: window.innerWidth, h: window.innerHeight };
    const big = size.w !== lastSize.w || Math.abs(size.h - lastSize.h) > 120;
    lastSize = size;
    // Leaving phone width: the sheet's inline height cap must not follow the card to the side layout.
    if (!isPhone()) app.querySelector('.star-card')?.style.removeProperty('max-height');
    if (big && parseRoute(location.hash).screen === 'broker-map') renderCurrentRoute();
  }, 150);
});

// A district's Next up is measured against the first screen; a picture landing (a building) can move
// the list down after the draw, so measure again, unless the player has already scrolled.
let nextUpFrame = 0;
function resettleNextUp() {
  if (nextUpFrame || parseRoute(location.hash).screen !== 'district' || window.scrollY > 8) return;
  nextUpFrame = requestAnimationFrame(() => { nextUpFrame = 0; settleNextUp(app, window.innerHeight); });
}
app.addEventListener('load', resettleNextUp, true);
window.addEventListener('resize', resettleNextUp);

// Web fonts landing can move the header; the phone's map is sized from where it starts, so measure again.
document.fonts?.addEventListener?.('loadingdone', () => {
  if (parseRoute(location.hash).screen === 'broker-map') renderCurrentRoute();
  const route = parseRoute(location.hash);
  if (route.screen === 'milestone') drawMilestonePreview(route.params.districtId);
  resettleNextUp();
});

// The streak check runs once as the game opens; what it finds is a labelled WELCOME BACK
// note on the city map (utils/notifications.js), shown until the player leaves the map.
welcomeBack = checkStreakReminder(state);
// With the switch on, the first tap after the page loads lets the phone play sound: read the
// screen then (capture, so it runs before the tap's own action; a tap that turns it off wins).
document.addEventListener('click', () => {
  if (audioUnlocked() || !readAloudOn(state)) return;
  unlockAudio();
  lastSaid = null;
  setTimeout(autoRead, 0);
}, true);
// Before the first draw: is this a browser that won't keep the save (components/browser-warning.js)?
initBrowserWarning({ onChange: () => renderCurrentRoute() });
// Simple mode, opening the game again: What's next, not the map or a district's tabs, so it
// says where they were (Liz 2026-11-18: "assume we're going to lose people and that we're coming back").
if (started && readLevel(state) === 'simplest' && /^(#?|#\/city|#\/district\/.*)$/.test(location.hash)) history.replaceState(null, '', '#/next');
initRouter(render);
mountBugReporter();
// The top bar's More panel: opens and closes in place (components/hud.js).
initHudMenu(document, window);
// Web cabinet: tell campus the game has booted (no-op outside cabinet mode).
announceReady();

// After a step is ticked: put the next one (or, at the end, I DID IT) in view and in focus.
function focusCurrentStep() {
  const next = app.querySelector('[data-step-card] .focus-done') || app.querySelector('[data-step-card] .focus-go') || app.querySelector('.walk-step.is-current .walk-done') || app.querySelector('[data-action="i-did-it"]');
  const row = next?.closest('.walk-step') || next;
  const behavior = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  // Step mode: the new step is read from its top, with its bar in view so it's seen filling
  // (Liz 2026-11-18: "we need to see a bar fill").
  const bar = app.querySelector('.brief-steps-mode [data-walk-progress]');
  const top = bar?.getBoundingClientRect?.().top;
  if (typeof top === 'number' && (top < 0 || top > window.innerHeight * 0.4)) window.scrollBy?.({ top: top - 12, behavior });
  else if (!bar) row?.scrollIntoView?.({ block: 'center', behavior });
  next?.focus({ preventScroll: true });
}

// Opening "Why it matters" is a sign someone wants the full intel (utils/reading-signals.js).
app.addEventListener('toggle', (e) => {
  if (e.target?.matches?.('details[data-why]') && e.target.open) setState(recordSignal(state, 'why'));
}, true);

// The pop-out music window started, stopped or closed: re-draw so the Focus music buttons say so.
onMusicChange(() => renderCurrentRoute());

// While focus music plays, the phone's lock screen shows the mission's next step, and its "next"
// button ticks that step (utils/focus-music.js). Elsewhere in the game it just says Reclaim City.
function syncNowPlaying(route) {
  // The pop-out window shows its own track on the computer's media keys.
  if (!isPlayingHere()) return;
  const mission = (route.screen === 'briefing' || route.screen === 'debrief') ? findMission(state, route.params.id) : null;
  if (!mission) {
    showNowPlaying({ title: 'Focus music', artist: 'Reclaim City' }, { onPlay: () => playMusic(), onPause: () => pauseMusic() });
    return;
  }
  const steps = visibleSteps(mission, state);
  const progress = progressFor(state, mission.id, steps);
  const next = steps[progress.current];
  const phone = readLevel(state) === 'simplest' && app.querySelector('[data-phone-index]');
  const instruction = phone && phone.querySelector('.focus-step-text, legend')?.textContent;
  const text = nowPlayingText({ missionTitle: mission.title, progress, stepText: instruction || (next ? next.text.replace(/<[^>]*>/g, '').replace(/→/g, '›') : '') });
  showNowPlaying(text, {
    onNext: readLevel(state) === 'simplest' ? (phone?.querySelector?.('[data-action="phone-next"], [data-action="step-done"].btn-primary') ? () => {
      phone.querySelector('[data-action="phone-next"], [data-action="step-done"].btn-primary')?.click();
    } : null) : next ? () => {
      let s = markStep(state, mission.id, stepKey(next), 'done');
      if (!s.startedMissions?.[mission.id]) s = markMissionStarted(s, mission.id);
      setState(s);
      renderCurrentRoute();
    } : null,
    onPlay: () => playMusic(),
    onPause: () => { pauseMusic(); renderCurrentRoute(); },
  });
}
