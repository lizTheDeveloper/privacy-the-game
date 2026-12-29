import { describe, it, expect, beforeEach } from 'vitest';
import { renderBriefing } from '../src/screens/briefing.js';
import { createInitialState, markMissionStarted } from '../src/state.js';
import { MISSIONS } from '../src/data/missions.js';
import { setStepAnswer, setReadLevel, visibleSteps, stepKey, markStep } from '../src/utils/reading.js';
import { markOpened, markPageOpened, clearOpened } from '../src/utils/opened-steps.js';

// Simplest on a phone (Liz 2026-11-17): a big Back at the top left, one thing to do at a time,
// DONE only after the step's site is open, and every step says which site it happens on.
const ID = 'yahoo-recon-breach';
const mission = MISSIONS.find((m) => m.id === ID);
const started = (level) => markMissionStarted(setReadLevel(createInitialState(), level), ID);
const steps = (s) => visibleSteps(mission, s);
const doneButton = /data-action="step-done"/;

beforeEach(() => clearOpened());

describe('Simplest step screens', () => {
  it('hold DONE back until OPEN is tapped, and make OPEN the big button', () => {
    const s = started('simplest');
    const first = steps(s)[0];
    expect(first.url).toBeTruthy();
    const before = renderBriefing(s, ID);
    expect(before).not.toMatch(doneButton);
    expect(before).toMatch(/class="btn-primary focus-go focus-open simple-open"[^>]*>OPEN THE WEBSITE/);
    expect(before).toContain('<span class="simple-host">haveibeenpwned.com</span>');

    markOpened(ID, stepKey(first));
    const after = renderBriefing(s, ID);
    expect(after).toMatch(doneButton);
    expect(after).toContain('Open the website again');
  });

  it('say which site a step without a link happens on', () => {
    let s = started('simplest');
    s = markStep(s, ID, stepKey(steps(s)[0]), 'done');
    // Ticked by hand, never opened: no "again".
    expect(renderBriefing(s, ID)).toMatch(/Open <b>haveibeenpwned\.com<\/b><\/a>/);
    markPageOpened(ID, steps(s)[0].url);
    const html = renderBriefing(s, ID);
    expect(html).toMatch(/class="simple-where"[^>]*>.*Open <b>haveibeenpwned\.com<\/b> again/s);
    // What to do comes first; the way back to the site is under it (layout audit 2026-11-20).
    expect(html.indexOf('class="focus-step-text"')).toBeLessThan(html.indexOf('class="simple-where"'));
    expect(html).toContain('“Email address” box');
    expect(html).not.toContain('box at the top');
    expect(html).toMatch(doneButton); // nothing to open on this step
  });

  it('keep one copy of the steps, a big Back, and where you are in words', () => {
    const html = renderBriefing(started('simplest'), ID);
    expect(html).toContain('class="simple-back"');
    expect(html).toContain('data-action="show-briefing"'); // Back from step 1 is the briefing
    expect(html).toContain('Step 1 of');
    expect(html).not.toContain('focus-steps-peek');
    expect(html).not.toContain('mission-trail');
    expect((html.match(/Finished already\? Report back/g) || []).length).toBe(1); // the one shortcut to the report
    expect((html.match(/data-action="read-aloud"/g) || []).length).toBe(1);
    expect(html).toContain('brief-simple'); // the score bar and Support step aside (style.css)
  });

  it('Back from a later step goes to the step before', () => {
    let s = started('simplest');
    s = markStep(s, ID, stepKey(steps(s)[0]), 'done');
    expect(renderBriefing(s, ID)).toMatch(/class="simple-back" data-action="step-back"/);
  });
});

describe('Full intel keeps its step screen', () => {
  it('shows DONE without opening the site, and keeps its list and links', () => {
    const html = renderBriefing(started('full'), ID);
    expect(html).toMatch(doneButton);
    expect(html).toContain('focus-steps-peek');
    expect(html).not.toContain('brief-simple');
    // The step says "Open haveibeenpwned.com", so its button just says OPEN.
    expect(html).toMatch(/class="btn-secondary focus-open"[^>]*>OPEN &#8599;/);
  });
});

describe('Simple shared addresses', () => {
  for (const account of ['google', 'microsoft', 'apple_id']) {
    for (const check of ['login', 'breach']) {
      const id = account + '-recon-' + check;
      it(id + ' asks once and waits to ask about a different address', () => {
        const state = markMissionStarted(setReadLevel(createInitialState(), 'simplest'), id);
        const question = MISSIONS.find(m => m.id === id).debriefQs[0];
        const page = value => renderBriefing(setStepAnswer(state, id, question.id, value), id);
        expect(page(null).match(/<legend>/g)).toHaveLength(1);
        expect(page(question.options[0].value)).toContain('data-action="file-from-steps"');
        expect(page('different-address')).toContain('data-action="step-done"');
        expect(page('different-address').match(/<legend>/g)).toHaveLength(1);
      });
    }
  }
});

describe('Simple email checks', () => {
  const gmail = 'gmail-recon-breach';
  const render = answers => {
    let s = markMissionStarted(setReadLevel(createInitialState(), 'simplest'), gmail);
    const m = MISSIONS.find(mission => mission.id === gmail);
    markOpened(gmail, stepKey(visibleSteps(m, s)[0]));
    for (const [key, value] of Object.entries(answers)) s = setStepAnswer(s, gmail, key, value);
    return renderBriefing(s, gmail);
  };

  it('only asks one question at a time and never treats No as a breach count', () => {
    for (const [answers, question] of [
      [{}, 'Did you see “Good news”?'],
      [{ 'finding:yes': 'yes' }, 'How many breaches?'],
      [{ finding: '3plus-breaches' }, 'Did you see “Passwords”?'],
    ]) {
      const html = render(answers);
      expect(html.match(/<legend>.*?<\/legend>/g)).toEqual([`<legend>${question}</legend>`]);
      expect(html).not.toContain('data-action="file-from-steps"');
    }
  });

  it('reserves Not sure for the password question', () => {
    for (const answers of [{}, { 'finding:yes': 'yes' }]) {
      const html = render(answers);
      expect(html).not.toMatch(/not sure/i);
      expect(html).toMatch(/<summary>Help<\/summary>[\s\S]*I couldn’t check/);
      expect(html.match(/class="focus-ask-opt"/g)).toHaveLength(2);
    }
    expect(render({ finding: '1-2-breaches' })).toContain('Not sure');
  });

  it('offers Save after a complete answer or an explicit skip', () => {
    for (const finding of ['no-breaches', 'skip']) {
      expect(render({ finding })).toContain('data-action="file-from-steps"');
    }
  });
});
