// Simple mode trust fixes (incognito walkthrough, 2026-12-28).
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { stuckHelp } from '../src/components/walkthrough.js';
import { syncGuide, floatGuide, finishGuide, SAVED_MS } from '../src/components/float-guide.js';
import { plainWords, simpleTitle } from '../src/utils/reading.js';
import { PWNED_PASSWORDS_URL } from '../src/data/pwned-passwords-step.js';
import { MISSIONS } from '../src/data/missions.js';

describe('art keeps its space before it loads', () => {
  it('the start screen’s Scout has a size, so the mode buttons don’t move', () => {
    expect(readFileSync('src/app.js', 'utf8')).toMatch(/class="guide-mascot" [^>]*width="100" height="100"/);
    for (const f of ['src/screens/briefing.js', 'src/screens/next.js']) {
      for (const [, img] of readFileSync(f, 'utf8').matchAll(/class="guide-heading">(<img [^>]*>)/g)) expect(img).toMatch(/width="52" height="52"/);
    }
  });
});

describe('Help never asks for a sign-in on a checker', () => {
  const help = (url) => stuckHelp({ text: 'Open it', url }).join(' ');
  it('says the site never needs a password', () => {
    expect(help('https://haveibeenpwned.com')).toContain('This site never needs your password. If it asks for one, close it.');
    expect(help('https://www.spokeo.com/optout')).not.toContain('sign in first');
  });
  it('the page that does take a password says which address to trust', () => {
    expect(help(PWNED_PASSWORDS_URL)).toContain('only if the address says haveibeenpwned.com');
    expect(help(PWNED_PASSWORDS_URL)).not.toContain('never needs your password');
  });
  it('an account’s own page still says to sign in', () => {
    expect(help('https://myaccount.google.com')).toContain('sign in first');
  });
});

describe('the floating steps', () => {
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
  it('says Saved, then closes its window', async () => {
    const drawn = [];
    const ctx = { fillRect() {}, fillText: (t) => drawn.push(t), measureText: () => ({ width: 1 }) };
    const video = {
      play: async () => {}, addEventListener() {},
      requestPictureInPicture: async () => { doc.pictureInPictureElement = video; },
    };
    const doc = {
      pictureInPictureElement: null,
      exitPictureInPicture: vi.fn(async () => { doc.pictureInPictureElement = null; }),
      createElement: (tag) => (tag === 'video' ? video : { getContext: () => ctx, captureStream: () => ({ getTracks: () => [] }) }),
    };
    vi.stubGlobal('document', doc);
    await floatGuide({ dataset: { lines: '["Tap Check."]', after: 'Come back.' } });
    expect(drawn).toEqual(expect.arrayContaining(['Tap Check.', 'Come back.']));
    syncGuide({ querySelector: (s) => (s === '[data-step-card]' ? {} : null) });
    expect(drawn).toContain('Go back to Reclaim City to finish.');
    vi.useFakeTimers();
    finishGuide();
    expect(drawn.at(-1)).toBe('✓ Saved');
    expect(doc.exitPictureInPicture).not.toHaveBeenCalled();
    vi.advanceTimersByTime(SAVED_MS);
    expect(doc.exitPictureInPicture).toHaveBeenCalledOnce();
  });
});

describe('plain names in Simple mode', () => {
  it('no recon or audit in a mission’s Simple name', () => {
    for (const m of MISSIONS.filter((x) => !x.legacy && x.id !== 'streaming-fortify-passwords')) {
      expect(simpleTitle(m), m.id).not.toMatch(/\brecon\b|\baudit\b/i);
      expect(plainWords(m.title), m.id).not.toMatch(/\brecon\b|\baudit\b/i);
    }
    expect(plainWords('Breach Recon: Gmail')).toBe('Check for leaks: Gmail');
  });
});

describe('Amazon’s addresses and cards', () => {
  it('do not send the player back to Your Orders', () => {
    const steps = MISSIONS.find((m) => m.id === 'amazon-recon-activity').steps;
    const step = steps.find((s) => s.text.startsWith('In Your Account'));
    expect(step.page).toBe('https://www.amazon.com/a/addresses');
    expect(step.help).toContain('https://www.amazon.com/cpe/yourpayments/wallet');
    expect(step.help).toContain('Account &amp; Lists');
  });
});
