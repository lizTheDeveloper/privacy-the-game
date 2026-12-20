#!/usr/bin/env node
// Live check: does every URL in tests/fixtures/verified-urls.json still end on the host
// recorded in finalHost? A mismatch means a domain changed hands or a redirect was
// hijacked: do NOT ship that link until someone has looked at it in a browser.
//   node scripts/check-verified-urls.mjs            check all
//   node scripts/check-verified-urls.mjs --only=usa.gov
// Exit 1 on any host change. Unreachable URLs (bot walls, timeouts) are listed as
// warnings: they can't be compared. Nothing is submitted and no page is executed;
// only the redirect chain and the status are read.
import { readFileSync } from 'node:fs';
import { registrableDomain } from '../research/data-brokers/build/check-urls.js';

const fixture = JSON.parse(readFileSync(new URL('../tests/fixtures/verified-urls.json', import.meta.url), 'utf8'));
const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7);
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15';

async function finalOf(start) {
  let cur = start;
  for (let hop = 0; hop < 10; hop++) {
    const res = await fetch(cur, { redirect: 'manual', headers: { 'user-agent': UA }, signal: AbortSignal.timeout(15000) });
    res.body?.cancel().catch(() => {});
    const loc = res.headers.get('location');
    if (res.status >= 300 && res.status < 400 && loc) { cur = new URL(loc, cur).href; continue; }
    return { url: cur, status: res.status };
  }
  throw new Error('too many redirects');
}

const urls = Object.keys(fixture.finalHost).filter((u) => !only || u.includes(only));
const changed = [], warned = [];
let next = 0, ok = 0;
await Promise.all(Array.from({ length: 8 }, async () => {
  while (next < urls.length) {
    const url = urls[next++];
    try {
      const { url: end, status } = await finalOf(url);
      const host = new URL(end).hostname;
      const expected = fixture.finalHost[url];
      // A crossDomain URL may also stay home (Microsoft only sometimes sends you to its sign-in).
      const stayedHome = registrableDomain(end) === registrableDomain(url);
      if (registrableDomain(end) !== registrableDomain(`https://${expected}`) && !(fixture.crossDomain?.[url] && stayedHome)) changed.push(`${url}\n    expected ${expected}, now ${host} (HTTP ${status})`);
      else ok++;
    } catch (e) { warned.push(`${url}  ${e.cause?.code || e.message}`); }
  }
}));
console.log(`${ok} of ${urls.length} still end on their recorded organisation.`);
if (warned.length) console.log(`\n${warned.length} could not be compared (unreachable, DNS, TLS):\n  ${warned.join('\n  ')}`);
if (changed.length) { console.log(`\nCHANGED (${changed.length}):\n  ${changed.join('\n  ')}`); process.exit(1); }
