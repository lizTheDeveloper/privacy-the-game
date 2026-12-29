// "Where are your passwords saved?" on every step that sends the player to their password report
// (data/missions-passwords.js reportStepsByManager).
import { describe, it, expect } from 'vitest';
import { MISSIONS } from '../src/data/missions.js';
import { renderBriefing } from '../src/screens/briefing.js';
import { createInitialState, markMissionStarted } from '../src/state.js';
import { setReadLevel, setGear, markStep, visibleSteps, stepKey } from '../src/utils/reading.js';
import { missionSteps, fileDebrief, prefillAnswer, notApplicableAnswers, missionEventData } from '../src/utils/debrief.js';
import { stepReportAnswers } from '../src/utils/step-report.js';
import { setPasswordPlaces } from '../src/utils/password-places.js';
import { passwordResetNeed } from '../src/utils/password-need.js';
import { stuckHelp, helpPanel } from '../src/components/walkthrough.js';

const byId = (id) => MISSIONS.find((m) => m.id === id);
const REPORT = MISSIONS.filter((m) => !m.legacy && m.steps.some((st) => st.report));
const FB = byId('facebook-recon-password');
const STREAM = byId('streaming-fortify-passwords');
const simple = () => setGear(setGear(setReadLevel(createInitialState(), 'simplest'), 'phone', 'iphone'), 'computer', 'windows');

describe('password report steps ask where the passwords are saved first', () => {
  it('covers the account checks and the streaming one', () => {
    expect(REPORT.length).toBeGreaterThanOrEqual(21);
    for (const m of REPORT) expect(m.stepsByManager, m.id).toBeTruthy();
  });

  it('asks before the step, with "I don’t know" and "I don’t save passwords"', () => {
    for (const m of REPORT) {
      let s = markMissionStarted(simple(), m.id);
      // Steps before the report (on the service's own site) come first.
      for (const st of visibleSteps(m, s)) { if (st.report) break; s = markStep(s, m.id, stepKey(st), 'done'); }
      const h = renderBriefing(s, m.id);
      expect(h, m.id).toContain('data-pm-ask');
      expect(h, m.id).toContain('I don’t know. Help me find them');
      expect(h, m.id).toContain('data-pm="none">I don’t save passwords (or I write them down)');
      expect(h, m.id).toContain(`#/passwords?from=${m.id}`);
    }
  });

  it('never asks twice: an answer given once shows the step, told for that place', () => {
    const s = markMissionStarted(setPasswordPlaces(simple(), ['apple']), FB.id);
    const h = renderBriefing(s, FB.id);
    expect(h).not.toContain('data-pm-ask');
    expect(h).toContain('open the “Passwords” app');
    expect(renderBriefing(markMissionStarted(s, STREAM.id), STREAM.id)).not.toContain('data-pm-ask');
  });

  it('the finder’s way back lands on the same step, with the same ticks', () => {
    let s = markMissionStarted(simple(), STREAM.id);
    const before = visibleSteps(STREAM, s);
    // What finder-done does (app.js), then the briefing route it goes to.
    s = setPasswordPlaces(s, ['google']);
    const after = visibleSteps(STREAM, s);
    expect(stepKey(after[0])).toBe(stepKey(before[0]));
    expect(renderBriefing(s, STREAM.id)).toContain(`data-step-card data-step-key="${stepKey(before[0])}"`);
  });

  it('a mission already past its report step is not asked mid-way', () => {
    const AMAZON = byId('amazon-recon-activity');
    let s = markMissionStarted(simple(), AMAZON.id);
    for (const st of visibleSteps(AMAZON, s).slice(0, 2)) s = markStep(s, AMAZON.id, stepKey(st), 'done');
    expect(renderBriefing(s, AMAZON.id)).not.toContain('data-setup-card');
  });

  it('gives each device its own taps', () => {
    const open = (s) => missionSteps(FB, s)[0];
    const mac = setGear(setGear(createInitialState(), 'phone', 'android'), 'computer', 'mac');
    expect(open(setPasswordPlaces(mac, ['apple'])).text).toContain('On your Mac');
    expect(open(setPasswordPlaces(simple(), ['apple'])).text).toContain('On your iPhone');
    expect(open(setPasswordPlaces(simple(), ['google'])).text).toContain('open Chrome');
    expect(open(setPasswordPlaces(createInitialState(), ['google'])).url).toBe('https://passwords.google.com/checkup');
    for (const pm of ['edge', 'firefox', '1password', 'bitwarden', 'lastpass', 'dashlane', 'proton', 'other']) {
      expect(open(setPasswordPlaces(createInitialState(), [pm])).text, pm).toContain('Facebook');
    }
    const two = missionSteps(FB, setPasswordPlaces(createInitialState(), ['apple', 'google']));
    expect(two.slice(0, 2).map((st) => st.place.kind)).toEqual(['phone', 'computer']);
    expect(stepKey(two[0])).not.toBe(stepKey(two[1]));
  });

  it('Help is about the device, never the service’s account page', () => {
    for (const pm of [null, 'apple', 'google', 'edge']) {
      const s = pm ? setPasswordPlaces(simple(), [pm]) : { ...simple(), stepProgress: { [FB.id]: { setup: 'skipped' } } };
      const h = renderBriefing(markMissionStarted(s, FB.id), FB.id);
      const help = h.slice(h.indexOf('class="walk-help"'), h.indexOf('SKIP THIS STEP'));
      expect(help, String(pm)).not.toMatch(/accountscenter|Accounts Center/i);
      expect(help, String(pm)).toContain('I don’t know where my passwords are');
    }
    const step = missionSteps(FB, setPasswordPlaces(simple(), ['apple']))[0];
    expect(stuckHelp(step).join(' ')).toContain('Passwords');
    expect(helpPanel({ mission: FB, step, key: 'k' })).toContain(`#/passwords?from=${FB.id}`);
  });
});

