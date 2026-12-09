import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { missionEventData } from '../src/utils/debrief.js';
import { withPod } from '../src/utils/analytics.js';

// Pins WHAT the game may send to our analytics (Umami) and to error reporting
// (GlitchTip). The sharing copy on Your City promises "anonymous gameplay
// events ... on our own self-hosted analytics, with no ads and no third
// parties". Adding an event, adding a key to an event, or adding a script from
// another host fails here, so the change has to be argued for in the diff of
// this file (and checked against that copy) instead of slipping in.

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return f === 'assets' || f === 'vendor' ? [] : walk(p);
    return /\.js$/.test(p) ? [p] : [];
  });
}

// Source with // comment lines dropped, so prose that says "no track()" is not a call.
function code(path) {
  return readFileSync(path, 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
}

// The text between the parens of the call that opens at `open` (balanced).
function argsAt(src, open) {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    if (src[i] === '(') depth++;
    else if (src[i] === ')' && --depth === 0) return src.slice(open + 1, i);
  }
  throw new Error('unbalanced call');
}

function splitTop(text) {
  const out = [];
  let depth = 0;
  let cur = '';
  for (const ch of text) {
    if ('({['.includes(ch)) depth++;
    if (')}]'.includes(ch)) depth--;
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out.map((s) => s.trim());
}

function objectKeys(expr) {
  const m = expr.match(/\{([^{}]*)\}/);
  if (!m) return null;
  return splitTop(m[1]).filter(Boolean).map((p) => p.match(/^[A-Za-z_$][\w$]*/)[0]).sort();
}

// Every event the game may send and the payload keys it may carry. `null`
// means no payload. `via` names the expression whose keys are pinned below.
const EVENTS = {
  'mission-started': { keys: ['mission', 'phase'] },
  'mission-completed': { via: 'missionEventData(mission, { ...record, status: event.status })' },
  'district-completed': { keys: ['district'] },
  'account-toggled': { keys: ['account', 'enabled'] },
  'vehicle-added': { keys: ['make', 'year'] },
  'studio-link': { keys: ['from'] },
  'bug-report': { keys: ['category'] },
  'browser-warning-shown': { via: 'data' },
  'opted-out': { keys: ['nonce'] },
  'went-ghost': { keys: null },
  'went-ghost-early': { keys: ['nonce'] },
  'ghost-cancelled': { keys: ['nonce'] },
  'opt-out-cancelled': { keys: ['nonce'] },
};

describe('analytics events: names and payload keys', () => {
  const found = [];
  for (const file of walk('src')) {
    if (file === join('src', 'utils', 'analytics.js')) continue;
    const src = code(file);
    for (const m of src.matchAll(/(?<![\w.$])(?<!get )(track|trackNow|trackThenStop)\(/g)) {
      const open = m.index + m[0].length - 1;
      found.push({ file, fn: m[1], args: splitTop(argsAt(src, open)) });
    }
  }

  it('finds the call sites (the scan itself still works)', () => {
    expect(found.length).toBeGreaterThanOrEqual(15);
  });

  it('every call names its event with a string literal from the allowlist', () => {
    const names = found.map((c) => (c.args[0].match(/^'([a-z-]+)'$/) || [])[1]);
    expect(names.filter((n) => !n)).toEqual([]);
    expect([...new Set(names)].sort()).toEqual(Object.keys(EVENTS).sort());
  });

  it('every call carries only its allowed payload keys', () => {
    for (const c of found) {
      const name = c.args[0].slice(1, -1);
      const rule = EVENTS[name];
      const payload = c.args[1];
      if (rule.via) {
        expect(payload, `${c.file}: ${name}`).toBe(rule.via);
      } else if (rule.keys === null) {
        expect(payload, `${c.file}: ${name} takes no payload`).toBeUndefined();
      } else if (payload !== undefined) {
        // `nonce ? { nonce } : undefined` is the one conditional payload form.
        expect(objectKeys(payload), `${c.file}: ${name}`).toEqual([...rule.keys].sort());
      }
    }
  });

  it('mission-completed sends only its fixed keys, whatever is on the record', () => {
    const mission = { id: 'm1', phase: 'recon' };
    const everything = {
      status: 'completed', finding: 'f', password_exposed: true, method: undefined, same_address: false,
      answers: { q: 'a secret' }, notes: 'a private note', email: 'a@b.c', accountName: 'x', device: 'phone',
    };
    const sent = Object.keys(missionEventData(mission, everything));
    const allowed = ['mission', 'district', 'finding', 'phase', 'status', 'password_exposed', 'method', 'same_address'];
    expect(sent.filter((k) => !allowed.includes(k))).toEqual([]);
    expect(missionEventData(mission, { status: 'completed', answers: { q: 'x' } })).not.toHaveProperty('answers');
  });

  it('browser-warning-shown carries only kind and an in-app browser id', () => {
    const src = code('src/components/browser-warning.js');
    const start = src.indexOf('async function report()');
    const body = src.slice(start, src.indexOf('\n}\n', start));
    const keys = [...body.matchAll(/\bdata(?:\.(\w+)\s*=|\s*=\s*\{\s*(\w+):)/g)].map((m) => m[1] || m[2]).sort();
    expect(keys).toEqual(['app', 'kind']);
  });

  it('the only thing added to every event is the pod the player chose', () => {
    expect(withPod({ a: 1 })).toEqual({ a: 1 });
    expect(Object.keys(withPod(undefined) || {})).toEqual([]);
  });
});

describe('analytics script and error reporting: where they may send', () => {
  const html = readFileSync('src/index.html', 'utf8');

  it('Umami loads only from our own two analytics hosts, for this game\'s own property', () => {
    expect([...html.matchAll(/https:\/\/(analytics\.[a-z.]+)"/g)].map((m) => m[1]).sort())
      .toEqual(['analytics.multiversegames.ai', 'analytics.multiversestudios.xyz']);
    expect(html).toContain('"data-website-id","9a3e18e2-56a6-4b69-90af-d88db951b600"');
  });

  it('the Umami tag sets only the website id and the URL scrubber (no extra data- options)', () => {
    const attrs = [...html.matchAll(/setAttribute\("(data-[a-z-]+)"/g)].map((m) => m[1]).sort();
    expect(attrs).toEqual(['data-before-send', 'data-website-id']);
  });

  it('the Sentry bundle is our own copy of the pinned release, byte for byte', () => {
    // Served first-party from src/vendor; the hash is the one the CDN's 7.119.0 had.
    const tag = html.match(/<script[^>]*\ssrc="(vendor\/sentry-[^"]+)"[^>]*>/);
    expect(tag?.[1]).toBe('vendor/sentry-7.119.0.bundle.min.js');
    const bytes = readFileSync(new URL(`../src/${tag[1]}`, import.meta.url));
    const sri = `sha384-${createHash('sha384').update(bytes).digest('base64')}`;
    expect(tag[0]).toContain(`integrity="${sri}"`);
    expect(sri).toBe('sha384-N/+t7zuoySxu9rbUlySpn5qv9w/rBT0D7HE35N2dXNy/1W68iV8i6hc13TPJnKOB');
  });

  // No page, stylesheet or script may reach any origin but our own and these
  // three hosts (our Umami, and GlitchTip). This is the promise "no third
  // parties". Fonts and the Sentry bundle are served from this origin.
  const OWN_HOSTS = ['analytics.multiversegames.ai', 'analytics.multiversestudios.xyz', 'errors.multiversegames.ai'];
  const hostsIn = (text) => [...new Set([...text.matchAll(/(?:https?:)?\/\/([a-z0-9.-]+\.[a-z]{2,})(?=[/:'"`)\s@]|$)/gi)].map((m) => m[1].toLowerCase()))];

  it('HTML and CSS name no host but our own (no Google Fonts, no CDN, no preconnect)', () => {
    const files = readdirSync('src').filter((f) => /\.(html|css)$/.test(f)).map((f) => join('src', f))
      .concat(join('src', 'fonts', 'fonts.css'));
    expect(files.length).toBeGreaterThanOrEqual(4);
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      expect(hostsIn(text).filter((h) => !OWN_HOSTS.includes(h)), file).toEqual([]);
      expect(text, file).not.toMatch(/rel="(?:preconnect|dns-prefetch|preload)"[^>]*https?:/);
      expect(text, file).not.toMatch(/@import\s+(?:url\()?['"]?https?:/);
    }
  });

  it('every font file the stylesheet names is in the repo, and they come with their licences', () => {
    const css = readFileSync('src/fonts/fonts.css', 'utf8');
    const urls = [...css.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThan(0);
    for (const u of urls) expect(u, u).toMatch(/^[a-z0-9-]+\.woff2$/);
    for (const u of urls) expect(() => statSync(join('src', 'fonts', u)), u).not.toThrow();
    for (const l of ['orbitron', 'inter', 'ibm-plex-sans', 'jetbrains-mono']) {
      expect(readFileSync(`src/fonts/OFL-${l}.txt`, 'utf8')).toContain('SIL OPEN FONT LICENSE');
    }
  });

  it('no script loads code or pictures from a host of its own', () => {
    const hits = [];
    for (const file of walk('src')) {
      const src = code(file);
      for (const m of src.matchAll(/(?:\.src\s*=|\.href\s*=\s*|\bimport\s*\(|\bimportScripts\s*\(|\bnew Worker\s*\()\s*['"`](https?:)?\/\/([^'"`/]+)/g)) hits.push(`${file}: ${m[2]}`);
    }
    expect(hits).toEqual([]);
  });

  it('no other source file opens a connection to a host of its own', () => {
    // Known destinations: our own origin and collective service, and the
    // cabinet frame parent. A new absolute https URL in a fetch/beacon/socket
    // call is a new data flow: it must be argued for here.
    const hits = [];
    for (const file of walk('src')) {
      const src = code(file);
      for (const m of src.matchAll(/\b(?:fetch|sendBeacon|XMLHttpRequest|WebSocket|EventSource)\b[^;\n]{0,80}?['"`](https?:\/\/[^'"`]+)/g)) hits.push(`${file}: ${m[1]}`);
    }
    expect(hits).toEqual([]);
  });

  it('error reports go to our GlitchTip and carry no default PII', () => {
    const src = code('src/utils/errors.js');
    expect(src).toContain("const GLITCHTIP_DSN = 'https://ba6fd2bcdb8f47f3bc15613b5ef4e419@errors.multiversegames.ai/15'");
    expect(src).toMatch(/sendDefaultPii:\s*false/);
    expect(src).toMatch(/scrubEventUrls\(event\)/);
    expect(src).toMatch(/if \(!errorReportsAllowed\(\)\) return null/);
    expect([...src.matchAll(/https?:\/\/[a-z0-9.@-]+/g)].map((m) => m[0])).toEqual([
      'https://ba6fd2bcdb8f47f3bc15613b5ef4e419@errors.multiversegames.ai',
    ]);
  });
});
