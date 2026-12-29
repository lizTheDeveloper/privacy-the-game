import { describe, it, expect, beforeEach } from 'vitest';
import { MISSIONS } from '../src/data/missions.js';
import { ACCOUNTS } from '../src/data/accounts.js';
import { createInitialState } from '../src/state.js';
import { renderBriefing, stepLink } from '../src/screens/briefing.js';
import { setStepAnswer, visibleSteps, stepKey, markStep } from '../src/utils/reading.js';
import { clearOpened, markPageOpened } from '../src/utils/opened-steps.js';
import { movePhone } from '../src/utils/phone.js';

// Final persona replay: "Open Your Payments. Check saved cards." opened Amazon's address book,
// and "Check that the email and phone number are yours." opened Your Orders. A step's OPEN link
// is its own page, or the site's front page: never another step's.
beforeEach(() => clearOpened());

const own = (step) => [step.url, step.page, ...(step.pages || [])].filter(Boolean);
const front = (url) => { try { const u = new URL(url); return u.pathname === '/' && !u.search && !u.hash; } catch { return false; } };

function lists(mission) {
  const out = [mission.steps, mission.simple?.steps];
  for (const passwordManager of ['', 'apple', 'google', 'none']) {
    for (const level of ['simplest', 'full']) {
      out.push(visibleSteps(mission, { ...createInitialState(), passwordManager }, level));
    }
  }
  return out.filter(Boolean);
}

describe('a step never opens another step’s page for a new destination', () => {
  const NEW_PLACE = /^(?:(?:also|then|next|now|separately)[,:]? )?(?:open|go to|visit|(?:tap|click) (?:on )?(?:your )?(?:account|settings)\b)/i;

  it('over every mission: its own page, the page already open, or for a new place the front page', () => {
    const bad = [];
    for (const mission of MISSIONS) {
      const account = ACCOUNTS[mission.accountId];
      for (const steps of lists(mission)) {
        steps.forEach((step, i) => {
          const link = stepLink(steps, i, account);
          if (!link || own(step).includes(link) || front(link)) return;
          // Nothing earlier to carry on from: the account's own page is the mission's.
          if (link === account?.securityUrl) return;
          const carried = steps.slice(0, i).some((st, j) => stepLink(steps, j, account) === link);
          if (!carried || NEW_PLACE.test(step.text)) bad.push(`${mission.id} #${i}: ${link}`);
        });
      }
    }
    expect([...new Set(bad)]).toEqual([]);
  });

  const find = (id, words) => {
    const steps = MISSIONS.find((m) => m.id === id).steps;
    const i = steps.findIndex((st) => words.test(st.text));
    expect(i).toBeGreaterThan(0);
    return { steps, i };
  };

  it('a step that carries on keeps the page the one before opened', () => {
    const devices = find('google-recon-login', /Sign out of any you don’t recognize/);
    expect(stepLink(devices.steps, devices.i)).toBe('https://myaccount.google.com/security');
    const look = find('gmail-recon-login', /Look for devices or locations/);
    expect(stepLink(look.steps, look.i)).toBe('https://myaccount.google.com/security');
    const password = find('yahoo-fortify-password', /Set a new unique password/);
    expect(stepLink(password.steps, password.i)).toBe('https://login.yahoo.com/account/security');
  });

  it('a new place with no page of its own gets the site’s front page', () => {
    const two = find('twitter-fortify-lockdown', /Two-factor authentication/);
    expect(stepLink(two.steps, two.i)).toBe('https://x.com/');
  });

  const ID = 'amazon-recon-activity';
  const amazon = MISSIONS.find((m) => m.id === ID);

  it('Amazon: each step opens its own page, on the desktop list and each phone card', () => {
    let s = { ...createInitialState(), passwordManager: 'google', startedMissions: { [ID]: 'x' } };
    const steps = visibleSteps(amazon, s, 'simplest');
    const at = steps.findIndex((st) => st.pages);
    for (const step of steps.slice(0, at)) s = markStep(s, ID, stepKey(step), 'done');
    const where = (html) => html.match(/class="simple-where" href="([^"]+)"/)?.[1];
    expect(where(renderBriefing(s, ID))).toBe('https://www.amazon.com/a/addresses');
    const second = movePhone(s, ID, stepKey(steps[at]), 1);
    expect(where(renderBriefing(second, ID))).toBe('https://www.amazon.com/cpe/yourpayments/wallet');
    const last = steps.findIndex((st) => /email and phone number are yours/.test(st.text));
    expect(stepLink(steps, last)).toBe('https://www.amazon.com/your-account');
  });

  it('Amazon’s payments and Login & security never borrow the orders or address pages', () => {
    const steps = [
      { text: 'Open Your Orders.', url: 'https://www.amazon.com/your-orders/orders' },
      { text: 'Open Your Payments. Check saved cards.' },
      { text: 'Open Login & security.' },
    ];
    expect([1, 2].map((i) => stepLink(steps, i))).toEqual(['https://www.amazon.com/', 'https://www.amazon.com/']);
  });

  it('says "again" only for a page that has been opened', () => {
    let s = { ...createInitialState(), passwordManager: 'google', startedMissions: { [ID]: 'x' } };
    const steps = visibleSteps(amazon, s, 'simplest');
    for (const step of steps.slice(0, steps.findIndex((st) => st.pages))) s = markStep(s, ID, stepKey(step), 'done');
    expect(renderBriefing(s, ID)).toContain('Open <b>amazon.com</b></a>');
    // Orders was opened: that is not the addresses page.
    markPageOpened(ID, 'https://www.amazon.com/your-orders/orders');
    expect(renderBriefing(s, ID)).toContain('Open <b>amazon.com</b></a>');
    markPageOpened(ID, 'https://www.amazon.com/a/addresses');
    expect(renderBriefing(s, ID)).toContain('Open <b>amazon.com</b> again</a>');
  });
});
