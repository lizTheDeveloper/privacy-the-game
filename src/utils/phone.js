import { PHONE_SPECIFIC } from '../data/phone-specific.js';
import { PHONE_STEPS } from '../data/phone-steps.js';
import { PHONE_PATHS } from '../data/phone-paths.js';
import { stepKey } from './step-key.js';
import { deviceWords } from './browser-check.js';

// Simple's step text: plain words for the game's and the trade's (Advanced keeps them), and the
// right name for what the player is holding. Not a blanket swap of "secure": "Use secure DNS"
// and the like are other sites' labels.
const PLAIN_STEP = [
  [/\ba secure location\b/g, 'a safe place'],
  [/\balready secured\b/g, 'already protected'],
  [/\bis secured\b/g, 'is protected'],
  [/\banother secured place\b/g, 'another safe place'],
  [/\bfrom the audit mission\b/g, 'from the earlier check'],
  [/\bmost hardened mailbox\b/g, 'safest mailbox'],
  [/\bharden or rotate\b/g, 'fix or replace'],
  [/\bopsec calls\b/g, 'safety calls'],
  [/\bfor your threat model\b/g, 'for your needs'],
  [/\bredo your threat model\b/g, 'redo your list of risks'],
];
export function plainStep(text) {
  return deviceWords(PLAIN_STEP.reduce((t, [from, to]) => t.replace(from, to), String(text ?? '')));
}

// Preserve the original step key and the exact account name in generated reset steps.
function passwordParts(text) {
  if (text.startsWith('Change the next 3, in this order:')) return [
    'Pick a flagged password. Start with email, then money accounts.',
    'Change that password in its account settings.',
    'Have another flagged password? Change the second one.',
    'Have one more? Change the third one.',
  ];
  if (text.startsWith('Within your manager, do compromised')) return ['Start with leaked passwords, then reused ones. Weak passwords come last.'];
  if (text.startsWith('Test logins and joke passwords')) return ['Only a test account? You can delete its saved login instead.'];
  if (text.startsWith('No saved passwords anywhere? Open')) return ['No saved passwords? Open Pwned Passwords.', 'Check the address is haveibeenpwned.com before using the password check.'];
  if (text.startsWith('Write down how many passwords it says')) return ['Write down the count of leaked or reused passwords.', 'Note which accounts it names.'];
  const edge = text.match(/^Check it saved: in Edge, .*Look for (.+)\.$/);
  if (edge) return ['In Edge, tap ⋯ → Settings.', 'Search for “passwords”.', `Look for ${edge[1]}.`];
  const firefox = text.match(/^Check it saved: in Firefox, .*look for (.+)\.$/);
  if (firefox) return ['In Firefox, tap ☰ → Passwords.', `Look for ${firefox[1]}.`];
  const update = text.match(/^Now update (.+?) too\. It still has the old password\. Find (.+) there,/);
  if (update) {
    const paths = {
      Chrome: ['In Chrome, tap ⋮ → Settings.', 'Search for “passwords”. Open Google Password Manager.'],
      Edge: ['In Edge, tap ⋯ → Settings.', 'Search for “passwords”.'],
      Firefox: ['In Firefox, tap ☰ → Passwords.'],
    };
    const path = paths[update[1].split(' ')[0]] || ['On your Mac, open Passwords.'];
    return [...path, `Find ${update[2]}.`, 'Replace the saved password with your new one.'];
  }
  const manager = text.match(/^When it asks for a new password, use (.+?) to make one/);
  if (manager) return [`Use ${manager[1]} to make a new password.`, `Save it in ${manager[1]}.`];
  if (text.startsWith('When it asks for a new password,')) {
    if (text.includes('Use Strong Password')) return ['For the new password, tap “Use Strong Password”.'];
    const pick = text.match(/Pick (?:the )?“(.+?)”/);
    if (pick) return ['Tap the new password box.', `Choose “${pick[1]}”.`];
  }
  if (text.includes('That’s where your passwords are saved')) return [text.split('. ')[0] + '.'];
  if (text.startsWith('Check it saved: open ')) return [text.replace('Check it saved: open ', 'Open ')];
  if (text.startsWith('iPhone or iPad: open the Passwords app')) return [
    'Open Passwords. Tap Security.', 'Older iOS only: Settings → Passwords.', 'Older iOS only: tap Security Recommendations.',
  ];
  if (text.startsWith('Look on your phone first.')) return [
    'iPhone: open Passwords. Android: open passwords.google.com.',
    'Found saved passwords? Tap Change and pick your phone.',
  ];
  if (text.startsWith('Write down how many passwords each')) return [
    'Write down each count of leaked or reused passwords.', 'Add up the counts.', 'Note which accounts were flagged.',
  ];
  return null;
}

