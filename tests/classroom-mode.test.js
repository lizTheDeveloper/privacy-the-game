// The classroom version (README.md, "Classroom mode"): the pages play-portal's nginx serves for
// ?mode=... carry nothing that sends, links out or signs in, and the service worker keeps them and
// the game apart. The nginx side is tested in play-portal (tests/reclaim-city-modes.test.js).
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { CURATED_MESSAGES } from '../src/data/phishing.js';
import { MESSAGES, FIRST, practiceMessages, cleanAnswers, score, start } from '../src/classroom.js';

const read = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
const PAGES = ['classroom.html', 'not-in-this-list.html'];

describe('the mode pages', () => {
  it('load only their own files, relative to the unlogged base', () => {
    for (const page of PAGES) {
      const html = read(page);
      expect(html, page).toContain('<base href="/reclaim-city/classroom/">');
      const refs = [...html.matchAll(/\b(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((r) => r !== '/reclaim-city/classroom/');
      expect(refs, page).toEqual(['icons/icon-192.png', 'fonts/fonts.css', 'classroom.css', ...(page === 'classroom.html' ? ['classroom.js'] : [])]);
    }
  });

  it('have the html attribute nginx rewrites, once', () => {
    expect(read('classroom.html').match(/data-folkfork-mode="classroom"/g)).toHaveLength(1);
    expect(read('not-in-this-list.html').match(/data-folkfork-mode="kids"/g)).toHaveLength(1);
  });

  it('have no links, forms, fields, frames, inline script or style, or another host', () => {
    for (const page of PAGES) {
      const html = read(page).replace(/<!--[\s\S]*?-->/g, '');
      expect(html, page).not.toMatch(/<(a|form|input|textarea|iframe|style)\b|\sstyle=|\son[a-z]+=|https?:|manifest|serviceWorker/i);
      expect(html.match(/<script\b[^>]*>[^<]/g), page).toBe(null);
    }
  });

  it('classroom.js imports the messages and nothing else, and has no way to send', () => {
    const src = read('classroom.js').replace(/^\s*\/\/.*$/gm, '');
    expect([...src.matchAll(/^import .*from '([^']+)';$/gm)].map((m) => m[1])).toEqual(['./data/phishing.js']);
    expect(src.match(/\bimport\b/g)).toHaveLength(1);
    expect(src).not.toMatch(/fetch|sendBeacon|XMLHttpRequest|WebSocket|EventSource|new Image|localStorage|cookie|innerHTML|https?:/);
    expect(read('data/phishing.js')).not.toMatch(/^import /m);
  });
});

describe('the messages', () => {
  it('start with the game\'s twelve, then practice without repeats or link-shortener addresses', () => {
    expect(MESSAGES.slice(0, FIRST)).toEqual(CURATED_MESSAGES);
    const practice = practiceMessages();
    expect(practice).toHaveLength(25);
    expect(practice.filter((m) => /bit\.ly/i.test(m.body))).toEqual([]);
    expect(new Set(MESSAGES.map((m) => m.from + m.body.slice(0, 40))).size).toBe(MESSAGES.length);
  });

  it('are mixed: neither answer comes more than four times in a row', () => {
    expect(practiceMessages().map((m) => m.answer[0]).join('')).not.toMatch(/p{5}|g{5}/);
  });

  it('a damaged save starts over', () => {
    for (const raw of [null, '', '{', '{}', '["x"]', JSON.stringify(Array(99).fill('genuine'))]) expect(cleanAnswers(raw)).toEqual([]);
    expect(cleanAnswers('["pretext","genuine"]')).toEqual(['pretext', 'genuine']);
    expect(score(['pretext', 'pretext'])).toBe(1);
  });
});

describe('playing it', () => {
  afterEach(() => { for (const k of ['document', 'sessionStorage', 'window']) delete globalThis[k]; });

  // As much of a page as classroom.js uses.
  function page(saved = {}) {
    const node = (tag) => ({
      tag, kids: [],
      append(...k) { this.kids.push(...k); },
      replaceChildren(...k) { this.kids = k; },
      focus() {},
      all() { return [this, ...this.kids.flatMap((k) => k.all())]; },
      querySelector() { return this.all().find((n) => n.tabIndex === -1); },
    });
    const root = node('main');
    globalThis.document = { createElement: node };
    globalThis.sessionStorage = { getItem: (k) => saved[k] ?? null, setItem: (k, v) => { saved[k] = v; } };
    globalThis.window = { scrollTo() {} };
    start(root);
    return {
      saved,
      text: () => root.all().map((n) => n.textContent || '').join('\n'),
      tap(label) {
        const b = root.all().find((n) => n.tag === 'button' && n.textContent.startsWith(label));
        if (!b) throw new Error(`no ${label} button`);
        b.onclick();
      },
    };
  }

  it('asks, tells, scores, practices, keeps its place on a reload and starts over', () => {
    const p = page();
    expect(p.text()).toContain('Message 1 of 12');
    p.tap('Fake');
    expect(p.text()).toContain('Right: this one is fake.');
    expect(p.text()).toContain('Domain is google-security-alert.com, not google.com');
    p.tap('Next');
    p.tap('Fake');
    expect(p.text()).toContain('Not quite: this one is real.');
    p.tap('Next');

    // A reload.
    const q = page(p.saved);
    expect(q.text()).toContain('Message 3 of 12 · 1 right so far');
    for (const m of MESSAGES.slice(2, FIRST)) { q.tap(m.answer === 'pretext' ? 'Fake' : 'Real'); q.tap('Next'); }
    expect(q.text()).toContain('You got 11 of 12 right.');
    q.tap('Practice with 25 more');
    for (const m of MESSAGES.slice(FIRST)) { q.tap(m.answer === 'pretext' ? 'Fake' : 'Real'); q.tap('Next'); }
    expect(q.text()).toContain('You got 36 of 37 right.');
    q.tap('Start over');
    expect(q.text()).toContain('Message 1 of 12');
    expect(q.saved).toEqual({ 'rc.classroom': '[]' });
  });
});

describe('the service worker', () => {
  const ctx = { self: { addEventListener() {} }, location: { origin: 'https://x.test' }, URL, caches: {}, fetch() {} };
  vm.createContext(ctx);
  vm.runInContext(`${read('sw.js')}\nthis.handles = (u) => shouldIntercept(new URL(u, 'https://x.test/reclaim-city/'));`, ctx);

  it('leaves mode links and the classroom files to the network', () => {
    for (const u of ['?mode=classroom', '?mode=kids', '?mode=kids-ai', '?mode=classroom-ai', '?classroom=1', '?KIDS=true', '?a=1&Mode=Classroom&b=2', 'index.html?mode=classroom', 'classroom/classroom.js', 'classroom/fonts/fonts.css']) {
      expect(ctx.handles(u), u).toBe(false);
    }
  });
  it('still handles the normal game', () => {
    for (const u of ['', 'index.html', '?cabinet=campus', '?mode=other', '?mode=classrooms', '?classroom=0', 'style.css?v=7.53.0', 'app.js']) {
      expect(ctx.handles(u), u).toBe(true);
    }
  });
});
