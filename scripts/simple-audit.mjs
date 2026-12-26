// Run via scripts/simple-audit.py. Use the public renderers and phone CSS in Chromium.
// Cards are independent samples, not a prediction of how often any player sees a card.
import { MISSIONS } from '../src/data/missions.js';
import { createInitialState, markMissionStarted } from '../src/state.js';
import { renderBriefing } from '../src/screens/briefing.js';
import { renderDebrief, showDebriefCard } from '../src/screens/debrief.js';
import { syncGuide } from '../src/components/float-guide.js';
import { setPasswordPlaces } from '../src/utils/password-places.js';
import { clearOpened, markOpened } from '../src/utils/opened-steps.js';
import { setReadAloud, setReadLevel, setGear, gearQuestions, visibleSteps, stepKey, markStep, setStepAnswer } from '../src/utils/reading.js';

const root = document.querySelector('#app');
const initial = setReadAloud(setReadLevel(createInitialState(), 'simplest'), true);
const words = text => (text.match(/[\p{L}\p{N}]+(?:[.’'-][\p{L}\p{N}]+)*/gu) || []).length;
const visible = el => !el.closest('details:not([open])') && el.getClientRects().length > 0;
const elements = css => [...root.querySelectorAll(css)].filter(visible);
const textOf = css => elements(css).map(el => el.innerText).join('\n');

// Heuristic for editorial review. A path can request several taps without any verbs.
// Never count alternatives (e.g. Yes and No) as multiple questions.
function actionSignals(prompt) {
  const taps = (prompt.match(/→|\s>\s/g) || []).length;
  const verbs = prompt.match(/(?:^|[\n.,;:!?]\s*|\b(?:and|then|also|next|or)\s+)(?:open|tap|click|type|enter|find|check|look|pick|choose|select|go|visit|read|scroll|save|set|copy|paste|download|sign|log|remove|delete|change|turn|switch|enable|disable|add|ask|call|send|write|make|press|swipe|close|return|take|search|follow|review|use|create|run|install|repeat|confirm|update|reset|keep|stop|share|start|finish|submit|allow|block|cancel|wait|verify|compare|note|generate)\b/gi);
  return taps + (verbs?.length || 0);
}

function sample(mission, variant, screen, step = '', part = '') {
  const text = root.innerText.replace(/\s+/g, ' ').trim();
  const speech = JSON.parse(root.querySelector('[data-say-lines]')?.dataset.sayLines || '[]').join(' ');
  const instruction = textOf('.focus-step-text, .site-preview-steps li, .guide-card > ol li, .focus-note[open] p, .focus-lead');
  const floating = elements('[data-action="float-guide"]')[0];
  const overlay = JSON.parse(floating?.dataset.lines || '[]').join('\n');
  const questions = elements('fieldset.focus-ask-q, [data-gear-ask], [data-debrief] [data-question].is-card-now, [data-checklist-card].is-card-now, [data-pm-ask]').length;
  return {
    mission: mission.id, variant, screen, step, part, words: words(text), spoken_words: words(speech),
    visible_questions: questions, action_signals: actionSignals(instruction) + questions,
    instruction_words: words(instruction), instruction: instruction.replace(/\s+/g, ' ').trim(),
    floating_words: words(overlay), floating_signals: actionSignals(overlay), text,
  };
}

// Each device choice individually and every named password-manager route, including pairs.
function* variants(mission, state) {
  yield ['default', state];
  for (const { group, options } of gearQuestions(visibleSteps(mission, state))) {
    for (const option of options) yield [group + '=' + option, setGear(state, group, option)];
  }
  for (const key of Object.keys(mission.stepsByManager || mission.reportSteps || {})) {
    yield ['password=' + key, setPasswordPlaces(state, key.split('+'))];
  }
}

// Supply only ancestor answers needed to reach each report question. This includes
// conditional follow-ups, even when the default path never reveals them.
function report(mission, target) {
  let state = initial;
  for (let q = target; q.showIf; ) {
    const condition = q.showIf;
    q = mission.debriefQs.find(item => item.id === condition.question);
    const value = condition.values?.[0] ?? (q.type === 'number' ? '5' : q.options.find(o => !condition.notValues.includes(o.value)).value);
    state = setStepAnswer(state, mission.id, q.id, value);
  }
  root.innerHTML = renderDebrief(state, mission.id);
  const group = root.querySelector('[data-question="' + CSS.escape(target.id) + '"]');
  if (!group || group.hidden) throw new Error('Unreachable report question ' + mission.id + '/' + target.id);
  showDebriefCard(root, group);
  return sample(mission, 'default', 'report', target.id);
}

function audit(mission) {
  const rows = [];
  const id = mission.id;
  const draw = state => {
    root.innerHTML = renderBriefing(state, id);
    syncGuide(root);
  };
  clearOpened();
  draw(initial);
  rows.push(sample(mission, 'default', 'briefing'));
  const start = markMissionStarted(initial, id);
  for (const setup of [start, setGear(start, 'phone', 'iphone'), setGear(setGear(start, 'phone', 'iphone'), 'computer', 'none')]) {
    draw(setup);
    if (!root.querySelector('[data-setup-card]')) break;
    const row = sample(mission, 'default', 'setup', Object.keys(setup.gear || {}).length + 1);
    if (row.text !== rows.at(-1).text) rows.push(row);
  }
  for (const [variant, profile] of variants(mission, start)) {
    clearOpened();
    let state = { ...profile, stepProgress: { [id]: { setup: 'skipped' } } };
    const steps = visibleSteps(mission, state);
    const seen = new Set();
    for (const [i, step] of steps.entries()) {
      const key = stepKey(step);
      if (seen.has(key)) continue; // a previously ticked duplicate cannot become current
      seen.add(key);
      for (let index = 0, total = 1; index < total; index++) {
        const progress = { ...state.stepProgress[id], phone: { key, index } };
        const current = { ...state, stepProgress: { [id]: progress } };
        draw(current);
        const card = root.querySelector('[data-phone-total]');
        if (card) {
          total = Number(card.dataset.phoneTotal);
          if (Number(card.dataset.phoneIndex) !== index || !(total >= 1 && total <= 100)) {
            throw new Error('Unexpected card ' + id + '/' + key + '/' + index);
          }
        }
        rows.push(sample(mission, variant, 'step', i + 1, index + 1));
        if (step.url && index === 0) {
          markOpened(id, key);
          draw(current);
          // Some links are replaced by their question as soon as the site opens.
          total = Number(root.querySelector('[data-phone-total]')?.dataset.phoneTotal ?? total);
          const opened = sample(mission, variant, 'opened', i + 1, index + 1);
          if (opened.text !== rows.at(-1).text) rows.push(opened);
        }
        // Sample the follow-ups exposed by a positive answer, a nonzero
        // breach count, and an all-clear response. Do not submit the report.
        if (variant === 'default' && elements('[data-action="step-answer"]').length) {
          const choices = elements('[data-action="step-answer"]').map(el => el.dataset);
          const first = choices[0]?.question;
          const answers = choices.filter(o => o.question === first || o.question.endsWith(':yes') || o.question === 'finding')
            .map(o => [o.question, o.value]);
          if (choices.some(o => o.question === 'finding:yes')) answers.push(['finding', '1-2-breaches']);
          for (const [q, value] of answers) {
            draw(setStepAnswer(current, id, q, value));
            rows.push(sample(mission, variant, 'answer', i + 1, q + '=' + value));
          }
        }
      }
      if (mission.simple?.quickCheck) break;
      state = markStep(state, id, key, 'done');
    }
    if (variant === 'default' && !mission.simple?.quickCheck) {
      draw(state);
      rows.push(sample(mission, variant, 'finish'));
    }
  }
  for (const q of mission.debriefQs) rows.push(report(mission, q));
  const list = root.querySelector('[data-checklist-card]');
  if (list) {
    showDebriefCard(root, list);
    rows.push(sample(mission, 'default', 'checklist'));
  }
  return rows;
}

const live = MISSIONS.filter(m => !m.legacy);
export const count = live.length;
export const batch = (start, size) => live.slice(start, start + size).flatMap(audit);
