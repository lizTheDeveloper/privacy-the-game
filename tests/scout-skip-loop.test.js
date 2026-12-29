// Players reported a "send to scout" loop: they tapped DONE / SEND TO SCOUT on a check they
// couldn't make ("Couldn't check"), the game filed it as skipped and returned to the district,
// and START opened on the same SEND IT TO SCOUT card with the same answers, which filed the same
// skip again. Nothing said what happened. A skipped filing now starts the mission over from step 1
// (its ticks and step answers are spent) and Scout says it was kept open.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { bootApp } from './helpers/app-harness.mjs';
import { createInitialState, markMissionStarted } from '../src/state.js';
import { MISSIONS } from '../src/data/missions.js';
import { visibleSteps, stepKey, markStep, setStepAnswer, progressFor } from '../src/utils/reading.js';
import { renderBriefing } from '../src/screens/briefing.js';
import { renderNext } from '../src/screens/next.js';

vi.setConfig({ testTimeout: 30000 });
afterEach(() => vi.unstubAllGlobals());

const M = MISSIONS.find((m) => m.id === 'apple_id-recon-breach');

// Every step ticked, "Same address?" answered "Couldn't check", the last DONE about to send.
function allDoneCouldntCheck() {
  let s = markMissionStarted(createInitialState(), M.id);
  s = setStepAnswer(s, M.id, 'same_address', 'skip');
  const keys = visibleSteps(M, s).map(stepKey);
  for (const k of keys.slice(0, -1)) s = markStep(s, M.id, k, 'done');
  const last = keys.at(-1);
  const index = Number(renderBriefing(s, M.id).match(/data-phone-total="(\d+)"/)[1]) - 1;
  s.stepProgress[M.id].phone = { key: last, index };
  return { s, last };
}

describe('a skipped filing does not loop', () => {
  it('before the last DONE the card says it sends', () => {
    const { s } = allDoneCouldntCheck();
    expect(renderBriefing(s, M.id)).toContain('DONE &#10003; SEND TO SCOUT');
  });

  it('filing "Couldn\'t check" resets the steps, so START is step 1 and not SEND IT TO SCOUT again', async () => {
    const { s, last } = allDoneCouldntCheck();
    const h = await bootApp({ state: s, hash: `#/mission/${M.id}/briefing` });
    await h.click('step-done', { mission: M.id, step: last });
    const after = h.state();
    expect(after.missions[M.id].status).toBe('skipped');
    // The skip is on record, the step progress is not.
    expect(after.stepProgress?.[M.id]).toBeUndefined();
    const p = progressFor(after, M.id, visibleSteps(M, after));
    expect(p.handled).toBe(0);
    const again = renderBriefing(after, M.id);
    expect(again).not.toContain('SEND IT TO SCOUT');
    expect(again).not.toContain('SEND TO SCOUT');
    expect(again).toContain(M.debriefQs[0].label);
    expect(again).not.toContain('data-action="file-from-steps"');
  });

  it('Scout says it was kept open, not that it was sent (Simple mode)', async () => {
    const { s, last } = allDoneCouldntCheck();
    const h = await bootApp({ state: { ...s, level: 'simplest', mode: 'simplest' }, hash: `#/mission/${M.id}/briefing` });
    await h.click('step-done', { mission: M.id, step: last });
    const html = renderNext(h.state(), { filed: { id: M.id, reaction: { line: "I've kept this one open.", feeling: 'thinkingA' } } });
    expect(html).toContain('Saved for later');
    expect(html).not.toContain('Sent to Scout');
  });
});
