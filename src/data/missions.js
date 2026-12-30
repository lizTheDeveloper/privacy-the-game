import { ACCOUNTS } from './accounts.js';
import { MISSION_LEADS } from './mission-leads.js';
import { MISSION_SIMPLE } from './mission-simple.js';
import { stepKey } from '../utils/step-key.js';
import { resetStepsByManager } from './reset-steps.js';
import { VAULT_CAPITOL_MISSIONS } from './missions-vault-capitol.js';
import { MISSIONS_SQUARE_ARCHIVES_MARKETPLACE } from './missions-square-archives-marketplace.js';
import { MARKETPLACE_CHEAP_ACCOUNTS_MISSIONS } from './missions-marketplace-cheap.js';
import { PERIMETER_MISSIONS } from './missions-perimeter.js';
import { RECLAMATION_MISSIONS } from './missions-reclamation.js';
import { FREEWAY_MISSIONS } from './missions-freeway.js';
import { FOUNDRY_MISSIONS } from './missions-foundry.js';
import { GRID_MISSIONS } from './missions-grid.js';
import { CLINIC_MISSIONS } from './missions-clinic.js';
import { TRAIL_MISSIONS } from './missions-trail.js';
import { FIELD_MISSIONS } from './missions-field.js';
import { OSINT_SIEVE_MISSIONS } from './missions-osint-sieve.js';
import { PASSWORD_EXPOSED_QUESTION, TWO_FA_METHOD_DEBRIEF, PASSWORD_MISSIONS, reportStepsByManager } from './missions-passwords.js';
import { REPLACEMENT_FOR } from './missions-recon-accounts.js';

const BREACH_DEBRIEF = [
  {
    id: 'finding',
    label: 'What did you find?',
    options: [
      { value: 'no-breaches', text: 'No breaches found', severity: 'safe' },
      { value: '1-2-breaches', text: 'Found in 1–2 breaches', severity: 'warn' },
      { value: '3plus-breaches', text: 'Found in 3+ breaches', severity: 'crit' },
      { value: 'skip', text: 'Couldn’t check right now', severity: 'skip' },
    ],
  },
  PASSWORD_EXPOSED_QUESTION,
];

export const LOGIN_DEBRIEF = [
  {
    id: 'finding',
    label: 'What did you find?',
    options: [
      { value: 'no-breaches', text: 'No unrecognized logins', severity: 'safe' },
      { value: '1-2-breaches', text: 'Found suspicious activity', severity: 'warn' },
      { value: '3plus-breaches', text: 'Confirmed unauthorized access', severity: 'crit' },
      { value: 'skip', text: 'Couldn’t check right now', severity: 'skip' },
    ],
  },
];

// Apple shows signed-in devices, not a sign-in history (audit #6/#12). Same
// values as LOGIN_DEBRIEF, so password-need.js and analytics are unchanged.
const DEVICE_DEBRIEF = [
  {
    id: 'finding',
    label: 'What did you find?',
    options: [
      { value: 'no-breaches', text: 'All my devices', severity: 'safe' },
      { value: '1-2-breaches', text: 'A device I don’t recognize', severity: 'warn' },
      { value: '3plus-breaches', text: 'A device I know isn’t mine', severity: 'crit' },
      { value: 'skip', text: 'Couldn’t check right now', severity: 'skip' },
    ],
  },
];

export const PASSWORD_DEBRIEF = [
  {
    id: 'action',
    label: 'Did you update your password?',
    options: [
      { value: 'reset-password', text: 'Yes, changed to a new unique password', severity: 'safe' },
      { value: 'already-strong', text: 'It was already unique and strong', severity: 'safe' },
      { value: 'later', text: 'I’ll come back to this', severity: 'skip' },
    ],
  },
];

const PRIVACY_DEBRIEF = [
  {
    id: 'action',
    label: 'Did you review and tighten privacy settings?',
    options: [
      { value: 'tightened', text: 'Yes, reviewed and locked down', severity: 'safe' },
      { value: 'already-tight', text: 'Settings were already tight', severity: 'safe' },
      { value: 'later', text: 'I’ll come back to this', severity: 'skip' },
    ],
  },
];

function scoutBreach(clean, mild, severe) {
  return {
    'no-breaches': clean,
    '1-2-breaches': mild,
    '3plus-breaches': severe,
    'skip': '"No rush. This mission will be here when you’re ready."',
  };
}

function scoutLogin(clean, suspicious, confirmed) {
  return {
    'no-breaches': clean,
    '1-2-breaches': suspicious,
    '3plus-breaches': confirmed,
    'skip': '"Take your time — we’ll circle back."',
  };
}


// Recon X4: Google/Gmail, Apple ID/iCloud and Microsoft/Outlook are usually
// one address and one account. The second of each pair asks first; "same"
// files with no finding (a new question id, so nothing counts twice) and its
// evidence is the partner's. Old saves never answered it (addedLater).
const PARTNER_NAMES = { gmail: 'Gmail', icloud: 'iCloud', outlook: 'Outlook' };

function sameAddressQuestion(partner, prefill) {
  const name = PARTNER_NAMES[partner];
  return {
    id: 'same_address',
    addedLater: true,
    ...(prefill ? { prefill: 'same-address' } : {}),
    label: `Is this the same address as your ${name}?`,
    hint: `The address you sign in with. If it’s your ${name} address, your ${name} check covers it.`,
    options: [
      { value: `same-as-${partner}`, text: `Yes — it’s my ${name} address` },
      { value: 'different-address', text: 'No — it’s a different address' },
      // Walkthrough (2026-12): every "does X match Y" question has a way to say "I don't have it"
      // and "I'm not sure". Both check this address on its own (the follow-ups show); neither is
      // sent (debrief.js missionEventData), so the collective counts them as it counts no answer.
      { value: 'no-partner', text: `I don’t have ${name}` },
      { value: 'not-sure-same', text: 'I’m not sure' },
      { value: 'skip', text: 'Couldn’t check right now', severity: 'skip' },
    ],
  };
}

// The answers that mean "check this address itself".
export const OWN_ADDRESS_ANSWERS = ['different-address', 'no-partner', 'not-sure-same'];
const onlyIfDifferent = (q) => ({ ...q, showIf: { question: 'same_address', values: OWN_ADDRESS_ANSWERS } });

function pairedBreachDebrief(partner) {
  return [sameAddressQuestion(partner, false), onlyIfDifferent(BREACH_DEBRIEF[0]), PASSWORD_EXPOSED_QUESTION];
}

function pairedLoginDebrief(partner, debrief = LOGIN_DEBRIEF) {
  return [sameAddressQuestion(partner, true), onlyIfDifferent(debrief[0])];
}

function sameAddressStep(partner, what) {
  const name = PARTNER_NAMES[partner];
  return { text: `Same address as your ${name}? Then your ${name} ${what} covers it. Skip the rest and say so in the debrief.` };
}

function sameAddressLines(partner, what) {
  const name = PARTNER_NAMES[partner];
  return {
    [`same-as-${partner}`]: `"Same address, same ${what}. Your ${name} check covers it."`,
    'different-address': '"A separate address, so it gets its own check."',
  };
}

