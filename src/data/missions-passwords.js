// Honest passwords and two-factor (approved by Liz 2026-10-06): breach checks
// ask whether the password itself leaked, 2FA asks what the account already
// has. Missions that appear only when they apply: the password manager's
// security report (CORE recon, but only for players who say they use a
// manager), and two BONUS missions — an upgrade from text/email codes and a
// backup way in for the most critical accounts. Saves that never answered
// the manager question keep exactly their old totals.
import { stepKey } from '../utils/step-key.js';
import { ACCOUNTS } from './accounts.js';
import { PWNED_PASSWORDS_URL, PASSWORD_SAFE_NOTE } from './pwned-passwords-step.js';
import { TWO_PLACE_PAIRS, pairKey, phonePlace, computerPlace } from './two-places.js';

const BREACHED = ['1-2-breaches', '3plus-breaches'];

// Appended to every breach-check debrief.
export const PASSWORD_EXPOSED_QUESTION = {
  id: 'password_exposed',
  // X5 (recon audit): the breached site lost the password used THERE. Same
  // value ids, so password-need.js and analytics are unchanged.
  label: 'Did any of those breaches include the password you used on that site?',
  hint: 'Each breach lists what leaked — on Have I Been Pwned it’s under “Compromised data”. Look for “Passwords”. If you ever used that same password for this account, treat this account’s password as leaked.',
  showIf: { question: 'finding', values: BREACHED },
  options: [
    { value: 'yes', text: 'Yes — passwords were in the leaked data', severity: 'crit' },
    { value: 'no', text: 'No — only things like email or username', severity: 'safe' },
    { value: 'unsure', text: 'Not sure', severity: 'warn' },
  ],
};

const SKIP_LATER = { value: 'later', text: 'I’ll come back to this', severity: 'skip' };
const SKIP_LATER_NOT_NOW = { value: 'later', text: 'Not now', severity: 'skip' };

// What the 2FA debrief used to ask. Old saves answered this; their summaries
// still read from it.
const LEGACY_TWO_FA_QUESTION = {
  id: 'action',
  label: 'Did you set up two-factor authentication?',
  options: [
    { value: 'enabled-2fa', text: 'Yes, 2FA is now enabled', severity: 'safe' },
    { value: 'already-enabled', text: 'It was already enabled', severity: 'safe' },
    SKIP_LATER,
  ],
};

const METHOD_OPTIONS = [
  { value: 'passkey', text: 'A passkey or security key', severity: 'safe' },
  { value: 'authenticator', text: 'An authenticator app', severity: 'safe' },
  { value: 'sms', text: 'Text-message codes (SMS)', severity: 'warn' },
  { value: 'email', text: 'Codes by email', severity: 'warn' },
];

export const TWO_FA_METHOD_DEBRIEF = [
  {
    id: 'method',
    kind: 'two-factor',
    label: 'What protects this account now?',
    options: [...METHOD_OPTIONS, { value: 'none', text: 'Nothing yet — I’ll set it up now' }],
    legacy: LEGACY_TWO_FA_QUESTION,
  },
  {
    id: 'method_setup',
    label: 'Which did you set up?',
    showIf: { question: 'method', values: ['none'] },
    options: [...METHOD_OPTIONS, SKIP_LATER],
  },
];

// Where the player's passwords are saved. The phone and the browser come first (Liz 2026-11-17):
// most people never set up a password manager, but their phone or browser saves passwords anyway
// and its report says how many leaked. The values are the old ones, so saves keep their answer.
export const PASSWORD_MANAGERS = [
  { value: 'apple', text: 'iPhone, iPad or Mac (Apple Passwords)' },
  { value: 'google', text: 'Android phone or Chrome (Google)' },
  { value: 'edge', text: 'Microsoft Edge' },
  { value: 'firefox', text: 'Firefox' },
  { value: '1password', text: '1Password' },
  { value: 'bitwarden', text: 'Bitwarden' },
  { value: 'proton', text: 'Proton Pass' },
  { value: 'dashlane', text: 'Dashlane' },
  { value: 'lastpass', text: 'LastPass' },
  { value: 'other', text: 'Somewhere else' },
  { value: 'none', text: 'I don’t save passwords (or I write them down)' },
];

// The report's number is what the report back asks for.
const NOTE_STEP = { text: 'Write down how many passwords it says are compromised, leaked or reused, and which of your accounts it names' };

