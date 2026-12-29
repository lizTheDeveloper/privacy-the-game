import { PHONE_LEADS } from '../src/data/phone-leads.js';
import { phoneStepsFor } from '../src/data/phone-routes.js';
import { phoneParts, plainJargon } from '../src/utils/phone.js';
import { REPORT_PROMPTS, reportChoice, reportLabel } from '../src/data/simple-report.js';
// The lines Scout has a recorded voice for (Liz 2026-11-17). Writes collective/voice-lines.json:
// { id: text } for every line of the game's own words that "Read it to me" can read. The voice
// service (collective/service) only ever voices a line on this list, so the list is also the
// most it can ever spend. Run after changing mission or dialogue text:
//   node scripts/voice-lines.mjs
// tests/voice-lines.test.js fails while the file is out of date.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MISSIONS } from '../src/data/missions.js';
import * as DIALOGUE from '../src/data/dialogue.js';
import { DEBRIEF_GREETINGS } from '../src/screens/debrief.js';
import { shortQuestionLabel, setupSay } from '../src/screens/briefing.js';
import { renderPasswordFinder } from '../src/screens/password-finder.js';
import { deviceWords } from '../src/utils/browser-check.js';
import { PLACES, NO_REPORT_LINE } from '../src/data/password-finder.js';
import { PM_BURST_STEPS } from '../src/utils/debrief.js';
import { createInitialState } from '../src/state.js';
import { setReadLevel, setGear } from '../src/utils/reading.js';
import { voiceId, voiceText } from '../src/utils/voice-line.js';
import { WHEN_OPENS, COME_BACK, COME_BACK_MORE, previewText } from '../src/components/site-preview.js';

// Longer than this is not one line (ElevenLabs takes up to 10,000 characters a request).
export const MAX_LINE = 2500;

function strings(value, out, depth = 0) {
  if (depth > 6 || value == null) return;
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) for (const v of value) strings(v, out, depth + 1);
  else if (typeof value === 'object') for (const v of Object.values(value)) strings(v, out, depth + 1);
}

// A Simple mission's "Before you start" card, before anything is answered and once the phone and
// computer are (the card then asks the rest). Only the questions, their choices and the skip
// button: a line that repeats an answer ("Showing steps for Ring") is never listed, so what a
// player picked never leaves the browser. iPhone and Mac keep the same passwords, so the card
// has no devices note (it names the player's devices).
const SIMPLE = setReadLevel(createInitialState(), 'simplest');
const SETUP_STATES = [SIMPLE, setGear(setGear(SIMPLE, 'phone', 'iphone'), 'computer', 'mac')];

