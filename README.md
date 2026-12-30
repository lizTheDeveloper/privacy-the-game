# Reclaim City

A game that walks players through real privacy opt-outs, district by district. Plain ES modules in `src/`, no build step. Served at `/reclaim-city/` on play.multiversegames.ai and play.multiversestudios.xyz. Deploying: [DEPLOY.md](DEPLOY.md). Contributing: [CONTRIBUTING.md](CONTRIBUTING.md). Releases: [CHANGELOG.md](CHANGELOG.md).

```bash
npm run dev    # serve src/ on :3000
npm test       # vitest
```

## Classroom mode

Links for teachers and parents. play-portal's nginx reads the query and serves another file in place of `index.html`, so the game and its analytics are never sent and then switched off: they are not in the page.

| Link | Page |
| --- | --- |
| `/reclaim-city/?mode=classroom` or `?classroom=true`, and `?mode=classroom-ai` | `src/classroom.html`: the scam-spotting practice (`src/data/phishing.js`), nothing else |
| `/reclaim-city/?mode=kids` or `?kids=true`, and `?mode=kids-ai` | `src/not-in-this-list.html` |
| anything else | the game, unchanged |

- Why only that: every mission works on the player's own real accounts, phone, home or records, or sends them to another site to look themselves up. The practice needs none of that.
- The page's files load from `/reclaim-city/classroom/...`, the same files under a second name. nginx keeps no access log for that name, the page's Content-Security-Policy allows nothing else, and the service worker (`src/sw.js`) ignores it.
- `src/classroom.js` may import `data/phishing.js` and nothing else, and neither page may link out or name another host (`tests/classroom-mode.test.js`).
- Without the nginx change these links open the normal game, analytics included, so don't hand them out before it is live. `npx serve src` can't show them for the same reason.

## What the game keeps in the browser

Every Multiverse game is served from the same origin, so they all share one localStorage, one sessionStorage, one CacheStorage and one set of BroadcastChannel names. Reclaim City names everything it keeps there under its own namespace, and never reads, writes or deletes anything outside it.

| Kind | Namespace | Names |
| --- | --- | --- |
| localStorage keys | `rc.` | `rc.state` (the save), `rc.analytics-off`, `rc.opted-out-at`, `rc.opted-out-nonce`, `rc.gone-ghost`, `rc.restore-confirmed`, `rc.pod`, `rc.music-volume`, `rc.last-visit`, `rc.notif-asked`, `rc.storage-probe` (written and removed at once) |
| sessionStorage keys | `rc.` | `rc.opened-steps`, `rc.classroom` (the classroom version's answers, gone when the tab closes) |
| BroadcastChannel | `rc.` | `rc.focus-music` (also the Focus music window's name) |
| Cache names | `rc-` | `rc-v3`. The worker deletes only `rc-*` caches other than the current one, and the `reclaim-city-*` caches used before 7.49.4. |
| Service worker | path `/reclaim-city/` | `/reclaim-city/sw.js`, scope `/reclaim-city/` |

Two names are outside the namespace on purpose:

- `umami.disabled` (localStorage) is Umami's own switch. Turning sharing off sets it so a tracker already loaded stops at once. Umami reads that name, so it can't be renamed.
- `{ type: 'mg:ready', game: 'reclaim-city' }` is the campus cabinet's postMessage protocol (`src/utils/cabinet.js`); campus depends on it.

**A save from before 7.49.4 is carried over (7.49.5).** 7.49.4 started every player at 0%: the save moved from `reclaim-city-state` to `rc.state` and the old one was left behind. On load, `reclaim-city-state` (and `reclaim-city.pod`) are copied to their `rc.` names and the old key is removed only once the new one reads back the same. `rc.state` is replaced only while it is untouched (nothing filed, started or ticked); progress made after the rename is never overwritten. (`src/utils/legacy-optouts.js`, `migrateLegacySave`.)

**Opt-outs from before 7.49.4 are kept.** Game state under the old names (`reclaim-city-state`, `reclaim-city.*`, `reclaim_*`, `rc-opened-steps`) is not carried over. The four privacy opt-outs are: `reclaim-city.analytics-off`, `reclaim-city.gone-ghost`, `reclaim-city.opted-out-at` and `reclaim-city.opted-out-nonce` are moved to their `rc.` names before analytics or error reporting can start (`src/utils/legacy-optouts.js`, and the same steps inline in `index.html`'s analytics loader). A ghost from before comes across with sharing off. Until an old key is moved, it still counts as opted out. These are the only old names the game reads, and it never writes them.

`tests/storage-namespace.test.js` fails on any storage key, `*_KEY` constant or BroadcastChannel name outside `rc.`, and on a played session that writes one. `tests/sw-cache-scope.test.js` covers the caches.