const CHAPTER_1_MISSIONS = [
  // ══════════════════════════════════════════════════════
  // GMAIL
  // ══════════════════════════════════════════════════════
  {
    id: 'gmail-recon-breach',
    accountId: 'gmail',
    phase: 'recon',
    title: 'Breach Recon: Gmail',
    briefing: 'Leaked credentials get bought, sold and fed into automated attacks that try them on login pages. If your Gmail password appeared in a breach, assume it can be tried against your account. Gmail is the master key — password resets for most of your other accounts flow through it.',
    steps: [
      { text: 'Open haveibeenpwned.com', url: 'https://haveibeenpwned.com' },
      { text: 'Enter your Gmail address' },
      { text: 'Read the results — note how many breaches (if any)' },
    ],
    debriefQs: BREACH_DEBRIEF,
    scoutDialog: {
      briefing: '"Gmail is the master key. Most of your password resets flow through it — lose this and you lose access to everything downstream."',
      debrief: scoutBreach(
        '"Clean — that’s a solid start. Your email fortress is holding."',
        '"Found some exposure. Not unusual — the important thing is we caught it."',
        '"That’s a lot of exposure. Good thing we’re here. Let’s lock it down."',
      ),
    },
    estimatedMinutes: 2,
  },
  {
    id: 'gmail-recon-login',
    optional: true,
    accountId: 'gmail',
    phase: 'recon',
    title: 'Login History: Gmail',
    briefing: 'Your Google account logs every sign-in: device, location, browser. An unrecognized login means someone else has been inside your account, reading your mail and resetting your other passwords.',
    steps: [
      { text: 'Open Google Security', url: 'https://myaccount.google.com/security' },
      { text: 'Scroll to "Your devices" and "Recent security events"' },
      { text: 'Look for devices or locations you don’t recognize' },
    ],
    debriefQs: LOGIN_DEBRIEF,
    scoutDialog: {
      briefing: '"Every sign-in leaves a trace. If someone else has been in here, we need to know — and cut them off."',
      debrief: scoutLogin(
        '"All clear. No strangers in the house."',
        '"Something’s off. Time to change the locks — password reset and 2FA are next."',
        '"Confirmed intruder. We’re going to fortify this immediately."',
      ),
    },
    estimatedMinutes: 5,
  },
  {
    id: 'gmail-fortify-password',
    accountId: 'gmail',
    phase: 'fortify',
    title: 'Password Reset: Gmail',
    briefing: 'A unique, long password is the single best defense for any account. If your Gmail password is reused anywhere — or was exposed in a breach — changing it closes that door permanently.',
    steps: [
      { text: 'Open Google Account settings', url: 'https://myaccount.google.com/security' },
      { text: 'Click "Password" under "How you sign in to Google"' },
      { text: 'Set a new password that’s unique to this account (16+ characters, use a password manager)' },
    ],
    debriefQs: PASSWORD_DEBRIEF,
    scoutDialog: {
      briefing: '"The strongest wall in your city. Make this one count — long, unique, and saved where you keep your passwords."',
      debrief: {
        'reset-password': '"Fresh password locked in. One less door they can walk through."',
        'already-strong': '"Already unique and strong — you’re ahead of the game."',
        'later': '"Come back when you’re ready. This one matters."',
      },
    },
    estimatedMinutes: 4,
  },
  {
    id: 'gmail-fortify-2fa',
    accountId: 'gmail',
    phase: 'fortify',
    title: '2FA Setup: Gmail',
    briefing: 'Two-factor authentication means a stolen password alone isn’t enough. Even if someone has your credentials, they can’t get in without the second factor on your device.',
    steps: [
      { text: 'Open Google 2-Step Verification', url: 'https://myaccount.google.com/signinoptions/two-step-verification' },
      { text: 'Enable 2-Step Verification if not already on' },
      { text: 'Prefer an authenticator app or security key over SMS' },
    ],
    debriefQs: TWO_FA_METHOD_DEBRIEF,
    scoutDialog: {
      briefing: '"A password is a lock. 2FA is a deadbolt. Both together is how you keep people out."',
      debrief: {
        'enabled-2fa': '"Deadbolt installed. Even with the key, they’re not getting in."',
        'already-enabled': '"Already locked down with 2FA. That’s the way."',
        'later': '"This one’s worth coming back to. It’s the biggest single upgrade."',
      },
    },
    estimatedMinutes: 4,
  },
  {
    id: 'gmail-reclaim-privacy',
    optional: true,
    accountId: 'gmail',
    phase: 'reclaim',
    title: 'Privacy Review: Gmail',
    briefing: 'Google collects a staggering amount of data by default: search history, location timeline, ad profile, app permissions. Most of it can be dialed back without losing functionality.',
    steps: [
      { text: 'Open Google Privacy Checkup', url: 'https://myaccount.google.com/privacycheckup' },
      { text: 'Review each section: Web & App Activity, Timeline (formerly Location History), YouTube History' },
      { text: 'Pause or auto-delete what you don’t need' },
      { text: 'Review third-party app access and revoke anything unnecessary' },
    ],
    debriefQs: PRIVACY_DEBRIEF,
    scoutDialog: {
      briefing: '"Google knows more about you than you think. This is where you decide how much of that you’re comfortable with."',
      debrief: {
        'tightened': '"Data footprint reduced. Less for brokers to harvest."',
        'already-tight': '"Already locked down — well done."',
        'later': '"Privacy settings are a maze. Take your time."',
      },
    },
    estimatedMinutes: 10,
  },

  // ══════════════════════════════════════════════════════
  // OUTLOOK
  // ══════════════════════════════════════════════════════
  {
    id: 'outlook-recon-breach',
    accountId: 'outlook',
    phase: 'recon',
    title: 'Breach Recon: Outlook',
    briefing: 'Outlook and Hotmail addresses have been targets of massive breaches over the years. A leaked Outlook password gives attackers access to your Microsoft ecosystem — OneDrive, Office, Teams, and everything linked through Microsoft SSO.',
    steps: [
      { text: 'Open haveibeenpwned.com', url: 'https://haveibeenpwned.com' },
      { text: 'Enter your Outlook/Hotmail address' },
      { text: 'Note how many breaches your email appears in' },
    ],
    debriefQs: BREACH_DEBRIEF,
    scoutDialog: {
      briefing: '"Outlook is a gateway to the whole Microsoft universe. If this one’s compromised, OneDrive, Teams, and Office go with it."',
      debrief: scoutBreach(
        '"No breaches. The Microsoft gate holds."',
        '"Some exposure found. Let’s make sure that password is fresh."',
        '"Multiple breaches. This password needs to change today."',
      ),
    },
    estimatedMinutes: 2,
  },
  {
    id: 'outlook-recon-login',
    optional: true,
    accountId: 'outlook',
    phase: 'recon',
    title: 'Login History: Outlook',
    briefing: 'Microsoft tracks recent sign-ins with timestamps and locations. Unfamiliar entries mean someone else has had access to your email, files, and any service you sign into with Microsoft.',
    steps: [
      { text: 'Open Microsoft account security', url: 'https://account.live.com/Activity' },
      { text: 'Review "Recent activity"' },
      { text: 'Flag any sign-ins from unfamiliar devices or locations' },
    ],
    debriefQs: LOGIN_DEBRIEF,
    scoutDialog: {
      briefing: '"Microsoft logs everything. Let’s see if anyone uninvited has been browsing your inbox."',
      debrief: scoutLogin(
        '"All known devices. Nobody’s been snooping."',
        '"Suspicious activity spotted. Good catch — let’s shut that down."',
        '"Unauthorized access confirmed. Password change and 2FA are now urgent."',
      ),
    },
    estimatedMinutes: 5,
  },
  {
    id: 'outlook-fortify-password',
    accountId: 'outlook',
    phase: 'fortify',
    title: 'Password Reset: Outlook',
    briefing: 'Your Microsoft password protects not just email but OneDrive, Office 365, and any app using Microsoft SSO. A unique, strong password here closes the door to your entire Microsoft life.',
    steps: [
      { text: 'Sign in to your Microsoft account and open Security', url: 'https://account.microsoft.com/security' },
      { text: 'Select the Change password link at the top of the page' },
      { text: 'Set a new unique password (16+ characters, password manager recommended)' },
    ],
    debriefQs: PASSWORD_DEBRIEF,
    scoutDialog: {
      briefing: '"This password guards your entire Microsoft world. Make it unique, make it long."',
      debrief: {
        'reset-password': '"New password set. The Microsoft gate is reinforced."',
        'already-strong': '"Already solid. Moving on."',
        'later': '"Don’t leave this one too long — it’s a high-value target."',
      },
    },
    estimatedMinutes: 4,
  },
  {
    id: 'outlook-fortify-2fa',
    accountId: 'outlook',
    phase: 'fortify',
    title: '2FA Setup: Outlook',
    briefing: 'Microsoft supports authenticator apps, security keys, and phone verification. An authenticator app is the best balance of security and convenience — SMS can be intercepted via SIM swapping.',
    steps: [
      { text: 'Open Microsoft security settings', url: 'https://account.live.com/proofs/manage' },
      { text: 'Set up "Two-step verification"' },
      { text: 'Add the Microsoft Authenticator app or another authenticator' },
    ],
    debriefQs: TWO_FA_METHOD_DEBRIEF,
    scoutDialog: {
      briefing: '"Two factors beat one factor, every time. Authenticator app over SMS if you can."',
      debrief: {
        'enabled-2fa': '"Two-step is live. Your Microsoft account just got a lot harder to crack."',
        'already-enabled': '"Already protected. Nice."',
        'later': '"This one’s high priority. Come back soon."',
      },
    },
    estimatedMinutes: 4,
  },
  {
    id: 'outlook-reclaim-privacy',
    optional: true,
    accountId: 'outlook',
    phase: 'reclaim',
    title: 'Privacy Review: Outlook',
    briefing: 'Microsoft collects browsing history, search data, and ad preferences across its ecosystem. The privacy dashboard lets you see and delete what’s been collected, and limit future tracking.',
    steps: [
      { text: 'Open Microsoft Privacy Dashboard', url: 'https://account.microsoft.com/privacy' },
      { text: 'Review and clear browsing, search, and location data' },
      { text: 'Adjust ad personalization settings' },
    ],
    debriefQs: PRIVACY_DEBRIEF,
    scoutDialog: {
      briefing: '"Microsoft’s been keeping tabs. Let’s see what they’ve got and decide what stays."',
      debrief: {
        'tightened': '"Privacy tightened. Less data flowing to the ad machine."',
        'already-tight': '"Already locked down. Someone’s been paying attention."',
        'later': '"It’s a big dashboard. Chip away at it when you can."',
      },
    },
    estimatedMinutes: 10,
  },

  // ══════════════════════════════════════════════════════
  // ICLOUD
  // ══════════════════════════════════════════════════════
  {
    id: 'icloud-recon-breach',
    accountId: 'icloud',
    phase: 'recon',
    title: 'Breach Recon: iCloud Mail',
    briefing: 'Your iCloud address is tied to your Apple ID, which controls your photos, documents, device backups, and the ability to remotely wipe your devices. A leaked iCloud password is one of the most dangerous exposures possible.',
    steps: [
      { text: 'Open haveibeenpwned.com', url: 'https://haveibeenpwned.com' },
      { text: 'Enter your iCloud email address' },
      { text: 'Note how many breaches (if any) your email appears in' },
    ],
    debriefQs: BREACH_DEBRIEF,
    scoutDialog: {
      briefing: '"iCloud is one of the big three identity providers. If someone gets these credentials, they get your photos, documents, location history, and can remote-wipe your devices."',
      debrief: scoutBreach(
        '"Clean. Your Apple fortress stands."',
        '"Some exposure. With iCloud the stakes are high — let’s move to fortify."',
        '"Multiple breaches on an Apple ID is serious. Password change is non-negotiable."',
      ),
    },
    estimatedMinutes: 2,
  },
  {
    id: 'icloud-recon-login',
    optional: true,
    accountId: 'icloud',
    phase: 'recon',
    title: 'Device Check: iCloud',
    briefing: 'Apple shows the devices signed in to your Apple Account, not a sign-in history. An unfamiliar device on that list has access to your iCloud data: photos, backups, Find My, and possibly your location.',
    steps: [
      { text: 'Open your Apple Account and sign in (or on iPhone: Settings → your name, then scroll down)', url: 'https://account.apple.com' },
      { text: 'Open Devices. Every device listed is signed in to your Apple Account' },
      { text: 'Tap any device you don’t recognize → Remove from account' },
    ],
    debriefQs: DEVICE_DEBRIEF,
    scoutDialog: {
      briefing: '"Apple shows every device signed into your account. If there’s a stranger on the list, they can see your photos and track your location."',
      debrief: scoutLogin(
        '"All your devices. Nobody’s riding along."',
        '"Something unexpected in there. Remove unknown devices and change your password."',
        '"Unknown device confirmed. Remove it now, then we’ll fortify."',
      ),
    },
    estimatedMinutes: 5,
  },
  {
    id: 'icloud-fortify-password',
    accountId: 'icloud',
    phase: 'fortify',
    title: 'Password Reset: iCloud',
    briefing: 'Your Apple ID password is the key to your entire Apple ecosystem. A unique, strong password here protects your iPhone backups, photos, payment methods, and every app using Sign in with Apple.',
    steps: [
      { text: 'Open your Apple Account', url: 'https://account.apple.com' },
      { text: 'Go to "Sign-In and Security" and change your password' },
      { text: 'Choose a unique password not used anywhere else' },
    ],
    debriefQs: PASSWORD_DEBRIEF,
    scoutDialog: {
      briefing: '"This is the big one. Your Apple ID password protects everything Apple — phone backups, photos, payment methods, Find My."',
      debrief: {
        'reset-password': '"Apple ID secured with a fresh password. Major win."',
        'already-strong': '"Already unique and strong. Your Apple life is well-guarded."',
        'later': '"High priority. This one protects a lot of sensitive data."',
      },
    },
    estimatedMinutes: 4,
  },
  {
    id: 'icloud-fortify-2fa',
    accountId: 'icloud',
    phase: 'fortify',
    title: '2FA Setup: iCloud',
    briefing: 'Apple’s two-factor authentication sends a verification code to your trusted devices. Without it, anyone with your password can access your entire iCloud account from any device.',
    steps: [
      { text: 'Open your Apple Account', url: 'https://account.apple.com' },
      { text: 'Go to "Sign-In and Security"' },
      { text: 'Enable Two-Factor Authentication if not already on' },
    ],
    debriefQs: TWO_FA_METHOD_DEBRIEF,
    scoutDialog: {
      briefing: '"Apple’s 2FA sends codes to your trusted devices. Without it, a password is all someone needs."',
      debrief: {
        'enabled-2fa': '"Two-factor is live on your Apple ID. Excellent."',
        'already-enabled': '"Already on — Apple makes this pretty seamless."',
        'later': '"Come back to this soon. Apple ID without 2FA is a risk."',
      },
    },
    estimatedMinutes: 4,
  },
  {
    id: 'icloud-reclaim-privacy',
    optional: true,
    accountId: 'icloud',
    phase: 'reclaim',
    title: 'Privacy Review: iCloud',
    briefing: 'Apple collects less than Google or Microsoft, but there’s still data to manage: app tracking, analytics sharing, and which apps have access to your contacts, photos, and location.',
    steps: [
      { text: 'On your iPhone: Settings > Privacy & Security' },
      { text: 'Review Location Services, Tracking, and app permissions' },
      { text: 'On the web: Open Apple Privacy', url: 'https://privacy.apple.com' },
      { text: 'Download or delete data Apple has collected' },
    ],
    debriefQs: PRIVACY_DEBRIEF,
    scoutDialog: {
      briefing: '"Apple’s better than most on privacy, but there’s still data to review. App tracking permissions are the big one."',
      debrief: {
        'tightened': '"Privacy tightened. Fewer apps tracking you across the web."',
        'already-tight': '"Already locked down. Apple’s privacy tools are solid when you use them."',
        'later': '"The settings are scattered across device and web. Take your time."',
      },
    },
    estimatedMinutes: 10,
  },

  // ══════════════════════════════════════════════════════
  // YAHOO
  // ══════════════════════════════════════════════════════
  {
    id: 'yahoo-recon-breach',
    accountId: 'yahoo',
    phase: 'recon',
    title: 'Breach Recon: Yahoo Mail',
    briefing: 'Yahoo suffered two of the largest data breaches in history — 3 billion accounts in 2013 and 500 million in 2014. The 2013 breach covered every account Yahoo had then, so if you had a Yahoo account in 2013, it was in it.',
    steps: [
      { text: 'Open haveibeenpwned.com', url: 'https://haveibeenpwned.com' },
      { text: 'Enter your Yahoo email address' },
      { text: 'Read the breach names. Have I Been Pwned doesn’t include Yahoo’s 2013–2014 breaches (3 billion accounts). If you had a Yahoo account then, assume that data is out there anyway' },
    ],
    debriefQs: BREACH_DEBRIEF,
    scoutDialog: {
      briefing: '"Yahoo’s biggest breaches aren’t even in Have I Been Pwned’s list. So a clean result here doesn’t clear Yahoo. Your password manager’s report is the real test."',
      debrief: scoutBreach(
        '"Clean on Have I Been Pwned, but Yahoo’s 2013 breach isn’t in there. If this password is from before 2014, change it."',
        '"Found some exposure on this address. Let’s make sure your current password is fresh."',
        '"Multiple breaches on this address. Fortify time."',
      ),
    },
    estimatedMinutes: 2,
  },
  {
    id: 'yahoo-recon-login',
    optional: true,
    accountId: 'yahoo',
    phase: 'recon',
    title: 'Login History: Yahoo',
    briefing: 'Yahoo tracks recent account activity. Given Yahoo’s breach history, checking for unauthorized access is especially important — old compromised credentials could still be in use.',
    steps: [
      { text: 'Open Yahoo Account Security', url: 'https://login.yahoo.com/account/security' },
      { text: 'Click "Recent activity" or "View login activity"' },
      { text: 'Check for unfamiliar locations or devices' },
    ],
    debriefQs: LOGIN_DEBRIEF,
    scoutDialog: {
      briefing: '"With Yahoo’s breach history, checking who’s been in here is essential."',
      debrief: scoutLogin(
        '"No intruders. Maybe they’ve forgotten about this one."',
        '"Suspicious activity. Change that password before they come back."',
        '"Unauthorized access confirmed. Lock it down now."',
      ),
    },
    estimatedMinutes: 5,
  },
  {
    id: 'yahoo-fortify-password',
    accountId: 'yahoo',
    phase: 'fortify',
    title: 'Password Reset: Yahoo',
    briefing: 'If your Yahoo password predates their 2013–2014 breaches, treat it as exposed. Even if you’ve changed it since, make sure it’s truly unique and not reused from another account.',
    steps: [
      { text: 'Open Yahoo Account Security', url: 'https://login.yahoo.com/account/security' },
      { text: 'Click "Change password"' },
      { text: 'Set a new unique password — do not reuse one from any other account' },
    ],
    debriefQs: PASSWORD_DEBRIEF,
    scoutDialog: {
      briefing: '"Given Yahoo’s history, if this password is old, treat it as exposed."',
      debrief: {
        'reset-password': '"Fresh password on Yahoo. No more coasting on leaked credentials."',
        'already-strong': '"Already updated. Good discipline."',
        'later': '"If this password is old, it’s urgent. Come back soon."',
      },
    },
    estimatedMinutes: 4,
  },
  {
    id: 'yahoo-fortify-2fa',
    accountId: 'yahoo',
    phase: 'fortify',
    title: '2FA Setup: Yahoo',
    briefing: 'Yahoo supports two-step verification via phone and authenticator apps. Given their breach history, 2FA is especially important here — it’s the safety net for when passwords get leaked.',
    steps: [
      { text: 'Open Yahoo Account Security', url: 'https://login.yahoo.com/account/security' },
      { text: 'Enable "Two-step verification"' },
      { text: 'Set up with an authenticator app for best security' },
    ],
    debriefQs: TWO_FA_METHOD_DEBRIEF,
    scoutDialog: {
      briefing: '"After those breaches, 2FA on Yahoo isn’t optional — it’s damage control."',
      debrief: {
        'enabled-2fa': '"2FA active on Yahoo. Even if credentials leak again, they can’t get in."',
        'already-enabled': '"Good. Already protected."',
        'later': '"Priority here. Yahoo’s track record makes this essential."',
      },
    },
    estimatedMinutes: 4,
  },
  {
    id: 'yahoo-reclaim-privacy',
    optional: true,
    accountId: 'yahoo',
    phase: 'reclaim',
    title: 'Privacy Review: Yahoo',
    briefing: 'Yahoo (now part of Yahoo Inc.) collects and shares data for advertising. Their privacy controls let you opt out of personalized ads and data sales, and manage what’s been collected.',
    steps: [
      { text: 'Open Yahoo Privacy Dashboard', url: 'https://legal.yahoo.com/us/en/yahoo/privacy/dashboard/index.html' },
      { text: 'Review "Manage your privacy choices"' },
      { text: 'Opt out of personalized advertising and data sharing where possible' },
    ],
    debriefQs: PRIVACY_DEBRIEF,
    scoutDialog: {
      briefing: '"Yahoo monetizes your data pretty aggressively. Their privacy dashboard lets you claw some of it back."',
      debrief: {
        'tightened': '"Data sharing reduced. Less of you flowing to the ad network."',
        'already-tight': '"Already opted out. Impressive."',
        'later': '"It’s worth doing eventually. Yahoo shares a lot by default."',
      },
    },
    estimatedMinutes: 8,
  },

  // ══════════════════════════════════════════════════════
  // PROTONMAIL
  // ══════════════════════════════════════════════════════
  {
    id: 'protonmail-recon-breach',
    accountId: 'protonmail',
    phase: 'recon',
    title: 'Breach Recon: ProtonMail',
    briefing: 'ProtonMail itself has strong security, but your Proton email address may have been exposed through breaches of other services where you used it to sign up. The risk is credential stuffing — attackers trying your leaked password on Proton.',
    steps: [
      { text: 'Open haveibeenpwned.com', url: 'https://haveibeenpwned.com' },
      { text: 'Enter your ProtonMail address' },
      { text: 'Note any third-party breaches where this address appeared' },
    ],
    debriefQs: BREACH_DEBRIEF,
    scoutDialog: {
      briefing: '"Proton’s servers are solid, but your Proton address might be in breaches from other sites where you used it to register."',
      debrief: scoutBreach(
        '"Clean. The bunker holds."',
        '"Third-party exposure — not Proton’s fault, but your password could still be at risk."',
        '"Multiple exposures. If your Proton password is reused, change it now."',
      ),
    },
    estimatedMinutes: 2,
  },
  {
    id: 'protonmail-recon-login',
    optional: true,
    accountId: 'protonmail',
    phase: 'recon',
    title: 'Login History: ProtonMail',
    briefing: 'Proton shows every signed-in session, and can keep a log of sign-ins. The log is off unless you turned it on, so the session list is where to look today.',
    steps: [
      { text: 'Open your Proton account → Settings → All settings → Security and privacy', url: 'https://account.proton.me' },
      { text: 'Under Session management, look for sessions you don’t recognize.' },
      { text: 'Revoke any you don’t, or use Revoke all other sessions' },
      { text: 'Under Security logs: if logging is off, turn it on. It only records sign-ins from now on, so nothing will show yet' },
    ],
    debriefQs: LOGIN_DEBRIEF,
    scoutDialog: {
      briefing: '"Proton lists every open session. Let’s make sure they’re all yours."',
      debrief: scoutLogin(
        '"All recognized sessions. The vault is secure."',
        '"Unfamiliar session spotted. Revoke it and change your password."',
        '"Breach confirmed on a privacy-focused provider. Lock it down and enable 2FA."',
      ),
    },
    estimatedMinutes: 5,
  },
  {
    id: 'protonmail-fortify-password',
    accountId: 'protonmail',
    phase: 'fortify',
    title: 'Password Reset: ProtonMail',
    briefing: 'Proton uses zero-knowledge encryption — they can’t read your mail even if compelled. But that means a lost or compromised password is catastrophic. Make it strong and backed up.',
    steps: [
      { text: 'Sign in to your Proton account → Settings → All settings', url: 'https://account.proton.me' },
      { text: 'Select Account and password' },
      { text: 'Click the pencil button next to your password' },
      { text: 'Enter your current one' },
      { text: 'Set a strong, unique password and save it where you keep your passwords' },
    ],
    debriefQs: PASSWORD_DEBRIEF,
    scoutDialog: {
      briefing: '"Proton encrypts with your password. Lose it and you lose your mail permanently. Strong AND backed up."',
      debrief: {
        'reset-password': '"New password on the bunker. Strong and backed up, right?"',
        'already-strong': '"Already solid. Proton users tend to be security-conscious."',
        'later': '"Don’t wait too long — Proton’s encryption makes this password irreplaceable."',
      },
    },
    estimatedMinutes: 4,
  },
  {
    id: 'protonmail-fortify-2fa',
    accountId: 'protonmail',
    phase: 'fortify',
    title: '2FA Setup: ProtonMail',
    briefing: 'Proton supports TOTP authenticator apps and security keys for two-factor authentication. Given Proton’s role as a privacy-first provider, 2FA here completes the security picture.',
    steps: [
      { text: 'Sign in to your Proton account → Settings → All settings', url: 'https://account.proton.me' },
      { text: 'Select Account and password and scroll to Two-factor authentication' },
      { text: 'Set it up with an authenticator app or a security key — save the recovery codes Proton gives you somewhere safe' },
    ],
    debriefQs: TWO_FA_METHOD_DEBRIEF,
    scoutDialog: {
      briefing: '"If you chose Proton for privacy, 2FA completes the picture. Don’t leave the front door unlocked on the most secure house."',
      debrief: {
        'enabled-2fa': '"2FA on Proton. The bunker is fully fortified."',
        'already-enabled': '"Already enabled. Expected from a Proton user."',
        'later': '"The irony of an unprotected Proton account. Come back to this."',
      },
    },
    estimatedMinutes: 4,
  },
  {
    id: 'protonmail-reclaim-privacy',
    optional: true,
    accountId: 'protonmail',
    phase: 'reclaim',
    title: 'Privacy Review: ProtonMail',
    briefing: 'Proton is privacy-focused by design, but there are still settings worth reviewing: default email encryption, metadata protection, and whether your recovery email could be a leak vector.',
    steps: [
      { text: 'Sign in to your Proton account → Settings → All settings', url: 'https://account.proton.me' },
      { text: 'Review recovery methods — a recovery email on Gmail exposes your Proton use' },
      { text: 'Check that PGP encryption defaults are sensible for your threat model' },
    ],
    debriefQs: PRIVACY_DEBRIEF,
    scoutDialog: {
      briefing: '"Proton’s already privacy-first, but check your recovery email — a Gmail recovery address links your identities."',
      debrief: {
        'tightened': '"Settings tuned. Proton is as private as it can be."',
        'already-tight': '"Already dialed in. Your privacy game is strong."',
        'later': '"Worth a look when you have time. Small details matter here."',
      },
    },
    estimatedMinutes: 8,
  },

  // ══════════════════════════════════════════════════════
  // APPLE ID
  // ══════════════════════════════════════════════════════
  {
    id: 'apple_id-recon-breach',
    accountId: 'apple_id',
    phase: 'recon',
    title: 'Breach Recon: Apple ID',
    briefing: 'Your Apple ID controls access to every Apple service — App Store purchases, iCloud, Find My, Apple Pay. While Apple itself hasn’t had a major breach, your Apple ID email may appear in breaches from other services.',
    steps: [
      sameAddressStep('icloud', 'breach check'),
      { text: 'Open haveibeenpwned.com', url: 'https://haveibeenpwned.com' },
      { text: 'Enter the email associated with your Apple ID' },
      { text: 'Check for any breaches — cross-service credential reuse is the risk' },
    ],
    debriefQs: pairedBreachDebrief('icloud'),
    scoutDialog: {
      briefing: '"Apple’s own security is strong, but if you used the same email elsewhere and it leaked, attackers try those credentials everywhere."',
      debrief: { ...sameAddressLines('icloud', 'result'), ...scoutBreach(
        '"No exposure. The spire stands tall."',
        '"Some third-party exposure. Make sure your Apple password is unique."',
        '"Significant exposure. If your Apple ID password matches anything leaked, change it now."',
      ) },
    },
    estimatedMinutes: 2,
  },
  {
    id: 'apple_id-recon-login',
    optional: true,
    accountId: 'apple_id',
    phase: 'recon',
    title: 'Device Check: Apple ID',
    briefing: 'Apple shows the devices signed in to your Apple Account, not a sign-in history. Every device on that list has access to your iCloud data, photos, and Find My location. An unknown device is a serious red flag.',
    steps: [
      sameAddressStep('icloud', 'login check'),
      { text: 'Open your Apple Account and sign in (or on iPhone: Settings → your name, then scroll down)', url: 'https://account.apple.com' },
      { text: 'Open Devices. Every device listed is signed in to your Apple Account' },
      { text: 'Tap any device you don’t recognize → Remove from account' },
    ],
    debriefQs: pairedLoginDebrief('icloud', DEVICE_DEBRIEF),
    scoutDialog: {
      briefing: '"Every device on this list can see your photos, track your location, and read your messages. Make sure they’re all yours."',
      debrief: { ...sameAddressLines('icloud', 'sign-ins'), ...scoutLogin(
        '"All accounted for. Your Apple ecosystem is clean."',
        '"Unknown device found. Remove it and consider changing your password."',
        '"Unauthorized device confirmed. Remove, change password, enable 2FA — in that order."',
      ) },
    },
    estimatedMinutes: 5,
  },
  {
    id: 'apple_id-fortify-password',
    accountId: 'apple_id',
    phase: 'fortify',
    title: 'Password Reset: Apple ID',
    briefing: 'Your Apple ID password guards the App Store, Apple Pay, iCloud Keychain, Find My, and Sign in with Apple. If this password is compromised, an attacker can lock you out of your own devices.',
    steps: [
      { text: 'Open your Apple Account', url: 'https://account.apple.com' },
      { text: 'Go to Sign-In and Security > Password' },
      { text: 'Set a new, unique password not used anywhere else' },
    ],
    debriefQs: PASSWORD_DEBRIEF,
    scoutDialog: {
      briefing: '"This one guards Apple Pay, your keychain, and the ability to brick your devices. Treat it accordingly."',
      debrief: {
        'reset-password': '"Apple ID password refreshed. That’s your most personal account secured."',
        'already-strong': '"Already strong and unique. Good."',
        'later': '"This is a high-value target. Don’t sit on it too long."',
      },
    },
    estimatedMinutes: 4,
  },
  {
    id: 'apple_id-fortify-2fa',
    accountId: 'apple_id',
    phase: 'fortify',
    title: '2FA Setup: Apple ID',
    briefing: 'Apple’s two-factor authentication sends a verification code to your trusted devices when you sign in on a new device. It’s one of the most seamless 2FA implementations available.',
    steps: [
      { text: 'Open your Apple Account', url: 'https://account.apple.com' },
      { text: 'Go to Sign-In and Security' },
      { text: 'Enable Two-Factor Authentication (or confirm it’s already on)' },
    ],
    debriefQs: TWO_FA_METHOD_DEBRIEF,
    scoutDialog: {
      briefing: '"Apple’s 2FA is seamless — it sends a code to your existing devices. Easy to set up, hard for attackers to bypass."',
      debrief: {
        'enabled-2fa': '"2FA active. Your Apple world is locked down."',
        'already-enabled': '"Already on. Apple pushes this hard, and for good reason."',
        'later': '"Quick setup. Worth doing today."',
      },
    },
    estimatedMinutes: 2,
  },
  {
    id: 'apple_id-reclaim-privacy',
    optional: true,
    accountId: 'apple_id',
    phase: 'reclaim',
    title: 'Privacy Review: Apple ID',
    briefing: 'Review which apps use Sign in with Apple and what data they have access to. Also review app permissions on your devices — camera, microphone, contacts, and location access.',
    steps: [
      { text: 'Open your Apple Account', url: 'https://account.apple.com' },
      { text: 'Review "Sign in with Apple" — revoke access for apps you no longer use' },
      { text: 'On your device: Settings > Privacy & Security > review each category', elsewhere: true },
    ],
    debriefQs: PRIVACY_DEBRIEF,
    scoutDialog: {
      briefing: '"Check which apps you’ve granted Sign in with Apple. Old apps with access are dead weight — revoke what you don’t use."',
      debrief: {
        'tightened': '"App access cleaned up. Less exposure surface."',
        'already-tight': '"Already minimal. Well done."',
        'later': '"The Sign in with Apple list tends to grow quietly. Worth a periodic review."',
      },
    },
    estimatedMinutes: 8,
  },

  // ══════════════════════════════════════════════════════
  // GOOGLE ACCOUNT
  // ══════════════════════════════════════════════════════
  {
    id: 'google-recon-breach',
    accountId: 'google',
    phase: 'recon',
    title: 'Breach Recon: Google Account',
    briefing: 'Your Google Account is an identity provider — "Sign in with Google" connects it to dozens or hundreds of other services. A compromised Google password unlocks everything behind that SSO.',
    steps: [
      sameAddressStep('gmail', 'breach check'),
      { text: 'Open haveibeenpwned.com', url: 'https://haveibeenpwned.com' },
      { text: 'Enter your Google email address' },
      { text: 'Also check Google’s built-in Password Checkup: sign in, and look for any passwords it calls compromised, reused or weak', url: 'https://passwords.google.com/checkup' },
    ],
    debriefQs: pairedBreachDebrief('gmail'),
    scoutDialog: {
      briefing: '"Google is an identity provider — Sign in with Google links it to everything. A breach here cascades."',
      debrief: { ...sameAddressLines('gmail', 'result'), ...scoutBreach(
        '"No exposure on the Google account. The identity hub is intact."',
        '"Some exposure. With Google SSO linking so many services, lock this down."',
        '"Widespread exposure on your identity provider. This is priority one."',
      ) },
    },
    estimatedMinutes: 3,
  },
  {
    id: 'google-recon-login',
    optional: true,
    accountId: 'google',
    phase: 'recon',
    title: 'Login History: Google Account',
    briefing: 'Google provides detailed security events including sign-ins, password changes, and third-party app access. Reviewing this reveals whether anyone else has been using your account as their own identity provider.',
    steps: [
      sameAddressStep('gmail', 'login check'),
      { text: 'Open Google Security (Security & sign-in)', url: 'https://myaccount.google.com/security' },
      { text: 'Under Your devices, tap Manage all devices.' },
      { text: 'Sign out of any you don’t recognize' },
      { text: 'Under Recent security events, tap Review security events' },
      { text: 'Open your connected apps and remove any you don’t use', url: 'https://myaccount.google.com/linkedapps' },
    ],
    debriefQs: pairedLoginDebrief('gmail'),
    scoutDialog: {
      briefing: '"Google’s security dashboard is thorough. Check devices, recent activity, and third-party apps that have access."',
      debrief: { ...sameAddressLines('gmail', 'sign-ins'), ...scoutLogin(
        '"Everything checks out. No unwanted guests."',
        '"Something’s off. Revoke suspicious access and change your password."',
        '"Unauthorized access to your identity provider. Fortify immediately."',
      ) },
    },
    estimatedMinutes: 5,
  },
  {
    id: 'google-fortify-password',
    accountId: 'google',
    phase: 'fortify',
    title: 'Password Reset: Google Account',
    briefing: 'Your Google Account password protects Gmail, Drive, Photos, YouTube, and every app using Sign in with Google. Making this password unique and strong is one of the highest-value security actions you can take.',
    steps: [
      { text: 'Open Google Account settings', url: 'https://myaccount.google.com/security' },
      { text: 'Under "How you sign in to Google," click "Password"' },
      { text: 'Set a new, unique password (use a password manager)' },
    ],
    debriefQs: PASSWORD_DEBRIEF,
    scoutDialog: {
      briefing: '"This password is the skeleton key to your digital life. Gmail, Drive, Photos, YouTube, and hundreds of SSO connections."',
      debrief: {
        'reset-password': '"New password on the identity hub. Everything downstream is safer now."',
        'already-strong': '"Already unique and strong. Good discipline on a critical account."',
        'later': '"This is the highest-value password change you can make. Come back soon."',
      },
    },
    estimatedMinutes: 4,
  },
  {
    id: 'google-fortify-2fa',
    accountId: 'google',
    phase: 'fortify',
    title: '2FA Setup: Google Account',
    briefing: 'Google supports multiple 2FA methods: authenticator apps, security keys, phone prompts, and backup codes. For an identity provider account, the strongest option you’re comfortable with is the right choice.',
    steps: [
      { text: 'Open Google 2-Step Verification', url: 'https://myaccount.google.com/signinoptions/two-step-verification' },
      { text: 'Enable 2-Step Verification' },
      { text: 'Add a security key or authenticator app as your primary method' },
      { text: 'Save your backup codes in a secure location' },
    ],
    debriefQs: TWO_FA_METHOD_DEBRIEF,
    scoutDialog: {
      briefing: '"Google offers a lot of 2FA options. Security key is best, authenticator app is great, phone prompt is fine. Pick what you’ll actually use."',
      debrief: {
        'enabled-2fa': '"2FA on the identity hub. This single action protects everything behind Google SSO."',
        'already-enabled': '"Already protected. Make sure you have backup codes saved somewhere safe."',
        'later': '"This is arguably the single most important 2FA setup. Prioritize it."',
      },
    },
    estimatedMinutes: 4,
  },
  {
    id: 'google-reclaim-privacy',
    optional: true,
    accountId: 'google',
    phase: 'reclaim',
    title: 'Privacy Review: Google Account',
    briefing: 'Google’s Privacy Checkup walks through what data is collected and shared. Web & App Activity, Timeline (formerly Location History), YouTube History, and ad personalization can all be tightened without losing core functionality.',
    steps: [
      { text: 'Open Google Privacy Checkup', url: 'https://myaccount.google.com/privacycheckup' },
      { text: 'Review Web & App Activity, Timeline (formerly Location History), YouTube History' },
      { text: 'Set auto-delete timelines or pause collection' },
      { text: 'Review and limit ad personalization' },
    ],
    debriefQs: PRIVACY_DEBRIEF,
    scoutDialog: {
      briefing: '"Google’s Privacy Checkup is comprehensive. This is where you decide how much of your digital life Google gets to index."',
      debrief: {
        'tightened': '"Data collection dialed back. A significant reduction in your exposure surface."',
        'already-tight': '"Already locked down. You’re ahead of most."',
        'later': '"It’s a deep settings tree. Chip away at it when you can."',
      },
    },
    estimatedMinutes: 10,
  },

  // ══════════════════════════════════════════════════════
  // MICROSOFT
  // ══════════════════════════════════════════════════════
  {
    id: 'microsoft-recon-breach',
    accountId: 'microsoft',
    phase: 'recon',
    title: 'Breach Recon: Microsoft Account',
    briefing: 'Your Microsoft Account is both a consumer identity (Xbox, Outlook, OneDrive) and an enterprise gateway (Office 365, Teams, Azure). A breach here opens doors on both sides of your digital life.',
    steps: [
      sameAddressStep('outlook', 'breach check'),
      { text: 'Open haveibeenpwned.com', url: 'https://haveibeenpwned.com' },
      { text: 'Enter the email associated with your Microsoft account' },
      { text: 'Note how many breaches (if any) this address appears in' },
    ],
    debriefQs: pairedBreachDebrief('outlook'),
    scoutDialog: {
      briefing: '"Microsoft spans consumer and enterprise. Xbox, Outlook, OneDrive, Office, Teams — all behind one account."',
      debrief: { ...sameAddressLines('outlook', 'result'), ...scoutBreach(
        '"Clean. The corporate tower is unbreached."',
        '"Some exposure. Make sure this password isn’t shared with your work accounts."',
        '"Multiple breaches on a Microsoft account is a wide blast radius. Lock it down."',
      ) },
    },
    estimatedMinutes: 2,
  },
  {
    id: 'microsoft-recon-login',
    optional: true,
    accountId: 'microsoft',
    phase: 'recon',
    title: 'Login History: Microsoft Account',
    briefing: 'Microsoft’s recent activity page shows sign-ins with timestamps, locations, and device info. Unfamiliar activity here could mean someone has access to your Office documents, OneDrive files, and email.',
    steps: [
      sameAddressStep('outlook', 'login check'),
      { text: 'Open Microsoft account activity', url: 'https://account.live.com/Activity' },
      { text: 'Review recent sign-in activity' },
      { text: 'Check for unfamiliar devices, locations, or failed attempts' },
    ],
    debriefQs: pairedLoginDebrief('outlook'),
    scoutDialog: {
      briefing: '"Microsoft logs sign-ins in detail. Let’s see if the corporate tower has had any uninvited visitors."',
      debrief: { ...sameAddressLines('outlook', 'sign-ins'), ...scoutLogin(
        '"All clear. No unauthorized access."',
        '"Suspicious login found. Time to change credentials."',
        '"Confirmed unauthorized access. Password change and 2FA are immediate priorities."',
      ) },
    },
    estimatedMinutes: 5,
  },
  {
    id: 'microsoft-fortify-password',
    accountId: 'microsoft',
    phase: 'fortify',
    title: 'Password Reset: Microsoft Account',
    briefing: 'Your Microsoft password protects Outlook, OneDrive, Office, Xbox, and any service using Microsoft SSO. Microsoft also supports passwordless sign-in via the Authenticator app if you want to go further.',
    steps: [
      { text: 'Sign in to your Microsoft account and open Security', url: 'https://account.microsoft.com/security' },
      { text: 'Select the Change password link at the top of the page' },
      { text: 'Set a new, unique password (consider going passwordless with Microsoft Authenticator)' },
    ],
    debriefQs: PASSWORD_DEBRIEF,
    scoutDialog: {
      briefing: '"Microsoft offers passwordless sign-in via their Authenticator app. Worth considering if you want to take the password out of the picture."',
      debrief: {
        'reset-password': '"New password on the Microsoft account. The tower is reinforced."',
        'already-strong': '"Already strong and unique. Solid."',
        'later': '"Don’t leave this one open. It’s a wide-reaching account."',
      },
    },
    estimatedMinutes: 4,
  },
  {
    id: 'microsoft-fortify-2fa',
    accountId: 'microsoft',
    phase: 'fortify',
    title: '2FA Setup: Microsoft Account',
    briefing: 'Microsoft supports authenticator apps, security keys, phone verification, and passwordless sign-in. With their Authenticator app you approve a sign-in on your phone (you may be asked to enter a number shown on screen).',
    steps: [
      { text: 'Open Microsoft security settings', url: 'https://account.live.com/proofs/manage' },
      { text: 'Enable "Two-step verification"' },
      { text: 'Add Microsoft Authenticator or another authenticator app' },
    ],
    debriefQs: TWO_FA_METHOD_DEBRIEF,
    scoutDialog: {
      briefing: '"Microsoft’s Authenticator lets you approve sign-ins on your phone. You may be asked to match a number, but you won’t be typing codes."',
      debrief: {
        'enabled-2fa': '"2FA active on Microsoft. Approving on your phone beats typing codes."',
        'already-enabled': '"Already set up. Good."',
        'later': '"Quick to set up, big security payoff. Come back to this."',
      },
    },
    estimatedMinutes: 4,
  },
  {
    id: 'microsoft-reclaim-privacy',
    optional: true,
    accountId: 'microsoft',
    phase: 'reclaim',
    title: 'Privacy Review: Microsoft Account',
    briefing: 'Microsoft collects browsing history (via Edge), search data (via Bing), and diagnostic data from Windows. Their privacy dashboard lets you view and clear this data.',
    steps: [
      { text: 'Open Microsoft Privacy Dashboard', url: 'https://account.microsoft.com/privacy' },
      { text: 'Review and clear browsing, search, location, and voice data' },
      { text: 'Adjust ad personalization and diagnostic data sharing' },
    ],
    debriefQs: PRIVACY_DEBRIEF,
    scoutDialog: {
      briefing: '"If you use Windows or Edge, Microsoft has been collecting. The privacy dashboard lets you see the pile and start clearing it."',
      debrief: {
        'tightened': '"Data collection reduced. Your Microsoft footprint just got smaller."',
        'already-tight': '"Already cleaned up. You know the drill."',
        'later': '"It’s a big dashboard. Worth spending ten minutes on eventually."',
      },
    },
    estimatedMinutes: 10,
  },

  // ══════════════════════════════════════════════════════
  // FACEBOOK LOGIN
  // ══════════════════════════════════════════════════════
  {
    id: 'facebook-recon-breach',
    accountId: 'facebook',
    phase: 'recon',
    title: 'Breach Recon: Facebook',
    briefing: 'Facebook has been involved in multiple data incidents, including a 2021 dataset of 509 million phone numbers tied to names, scraped in 2019. Your Facebook credentials may also be targeted because Facebook Login is used as SSO for many third-party apps.',
    steps: [
      { text: 'Open haveibeenpwned.com', url: 'https://haveibeenpwned.com' },
      { text: 'Enter the email or phone number associated with your Facebook account' },
      { text: 'Note any breaches. The big Facebook dataset was matched by phone number, so an email search rarely finds it' },
    ],
    debriefQs: BREACH_DEBRIEF,
    scoutDialog: {
      briefing: '"Facebook’s big leak was phone numbers, scraped in 2019. An email search rarely finds it."',
      debrief: scoutBreach(
        '"Clean. Lucky, given Facebook’s track record."',
        '"Found some exposure. Facebook’s breach history makes this unsurprising."',
        '"Multiple breaches. Facebook Login connects to a lot of apps — this is wider than it looks."',
      ),
    },
    estimatedMinutes: 2,
  },
  {
    id: 'facebook-recon-login',
    optional: true,
    accountId: 'facebook',
    phase: 'recon',
    title: 'Login History: Facebook',
    briefing: 'Facebook tracks active sessions and login locations. An unrecognized session means someone else can post as you, message your contacts, and access any app using Facebook Login.',
    steps: [
      { text: 'Open Accounts Center (Facebook → Settings & privacy → Settings → Accounts Center)', url: 'https://accountscenter.facebook.com/password_and_security' },
      { text: 'Tap Password and security → Where you’re logged in' },
      { text: 'Review each session.' },
      { text: 'Select any you don’t recognize → Log out' },
    ],
    debriefQs: LOGIN_DEBRIEF,
    scoutDialog: {
      briefing: '"Facebook shows every active session. If someone’s in there, they can impersonate you to everyone who trusts you."',
      debrief: scoutLogin(
        '"All known sessions. Nobody’s wearing your face."',
        '"Suspicious session found. End it and change your password."',
        '"Unauthorized access to your social identity. End all sessions, change password, enable 2FA."',
      ),
    },
    estimatedMinutes: 5,
  },
  {
    id: 'facebook-fortify-password',
    accountId: 'facebook',
    phase: 'fortify',
    title: 'Password Reset: Facebook',
    briefing: 'Your Facebook password protects your social identity and every app using Facebook Login. Because Facebook is a common SSO provider, a compromised Facebook password can cascade to dozens of other services.',
    steps: [
      { text: 'Open Accounts Center (Facebook → Settings & privacy → Settings → Accounts Center)', url: 'https://accountscenter.facebook.com/password_and_security' },
      { text: 'Select Password and security → Change password' },
      { text: 'Pick your Facebook account' },
      { text: 'Set a new, unique password' },
    ],
    debriefQs: PASSWORD_DEBRIEF,
    scoutDialog: {
      briefing: '"Facebook Login connects to a lot of apps. This password is wider than just social media."',
      debrief: {
        'reset-password': '"New password on Facebook. Every app using Facebook Login is safer now."',
        'already-strong': '"Already unique. Good — Facebook is a high-value target."',
        'later': '"If Facebook Login connects to other apps, this password matters more than you think."',
      },
    },
    estimatedMinutes: 4,
  },
  {
    id: 'facebook-fortify-2fa',
    accountId: 'facebook',
    phase: 'fortify',
    title: '2FA Setup: Facebook',
    briefing: 'Facebook supports authenticator apps, security keys, and SMS for two-factor authentication. An authenticator app is recommended — SMS can be intercepted via SIM swapping, which is a known attack vector on social media accounts.',
    steps: [
      { text: 'Open Accounts Center (Facebook → Settings & privacy → Settings → Accounts Center)', url: 'https://accountscenter.facebook.com/password_and_security' },
      { text: 'Select Password and security → Two-factor authentication' },
      { text: 'Pick your Facebook account' },
      { text: 'Set up with an authenticator app (not SMS)' },
    ],
    debriefQs: TWO_FA_METHOD_DEBRIEF,
    scoutDialog: {
      briefing: '"Social media accounts are SIM-swap targets. Use an authenticator app, not SMS."',
      debrief: {
        'enabled-2fa': '"2FA active on Facebook. Much harder to hijack now."',
        'already-enabled': '"Already set up. Smart."',
        'later': '"Social media accounts are common targets. Don’t wait too long."',
      },
    },
    estimatedMinutes: 4,
  },
  {
    id: 'facebook-reclaim-privacy',
    optional: true,
    accountId: 'facebook',
    phase: 'reclaim',
    title: 'Privacy Review: Facebook',
    briefing: 'Facebook collects more data than almost any other platform; Meta says it uses that data to target ads and shares some of it with partners. Their privacy settings are intentionally complex, but you can significantly reduce your exposure: limit ad tracking, restrict who sees your posts, and revoke app permissions.',
    steps: [
      { text: 'Open Facebook Privacy Settings', url: 'https://www.facebook.com/settings?tab=privacy' },
      { text: 'Set "Who can see your future posts" to Friends' },
      { text: 'Review "Apps and Websites" and remove apps you don’t use' },
      { text: 'Open Accounts Center and look for the setting about activity from other businesses (Meta has renamed and changed this control over time)', url: 'https://accountscenter.facebook.com/' },
      { text: 'Read what it controls now: it changes how Meta uses activity other businesses send it, not whether they send it' },
    ],
    debriefQs: PRIVACY_DEBRIEF,
    scoutDialog: {
      briefing: '"Facebook’s privacy settings are spread out. Activity other businesses send Meta is the part people forget."',
      debrief: {
        'tightened': '"Settings tightened. Meta may still receive activity from other businesses, but you’ve limited what you control."',
        'already-tight': '"Already locked down. Impressive — most people never find those settings."',
        'later': '"The settings about activity from other businesses are worth coming back for."',
      },
    },
    estimatedMinutes: 15,
  },
];

