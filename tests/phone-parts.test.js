import { expect, it } from 'vitest';
import { MISSIONS } from '../src/data/missions.js';
import { createInitialState } from '../src/state.js';
import { markStep, visibleSteps } from '../src/utils/reading.js';
import { setPasswordPlaces } from '../src/utils/password-places.js';
import { phoneParts, movePhone, phonePosition } from '../src/utils/phone.js';
import { stepKey } from '../src/utils/step-key.js';

it('keeps Simple instructions short across built-in missions and password variants', () => {
  const issues = [];
  for (const mission of MISSIONS.filter(m => !m.legacy)) {
    const variants = { ...mission.stepsByManager, ...mission.reportSteps };
    for (const place of ['', ...Object.keys(variants)]) {
      const state = setPasswordPlaces(createInitialState(), place.split('+'));
      for (const step of visibleSteps(mission, state)) {
        for (const line of phoneParts(step)) {
          if (!line.trim() || line.split(/\s+/).length > 20 || line.split(/→|\s>\s/).length > 2)
            issues.push([mission.id, line]);
        }
      }
    }
  }
  expect(issues).toEqual([]);
});

it('resumes the same instruction after reload and clears it on completion', () => {
  const id = 'instagram-fortify-lockdown';
  const state = createInitialState();
  const [first, second] = visibleSteps(MISSIONS.find(m => m.id === id), state);
  const key = stepKey(first);
  expect(phoneParts(first)).toHaveLength(3);
  const saved = JSON.parse(JSON.stringify(movePhone(state, id, key, 1)));
  expect(phonePosition(saved, id, first, 3)).toBe(1);
  expect(phonePosition(saved, id, second, 3)).toBe(0);
  expect(phonePosition(saved, id, first, 1)).toBe(0);
  expect(phonePosition(markStep(saved, id, key, 'done'), id, first, 3)).toBe(0);
});

function mobileSteps(id, phone, extra = {}) {
  const state = { ...createInitialState(), gear: { phone, computer: 'none' }, ...extra };
  return visibleSteps(MISSIONS.find(m => m.id === id), state, 'simplest');
}

it('checks both phone-only profiles for every active mission, including manager steps', () => {
  const issues = [];
  for (const { id } of MISSIONS.filter(m => !m.legacy)) {
    for (const phone of ['iphone', 'android']) {
      const steps = mobileSteps(id, phone, { passwordManager: phone === 'iphone' ? 'apple' : 'google' });
      const lines = steps.flatMap(phoneParts);
      if (!lines.length || steps.some(s => /^about:|^chrome:/.test(s.url))
        || lines.some(line => !line?.trim() || line.split(/\s+/).length > 20 || /chrome:\/\//.test(line))) {
        issues.push([id, phone]);
      }
    }
  }
  expect(issues).toEqual([]);
});

it('only shows matching paths inside a shared phone settings step', () => {
  const id = 'device_security-fortify-phone';
  const iphone = mobileSteps(id, 'iphone').flatMap(phoneParts);
  const android = mobileSteps(id, 'android').flatMap(phoneParts);
  expect(iphone.join(' ')).toContain('Auto-Lock');
  expect(android.join(' ')).toContain('Screen timeout');
  expect(iphone.some(line => /^On Android/.test(line))).toBe(false);
  expect(android.some(line => /^On iPhone/.test(line))).toBe(false);
});

it('drops a stale second password place when there is no computer', () => {
  const steps = mobileSteps('gmail-fortify-password', 'iphone', { passwordManager: 'apple', passwordPlaces: ['apple', 'google'] });
  expect(steps.flatMap(phoneParts).join(' ')).not.toMatch(/Now update|On your Mac|In Chrome/);
});

it('offers a way past scanning a code on the same phone and preserves progress keys', () => {
  const id = 'gmail-fortify-2fa-upgrade';
  const steps = mobileSteps(id, 'android');
  expect(steps.map(stepKey)).toEqual(MISSIONS.find(m => m.id === id).steps.map(stepKey));
  expect(phoneParts(steps[1])[steps[1].passkeyChoice]).toMatch(/Passkey/);
  expect(phoneParts(steps[1]).join(' ')).toContain('manual setup');
});

it('keeps the updated broker opt-outs in short phone steps', () => {
  const whitepages = mobileSteps('people_search-fortify-web-forms', 'iphone')
    .find(step => step.url === 'https://www.whitepages.com/suppression-requests');
  expect(phoneParts(whitepages)).toEqual([
    'In another tab, search your name on whitepages.com.',
    'Copy the web address of your listing.',
    'Return to the opt-out page. Paste that address.',
  ]);
  const spydialer = mobileSteps('people_search-fortify-extended-sweep-2', 'android')
    .find(step => step.url === 'https://www.spydialer.com/optout');
  expect(phoneParts(spydialer)).toEqual([
    'On SpyDialer, enter your name and email to request the opt-out link.',
    'Open the link SpyDialer emails you.',
    'Fill in the form to match your listing.',
  ]);
});
