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
