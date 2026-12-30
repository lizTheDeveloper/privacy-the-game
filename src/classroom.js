// The classroom version: is each message real or fake? The same messages as the game's Scam
// Defense Training (data/phishing.js), and nothing else of the game: no app.js, so no analytics,
// error reports, city score, bug form, support links or service worker. It asks for no typing.
// Keep data/phishing.js the only import (tests/classroom-mode.test.js).
import { CURATED_MESSAGES, MESSAGE_BANK } from './data/phishing.js';

const KINDS = { email: 'Email', sms: 'Text message', call: 'Phone call', push: 'Phone alert', chat: 'Chat message' };

// The practice set repeats some of the first twelve, and some of its messages carry a real
// link-shortener address that could lead anywhere if a pupil typed it in: both are left out.
// The order is mixed (the bank lists the fakes first) but the same for everyone, so a class can
// talk about number 5 together.
const sameAs = (m) => `${m.from}|${m.body.slice(0, 40)}`;
export function practiceMessages() {
  const seen = new Set(CURATED_MESSAGES.map(sameAs));
  const mixed = (m) => (m.id * 37) % 101;
  return MESSAGE_BANK.filter((m) => !seen.has(sameAs(m)) && !/bit\.ly/i.test(m.body)).sort((a, b) => mixed(a) - mixed(b));
}
export const FIRST = CURATED_MESSAGES.length;
export const MESSAGES = [...CURATED_MESSAGES, ...practiceMessages()];

// The answers so far, in order: 'pretext' (fake) or 'genuine' (real). Kept in sessionStorage, so a
// reload keeps the place and closing the tab forgets it: the next pupil on this computer starts
// fresh, and the game's own save (rc.state) is never read or written.
const ANSWERS_KEY = 'rc.classroom';
export function cleanAnswers(raw) {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) && v.length <= MESSAGES.length && v.every((a) => a === 'pretext' || a === 'genuine') ? v : [];
  } catch {
    return [];
  }
}
export const score = (answers) => answers.filter((a, i) => a === MESSAGES[i].answer).length;

function load() {
  try { return cleanAnswers(sessionStorage.getItem(ANSWERS_KEY)); } catch { return []; }
}
function save(answers) {
  try { sessionStorage.setItem(ANSWERS_KEY, JSON.stringify(answers)); } catch { /* it plays without */ }
}

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(Boolean));
  return node;
}
const button = (text, onclick, className = '') => el('button', { type: 'button', textContent: text, className, onclick });

export function start(root) {
  let answers = load();
  let practicing = answers.length > FIRST;

  // Every change is a tap, so the new screen's first heading takes the focus (screen readers read it).
  function show(...nodes) {
    root.replaceChildren(...nodes.filter(Boolean));
    const head = root.querySelector('[tabindex]');
    head?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  const heading = (tag, textContent) => el(tag, { textContent, tabIndex: -1 });
  const again = () => button('Start over', () => { answers = []; practicing = false; save(answers); ask(); });

  function card(m) {
    return el('section', { className: 'message' },
      el('p', { className: 'kind', textContent: KINDS[m.type] || 'Message' }),
      el('p', { className: 'from', textContent: `From: ${m.from}` }),
      m.subject && el('p', { className: 'subject', textContent: m.subject }),
      el('p', { textContent: m.body }));
  }

  function ask() {
    const i = answers.length;
    if (i === MESSAGES.length || (i === FIRST && !practicing)) return result();
    const m = MESSAGES[i];
    const answer = (verdict) => { answers = [...answers, verdict]; save(answers); reveal(); };
    const place = i < FIRST ? `Message ${i + 1} of ${FIRST}` : `Practice ${i - FIRST + 1} of ${MESSAGES.length - FIRST}`;
    show(
      heading('h1', 'Real or fake?'),
      el('p', { className: 'count', textContent: `${place} · ${score(answers)} right so far` }),
      card(m),
      el('p', { textContent: 'Which detail gives it away? Say it out loud or write it down, then choose.' }),
      el('div', { className: 'buttons' }, button('Fake', () => answer('pretext')), button('Real', () => answer('genuine'))),
    );
  }

  function reveal() {
    const i = answers.length - 1;
    const m = MESSAGES[i];
    const right = answers[i] === m.answer;
    const tells = m.tells || [];
    show(
      heading('h1', `${right ? 'Right' : 'Not quite'}: this one is ${m.answer === 'pretext' ? 'fake' : 'real'}.`),
      tells.length > 0 && el('div', { className: `verdict${right ? ' right' : ''}` },
        el('h2', { textContent: 'What gives it away' }),
        el('ul', {}, ...tells.map((t) => el('li', { textContent: t })))),
      card(m),
      el('div', { className: 'buttons' }, button('Next', ask, 'main')),
    );
  }

  function result() {
    const done = answers.length;
    const more = done < MESSAGES.length;
    show(
      heading('h1', `You got ${score(answers)} of ${done} right.`),
      el('p', { textContent: more
        ? 'Talk about it: which ones fooled people, and why? The real ones are often the hardest.'
        : 'That was every message.' }),
      el('div', { className: 'buttons' },
        more && button(`Practice with ${MESSAGES.length - done} more`, () => { practicing = true; ask(); }, 'main'),
        again()),
    );
  }

  ask();
}

const root = globalThis.document?.getElementById('quiz');
if (root) start(root);