// Merge all chapter missions into one array — exported as MISSIONS
// so every existing import picks up the full set
// Recon Phase 2: an old breach check that re-checked the email address stays
// (legacy: hidden, never offered; old saves keep its record and progress),
// followed by the recon that replaces it.
function withReplacements(list) {
  return list.flatMap((m) => {
    const r = REPLACEMENT_FOR[m.id];
    return r ? [{ ...m, legacy: true, replacedBy: r.id }, r] : [m];
  });
}

// The plain lead line and the Simplest version (utils/reading.js) live beside the missions,
// so they can be read and checked in one place (tests/readability.test.js).
// The step where the player sees the answer to a report question gets that question
// (`ask`), so the answer goes in right there, not on a later screen.
// - An email breach check: the results step after "Enter your … address" (or that step
//   itself when the next one is another check). "Same address as …?" sits on its own step.
// - A sign-in / device check: its last step, the "look for ones you don't know" step.
// A step can name its own `ask`; `ask: false` keeps a question off every step.
const BREACH_RESULT_SKIP = /^(Separately|Also)\b/;
export function askSteps(m) {
  const ids = new Set((m.debriefQs || []).map((q) => q.id));
  const asks = new Map();
  if (m.steps.some((st) => 'ask' in st)) return asks;
  if (/-recon-breach$/.test(m.id) && ids.has('finding')) {
    const enter = m.steps.findIndex((st) => /^(Enter|Type)\b/.test(st.text));
    if (enter !== -1) {
      const next = m.steps[enter + 1];
      asks.set(next && !BREACH_RESULT_SKIP.test(next.text) ? enter + 1 : enter, 'finding');
    }
  } else if (/-recon-(login|devices|sessions)$/.test(m.id) && ids.has('finding')) {
    // The last step about strangers ("don't recognize", "unfamiliar"), else the last step.
    const look = m.steps.map((st, i) => (/recogni[sz]e|unfamiliar|suspicious/i.test(st.text) ? i : -1)).filter((i) => i !== -1).at(-1);
    asks.set(look ?? m.steps.length - 1, 'finding');
  }
  const same = m.steps.findIndex((st) => /^Same address as/.test(st.text));
  if (same !== -1 && ids.has('same_address')) asks.set(same, 'same_address');
  return asks;
}