describe('"I don’t save passwords" makes the check not apply', () => {
  const none = () => setPasswordPlaces(simple(), ['none']);

  it('tells one step with no report to open', () => {
    for (const m of REPORT) {
      const text = missionSteps(m, none()).map((st) => st.text).join(' ');
      expect(text, m.id).toContain('there is no report to check here');
      expect(text, m.id).not.toMatch(/security report|Password Checkup|Watchtower|reused/i);
    }
  });

  it('records pw-none: filed, not skipped, not a leak', () => {
    const DISCORD = byId('discord-recon-password');
    const answers = stepReportAnswers(none(), DISCORD);
    expect(answers).toEqual({ pw_status: 'pw-none' });
    const out = fileDebrief(none(), DISCORD, answers);
    expect(out.state.missions[DISCORD.id]).toMatchObject({ status: 'completed', pw_status: 'pw-none' });
    expect(passwordResetNeed(out.state, 'discord')).toBe('unknown');
  });

  it('is already picked on a longer report, and on the streaming one', () => {
    expect(prefillAnswer(FB.debriefQs[0], FB, none())).toBe('pw-none');
    expect(notApplicableAnswers(none(), STREAM)).toEqual({ finding: 'pw-none' });
    expect(missionEventData(STREAM, { status: 'completed', finding: 'pw-none' }).finding).toBeUndefined();
  });

  it('is nobody else’s answer', () => {
    expect(notApplicableAnswers(setPasswordPlaces(simple(), ['apple']), FB)).toEqual({});
    expect(prefillAnswer(FB.debriefQs[0], FB, createInitialState())).toBeUndefined();
  });

  it('the streaming check has a plain title', () => {
    expect(STREAM.title).toBe('Check your streaming passwords');
    expect(STREAM.steps.map((st) => st.text).join(' ')).not.toContain('\'reused"');
  });
});