export function phoneParts(step) {
  return rawParts(step).map(plainStep);
}

function rawParts(step) {
  if (step.phoneLines) return step.phoneLines;
  const text = step.text.trim();
  const reviewed = PHONE_SPECIFIC[text];
  if (Array.isArray(reviewed)) return reviewed;
  if (text.startsWith('Agree when to ask for it:')) return [
    'Agree to ask for the code if family calls for money.',
    'No code? Hang up. Call back on a number you already know.',
  ];
  if (text.startsWith('T-Mobile: Set a 6')) return ['T-Mobile: set a 6–15 digit PIN. Avoid birthdays and Social Security numbers.'];
  if (step.key === 'pm-burst-in-city') return [
    'Start with accounts you see here.', 'Use their Password Reset missions, one at a time.',
  ];
  const authored = PHONE_STEPS[text] || PHONE_PATHS[text] || passwordParts(text);
  if (Array.isArray(authored)) return authored;
  // Keep a conditional or quoted script intact. Do not cut at word limits,
  // periods in URLs, version numbers, abbreviations or names.
  if (/^(?:Say|Ask|Tell|Write):|\b(?:e\.g|i\.e|U\.S|Mr|Dr)\./.test(text)) return [text];
  const parts = text.split(/(?<=[.!])\s+(?=(?:Then |Next, )?(?:Open|Pick|Save|Choose|Tap|Go|Turn|Sign|Check|Remove|Review|Change|Scroll|Look|Find|Click|Use|Select|Ask|Write|Delete|Set|Repeat|Add|Search|Read|Keep|Make|Call|Wait|Confirm|Type|Enter|Copy|Note|Move|Send|Close|Create|Disable|Enable|Block|Cancel|Visit|Download|Install|Record|Take|Run|Back up|Store|Try)\b)/);
  return parts.map(part => part.replace(/<app>/g, 'app name'));
}

// A substep isn't a completed mission step. Store the cursor separately so old
// saves and Advanced mode can still use the original marks and question IDs.
export function phonePosition(state, id, step, total) {
  const pos = state.stepProgress?.[id]?.phone;
  return pos?.key === stepKey(step) && Number.isInteger(pos.index) && pos.index >= 0 && pos.index < total ? pos.index : 0;
}

export function movePhone(state, id, key, index) {
  const prev = state.stepProgress?.[id] || {};
  const phone = { key, index };
  return { ...state, stepProgress: { ...state.stepProgress, [id]: { ...prev, phone, at: new Date().toISOString() } } };
}

// Only remove a platform line when a matching alternative exists on this
// step. An instruction about a relative's phone still belongs on both.
export function forPhone(step, phone) {
  if (phone !== 'android' && phone !== 'iphone') return step;
  const lines = phoneParts(step);
  const platform = line => /^(?:On )?iPhone[,:]|^For protection against fingerprinting on iPhone/.test(line) ? 'iphone'
    : /^(?:On )?Android[,:]|^Firefox for Android:/.test(line) ? 'android' : null;
  if (!lines.some(line => platform(line) === phone)) return step;
  const selected = lines.filter(line => !platform(line) || platform(line) === phone);
  return selected.length === lines.length ? step : { ...step, phoneLines: selected };
}
