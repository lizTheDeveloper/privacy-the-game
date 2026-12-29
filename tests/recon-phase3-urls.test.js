// Recon campaign, phase 3: every step URL in the game was checked live
// (tests/fixtures/verified-urls.json, with the date and how). A new or changed
// link fails here until someone checks it and adds it.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { MISSIONS } from '../src/data/missions.js';
import { registrableDomain } from '../research/data-brokers/build/check-urls.js';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/verified-urls.json', import.meta.url), 'utf8'));

function stepUrls() {
  const out = new Map();
  for (const m of MISSIONS) {
    const lists = [m.steps || [], ...Object.values(m.stepsByManager || {}), ...Object.values(m.reportSteps || {})];
    for (const list of lists) {
      for (const s of list) {
        // `page` is a link too: the "Open again" link on a step with no url of its own.
        for (const url of [s.url, s.page].filter(Boolean)) {
          if (!out.has(url)) out.set(url, []);
          out.get(url).push(m.id);
        }
      }
    }
  }
  return out;
}

describe('verified step URLs', () => {
  it('the allowlist says when it was checked, and how each URL answered', () => {
    expect(fixture.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    for (const [url, how] of Object.entries(fixture.urls)) expect(typeof how === 'string' && how.length > 0, url).toBe(true);
  });

  it('every step URL in MISSIONS (legacy missions too) is in the allowlist', () => {
    const unverified = [...stepUrls()].filter(([url]) => !Object.hasOwn(fixture.urls, url)).map(([url, ids]) => `${url} (${ids[0]})`);
    expect(unverified).toEqual([]);
  });

  // Breaker phase 3 (rounds 1 and 2): an address written in the step text is
  // a link too: any host with any TLD, with or without a path, and an IP
  // address with a path. Exempt, because they aren't places to go: service
  // names (login.gov, id.me), the player's own placeholder workspace, DNS
  // server names and bare IPs typed into a settings box, and router
  // addresses on the player's own network (an IP with no path).
  const NOT_A_PLACE = new Set(['login.gov', 'id.me', 'your-workspace.slack.com',
    // Setting names that look like hosts: LG's "Who.Where.What?" menu and a Firefox about:config pref.
    'who.where.what', 'privacy.resistfingerprinting']);
  // Typed into settings, not visited: each one checked to resolve or answer
  // (breaker phase 3 round 3: a wrong Private DNS name kills a phone's internet).
  const DNS = fixture.dns;
  const ADDRESS = /\b(?:\d{1,3}(?:\.\d{1,3}){3}|(?:[a-z0-9-]+\.)+[a-z]{2,24})\b(?:\/[^\s"'“”),;]*)?/gi;
  it('every address written inside step text is in the allowlist', () => {
    const known = Object.keys(fixture.urls).map((u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '').toLowerCase());
    const hosts = known.map((k) => k.replace(/\/.*/, ''));
    const bad = [];
    for (const m of MISSIONS) {
      const lists = [m.steps || [], ...Object.values(m.stepsByManager || {}), ...Object.values(m.reportSteps || {})];
      for (const st of lists.flat()) {
        for (const hit of (st.text || '').match(ADDRESS) || []) {
          const h = hit.replace(/[.,;:]+$/, '').replace(/\/$/, '').toLowerCase();
          const host = h.replace(/\/.*/, '');
          if (NOT_A_PLACE.has(host)) continue;
          if (!h.includes('/') && Object.hasOwn(DNS.hostnames, host)) continue;
          if (/^\d+(\.\d+){3}$/.test(host) && !h.includes('/')) {
            if (!Object.hasOwn(DNS.resolvers, host) && !Object.hasOwn(DNS.routerDefaults, host)) bad.push(`${m.id}: ${hit} (an IP nobody checked)`);
            continue;
          }
          // Not a web address: file names and the like.
          if (/\.(js|json|png|jpg|jpeg|heic|pdf|zip|csv|txt|exe|app)$/.test(host)) continue;
          const ok = known.some((k) => k === h || k.endsWith(`/${h}`) || k.endsWith(`.${h}`))
            || (!h.includes('/') && hosts.some((kh) => kh === host || kh.endsWith(`.${host}`)));
          if (!ok) bad.push(`${m.id}: ${hit}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  // Reviewer L1: a hostname the player types into a settings box (Private
  // DNS) must be in dns.hostnames with a DNS-over-TLS check; a website host
  // that happens to match doesn't count.
  it('every hostname typed into settings is a checked Private DNS name that accepts DNS-over-TLS', () => {
    const typed = [];
    for (const m of MISSIONS) {
      for (const st of (m.steps || [])) {
        for (const hit of (st.text || '').matchAll(/(?:enter|set to) '([^']+)'(?: \([^)]*\))?(?: or '([^']+)')?/g)) {
          for (const name of [hit[1], hit[2]].filter(Boolean)) if (/\./.test(name)) typed.push(name.toLowerCase());
        }
      }
    }
    expect(typed.length).toBeGreaterThan(0);
    for (const name of typed) {
      expect(Object.hasOwn(DNS.hostnames, name), name).toBe(true);
      expect(Object.hasOwn(DNS.dot, name), `${name} DoT`).toBe(true);
    }
    expect(DNS.dotChecked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('every typed DNS name and server IP was checked, with the date', () => {
    expect(DNS.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Object.keys(DNS.hostnames).sort()).toEqual(['dns.quad9.net', 'one.one.one.one']);
    // The name Cloudflare doesn't publish (it doesn't resolve) is never typed.
    const all = MISSIONS.flatMap((m) => (m.steps || []).map((st) => st.text)).join(' ');
    expect(all).not.toMatch(/one\.dot\.one/);
    for (const name of all.match(/\b[a-z0-9.-]+\.cloudflare-dns\.com\b/gi) || []) expect(Object.hasOwn(DNS.hostnames, name.toLowerCase()), name).toBe(true);
  });

  it('no step uses a link the audit or the live check found dead or wrong', () => {
    const dead = [
      'ksupport.kiausa.com', 'fsgroupprivacy.com', 'tesla.com/support/contact', '/draft/', 'privacynotincluded',
      'myadcenter.google.com/personalization', 'plaid.com/legal/data-protection-request', '2023169-betterhelp-inc"',
      'fitbit.com/settings', 'connect.garmin.com/modern', 'chat.openai.com', 'icloud.com/settings/"',
      'equifax.com/personal/help/workforce-solutions-contact', 'legalsolutions.thomsonreuters.com', 'nuwber.com', 'clustrmaps.com',
      'merlindata.com', 'tracersinfo.com', 'xmode.io',
      // Gravy's old privacy page and its stale 2019 opt-out; its live form is /opt-out-do-not-sell.
      'gravyanalytics.com/privacy/', 'gravyanalytics.com/opt-out"', 'data.com/consumer-access', 'oracle.com/legal',
      'photos.google.com/map', 'strava.com/athlete/heatmap', 'allyourbases', 'ya_manage_login_and_security', 'advancedpeoplesearch',
      // 2026-10-19: radaris.com transferred by court order; findpeoplesearch.com parked;
      // privateeye.com's removal path is a 404 inside a referral-only site.
      'radaris.com', 'findpeoplesearch.com', 'privateeye.com',
    ];
    const urls = [...stepUrls().keys()].map((u) => `${u}"`);
    for (const d of dead) expect(urls.filter((u) => u.includes(d)), d).toEqual([]);
  });
  // Security check (2026-12-19, after players reported a phishing site met during a
  // mission): where each URL ENDS after redirects is recorded, and a step link may not
  // end on another organisation unless crossDomain names that host and says why.
  // Offline here; `node scripts/check-verified-urls.mjs` re-checks it live.
  describe('where each link ends up', () => {
    const PARKING = /(^|\.)(hugedomains|sedo|afternic|dan|godaddy|bodis|parkingcrew|sedoparking|above|undeveloped)\.(com|co)$|^(bit\.ly|t\.co|tinyurl\.com|goo\.gl|ow\.ly|is\.gd|rb\.gy|cutt\.ly)$/;
    const web = (u) => /^https?:\/\//.test(u);
    it('every step URL has a recorded final host', () => {
      expect(fixture.finalHostChecked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const missing = [...stepUrls().keys()].filter((u) => web(u) && !Object.hasOwn(fixture.finalHost, u));
      expect(missing).toEqual([]);
    });
    it('no URL in the allowlist ends on a different organisation, unless crossDomain names it', () => {
      const moved = [];
      for (const [url, host] of Object.entries(fixture.finalHost)) {
        if (registrableDomain(url) === registrableDomain(`https://${host}`)) continue;
        const ok = fixture.crossDomain?.[url];
        if (!ok || ok.to !== host || typeof ok.why !== 'string' || ok.why.length < 10) moved.push(`${url} -> ${host}`);
      }
      expect(moved).toEqual([]);
    });
    it('crossDomain has no stale entries', () => {
      for (const [url, v] of Object.entries(fixture.crossDomain || {})) {
        expect(fixture.finalHost[url], url).toBe(v.to);
        expect(registrableDomain(url), url).not.toBe(registrableDomain(`https://${v.to}`));
      }
    });
    it('no link ends on a URL shortener or a parked-domain marketplace', () => {
      const bad = Object.entries(fixture.finalHost).filter(([, h]) => PARKING.test(h)).map(([u, h]) => `${u} -> ${h}`);
      expect(bad).toEqual([]);
    });
    it('every finalHost key is an allowlist URL, and no step sends players to a search engine', () => {
      for (const u of Object.keys(fixture.finalHost)) expect(Object.hasOwn(fixture.urls, u), u).toBe(true);
      for (const u of stepUrls().keys()) expect(u, 'a step must link the real site, not a search').not.toMatch(/^https?:\/\/(www\.)?(google|bing|duckduckgo|yahoo)\.[a-z.]+\/search/);
    });
    it('the DMV step links USAGov, not a search the player runs', () => {
      const m = MISSIONS.find((x) => x.id === 'state_dmv-recon-claim');
      expect(m.steps.some((s) => s.url === 'https://www.usa.gov/state-motor-vehicle-services')).toBe(true);
      expect(m.steps.map((s) => s.text).join(' ')).not.toMatch(/Search "\[your state\] DMV/);
    });
  });
});
