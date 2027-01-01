// Share a song: its Reclaim City link, with the clip file where the phone takes files (the same
// navigator.share / canShare check as utils/milestone-card.js). No share sheet: copy the link.
// Nothing about it is sent to us.
import { songBySlug, songMedia, ARTIST } from '../data/songs.js';

export const SITE = 'https://play.multiversegames.ai/reclaim-city/';
export const songUrl = (slug) => `${SITE}#/song/${slug}`;
export const shareText = (song) => `${song.hook} A song by ${ARTIST}, on Reclaim City.`;

const files = new Map();

const takesFiles = (nav) => {
  try {
    return Boolean(nav?.canShare?.({ files: [new File([''], 'a.mp4', { type: 'video/mp4' })] }));
  } catch {
    return false;
  }
};

async function clipFile(slug, fetchFn) {
  if (files.has(slug)) return files.get(slug);
  const res = await fetchFn(songMedia(slug).clip);
  if (!res.ok) throw new Error('no clip');
  const file = new File([await res.blob()], `${slug}.mp4`, { type: 'video/mp4' });
  files.set(slug, file);
  return file;
}

// { ok, method: 'share' | 'clipboard' | 'cancelled' | 'again' | 'manual', url }
export async function shareSong(slug, { nav = globalThis.navigator, fetchFn = (...a) => globalThis.fetch(...a) } = {}) {
  const song = songBySlug(slug);
  if (!song) return { ok: false, method: 'manual', url: SITE };
  const url = songUrl(slug);
  if (nav?.share) {
    const data = { title: song.title, text: shareText(song), url };
    if (takesFiles(nav)) {
      try {
        const file = await clipFile(slug, fetchFn);
        // Some apps drop the url when a file goes with it, so the text carries it too.
        if (nav.canShare({ files: [file] })) Object.assign(data, { files: [file], text: `${shareText(song)} ${url}` });
      } catch {
        // No clip to hand over: the link alone.
      }
    }
    try {
      await nav.share(data);
      return { ok: true, method: 'share', url };
    } catch (error) {
      if (error?.name === 'AbortError') return { ok: true, method: 'cancelled', url };
      // Getting the clip took long enough that the tap no longer counts: it is kept, tap again.
      if (error?.name === 'NotAllowedError' && data.files) return { ok: false, method: 'again', url };
    }
  }
  try {
    await nav.clipboard.writeText(url);
    return { ok: true, method: 'clipboard', url };
  } catch {
    return { ok: false, method: 'manual', url };
  }
}

export function songShareText(result) {
  if (result.method === 'clipboard') return 'Link copied. Paste it in a message.';
  if (result.method === 'again') return 'The video is ready. Tap “Share this song” again.';
  if (result.method === 'manual') return `Press and hold this link to copy it: ${result.url}`;
  return '';
}