const PM_STEPS = {
  apple: [
    { text: 'iPhone or iPad: open the Passwords app and tap Security (on older iOS: Settings → Passwords → Security Recommendations)' },
    { text: 'Mac: open the Passwords app and choose Security', elsewhere: true },
    NOTE_STEP,
  ],
  google: [
    { text: 'Open Google Password Checkup', url: 'https://passwords.google.com/checkup' },
    { text: 'Run the check (sign in if asked)' },
    // A web page can't link to chrome:// pages, so this one is typed.
    { text: 'In Chrome, also type chrome://password-manager/checkup in the address bar: it checks passwords saved only on this device too' },
    NOTE_STEP,
  ],
  '1password': [
    { text: 'Open 1Password and choose Watchtower in the sidebar' },
    { text: 'Look at the compromised, vulnerable and reused password lists' },
    NOTE_STEP,
  ],
  bitwarden: [
    { text: 'Open the Reports page in the Bitwarden web vault', url: 'https://vault.bitwarden.com/#/reports' },
    { text: 'Run Exposed passwords and Reused passwords (some reports need a paid plan)' },
    NOTE_STEP,
  ],
  proton: [
    { text: 'Open Proton Pass and choose Pass Monitor' },
    { text: 'Look at the leaked, reused and weak password lists' },
    NOTE_STEP,
  ],
  dashlane: [
    { text: 'Open Dashlane and choose Password Health' },
    { text: 'Check Dark Web Monitoring for leaks tied to your email' },
    NOTE_STEP,
  ],
  lastpass: [
    { text: 'Open LastPass and choose Security Dashboard' },
    { text: 'Look at the at-risk passwords: leaked, reused or weak' },
    NOTE_STEP,
  ],
  firefox: [
    { text: 'In Firefox, type about:logins in the address bar and look for alerts on your saved logins', elsewhere: true },
    { text: 'Check Mozilla Monitor for leaks tied to your email', url: 'https://monitor.mozilla.org' },
    NOTE_STEP,
  ],
  edge: [
    // Edge's menu as of 2026-12-28 (support.microsoft.com, "Password Monitor").
    { text: 'In Microsoft Edge, open Settings → Passwords and autofill → Microsoft Password Manager', elsewhere: true, phoneLines: ['In Edge, open Settings, then “Passwords and autofill”.', 'Open “Microsoft Password Manager”.'] },
    { text: 'Choose “Password security check”, then “Check”, and look at the leaked passwords it lists' },
    NOTE_STEP,
  ],
  other: [
    { text: 'Look for a Security, Health, Watchtower or Checkup report in your manager.' },
    NOTE_STEP,
  ],
  // No saved passwords: look on the phone first (it may save them without being asked), and
  // only then check one password by hand.
  none: [
    { text: 'Look on your phone first. It may save passwords even if you never set that up. iPhone: open the Passwords app. Android: open passwords.google.com. Found some? Tap “Change” above and pick your phone.' },
    { text: 'No saved passwords anywhere? Open “Pwned Passwords” and check the password you use most. It is a different check from the email search, and it never gets your email address.', url: PWNED_PASSWORDS_URL, note: PASSWORD_SAFE_NOTE },
  ],
};

// Passwords in two places (Liz 2026-11-18): check the report in each, phone first. Nothing moves.
const PM_ON_PHONE = { apple: [PM_STEPS.apple[0]], google: PM_STEPS.google.slice(0, 2) };
const PM_ON_COMPUTER = {
  apple: [PM_STEPS.apple[1]],
  google: PM_STEPS.google.slice(0, 3),
  edge: PM_STEPS.edge.slice(0, 2),
  firefox: PM_STEPS.firefox.slice(0, 2),
};
const NOTE_BOTH_STEP = { text: 'Write down how many passwords each one says are compromised, leaked or reused. Add them up. Note which of your accounts they name' };
// No step of its own says "two places" (it had nothing to do on it, Liz 2026-11-20): each step's
// chip says where it happens, and the first one on the computer says to do the same there.
for (const [a, b] of TWO_PLACE_PAIRS) {
  const phone = phonePlace(a);
  const computer = computerPlace(b, 'Now do the same on your computer.');
  PM_STEPS[pairKey(a, b)] = [
    ...PM_ON_PHONE[a].map((st) => ({ ...st, place: phone })),
    ...PM_ON_COMPUTER[b].map((st) => ({ ...st, place: computer })),
    NOTE_BOTH_STEP,
  ];
}

