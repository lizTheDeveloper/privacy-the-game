// Keep report values unchanged. These short labels are for the one-question
// view only. Never split arbitrary answers at punctuation: two answers may
// share a prefix but describe very different outcomes.
const labels = new Map([
  ['How many of those are throwaways — test logins, joke passwords, accounts with nothing real behind them?', 'How many are just test or joke accounts?'],
  ['How many passwords did it say are compromised, leaked or reused?', 'How many passwords were leaked or reused?'],
  ['Which of your accounts here did it flag as compromised or reused?', 'Which accounts were flagged?'],
  ['Did you see any orders you don’t remember ordering?', 'Any orders you don’t remember?'],
  ['Any session, device, withdrawal address, API key or send you don’t recognize?', 'Anything unfamiliar in your account or transfers?'],
  ['Did you review and tighten privacy settings?', 'Did you tighten your privacy settings?'],
  ['What could the Temu app reach on your phone?', 'What could Temu access?'],
  ['What could the Shein app reach on your phone?', 'What could Shein access?'],
  ['How many services have a copy of your government ID?', 'How many services have your ID?'],
  ['Did you complete this step?', 'Did you finish?'],
  ['Did you complete the action?', 'Did you finish?'],
]);

const choices = new Map([
  ['Yes, secured', 'Yes, done'],
  ['Everything was already locked down', 'Everything was already safe'],
  ['Found in 1–2 breaches', '1 or 2'],
  ['Found in 3+ breaches', '3 or more'],
  ['No breaches found', 'None'],
  ['Nothing concerning — I\'m well hidden', 'Nothing worrying'],
  ['Found some exposure — fixing it now', 'Some information exposed'],
  ['Found significant exposure — need to clean up', 'A lot exposed'],
  ['I haven’t used a therapy or mental-health app', 'Never used one'],
  ["I haven't used a therapy or mental-health app", 'Never used one'],
  ['No enforcement or breach on mine', 'No case or leak'],
  ['One of mine has an FTC case or breach', 'FTC case or leak'],
  ['Requested my data / deleted an account', 'Requested data or deleted account'],
  ['No driving data in either report, and the program is off', 'No data, program off'],
  ['The program was on, and I turned it off', 'I turned it off'],
  ['My driving data is in a report', 'Driving data found'],
  ['Requested the reports, waiting', 'Waiting for reports'],
  ['Cleaned up tags and recent posts — profile is tighter', 'Cleaned up tags and posts'],
  ['Mostly done, a few things left', 'Mostly done'],
  ['Whole history reviewed — I feel good about it', 'Reviewed everything, all good'],
  ['Almost there — finishing later', 'Finishing later'],
  ['Archived a bunch — glad I checked', 'Archived posts'],
  ['Reviewed it, not as bad as I expected', 'Better than expected'],
  ['That was a lot — taking a break', 'Taking a break'],
  ['Just a few (bank, employer)', 'A few'],
  ['More than I expected (5-10)', '5 to 10'],
  ["A lot -- I've uploaded my ID everywhere", 'A lot'],
  ["I'll think about this later", 'Later'],
  ['Not much: ads are mostly generic', 'Mostly generic ads'],
  ['Some interests and apps tracking me', 'Some tracking'],
  ['Detailed profile, lots of apps allowed to track', 'Detailed profile, lots of tracking'],
  ['I have never used a genetic testing service', 'Never used one'],
  ['Opted out of research but kept my account', 'Opted out, kept account'],
  ['All unique -- no reuse', 'All unique'],
  ['Found reused passwords -- changed them', 'Reused passwords changed'],
  ['Found reused passwords -- still need to change some', 'Some still reused'],
  ['Yes — passwords were in the leaked data', 'Yes'],
  ['No — only things like email or username', 'No'],
  ['No — it’s a different address', 'No'],
  ['Yes — it’s in my results', 'Yes'],
  ['Yes, changed to a new unique password', 'Yes, a new unique one'],
  ['It was already unique and strong', 'Already strong and unique'],
  ['It isn’t saved in a password manager', 'Not saved'],
  ['I don’t save passwords, so there’s no report', 'I don’t save passwords'],
  ['Listed as leaked or compromised', 'Leaked or compromised'],
  ['Listed as reused', 'Reused'],
  ['No, they were all mine', 'No, all mine'],
  ['Yes, but someone at home ordered it', 'Yes, someone at home ordered it'],
  ['Yes, and nobody at home ordered it', 'Yes, nobody at home ordered it'],
  ['Confirmed something I didn’t do', 'Definitely not mine'],
  ['Something I don’t recognize', 'Something unfamiliar'],
  ['Nothing yet — I’ll set it up now', 'Nothing yet'],
  ['Already had this in place', 'Already done'],
  ['Already had this handled', 'Already done'],
  ['Yes, I created / verified my account', 'Yes'],
  ['Yes, I have my IP PIN', 'Yes'],
  ['Yes, reviewed and locked down', 'Yes'],
  ['Yes, alerts are on', 'Yes'],
  ['Yes, PIN is set', 'Yes'],
  ['Yes, password is set', 'Yes'],
  ['Yes, completed', 'Yes'],
  ['Yes, done', 'Yes'],
  ['More than a shopping app needs (contacts, precise location, all photos, microphone…)', 'More than it needs'],
  ['Only what it needs, or nothing', 'Only what it needs, or less'],
  ['I don’t have the app, only the website', 'Website only'],
  ['Got through some -- will finish later', 'Some done'],
  ['Got partway through -- will finish later', 'Partly done'],
  ['Got partway through — picking it up later', 'Partly done'],
  ['Need to create an account first -- I\'ll come back', 'Need an account first'],
  ['Got one, will come back for the other', 'One frozen'],
  ['Everything is mine -- no surprises', 'All mine'],
  ['Filed my request (they have up to 45 days, extendable to 90)', 'Yes, I filed it'],
  ['None of these were flagged', 'None of these'],
  ['None changed — only junk this time', 'None, just junk'],
  ['A second way in, and my recovery codes are saved', 'Backup sign-in and recovery codes'],
  ['Saved my recovery codes (no second device yet)', 'Recovery codes only'],
]);

