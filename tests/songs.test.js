// Memento Multiverse's anti-scam songs in the game: a shared link lands on the song, works with no
// save, and one tap opens the quick quest it teaches. Clips are our own files; YouTube is only a link.
import { describe, it, expect } from 'vitest';
import { existsSync, statSync, readFileSync, readdirSync } from 'node:fs';
import { createInitialState, markMissionStarted } from '../src/state.js';
import * as reading from '../src/utils/reading.js';
import { parseRoute } from '../src/router.js';
import { SONGS, SONG_SPOTS, SONG_QUESTS, QUEST_LIST_SONGS, songMedia, stepSong, songBySlug } from '../src/data/songs.js';
import { QUICK_QUESTS } from '../src/data/quests.js';
import { MISSIONS } from '../src/data/missions.js';
import { EASY_MONEY_ID, HOLIDAY_GRANDMA_ID, FTC_MULE_URL } from '../src/data/missions-perimeter.js';
import { renderSong } from '../src/screens/song.js';
import { renderBriefing } from '../src/screens/briefing.js';
import { renderQuickQuest, questTarget } from '../src/screens/quick-quest.js';
import { shareSong, songUrl, songShareText } from '../src/utils/song-share.js';
import { pageviewUrl, sanitizeHref } from '../src/utils/pageview-url.js';
import { stepKey } from '../src/utils/step-key.js';

const fresh = () => createInitialState();
const cards = (html) => [...html.matchAll(/data-song-card="([^"]+)"/g)].map((m) => m[1]);
const quest = (id) => QUICK_QUESTS.find((q) => q.id === id);