// --- One account's lines in the report ---------------------------------------------------------
// A step that sends the player to their password report for one account (pmSteps,
// data/missions-recon-accounts.js; "Check your streaming passwords") is told for where the
// passwords are saved, like the password check itself: the same answer, asked once. A step
// marked `report` belongs to that trip; the one with `open` is replaced by the taps below.
// Labels checked 2026-12-28 (Apple's Passwords guides, Google and Chrome help, Microsoft and
// Mozilla support).
const NOT_THERE = 'Can’t find it in the lists? Then it isn’t flagged there, or it isn’t saved there.';
const REPORT_OPEN = {
  apple: {
    lines: (what) => ['On your iPhone, open the “Passwords” app. Its picture is a set of keys.', 'Tap “Security”. It lists the accounts with a problem.', `Look for ${what}.`],
    help: ['Can’t find the app? Swipe down on your home screen and type “Passwords”.', 'Don’t see “Security”? Tap Back until you see the list of groups.', 'Older iPhone: open Settings, then “Passwords”, then “Security Recommendations”.'],
  },
  'apple:mac': {
    lines: (what) => ['On your Mac, open the “Passwords” app. Its picture is a set of keys.', 'Click “Security” in the list on the left. It shows the accounts with a problem.', `Look for ${what}.`],
    help: ['Can’t find the app? Press Command and the space bar, then type “Passwords”.', 'Older Mac: open Safari, click “Safari” at the top, then “Settings”, then “Passwords”.'],
  },
  google: {
    lines: (what) => ['Open Google’s “Password Checkup” page. Sign in if it asks.', 'Tap “Check passwords” if you see it.', `Look for ${what} in the lists of compromised, reused and weak passwords.`],
    url: 'https://passwords.google.com/checkup',
    help: ['This page belongs to Google. Sign in with the Google account on your phone.', 'Tap a group, like “compromised”, to see which accounts are in it.'],
  },
  'google:computer': {
    lines: (what) => ['On your computer, open Chrome. Click the three dots (⋮) at the top right.', 'Click “Passwords and autofill”, then “Google Password Manager”.', `Click “Checkup” on the left. Look for ${what}.`],
    help: ['No “Passwords and autofill”? Click “Settings” and type “passwords” in the search box.', 'Chrome not on this computer? Open passwords.google.com and sign in.'],
  },
  edge: {
    lines: (what) => ['Open Edge. Click the three dots (⋯) at the top right, then “Settings”.', 'Click “Passwords and autofill”, then “Microsoft Password Manager”.', `Click “Password security check”, then “Check”. Look for ${what}.`],
    help: ['Can’t see it? Type “passwords” in the search box at the top of Settings.'],
  },
  firefox: {
    lines: (what) => ['Open Firefox. Click the three lines (☰) at the top right, then “Passwords”.', `A warning sign beside a site means it had a leak. Look for ${what}.`],
    help: ['You can also type about:logins in the address bar. It opens the same page.'],
  },
  '1password': {
    lines: (what) => ['Open 1Password and choose “Watchtower”.', `Look for ${what} in its lists of compromised and reused passwords.`],
    help: ['“Watchtower” is 1Password’s name for its safety report. Look in the side menu.'],
  },
  bitwarden: {
    lines: (what) => ['Open Bitwarden’s website and sign in. Choose “Reports”.', `Run “Exposed passwords” and “Reused passwords”. Look for ${what}.`],
    url: 'https://vault.bitwarden.com/#/reports',
    help: ['Some of these reports need a paid Bitwarden plan.'],
  },
  proton: {
    lines: (what) => ['Open Proton Pass and choose “Pass Monitor”.', `Look for ${what} in its lists of leaked, reused and weak passwords.`],
    help: ['“Pass Monitor” is Proton Pass’s name for its safety report.'],
  },
  dashlane: {
    lines: (what) => ['Open Dashlane and choose “Password Health”.', `Look for ${what}.`],
    help: ['“Password Health” is Dashlane’s name for its safety report.'],
  },
  lastpass: {
    lines: (what) => ['Open LastPass and choose “Security Dashboard”.', `Look for ${what} in the at-risk passwords.`],
    help: ['“Security Dashboard” is LastPass’s name for its safety report.'],
  },
  other: {
    lines: (what) => ['Open the app where your passwords are saved.', 'Look for a page called Security, Health or Checkup.', `Look for ${what}.`],
    help: ['No page like that? Choose “Couldn’t check” in your report. That’s fine.'],
  },
};

