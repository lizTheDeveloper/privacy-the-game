// #/song/<slug>: where a shared song lands (Liz 2026-12-31). It works with no save: watch the clip,
// then one tap into the quick quest it teaches. The clip is our own file; YouTube is a plain link.
import { SONGS, SONG_QUESTS, ARTIST, songBySlug, songMedia } from '../data/songs.js';
import { QUICK_QUESTS } from '../data/quests.js';
import { questTarget } from './quick-quest.js';
import { renderHud } from '../components/hud.js';
import { topTools } from '../components/top-tools.js';
import { readLevel } from '../utils/reading.js';

// Scout's line. Not in his recorded lines yet, so Read it to me says it in the browser's voice.
export const SONG_SCOUT_LINE = '“I keep humming this one. A rule you can sing is a rule you remember.”';

const page = (state, body, say) => `
  <div class="brief brief-focus brief-simple song-page scanlines" style="min-height: 100vh; display: flex; flex-direction: column; background: linear-gradient(180deg, #090B10 0%, #0d1018 40%, #121828 100%);">
    ${renderHud(state, { nextLink: false, ask: false, tools: topTools(state, readLevel(state), say) })}
    <div class="focus-col">${body}</div>
  </div>`;

// back: the screen the song was opened from (a mission or the quest list), or null for a shared link.
export function renderSong(state, slug, { back = null } = {}) {
  const top = back ? `<div class="simple-top"><a class="simple-back" href="${back}"><span aria-hidden="true">&#8249;</span> Back</a></div>` : '';
  const song = songBySlug(slug);
  if (!song) {
    return page(state, `${top}
      <h1 class="focus-title"><span class="focus-title-main">Songs by ${ARTIST}</span></h1>
      <ul class="song-list">${SONGS.map((s) => `<li><a href="#/song/${s.slug}">${s.title}</a></li>`).join('')}</ul>`, ['Pick a song.']);
  }
  const quest = QUICK_QUESTS.find((q) => q.id === song.quest);
  const to = questTarget(state, quest);
  const { clip, poster } = songMedia(song.slug);
  return page(state, `${top}
      <h1 class="focus-title"><span class="focus-title-main">${song.title}</span></h1>
      <p class="song-artist">by ${ARTIST}</p>
      <p class="focus-lead">${song.teaches}</p>
      <video class="song-clip" controls playsinline preload="none" poster="${poster}" src="${clip}" aria-label="${song.title}, a clip of the song">Your browser can’t play this video.</video>
      <p class="song-hook">&#127925; ${song.hook}</p>
      <div class="focus-actions">
        <a class="btn-primary focus-go" href="${to.href}" data-action="song-quest">${SONG_QUESTS[song.quest]} &#9654;</a>
        <button type="button" class="btn-secondary focus-go" data-action="song-share" data-song="${song.slug}">Share this song</button>
        <p class="song-share-status" data-song-status role="status"></p>
        <a class="walk-link song-youtube" href="${song.youtube}" target="_blank" rel="noopener noreferrer">Watch the full song on YouTube &#8599;</a>
        ${back ? '' : '<a class="focus-notnow" href="#/city">What is Reclaim City?</a>'}
      </div>
      <div class="focus-scout"><img src="assets/characters/scout_0.png" alt="Scout" width="48" height="48"><div class="focus-scout-line">${SONG_SCOUT_LINE}</div></div>`,
  [`${song.title}, by ${ARTIST}.`, song.teaches, SONG_SCOUT_LINE]);
}
