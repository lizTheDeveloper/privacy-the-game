// "Song for this": a small link to a song's screen, where it teaches (data/songs.js). A quiet link,
// never a button a step waits for. Its own file: the briefing and the quest list both draw it.
import { songBySlug, SONG_SPOTS, stepSong } from '../data/songs.js';

export function songCard(song) {
  if (!song) return '';
  return `<a class="song-card" data-song-card="${song.slug}" href="#/song/${song.slug}"><span aria-hidden="true">&#127925;</span> <span>Song for this: <b>${song.title}</b></span></a>`;
}

export const songCards = (slugs = []) => (slugs.length ? `<div class="song-cards">${slugs.slice(0, 2).map((s) => songCard(songBySlug(s))).join('')}</div>` : '');

export const briefSongs = (mission) => songCards(SONG_SPOTS[mission?.id]?.brief);

export const stepSongCard = (mission, step) => songCard(stepSong(mission?.id, step));