// key: the same tick whichever place the step is told for, the one the step had before.
const asReportStep = (place, what, key) => {
  const { lines, url, help } = REPORT_OPEN[place];
  const words = lines(what);
  return { key, report: what, open: true, text: words.join(' '), phoneLines: words, help: [...help, NOT_THERE], ...(url ? { url } : {}) };
};

// stepsByManager for a mission with `report` steps, or null. The other steps are left alone.
export function reportStepsByManager(steps) {
  const at = steps.findIndex((st) => st.report && st.open);
  if (at === -1) return null;
  const what = steps[at].report;
  const key = stepKey(steps[at]);
  const before = steps.slice(0, at);
  const trip = steps.slice(at + 1).filter((st) => st.report);
  const after = steps.slice(at + 1).filter((st) => !st.report);
  const build = (middle) => [...before, ...middle, ...after];
  const out = {};
  for (const place of Object.keys(REPORT_OPEN)) out[place] = build([asReportStep(place, what, key), ...trip]);
  // Nothing saved: there is no report to open. The report back records "doesn't apply" (pw-none).
  const none = ['You don’t save passwords, so there is no report to check here.', `If you use the same password for ${what} and something else, change it.`];
  out.none = build([{ key, none: true, report: what, text: none.join(' '), phoneLines: none, help: 'Phones often save passwords without asking. Not sure? Use the link below to look.' }]);
  for (const [a, b] of TWO_PLACE_PAIRS) {
    const onComputer = { apple: 'apple:mac', google: 'google:computer' }[b] || b;
    out[pairKey(a, b)] = build([
      { ...asReportStep(a, what, key), place: phonePlace(a) },
      { ...asReportStep(onComputer, what, `${key}-computer`), place: computerPlace(b, 'Now do the same on your computer.') },
      ...trip,
    ]);
  }
  return out;
}

// Before the player says where their passwords are saved: the two places most people's are.
const PM_STEPS_UNKNOWN = [
  // Not "iPhone: …": that would ask "Which phone do you use?" on top of the question above.
  { text: 'Apple (iPhone, iPad or Mac): open the Passwords app and tap Security' },
  { text: 'Google (Android phone or Chrome): open Google Password Checkup', url: 'https://passwords.google.com/checkup' },
  NOTE_STEP,
];

export const PASSWORD_MANAGER_MISSION = {
  id: 'password_manager-recon-report',
  accountId: 'password_manager',
  district: 'master-keys',
  phase: 'recon',
  // The password check, for everyone (Liz 2026-11-17). It used to be only for players who said
  // they use a password manager, while every email breach check ended with Pwned Passwords. Now
  // the breach checks stop at the email, and this one mission checks every saved password at once.
  // A save from before then keeps the old rule, so no finished district loses its 100%
  // (utils/mission-status.js).
  unlock: { type: 'password-check' },
  title: 'Check the passwords saved on your phone or computer',
  briefing: 'Your phone and your web browser save your passwords, and they check them against known leaks. Their security report gives you a number: how many of your saved passwords leaked, and how many you reused. Whatever it flags, we change. If it doesn’t flag a password, we won’t ask you to change it, though a clean result isn’t proof nothing leaked.',
  steps: PM_STEPS_UNKNOWN,
  stepsByManager: PM_STEPS,
  debriefQs: [
    {
      // Local only: the numbers never leave this browser.
      id: 'flagged_count',
      type: 'number',
      min: 0,
      max: 9999,
      label: 'How many passwords did it say are compromised, leaked or reused?',
      hint: 'Whatever it flags gets a new password. A clean result isn’t proof of anything, just no known problem.',
      options: [{ value: 'skip', text: 'Couldn’t check right now', severity: 'skip' }],
    },
    {
      id: 'throwaway_count',
      type: 'number',
      min: 0,
      maxFrom: 'flagged_count',
      label: 'How many of those are throwaways — test logins, joke passwords, accounts with nothing real behind them?',
      scout: 'Throwaways don’t need a new password — they need to go. Delete the entry from your password manager, or close the account if it still exists. One catch: a test login on a real service you depend on — your own servers, a work tool — isn’t a throwaway. It can still open a real door.',
      showIf: { question: 'flagged_count', notValues: ['skip'] },
      options: [],
    },
    {
      id: 'flagged',
      multi: true,
      label: 'Which of your accounts here did it flag as compromised or reused?',
      showIf: { question: 'flagged_count', notValues: ['skip'] },
      optionsFrom: 'password-accounts',
      options: [{ value: 'none', text: 'None of these were flagged', severity: 'safe' }],
    },
  ],
  scoutDialog: {
    briefing: '"Your phone or browser has been keeping notes on your passwords. Let’s read them. Whatever it flags gets a new password — whatever it doesn’t, we leave alone."',
    debrief: {
      flagged: '"Now we know which passwords your manager knows are leaked or reused. Those resets are on the list."',
      'none-flagged': '"Nothing flagged. Your manager’s been keeping watch and the report is clean. That’s the kind of boring I like."',
      skip: '"No rush. The report will be there next time you open your manager."',
    },
  },
  estimatedMinutes: 5,
};