export function collectVoiceLines() {
  const texts = Object.values(REPORT_PROMPTS);
  texts.push('Safety', 'Check the address first. Only use haveibeenpwned.com. Never enter a password here.', 'Make your Signal calls safer.');
  texts.push('Let’s fix one password at a time.', 'Start with accounts you see here.', 'Use their Password Reset missions, one at a time.',
    'Yes', 'No', 'Try later', 'Any sign-ins you don’t recognize?', 'Are you sure it wasn’t you?', 'Sure. It wasn’t me',
    'Ask the other people in your home who use this account.', 'Did one of them order it?', 'Yes, it was them', 'No, nobody did');
  texts.push(...PM_BURST_STEPS.flatMap(text => phoneParts({ text })));
  texts.push(...PM_BURST_STEPS, 'All steps done.', 'No reset needed unless you reused this password.', 'Did you recognize these sign-ins?', 'What computer do you use?', 'Windows', 'Mac', 'Chromebook', 'I share one', 'I don’t have one');
  texts.push('Tap Open website.', 'Type your email.', 'Tap “Check”.', 'Never enter your password.',
    'Did you see “Good news”?', 'Yes or no.', 'Yes, no, or not sure.', 'Tap Save.', 'Tap Continue.',
    'How many breaches?', 'One or two, or three or more.', 'Did you see “Passwords”?',
    'Was your email leaked?', 'Tap Start.', 'Tap Keep going.');
  // "Where are my passwords?": its questions and its "go and look" cards. A result card says
  // what the player has, so the browser reads it.
  const browser = (b) => ({ where: 'computer', browser: b });
  const finder = [{}, { where: 'phone' }, { where: 'computer' }, { where: 'app' }, browser('unknown'),
    ...Object.keys(PLACES).map((p) => (['iphone', 'android'].includes(p) ? { where: 'phone', phone: p } : browser(p)))];
  for (const passwordFinder of finder) {
    const html = renderPasswordFinder({ ...SIMPLE, passwordFinder });
    const said = /data-say-lines="([^"]*)"/.exec(html)[1];
    texts.push(...JSON.parse(said.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&amp;/g, '&')));
  }
  texts.push(NO_REPORT_LINE);
  for (const m of MISSIONS) {
    if (m.legacy) continue;
    // The same lines as a computer or a tablet says them.
    for (const line of [PHONE_LEADS[m.id], ...[...(m.steps || []), ...(m.simple?.steps || [])].flatMap((st) => phoneParts(st))]) {
      if (/\bthis phone\b/i.test(line || '')) texts.push(deviceWords(line, 'computer'), deviceWords(line, 'device'));
    }
    texts.push(PHONE_LEADS[m.id], m.lead, m.simple?.lead, m.briefing, m.simple?.scout);
    for (const st of SETUP_STATES) texts.push(...setupSay(st, m));
    strings(m.scoutDialog, texts);
    const steps = [...(m.steps || []), ...(m.simple?.steps || []), ...Object.values(m.stepsByManager || {}).flat(), ...Object.values(m.reportSteps || {}).flat()];
    // How a step reads in the "When it opens:" list of a link step before it (a step after any
    // link: the device questions can take out a step in between).
    for (const list of [m.steps, m.simple?.steps, ...Object.values(m.stepsByManager || {}), ...Object.values(m.reportSteps || {})]) {
      (list || []).forEach((st, i) => { if (!st.url && list.slice(0, i).some((x) => x.url)) texts.push(previewText(st)); });
    }
    for (const phone of ['iphone', 'android']) {
      for (const st of phoneStepsFor(m, steps, phone)) texts.push(...(st.phoneLines || []));
    }
    for (const st of steps) {
      texts.push(st.text, ...phoneParts(st));
      for (const n of st.note || []) texts.push(n.label, n.text);
      // Where a two-places step happens (its chip), and the line when the place changes.
      if (st.place) texts.push(st.place.label, st.place.now, st.place.line);
    }
    for (const q of m.debriefQs || []) {
      // Simple's report cards ask in the step cards' words where they stand alone.
      texts.push(q.label, shortQuestionLabel(m, q), reportLabel(q, m.id), q.hint, q.scout);
      for (const o of q.options || []) texts.push(o.text, reportChoice(o.text, m.id, o.value));
    }
  }
  for (const v of Object.values(DIALOGUE)) if (typeof v !== 'function') strings(v, texts);
  strings(DEBRIEF_GREETINGS, texts);
  texts.push('Follow the steps above and report back when you’re done.', 'Report back — what did you find?');
  // A link step's "before you go" (components/site-preview.js); its steps are the steps' own words.
  texts.push(WHEN_OPENS, COME_BACK, COME_BACK_MORE);
  // As Simple mode words them on screen (utils/phone.js plainScreen).
  texts.push(...texts.filter((t) => typeof t === 'string').map(plainJargon));
  const lines = {};
  for (const t of texts) {
    if (typeof t !== 'string') continue;
    const spoken = voiceText(t);
    if (!spoken || spoken.length > MAX_LINE || !/[a-z]/i.test(spoken)) continue;
    lines[voiceId(t)] = spoken;
  }
  return Object.fromEntries(Object.entries(lines).sort(([a], [b]) => a.localeCompare(b)));
}

export const VOICE_LINES_FILE = new URL('../collective/voice-lines.json', import.meta.url);
// The ids alone, for the game: it asks for a recording only of a line on the list, so a line with
// anything of the player's in it (their numbers, their own missions) never leaves the browser,
// not even as a hash. Loaded the first time someone taps Read it to me.
export const VOICE_IDS_FILE = new URL('../src/data/voice-ids.txt', import.meta.url);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const lines = collectVoiceLines();
  writeFileSync(VOICE_LINES_FILE, `${JSON.stringify(lines, null, 0).replace(/","/g, '",\n"')}\n`);
  writeFileSync(VOICE_IDS_FILE, `${Object.keys(lines).join('\n')}\n`);
  const chars = Object.values(lines).reduce((n, t) => n + t.length, 0);
  console.log(`${Object.keys(lines).length} lines, ${chars} characters`);
}