// Shared report templates sometimes refer to a different task. Keep saved values stable.
const specific = {
  'cashapp-fortify-password': ['Did you make your Cash App PIN safe?', { 'reset-password': 'Yes, new PIN', 'already-strong': 'Already safe' }],
  'irs-reclaim-verify': ['Did you check your IRS records?', { tightened: 'Yes', 'already-tight': 'Already checked' }],
  'ai_meta-optout': ['Did you review what Meta can see?', { 'opted-out': 'Yes' }],
  'ai_reddit-optout': ['Did you review your Reddit privacy settings?', { 'opted-out': 'Yes' }],
  'ai_apple-optout': ['Did you check Siri sharing?', { 'opted-out': 'Yes' }],
};

function specificReport(id) {
  if (/^car_.*-reclaim-delete$/.test(id)) return ['Did you ask to delete your data?', { 'opted-out': 'Yes', partial: 'Partly done' }];
  if (/^(apple_id|icloud)-fortify-2fa-backup$/.test(id)) return ['Did your recovery contact accept?', { 'added-backup': 'Yes', 'codes-saved': 'I already saved recovery codes', later: 'Not yet' }];
  return specific[id];
}

// The place the player said their passwords are, by the name they'd see there.
const PASSWORD_PLACE = {
  apple: 'Apple’s Passwords app', google: 'Google’s Password Checkup', edge: 'Edge', firefox: 'Firefox',
  '1password': '1Password', bitwarden: 'Bitwarden', proton: 'Proton Pass', dashlane: 'Dashlane', lastpass: 'LastPass',
};

export function reportLabel(q, id, manager) {
  if (specificReport(id)) return specificReport(id)[0];
  if (q.id === 'pw_status') return `What did ${PASSWORD_PLACE[manager] || 'your saved-passwords list'} say?`;
  return labels.get(q.label) || q.label;
}

export function reportChoice(text, id, value) {
  const local = specificReport(id)?.[1][value];
  if (local) return local;
  if (/^Yes — it’s my .+ address$/.test(text)) return 'Yes';
  if (/^Couldn['’]t check right now$/.test(text)) return 'Couldn’t check';
  if (/^I(?:['’]ll| will) come back to this$/.test(text)) return 'Later';
  return choices.get(text) || text;
}

export const REPORT_PROMPTS = {
  ready: 'Tap Save.',
  accounts: 'Choose an account, or pick none.',
  checklist: 'Which requests did you file?',
  recheck: 'Which requests did you file again?',
};