describe('the songs', () => {
  it('are the nine, each with the quest its words are about', () => {
    const by = (q) => SONGS.filter((s) => s.quest === q).map((s) => s.slug).sort();
    expect(SONGS).toHaveLength(9);
    expect(by('holiday-grandma')).toEqual(['call-me-anyway', 'whats-our-word']);
    expect(by('scam-contact')).toEqual(['dial-it-yourself', 'hurry-and-hush', 'never-pay-in-gift-cards', 'nobody-real-gets-paid']);
    expect(by('easy-money')).toEqual(['dont-lend-your-card', 'dont-pass-it-on', 'real-jobs-dont-move-money']);
  });

  it('every clip and poster is here, on our own site, under 40 MB together', () => {
    let bytes = 0;
    for (const s of SONGS) {
      for (const path of Object.values(songMedia(s.slug))) {
        expect(path).not.toMatch(/^[a-z]+:|^\/\//);
        expect(existsSync(`src/${path}`), path).toBe(true);
        bytes += statSync(`src/${path}`).size;
      }
    }
    expect(readdirSync('src/media/songs').sort()).toEqual(SONGS.map((s) => s.slug).sort());
    expect(bytes).toBeLessThan(40e6);
  });

  it.each(SONGS.map((s) => [s.slug, s]))('#/song/%s on a fresh save', (slug, song) => {
    expect(parseRoute(`#/song/${slug}`)).toEqual({ screen: 'song', params: { slug } });
    const html = renderSong(fresh(), slug);
    const to = questTarget(fresh(), quest(song.quest));
    expect(to.missionId).toBeTruthy();
    expect(html).toContain(song.title);
    expect(html).toContain('by Memento Multiverse');
    expect(html).toContain(`<a class="btn-primary focus-go" href="${to.href}" data-action="song-quest">${SONG_QUESTS[song.quest]}`);
    expect(html).toContain(`preload="none" poster="media/songs/${slug}/poster.jpg" src="media/songs/${slug}/rc.mp4"`);
    expect(html).toMatch(/<video [^>]*controls playsinline/);
    expect(html).toContain(`href="${song.youtube}" target="_blank" rel="noopener noreferrer"`);
    expect(html).not.toMatch(/<iframe|ytimg|(src|poster)="https?:/);
    expect(html).not.toContain('data-read-ask');
    expect(html.split('</header>')[1]).not.toContain('$');
    // Read it to me reads the screen, not the lyrics.
    const said = /data-say-lines="([^"]*)"/.exec(html)[1];
    expect(said).toContain(song.title.replace(/"/g, '&quot;'));
  });

  it('an unknown slug lists the songs', () => {
    const html = renderSong(fresh(), 'nope');
    for (const s of SONGS) expect(html).toContain(`href="#/song/${s.slug}"`);
  });

  it('no dollar figure on Hurry and Hush', () => {
    const s = songBySlug('hurry-and-hush');
    expect(`${s.teaches} ${s.hook}`).not.toMatch(/\$|\d|billion|million/i);
  });

  it('which song is never in a pageview or an error report', () => {
    const href = 'https://play.multiversegames.ai/reclaim-city/#/song/dont-lend-your-card';
    expect(pageviewUrl(parseRoute('#/song/dont-lend-your-card'), href)).toBe('https://play.multiversegames.ai/reclaim-city/#/song');
    expect(sanitizeHref(href)).toBe('https://play.multiversegames.ai/reclaim-city/#/song');
    // index.html's copy of the rule, run as written.
    const src = readFileSync('src/index.html', 'utf8');
    const f = new Function(`${/var f=function\(u\)\{.*?\};(?=window)/.exec(src)[0]}return f;`)();
    expect(f(href)).toBe('https://play.multiversegames.ai/reclaim-city/#/song');
  });

  it('a first visit: the app draws the song without the welcome screen, and the button starts the game', () => {
    const app = readFileSync('src/app.js', 'utf8');
    expect(app).toMatch(/if \(!started && !landing\) \{/);
    expect(app).toMatch(/action === 'song-quest'\) \{\s+if \(!started\) \{\s+started = true;/);
  });
});

describe('songs where they teach', () => {
  it('every spot names a mission, a step in it, and a song', () => {
    for (const [id, spot] of Object.entries(SONG_SPOTS)) {
      const m = MISSIONS.find((x) => x.id === id);
      expect(m, id).toBeTruthy();
      expect(spot.brief.length).toBeLessThanOrEqual(2);
      for (const slug of spot.brief) expect(songBySlug(slug), slug).toBeTruthy();
      for (const [re, slug] of spot.steps || []) {
        expect(m.steps.some((s) => re.test(s.text)), `${id} ${re}`).toBe(true);
        expect(songBySlug(slug), slug).toBeTruthy();
      }
    }
  });

  it('every song is taught on a mission', () => {
    const used = new Set(Object.values(SONG_SPOTS).flatMap((s) => [...s.brief, ...(s.steps || []).map((x) => x[1])]));
    expect([...used].sort()).toEqual(SONGS.map((s) => s.slug).sort());
  });

  it('two at most on a briefing, one on a step, in both modes, and never a button to wait for', () => {
    for (const level of ['simplest', 'full']) {
      for (const id of Object.keys(SONG_SPOTS)) {
        let s = reading.setReadLevel(fresh(), level);
        const html = renderBriefing(s, id);
        expect(cards(html).length, `${id} ${level}`).toBeLessThanOrEqual(2);
        expect(cards(html).length, `${id} ${level}`).toBeGreaterThan(0);
        s = markMissionStarted(s, id);
        for (const step of MISSIONS.find((m) => m.id === id).steps) {
          const page = renderBriefing(s, id);
          expect(cards(page).length, id).toBeLessThanOrEqual(2);
          s = reading.markStep(s, id, stepKey(step), 'done');
        }
      }
    }
  });

  it('the code-word step gets What’s our word?', () => {
    const m = MISSIONS.find((x) => x.id === HOLIDAY_GRANDMA_ID);
    const at = m.steps.findIndex((s) => /^Pick a family code word/.test(s.text));
    expect(stepSong(m.id, m.steps[at]).slug).toBe('whats-our-word');
    for (const level of ['simplest', 'full']) {
      let s = markMissionStarted(reading.setReadLevel(fresh(), level), m.id);
      s = { ...s, stepProgress: { ...s.stepProgress, [m.id]: { setup: 'skipped' } } };
      for (const step of m.steps.slice(0, at)) s = reading.markStep(s, m.id, stepKey(step), 'done');
      expect(cards(renderBriefing(s, m.id)), level).toEqual(['whats-our-word']);
    }
  });

  it('two on the Quick Quest list', () => {
    expect(cards(renderQuickQuest(fresh()))).toEqual(QUEST_LIST_SONGS);
  });
});

describe('Someone offered me easy money', () => {
  const m = MISSIONS.find((x) => x.id === EASY_MONEY_ID);

  it('opens its mission for a new player', () => {
    expect(questTarget(fresh(), quest('easy-money'))).toMatchObject({ href: `#/mission/${EASY_MONEY_ID}/briefing`, missionId: EASY_MONEY_ID });
    expect(m.optional && m.seasonal).toBe(true);
  });

  it('says what to do if you already did it: stop, the bank, the FTC and the FBI', () => {
    const done = m.steps.filter((s) => /already did it/.test(s.text));
    expect(done.map((s) => s.url).filter(Boolean)).toEqual(['https://reportfraud.ftc.gov/', 'https://www.ic3.gov/']);
    expect(done.some((s) => /stop now/.test(s.text))).toBe(true);
    expect(done.some((s) => /call your bank/.test(s.text))).toBe(true);
    expect(m.steps.some((s) => s.url === FTC_MULE_URL)).toBe(true);
    expect(reading.canSayAlready(m)).toBe(false);
  });
});

describe('Share this song', () => {
  const url = songUrl('whats-our-word');
  const clip = async () => ({ ok: true, blob: async () => new Blob(['v'], { type: 'video/mp4' }) });

  it('the link is the game’s', () => {
    expect(url).toBe('https://play.multiversegames.ai/reclaim-city/#/song/whats-our-word');
  });

  it('with files: the clip and the link', async () => {
    let sent;
    const r = await shareSong('whats-our-word', { nav: { canShare: () => true, share: async (d) => { sent = d; } }, fetchFn: clip });
    expect(r.method).toBe('share');
    expect(sent.files[0].name).toBe('whats-our-word.mp4');
    expect(sent.text).toContain(url);
  });

  it('without files: the link alone, and nothing is fetched', async () => {
    let sent;
    const r = await shareSong('whats-our-word', { nav: { share: async (d) => { sent = d; } }, fetchFn: () => { throw new Error('fetched'); } });
    expect(r.method).toBe('share');
    expect(sent.url).toBe(url);
    expect(sent.files).toBeUndefined();
  });

  it('a slow clip loses the tap: asks for one more', async () => {
    const nav = { canShare: () => true, share: async () => { throw Object.assign(new Error(), { name: 'NotAllowedError' }); } };
    const r = await shareSong('dial-it-yourself', { nav, fetchFn: clip });
    expect(r.method).toBe('again');
    expect(songShareText(r)).toMatch(/Tap “Share this song” again/);
  });

  it('no share sheet: copies the link; no clipboard: shows it', async () => {
    let copied;
    expect((await shareSong('hurry-and-hush', { nav: { clipboard: { writeText: async (t) => { copied = t; } } } })).method).toBe('clipboard');
    expect(copied).toBe(songUrl('hurry-and-hush'));
    const r = await shareSong('hurry-and-hush', { nav: {} });
    expect(songShareText(r)).toContain(songUrl('hurry-and-hush'));
  });

  it('closing the share sheet says nothing', async () => {
    const r = await shareSong('hurry-and-hush', { nav: { share: async () => { throw Object.assign(new Error(), { name: 'AbortError' }); } } });
    expect(songShareText(r)).toBe('');
  });
});

it('the service worker leaves the clips to the browser', () => {
  expect(readFileSync('src/sw.js', 'utf8')).toContain('/\\.(mp3|m4a|ogg|mp4)$/i');
  expect(/const SHELL = \[[^\]]*\]/.exec(readFileSync('src/sw.js', 'utf8'))[0]).not.toContain('media/');
});