// "Change the next 3": the manager's report, three at a time, until every
// flagged password that matters is changed. A bonus since Task 14b (Liz,
// 2026-10-06): the per-category asks on each district do the same job, so
// this never blocks Master Keys. A save that finished it while it was core
// keeps that progress (countsWhenDone: counted like core once done).
export const PM_BURST_MISSION = {
  id: 'password_manager-fortify-burst',
  accountId: 'password_manager',
  district: 'master-keys',
  phase: 'fortify',
  optional: true,
  countsWhenDone: true,
  unlock: { type: 'pm-burst' },
  title: 'Change the next 3',
  briefing: 'Your password manager’s report is the to-do list. Three at a time keeps it doable, and the order matters: the accounts that can unlock other accounts go first.',
  steps: PM_STEPS.other,
  stepsBuilder: 'pm-burst',
  reportSteps: PM_STEPS,
  debriefQs: [
    {
      id: 'changed',
      label: 'How many did you change?',
      options: [
        { value: '1', text: '1', severity: 'safe' },
        { value: '2', text: '2', severity: 'safe' },
        { value: '3', text: '3', severity: 'safe' },
        { value: 'more', text: 'More than 3', severity: 'safe' },
        { value: '0', text: 'None changed — only junk this time' },
        SKIP_LATER_NOT_NOW,
      ],
    },
    {
      id: 'changed_more',
      type: 'number',
      min: 4,
      max: 9999,
      label: 'How many?',
      showIf: { question: 'changed', values: ['more'] },
      options: [],
    },
    {
      id: 'junk',
      label: 'Were any of them junk?',
      showIf: { question: 'changed', notValues: ['later'] },
      options: [
        { value: 'no', text: 'No junk this time' },
        { value: 'yes', text: 'Some were junk — I deleted them' },
      ],
    },
    {
      id: 'junk_count',
      type: 'number',
      min: 1,
      max: 9999,
      label: 'How many did you delete?',
      showIf: { question: 'junk', values: ['yes'] },
      options: [],
    },
  ],
  scoutDialog: {
    briefing: '"Three at a time, and the scary ones first."',
    debrief: {
      later: '"Fair enough. The list will keep — come back for the next three."',
    },
  },
  estimatedMinutes: 10,
};

// Accounts with a -fortify-2fa mission (checked by tests against MISSIONS).
const TWO_FA_ACCOUNTS = ['gmail', 'outlook', 'icloud', 'yahoo', 'protonmail', 'apple_id', 'google', 'microsoft', 'facebook', 'primary_bank'];

// The accounts that unlock everything else: losing access to these is worst.
export const CRITICAL_ACCOUNTS = ['gmail', 'google', 'outlook', 'microsoft', 'apple_id', 'icloud', 'protonmail', 'yahoo', 'primary_bank']
  .filter((id) => ACCOUNTS[id] && TWO_FA_ACCOUNTS.includes(id));

// "Open Gmail security settings", or for an account with no single URL (a
// bank), "Open your primary bank’s security settings".
function openSettingsStep(a) {
  if (a.securityUrl) return { text: `Open ${a.name} security settings`, url: a.securityUrl };
  return { text: `Open your ${a.name.toLowerCase()}’s security settings` };
}

// Apple Account takes security keys, not authenticator apps (Apple, "About
// Security Keys for Apple Account": at least two keys; Settings → your name →
// Sign-In & Security → Two-Factor Authentication → Security Keys).
const APPLE_UPGRADE = {
  briefing: 'Codes by text beat having no second step. But a SIM swap moves your phone number onto a scammer’s phone. For an Apple Account the upgrade is security keys: physical keys you hold, and Apple asks for at least two.',
  steps: [
    { text: 'On iPhone: Settings → your name → Sign-In & Security → Two-Factor Authentication → Security Keys → Add Security Keys (on a Mac: System Settings → your name → Sign-In & Security). You need at least two keys' },
    { text: 'Keep your trusted devices signed in: with security keys on, they and the keys are how you sign in' },
  ],
  options: [{ value: 'passkey', text: 'Security keys', severity: 'safe' }],
  lines: { passkey: '"Security keys. Nothing to intercept, nothing to phish."' },
};