// What to search for in a password manager after a reset: the name the saved login goes by.
const SAVED_AS = {
  primary_bank: 'your bank', credit_card: 'your credit card', investment_account: 'your brokerage',
  state_dmv: 'your DMV', healthcare_portal: 'your health portal', student_loans: 'StudentAid.gov',
  icloud: 'Apple', apple_id: 'Apple', google: 'Google', microsoft: 'Microsoft', outlook: 'Microsoft',
};

function withReadingCopy(list) {
  for (const m of list) {
    // A Password Reset is told for where the passwords are saved (data/reset-steps.js).
    if (/-fortify-password$/.test(m.id) && !m.stepsByManager && ACCOUNTS[m.accountId]) {
      const byManager = resetStepsByManager(m.steps, SAVED_AS[m.accountId] || ACCOUNTS[m.accountId].name);
      if (byManager) m.stepsByManager = byManager;
    }
    // A trip to the password report is told for where the passwords are saved, too.
    const reportSteps = !m.stepsByManager && reportStepsByManager(m.steps);
    if (reportSteps) m.stepsByManager = reportSteps;
    if (MISSION_LEADS[m.id]) m.lead = MISSION_LEADS[m.id];
    // A copy of the step, so a shared step object (PWNED_PASSWORD_STEP) is never changed.
    for (const [i, qid] of askSteps(m)) m.steps[i] = { ...m.steps[i], ask: qid };
    if (MISSION_SIMPLE[m.id]) {
      m.simple = MISSION_SIMPLE[m.id];
      // A Simplest step that stands for one of the mission's steps shares its tick and its question.
      for (const st of m.simple.steps) {
        if (!Number.isInteger(st.of) || !m.steps[st.of]) continue;
        st.key = stepKey(m.steps[st.of]);
        if (m.steps[st.of].ask) st.ask = m.steps[st.of].ask;
      }
    }
  }
  return list;
}

