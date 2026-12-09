import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { renderDistrict } from '../src/screens/district.js';
import { renderCityMap } from '../src/screens/city-map.js';
import { generateMilestoneCard } from '../src/utils/milestone-card.js';
import { createInitialState } from '../src/state.js';
import { setReadLevel } from '../src/utils/reading.js';

// The owner (2026-11-21): "can we switch the font for like, district titles from that one to
// IBM PLEX SANS - we have gotten some readability complaints". Titles and headings use
// --font-title (IBM Plex Sans). Since 7.47.0 everything else is Plex too and only the logo is
// Orbitron (tests/plex-everywhere.test.js).

const html = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');
const rule = (sel) => css.match(new RegExp(`^${sel.replace('.', '\\.')} \\{[^}]*\\}`, 'm'))?.[0] || '';

describe('titles in IBM Plex Sans', () => {
  it('serves IBM Plex Sans 400–700 from the game\'s own fonts.css, alongside the others', () => {
    expect(html).toContain('<link rel="stylesheet" href="fonts/fonts.css">');
    const fonts = readFileSync(new URL('../src/fonts/fonts.css', import.meta.url), 'utf8');
    for (const [family, weight] of [['IBM Plex Sans', 400], ['IBM Plex Sans', 700], ['Orbitron', 800], ['Inter', 400], ['JetBrains Mono', 400]]) {
      expect(fonts, `${family} ${weight}`).toMatch(new RegExp(`font-family: '${family}';[^}]*font-weight: ${weight};`));
    }
  });

  it('a --font-title token; Orbitron is only the logo token', () => {
    expect(css).toMatch(/--font-title: 'IBM Plex Sans', system-ui, sans-serif;/);
    expect(css).toMatch(/--font-logo: 'Orbitron', sans-serif;/);
  });

  it('district, building and mission titles use it, with Plex-sized tracking', () => {
    for (const sel of ['.district-name', '.interior-title', '.focus-title']) {
      const r = rule(sel);
      expect(r, sel).toContain('font-family: var(--font-title)');
      expect(r, sel).toContain('letter-spacing: 0.5px');
    }
  });

  it('small labels and buttons are Plex now (7.47.0); the logo stays Orbitron', () => {
    for (const sel of ['.btn-primary', '.btn-secondary', '.section-label', '.building-badge', '.interior-btn', '.floor-head', '.entry-where']) {
      expect(rule(sel), sel).toContain('font-family: var(--font-title)');
    }
    expect(rule('.hud-brand')).toContain('font-family: var(--font-logo)');
  });

  it('the city map’s district names, in both modes', () => {
    for (const level of ['simplest', 'full']) {
      const out = renderCityMap(setReadLevel(createInitialState(), level));
      expect(out).toMatch(/\.city-label__name \{[^}]*font-family: var\(--font-title\)/);
    }
  });

  it('a district’s own building rows name each building in it', () => {
    const out = renderDistrict(setReadLevel(createInitialState(), 'full'), 'master-keys');
    expect(out).toContain('font-family: var(--font-title)');
  });
});

describe('the share card', () => {
  let saved;
  afterEach(() => { globalThis.document = saved; });

  it('draws the district name and kicker in Plex; the wordmark stays Orbitron; the words are unchanged', () => {
    saved = globalThis.document;
    const drawn = [];
    const ctx = new Proxy({ font: '', measureText: (t) => ({ width: String(t).length * 10 }), fillText(t) { drawn.push([String(t), ctx.font]); },
      createLinearGradient: () => ({ addColorStop() {} }) }, {
      get: (o, k) => (k in o ? o[k] : () => {}),
      set: (o, k, v) => { o[k] = v; return true; },
    });
    globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
    generateMilestoneCard('THE MASTER KEYS', { accountsSecured: 3, addressesBreached: 1, integrityPercent: 40 });
    const fontOf = (t) => drawn.find(([x]) => x === t)?.[1];
    expect(fontOf('THE MASTER KEYS')).toMatch(/"IBM Plex Sans"/);
    expect(fontOf('RECLAIM CITY')).toMatch(/Orbitron/);
    expect(fontOf('DISTRICT LIBERATED')).toMatch(/"IBM Plex Sans"/);
  });
});
