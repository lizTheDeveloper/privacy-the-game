// Simple mode says things in plain words and names what the player is holding; the finder reads
// itself aloud; a report that can't be opened says why and can be changed.
import { describe, it, expect } from 'vitest';
import { MISSIONS } from '../src/data/missions.js';
import { createInitialState, markMissionStarted } from '../src/state.js';
import { setReadLevel, setGear, plainWords } from '../src/utils/reading.js';
import { plainStep, phoneParts } from '../src/utils/phone.js';
import { deviceKind, deviceWords } from '../src/utils/browser-check.js';
import { reportChoice, reportLabel } from '../src/data/simple-report.js';
import { renderBriefing } from '../src/screens/briefing.js';
import { renderPasswordFinder } from '../src/screens/password-finder.js';
import { setPasswordPlaces } from '../src/utils/password-places.js';
import { NO_REPORT_LINE, setFinderAnswer } from '../src/data/password-finder.js';

const simple = () => setGear(setGear(setReadLevel(createInitialState(), 'simplest'), 'phone', 'iphone'), 'computer', 'windows');

describe('plain words in Simple mode', () => {
  it('no report question or choice says secure or secured', () => {
    for (const m of MISSIONS.filter((x) => !x.legacy)) {
      for (const q of m.debriefQs || []) {
        expect(reportLabel(q, m.id), m.id).not.toMatch(/\bsecured?\b|\brecon\b|\baudit\b/i);
        for (const o of q.options || []) expect(reportChoice(o.text, m.id, o.value), m.id).not.toMatch(/\bsecured?\b|\brecon\b|\baudit\b/i);
      }
    }
  });

  it('mission names drop the game’s words', () => {
    for (const m of MISSIONS.filter((x) => !x.legacy)) {
      expect(plainWords(m.title), m.id).not.toMatch(/\bSecure\b|\bRecon\b|\bAudit\b|\bHarden\b|\bLockdown:|\bIntel\b/);
    }
  });

  it('keeps other sites’ labels', () => {
    expect(plainStep('Open Use secure DNS. Turn it on.')).toContain('Use secure DNS');
    expect(phoneParts({ text: 'Save your backup codes in a secure location' }).join(' ')).toBe('Save your backup codes in a safe place');
  });
});

describe('"this phone" is only said on a phone', () => {
  it.each([
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 0, 'phone'],
    ['Mozilla/5.0 (Linux; Android 15; Pixel 9) Mobile Safari', 0, 'phone'],
    ['Mozilla/5.0 (Linux; Android 15; SM-X700)', 0, 'device'],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5, 'device'],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0, 'computer'],
    ['Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 0, 'computer'],
    ['', 0, 'phone'],
  ])('%s', (ua, touch, kind) => expect(deviceKind(ua, touch)).toBe(kind));

  it('names the computer, and still means the phone when it is lost', () => {
    expect(deviceWords('Sign in on this phone.', 'computer')).toBe('Sign in on this computer.');
    expect(deviceWords('In case you lose this phone.', 'computer')).toBe('In case you lose your phone.');
    expect(deviceWords('This phone is old.', 'device')).toBe('This device is old.');
  });
});

describe('a finder that found nothing', () => {
  const DISCORD = 'discord-recon-password';

  it('leads to the no-report step, which says why and offers Change', () => {
    const s = markMissionStarted(setPasswordPlaces(simple(), ['none']), DISCORD);
    const html = renderBriefing(s, DISCORD);
    expect(html).toContain('there is no report to check here');
    expect(html).toContain(NO_REPORT_LINE);
    expect(html).toContain('data-action="set-password-manager" data-pm="">Change</button>');
  });

  it('the finder has Read it to me, saying what is on the screen', () => {
    let s = simple();
    for (const [k, v] of [['where', 'computer'], ['browser', 'edge']]) s = setFinderAnswer(s, k, v);
    const html = renderPasswordFinder(s);
    const lines = JSON.parse(/data-say-lines="([^"]*)"/.exec(html)[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
    expect(lines).toContain('Look in Edge on your computer.');
    expect(lines).toContain('Do you see your accounts there, like your email?');
    expect(lines).toContain('Yes, I see my accounts');
  });
});
