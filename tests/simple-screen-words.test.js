import { describe, it, expect } from 'vitest';
import { MISSIONS } from '../src/data/missions.js';
import * as DIALOGUE from '../src/data/dialogue.js';
import { renderBriefing } from '../src/screens/briefing.js';
import { renderDebrief } from '../src/screens/debrief.js';
import { renderDistrict } from '../src/screens/district.js';
import { createInitialState, markMissionStarted } from '../src/state.js';
import { setReadLevel } from '../src/utils/reading.js';
import { plainJargon, plainScreen } from '../src/utils/phone.js';
import { reportLabel } from '../src/data/simple-report.js';

// Final persona replay: Simple mode still said "password manager", "secured", "audit" and
// "inventory", much of it folded inside expanders.
const JARGON = /\b(password[ -]managers?|your manager|a manager|secured|securing|audit(s|ed|ing)?|inventory)\b(?![-_])/i;
const words = (html) => html.replace(/<[^<>]*>/g, ' ').replace(/(Google|Microsoft) Password Manager/g, '');
const simple = setReadLevel(createInitialState(), 'simplest');

describe('Simple mode screens use plain words', () => {
  it('every briefing and report, with the folded text', () => {
    const bad = [];
    for (const m of MISSIONS.filter((x) => !x.legacy)) {
      for (const state of [simple, markMissionStarted({ ...simple, passwordManager: 'apple' }, m.id)]) {
        for (const html of [renderBriefing(state, m.id), renderDebrief(state, m.id)]) {
          const hit = words(plainScreen(html)).match(JARGON);
          if (hit) bad.push(`${m.id}: ${hit[0]}`);
        }
      }
    }
    expect([...new Set(bad)]).toEqual([]);
  });

  it('every district page and every line of dialogue', () => {
    const lines = [];
    const walk = (v) => {
      if (typeof v === 'string') lines.push(v);
      else if (v && typeof v === 'object') Object.values(v).forEach(walk);
    };
    walk({ ...DIALOGUE });
    expect(lines.map(plainJargon).filter((l) => JARGON.test(words(l)))).toEqual([]);
    for (const district of ['master-keys', 'archives', 'square', 'vault', 'reclamation']) {
      expect(words(plainScreen(renderDistrict(simple, district, 'survey')))).not.toMatch(JARGON);
    }
  });

  it('keeps ids, links and the names of things on screen', () => {
    const html = '<a data-mission="x-audit" href="https://a.example/audit" class="secured">Google Password Manager</a>';
    expect(plainScreen(html)).toBe(html);
    expect(plainJargon('FROM YOUR PASSWORD MANAGER')).toBe('FROM YOUR SAVED-PASSWORDS LIST');
    expect(plainJargon('Your manager has nothing on this one.')).toBe('Your saved-passwords list has nothing on this one.');
    expect(plainScreen('<button data-say="Open your password manager.">x</button>'))
      .toBe('<button data-say="Open your saved-passwords list.">x</button>');
  });

  it('the report question names the place the player picked', () => {
    expect(reportLabel({ id: 'pw_status' }, 'm', 'google')).toBe('What did Google’s Password Checkup say?');
    expect(reportLabel({ id: 'pw_status' }, 'm', '')).toBe('What did your saved-passwords list say?');
  });
});