export const MISSIONS = withReadingCopy(withReplacements([
  ...CHAPTER_1_MISSIONS,
  ...VAULT_CAPITOL_MISSIONS,
  ...MISSIONS_SQUARE_ARCHIVES_MARKETPLACE,
  ...MARKETPLACE_CHEAP_ACCOUNTS_MISSIONS,
  ...PERIMETER_MISSIONS,
  ...RECLAMATION_MISSIONS,
  ...FREEWAY_MISSIONS,
  ...FOUNDRY_MISSIONS,
  ...GRID_MISSIONS,
  ...CLINIC_MISSIONS,
  ...TRAIL_MISSIONS,
  ...FIELD_MISSIONS,
  ...OSINT_SIEVE_MISSIONS,
  ...PASSWORD_MISSIONS,
]));

// A mission's district: its account's, or its own for a mission that belongs
// to no account (the password-manager report).
export function missionDistrict(mission) {
  return mission?.district || ACCOUNTS[mission?.accountId]?.district;
}

// The game's missions, without the legacy ones (replaced; only their records
// remain). Look a legacy mission up in MISSIONS by id.
export function getMissionsForDistrict(districtId) {
  return MISSIONS.filter((m) => !m.legacy && missionDistrict(m) === districtId);
}

export function getMissionsForAccount(accountId) {
  return MISSIONS.filter((m) => !m.legacy && m.accountId === accountId);
}