function upgradeMission(acct) {
  const a = ACCOUNTS[acct];
  const apple = acct === 'apple_id' || acct === 'icloud' ? APPLE_UPGRADE : null;
  return {
    id: `${acct}-fortify-2fa-upgrade`,
    accountId: acct,
    phase: 'fortify',
    optional: true,
    unlock: { type: '2fa-method', mission: `${acct}-fortify-2fa`, methods: ['sms', 'email'] },
    title: `Upgrade from text or email codes: ${a.name}`,
    briefing: apple ? apple.briefing : 'Codes by text or email beat having no second step. But they travel through systems other people can get into: a SIM swap moves your phone number onto a scammer’s phone, and a hijacked inbox hands over every emailed code. An authenticator app or a passkey keeps the second step on a device you hold.',
    steps: apple ? apple.steps : [
      openSettingsStep(a),
      { text: 'Add an authenticator app or a passkey as a sign-in method' },
      { text: 'Then remove text messages as a sign-in method where the service allows it — keep the phone number for account recovery only if you want to' },
    ],
    debriefQs: [
      {
        id: 'method',
        label: 'What did you add?',
        options: apple ? [...apple.options, SKIP_LATER] : [
          { value: 'authenticator', text: 'An authenticator app', severity: 'safe' },
          { value: 'passkey', text: 'A passkey or security key', severity: 'safe' },
          SKIP_LATER,
        ],
      },
    ],
    scoutDialog: {
      briefing: '"Codes were a good start. This is the finish."',
      debrief: apple ? { ...apple.lines, later: '"Fair enough. Your codes still count — the upgrade is here when you want it."' } : {
        authenticator: '"Codes on your own device now. A SIM swap no longer gets them these codes."',
        passkey: '"A passkey. Nothing to intercept, nothing to phish. Lovely."',
        later: '"Fair enough. Your codes still count — the upgrade is here when you want it."',
      },
    },
    estimatedMinutes: 5,
  };
}

function backupMission(acct) {
  const a = ACCOUNTS[acct];
  return {
    id: `${acct}-fortify-2fa-backup`,
    accountId: acct,
    phase: 'fortify',
    optional: true,
    unlock: { type: '2fa-done', mission: `${acct}-fortify-2fa` },
    title: `Add a backup way in: ${a.name}`,
    briefing: 'This is one of the accounts everything else hangs on. If the only device with your passkey or authenticator is lost, broken or stolen, you can lock yourself out — and account recovery can take days, or fail. A second way in, set up now, turns a lost phone into an inconvenience instead of a crisis.',
    steps: [
      openSettingsStep(a),
      { text: 'Add a second passkey or security key on another device, or a second authenticator, if the service allows it' },
      { text: 'Save your backup or recovery codes somewhere safe offline — printed, or in your password manager' },
      { text: 'Check that your recovery phone number and email are current' },
    ],
    debriefQs: [
      {
        id: 'action',
        label: 'What did you set up?',
        options: [
          { value: 'added-backup', text: 'A second way in, and my recovery codes are saved', severity: 'safe' },
          { value: 'codes-saved', text: 'Saved my recovery codes (no second device yet)', severity: 'warn' },
          SKIP_LATER,
        ],
      },
    ],
    scoutDialog: {
      briefing: '"Two keys to your own front door. One goes in a drawer you’ll forget about until the day you really need it."',
      debrief: {
        'added-backup': '"Spare key cut and stored. Lose a phone now and it’s a bad afternoon, not a lost account."',
        'codes-saved': '"Recovery codes saved — that’s the part most people skip. Add a second device when you can."',
        later: '"Whenever you’re ready. This one’s insurance — dull right up until the day it isn’t."',
      },
    },
    estimatedMinutes: 10,
  };
}

export const PASSWORD_MISSIONS = [
  PASSWORD_MANAGER_MISSION,
  PM_BURST_MISSION,
  ...TWO_FA_ACCOUNTS.map(upgradeMission),
  ...CRITICAL_ACCOUNTS.map(backupMission),
];
