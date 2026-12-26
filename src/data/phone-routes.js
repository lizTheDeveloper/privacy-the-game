// These account templates share the same Full instructions. Simple needs
// different directions for each provider. Keep their original progress keys.
const apple = new Set(['icloud', 'apple_id']);
const backup = {
  gmail: 'Open 2-Step Verification. Look for Backup codes.',
  google: 'Tap 2-Step Verification. Look for Backup codes.',
  microsoft: 'Open Advanced security options. Look for Recovery code.',
  outlook: 'Open Advanced security options. Look for Recovery code.',
  protonmail: 'Open Account and password. Look for two-factor recovery codes.',
  yahoo: 'Look for a recovery email you can open without this phone.',
  primary_bank: 'Look for backup sign-in options in your bank app.',
};
const signIn = {
  gmail: 'Open Passkeys and security keys. Choose Create a passkey.',
  google: 'Open Passkeys and security keys. Choose Create a passkey.',
  outlook: 'Choose Add a new way to sign in. Look for a passkey.',
  microsoft: 'Choose Add a new way to sign in. Look for a passkey.',
  yahoo: 'Open two-step verification. Look for an authenticator app or passkey.',
  protonmail: 'Open Account and password. Look for two-factor authentication.',
  facebook: 'Tap Two-factor authentication. Choose your Facebook account.',
  primary_bank: 'Look for passkeys or an authenticator app in your bank’s security settings.',
};

function upgrade(account) {
  if (apple.has(account)) return [
    ['You need two physical security keys. Missing one? Stop here.',
      'On your iPhone, open Settings. Tap your name.',
      'Tap Sign-In & Security, then Two-Factor Authentication.',
      'Tap Security Keys, then Add Security Keys.',
      'Connect each key when your iPhone asks.'],
    ['Keep your trusted devices signed in. Store your spare key somewhere safe.'],
  ];
  return [
    account === 'primary_bank' ? ['Open your bank app. Find Security.'] : null,
    [signIn[account],
      'Passkey available? Choose this phone. Unlock it when asked.',
      'Using an authenticator instead? Look for “Can’t scan?” under the square code.',
      'Choose manual setup. Copy the secret key. Never share it.',
      'Open your authenticator app. Tap Add.',
      'Choose manual entry. Paste the key.',
      'Save the entry. Copy the short code it shows.',
      'Return to the account. Enter that short code.'],
    ['Test the new sign-in first. Keep your current session open.',
      'Only remove text sign-in if the new method works and you have a backup.'],
  ];
}

function recovery(account) {
  if (apple.has(account)) return [
    ['Open Settings on your iPhone. Tap your name.'],
    ['Tap Sign-In & Security. Tap Recovery Contacts.',
      'Tap Add Recovery Contact. Choose someone you trust.',
      'Send the invitation. Wait for them to accept.'],
    ['Apple uses recovery contacts here. You don’t need to create a recovery key.'],
    ['Check your trusted number under Two-Factor Authentication.'],
  ];
  return [
    account === 'primary_bank' ? ['Open your bank app. Find Security.'] : null,
    [backup[account], 'Have a separate security key or device? Add it if offered.'],
    ['If recovery codes are offered, write them on paper.',
      'Keep the paper somewhere safe away from your phone. Never share the codes.'],
    ['Check your recovery phone number and email if listed.'],
  ];
}

export function phoneStepsFor(mission, steps, phone) {
  const id = mission.id || '';
  const account = mission.accountId;
  const lines = id.endsWith('-fortify-2fa-upgrade') ? upgrade(account)
    : id.endsWith('-fortify-2fa-backup') ? recovery(account) : [];
  return steps.map((step, i) => {
    if (id === 'hostile_ground-reclaim-hostile-wifi' && step.text.startsWith('For short sensitive sessions')) return { ...step, phoneLines: ['If safe, turn off Wi-Fi. Use your phone’s mobile data.'] };
    if (step.text.startsWith('In Chrome, also type chrome://')) return { ...step, phoneLines: ['In Chrome, tap the menu. Open Password Manager.', 'Tap Checkup if offered.'] };
    if (i === 1 && lines.length === 3 && id.endsWith('-2fa-upgrade')) return { ...step, phoneLines: lines[i], passkeyChoice: 1 };
    if (phone === 'iphone' && id === 'browser_fingerprint-fortify-harden' && i === 0) {
      return { ...step, url: '', phoneLines: ['On iPhone, open Settings. Find Safari.', 'Turn on Prevent Cross-Site Tracking.'] };
    }
    if (lines[i]) return { ...step, phoneLines: lines[i], url: apple.has(account) ? '' : step.url };
    if (id.startsWith('osint-sieve-') && /^https:\/\/(exif\.tools|picarta\.ai|wigle\.net)\//.test(step.url)) return { ...step, url: '' };
    if (step.url?.startsWith('about:')) return { ...step, url: '' };
    if (/^(temu|shein)-fortify-password$/.test(id) && step.text.startsWith('Change the password:') &&
        steps[i + 1]?.text.startsWith('When it asks for a new password')) {
      return { ...step, phoneLines: ['Tap Change password. Aim for at least 20 characters.'] };
    }
    return step;
  }).filter(step => {
    if (phone === 'iphone') {
      if (id === 'browser_fingerprint-fortify-harden') return !step.text.startsWith('Install uBlock');
      if (id === 'device_security-fortify-phone') return !step.text.startsWith('Encryption: Android');
      if (/^(browser_fingerprint|smart_network)-reclaim-dns$/.test(id)) return !/^(Firefox:|Encrypted, browser:)/.test(step.text);
    }
    if (phone === 'android') {
      if (id === 'ad_trackers-fortify-platforms') return !step.text.startsWith('Apple:');
      if (id === 'photo_metadata-reclaim-location-history') return !step.text.startsWith('Apple Photos:');
      if (id === 'icloud-reclaim-privacy') return !/^(On your iPhone|Review Location Services)/.test(step.text);
    }
    return true;
  });
}

// Some steps have both phone paths inside one paragraph. They have no
// leading device tag, so gearQuestions cannot discover them on its own.
export const PHONE_CHOICE = new Set([
  'device_security-fortify-phone', 'scam_defense-fortify-tools',
  'whatsapp-recon-devices', 'signal-recon-devices', 'border_prep-reclaim-travel-device',
  'ad_trackers-recon-understand', 'ad_trackers-fortify-bulk', 'ad_trackers-fortify-platforms',
  'location_brokers-recon-understand', 'location_brokers-fortify-phone',
  'smart_network-reclaim-dns', 'browser_fingerprint-reclaim-dns',
  'weather_app-fortify-background', 'photo_metadata-fortify-strip',
  'browser_fingerprint-fortify-harden', 'photo_metadata-reclaim-location-history',
]);
