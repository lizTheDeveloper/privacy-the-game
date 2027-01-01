// ══════════════════════════════════════════════════════
// CHAPTER 7: THE PERIMETER
// The tactical district -- field operations, not account maintenance
// ══════════════════════════════════════════════════════

const ACTION_DEBRIEF = [
  {
    id: "action",
    label: "Did you complete this step?",
    options: [
      { value: "completed", text: "Done", severity: "safe" },
      { value: "already-done", text: "Already had this in place", severity: "safe" },
      { value: "not-applicable", text: "Doesn't apply to me", severity: "safe" },
      { value: "later", text: "I'll come back to this", severity: "skip" },
    ],
  },
];

const PHISHING_DEBRIEF = [
  {
    id: "finding",
    label: "What's your verdict?",
    options: [
      { value: "no-breaches", text: "I can spot these reliably now", severity: "safe" },
      { value: "1-2-breaches", text: "Got tripped up on a couple", severity: "warn" },
      { value: "skip", text: "I'll come back to this", severity: "skip" },
    ],
  },
];

// Thanksgiving with Grandma (the Quick Quest that leads to it: data/quests.js).
export const HOLIDAY_GRANDMA_ID = "scam_defense-fortify-holiday-grandma";
// Liz's holiday guide, "Cybersecurity for Grandma: 2026 Holiday Edition" (from lizthe.dev/cybersecurity-guides).
export const HOLIDAY_GUIDE_URL = "https://themultiverse.school/x/home-for-the-holidays";

// Easy money (the "Someone offered me easy money" Quick Quest).
export const EASY_MONEY_ID = "scam_defense-fortify-easy-money";
export const FTC_MULE_URL = "https://consumer.ftc.gov/consumer-alerts/2020/03/whats-money-mule-scam";

function scoutAction(completed, alreadyDone, na) {
  return {
    "completed": completed,
    "already-done": alreadyDone,
    "not-applicable": na,
    "later": "\"The Perimeter holds while you regroup. Come back when you're ready.\"",
  };
}

export const PERIMETER_MISSIONS = [

  // ══════════════════════════════════════════════════════
  // SIM PROTECTION -- urgent, standalone
  // ══════════════════════════════════════════════════════
  {
    id: "sim_protection-fortify-pin",
    accountId: "sim_protection",
    phase: "fortify",
    title: "Lock Down Your Phone Number",
    briefing: "SIM swapping is when an attacker calls your carrier, pretends to be you, and transfers your number to their SIM card. Your phone goes dead. Their phone starts receiving your texts -- including every SMS two-factor code. The whole attack takes fifteen minutes. Your defense is a carrier account PIN and a port-out lock. These are two settings, one phone call or website visit, and they block the phone-call version of a SIM swap.",
    steps: [
      { text: 'T-Mobile: in the T-Life app, Account → gear icon → Security → T-Mobile ID → Account PIN/Passcode.' },
      { text: 'T-Mobile: Set a 6–15 digit PIN that isn’t your birthday or SSN. T-Mobile’s fraud page also covers Port Out Protection.', url: 'https://www.t-mobile.com/support/plans-features/help-with-t-mobile-account-fraud' },
      { text: 'AT&T: in the myAT&T app, turn on Wireless Account Lock (tap the person icon → Wireless account lock, then swipe to lock). AT&T says it blocks specific changes, including moving your number to another carrier (unlock it yourself when you switch). Also set your account passcode (for calls and stores) and the extra security passcode, which is for signing in online.', url: 'https://www.att.com/support/article/wireless/000102016/' },
      { text: 'Verizon: set a 4-digit Account PIN at vzw.com/PIN (or in the My Verizon app). Number Lock is a separate switch: My Verizon app → Me → Edit profile and settings → Security → Number Lock, turned on for each line.', url: 'https://www.verizon.com/support/knowledge-base-309293/' },
      { text: "Other carriers: Call customer service and ask for an account PIN/passcode and port-out protection. If they say they don't have it, ask for a supervisor.", elsewhere: true },
    ],
    debriefQs: ACTION_DEBRIEF,
    scoutDialog: {
      briefing: "\"This is the most urgent mission in The Perimeter. SIM swapping is the attack that bypasses everything -- your strong passwords, your careful account hygiene, all of it -- because it steals the phone number your two-factor codes are sent to. A carrier PIN and port lock take five minutes to set up and stop the most common version of this attack cold.\"",
      debrief: scoutAction(
        "\"Phone number locked down. The customer service rep now needs your PIN before anyone walks away with your number. That wall wasn't there five minutes ago.\"",
        "\"Already had both in place. You're one of the rare ones who locked the back door before someone walked through it.\"",
        "\"If you don't have a US carrier or use a different setup, the principle is the same: contact your provider and ask what protections exist against unauthorized SIM changes.\"",
      ),
    },
    estimatedMinutes: 8,
  },
  {
    id: "sim_protection-reclaim-remove-sms",
    accountId: "sim_protection",
    phase: "reclaim",
    title: "Remove SMS from High-Value Accounts",
    briefing: "Even with a carrier PIN, SMS is the weakest two-factor method. The real fix is making your phone number irrelevant to account security. If your important accounts use an authenticator app instead of SMS codes, a successful SIM swap no longer delivers their sign-in codes. Any account that still uses your number for codes or recovery stays exposed, so remove it there too.",
    steps: [
      { text: "Google: Open myaccount.google.com/signinoptions/two-step-verification → under \"How you sign in,\" remove your phone number as a verification method. Keep Google Authenticator or your security key.", url: "https://myaccount.google.com/signinoptions/two-step-verification" },
      { text: "Microsoft: Open account.live.com/proofs/manage → remove \"Text a code to my phone\" as a sign-in method. Keep the Microsoft Authenticator app.", url: "https://account.live.com/proofs/manage" },
      { text: "Apple: If you use Trusted Phone Numbers, make sure you also have trusted devices as alternatives (iPhone, iPad, or Mac signed into iCloud).", elsewhere: true },
      { text: "Banks: log into your primary bank and look in its security settings: if your bank offers an authenticator app or passkey, switch to it from text codes." },
      { text: "For any account where SMS is the ONLY 2FA option: add an authenticator app first" },
      { text: "Confirm it works" },
      { text: "Remove the phone number." },
    ],
    debriefQs: ACTION_DEBRIEF,
    scoutDialog: {
      briefing: "\"The carrier PIN protects your number. This mission makes your number not matter. When your Google account uses an authenticator app instead of SMS, a SIM swap stops handing over its codes. Do that for every account that still texts you codes, and the swap gets them a lot less.\"",
      debrief: scoutAction(
        "\"SMS removed from your high-value accounts. Your phone number is no longer the weak link. That's a fundamental security upgrade most people never make.\"",
        "\"Already on authenticator apps everywhere. The SIM tower was half-liberated before we started.\"",
        "\"Some accounts only support SMS. For those, the carrier PIN is your last line of defense -- which is why we did that mission first.\"",
      ),
    },
    estimatedMinutes: 15,
  },

  // ══════════════════════════════════════════════════════
  // DEVICE SECURITY -- two missions: phone + computer
  // ══════════════════════════════════════════════════════
  {
    id: "device_security-fortify-phone",
    accountId: "device_security",
    phase: "fortify",
    title: "Harden Your Phone",
    briefing: "Your phone is the most personal computer you own. It knows your location, has your messages, stores your photos, and holds the keys to every account with an authenticator app on it. Hardening it means: strong lock screen, encrypted storage, Find My enabled for remote wipe, and app permissions audited so your flashlight app isn't selling your location data.",
    steps: [
      { text: "Lock screen: iPhone → Settings → Face ID & Passcode → set a 6-digit (or alphanumeric) passcode. Android → Settings → Security → Screen Lock → set PIN (6+ digits) or password." },
      { text: "Auto-lock: iPhone → Settings → Display & Brightness → Auto-Lock → set to 1 minute. Android → Settings → Display → Screen timeout → 1 minute." },
      { text: "Notification previews: iPhone → Settings → Notifications → Show Previews → \"When Unlocked.\" Android → Settings → Notifications → Notifications on lock screen → \"Hide content.\"" },
      { text: "Find My: iPhone → Settings → [Your Name] → Find My → Find My iPhone → turn on, enable \"Send Last Location.\" Android → search Settings for Find Hub (formerly Find My Device) → turn it on." },
      { text: "Encryption: Modern iPhones and Androids encrypt by default when you have a lock screen. Confirm yours is on: iPhone -- if you have a passcode, it's encrypted." },
      { text: "Encryption: Android → Settings → Security → Encryption -- should say \"Encrypted.\"" },
      { text: "Test Find My: Open icloud.com/find (iPhone) or Google's Find Hub at google.com/android/find (Android) in a browser and confirm your device shows up." },
    ],
    debriefQs: ACTION_DEBRIEF,
    scoutDialog: {
      briefing: "\"Six steps, one device, done in ten minutes. The lock screen is obvious. The auto-lock timeout is what people miss -- a five-minute timeout means five minutes where anyone who picks up your phone walks right in. Notification previews are the other leak: someone can read your 2FA codes, your messages, and your email subjects without ever unlocking the device. And Find My is the kill switch you set up before you need it.\"",
      debrief: scoutAction(
        "\"Phone hardened. Strong lock, quick timeout, hidden previews, remote wipe ready, encryption confirmed. That's a phone that protects its owner.\"",
        "\"Already locked down. Did you check the notification previews though? That's the one most security-conscious people still have set to 'Always.'\"",
        "\"If you're securing a different primary device, the principles are the same: strong lock, fast timeout, remote wipe, encryption.\"",
      ),
    },
    estimatedMinutes: 10,
  },
  {
    id: "device_security-fortify-computer",
    accountId: "device_security",
    phase: "fortify",
    title: "Harden Your Computer",
    briefing: "Laptops get stolen from coffee shops, cars, and airports. Without full-disk encryption, a stolen laptop's hard drive can be read by plugging it into another computer -- no password needed. FileVault on Mac and BitLocker on Windows encrypt the entire disk behind your login password. If the laptop is stolen, the thief gets expensive hardware and zero data.",
    steps: [
      { text: "Mac: System Settings → Privacy & Security → scroll to FileVault → click \"Turn On FileVault\" if it's not already on. (Macs with Apple silicon or a T2 chip encrypt their storage already; FileVault ties that to your login password.) Save the recovery key somewhere safe (not on the Mac)." },
      { text: "Windows Pro/Enterprise: Search \"BitLocker\" in Start → Turn on BitLocker for your main drive." },
      { text: "Windows Pro/Enterprise: Save the recovery key to your Microsoft account or print it." },
      { text: "Windows Home: Settings → Privacy & Security → Device encryption → Turn on. (If this option doesn't appear, your hardware may not support it -- search \"Why can't I encrypt my device\" in Windows Help.)" },
      { text: "Linux: If not already using LUKS, this requires reinstalling. For now, check: run `lsblk -f` in terminal and look for \"crypto_LUKS\" on your root partition." },
      { text: "All platforms: Set your computer to require a password after sleep/screen saver. Mac → System Settings → Lock Screen → \"Require password after screen saver begins\" → Immediately. Windows → Settings → Accounts → Sign-in options → \"Require sign-in\" → When PC wakes from sleep." },
      { text: "Enable Find My: Mac → System Settings → [Your Name] → iCloud → Find My Mac → on. Windows → Settings → Privacy & Security → Find My Device → on." },
    ],
    debriefQs: ACTION_DEBRIEF,
    scoutDialog: {
      briefing: "\"Phones are encrypted by default. Laptops often aren't. That's a problem because laptops get left in coffee shops, stolen from cars, and forgotten at airport security. Without disk encryption, the thief doesn't need your password -- they pull the drive, plug it into another machine, and read everything. FileVault and BitLocker fix this. Five minutes now, total protection later.\"",
      debrief: scoutAction(
        "\"Computer hardened. Full-disk encryption, password on wake, remote locate enabled. A stolen laptop is now an expensive brick.\"",
        "\"Already encrypted and locked. Good -- you'd be surprised how many people with perfect account security have an unencrypted laptop.\"",
        "\"If you primarily use a phone or tablet, this can wait. But if you have a laptop with sensitive files, come back to this.\"",
      ),
    },
    estimatedMinutes: 10,
  },
  {
    id: "device_security-reclaim-app-permissions",
    accountId: "device_security",
    phase: "reclaim",
    title: "App Permission Audit",
    briefing: "Every app on your phone has asked for permissions -- camera, microphone, location, contacts, photos. Most people tap \"Allow\" during setup and never look again. The result: your calculator app knows where you live, your weather app has your contact list, and that game you played once has microphone access. Each permission is a data pipeline. Location is the worst -- apps with \"Always\" access sell your movement data to brokers who sell it to anyone.",
    steps: [
      { text: "iPhone: Settings → Privacy & Security → Location Services." },
      { text: "iPhone: Set everything to \"While Using App\" or \"Never\" except maps and ride-share apps." },
      { text: "iPhone: Note which apps had \"Always\" -- those were tracking you in the background." },
      { text: "iPhone: Same screen → Camera, Microphone, Contacts, Photos." },
      { text: "iPhone: Revoke access from any app that doesn't need it for core functionality. A shopping app doesn't need your microphone." },
      { text: "Android: Settings → Privacy → Permission Manager." },
      { text: "Android: Go through Location, Camera, Microphone, Contacts, Phone, SMS." },
      { text: "Android: Set location to \"Only while using\" for most apps." },
      { text: "Both platforms: Check \"Nearby Devices\" / \"Bluetooth\" permissions -- many apps request this for tracking, not functionality." },
    ],
    debriefQs: ACTION_DEBRIEF,
    scoutDialog: {
      briefing: "\"An 'Always' location permission lets an app collect where you go all day, and some apps sell that data to brokers. The Gravy Analytics breach in January 2025 proved this -- millions of people's location data leaked because apps were quietly feeding it to an aggregator that got hacked. Set what you can to 'While Using'. Apps that need background location for what they do (maps, ride share, Find My) will tell you; for the rest, ask why they wanted it.\"",
      debrief: scoutAction(
        "\"Permissions cleaned. Fewer apps tracking your location, accessing your contacts, and listening through your microphone. Each revoked permission is a data pipeline shut off.\"",
        "\"Already minimal. You read the permission dialogs. There aren't many of you, and the data brokers hate every one of you.\"",
        "\"Even reviewing one category -- location -- is worth it when you get around to it. That's where the real damage happens.\"",
      ),
    },
    estimatedMinutes: 10,
  },

  // ══════════════════════════════════════════════════════
  // SCAM DEFENSE -- interactive, quiz-flavored
  // ══════════════════════════════════════════════════════
  {
    id: "scam_defense-recon-phishing-eye",
    accountId: "scam_defense",
    phase: "recon",
    title: "Train Your Phishing Eye",
    briefing: "The detail that catches the most phishing is the domain after the @. It isn’t proof (senders can be spoofed), but it’s the best two-second check. Display names lie. \"Google Security\" can be anyone. The domain is the fingerprint. Real: @accounts.google.com. Fake: @google-security-alert.com. The hard ones aren't the obvious scams -- they're the real alerts from legitimate companies that LOOK like phishing. Microsoft's real alert domain is accountprotection.microsoft.com. PayPal phishing uses paypa1.com -- that's a digit 1, not a letter L.",
    steps: [
      { text: "Open your email inbox right now." },
      { text: "Find the most recent security-related email (password change confirmation, login alert, anything from a company about your account)." },
      { text: "Look at the FULL sender address -- not the display name, the actual email address." },
      { text: "Click the sender name to expand it if needed." },
      { text: "Check: does the domain after the @ match the company?" },
      { text: "Hover over any link in the email WITHOUT clicking." },
      { text: "Read the URL that appears in the tooltip or bottom-left of your browser." },
      { text: "Does the domain match?" },
      { text: "On mobile, long-press the link instead." },
      { text: "Memorize this rule: if the domain doesn't match, don't click." },
      { text: "Memorize this rule: Go to the company's website directly by typing the URL yourself." },
    ],
    debriefQs: PHISHING_DEBRIEF,
    scoutDialog: {
      briefing: "\"Let's train your eye. The biggest tell in a phishing email isn't bad grammar or threats -- it's the domain. Every company sends from specific domains. Google uses accounts.google.com. Your bank uses their actual domain. Phishers use domains that look close but aren't: google-security.com, chase-verify.com, paypa1.com. One wrong character is all it takes. Once you train yourself to check the domain before anything else, you catch a lot of phishing on sight.\"",
      debrief: {
        "no-breaches": "\"Good eye. The domain check becomes a habit with practice -- two seconds, every email. It won’t catch everything, but it catches a lot.\"",
        "1-2-breaches": "\"The tricky ones are the real emails that look fake. Microsoft's actual domain -- accountprotection.microsoft.com -- sounds made up. But it's real. The skill is checking, not guessing.\"",
        "skip": "\"This one's worth coming back to. Phishing is the #1 way accounts get compromised -- not because the emails are sophisticated, but because people don't check the one detail that gives it away.\"",
      },
    },
    estimatedMinutes: 5,
  },
  {
    id: "scam_defense-fortify-tools",
    accountId: "scam_defense",
    phase: "fortify",
    title: "Set Up Your Defense Toolkit",
    briefing: "Three tools that protect you passively, plus one you use when something looks suspicious. Global Privacy Control tells websites you visit \"do not sell or share my data\"; businesses covered by laws like California's must honor it. Your advertising ID is the barcode that lets ad networks track you across apps -- delete it. And bookmark VirusTotal for when a link looks suspicious: paste the URL, don't click it.",
    steps: [
      { text: "Global Privacy Control -- Firefox: Settings → Privacy & Security → check \"Tell websites not to sell or share my data.\" Brave: already on by default. Chrome: install the Privacy Badger extension from the Chrome Web Store." },
      { text: "Verify GPC is working", url: "https://global-privacy-control.vercel.app/" },
      { text: "Disable advertising ID -- iPhone: Settings → Privacy & Security → Tracking → turn OFF \"Allow Apps to Request to Track.\" Android: Settings → Privacy → Ads → \"Delete advertising ID.\"", elsewhere: true },
      { text: "Bookmark VirusTotal -- paste suspicious URLs here instead of clicking them", url: "https://www.virustotal.com/gui/home/url" },
      { text: "Bookmark Google Safe Browsing checker -- paste a web address there to see if Google lists the site as unsafe", url: "https://transparencyreport.google.com/safe-browsing/search" },
    ],
    debriefQs: ACTION_DEBRIEF,
    scoutDialog: {
      briefing: "\"Three passive defenses and one active tool, all in one mission. GPC is the rare browser setting with law behind it: it tells websites you visit not to sell or share your data, and businesses covered by laws like California's must honor it. The advertising ID is the barcode on your forehead that lets ad networks follow you across apps -- deleting it breaks the easiest tracking mechanism. And VirusTotal is your lab for when a link smells wrong: 70 security engines scan it so your browser doesn't have to.\"",
      debrief: scoutAction(
        "\"Defense toolkit deployed. GPC running, ad tracking disabled, link scanner bookmarked. Your daily browsing just got significantly more private, and you have a tool for when something looks suspicious.\"",
        "\"Already had the toolkit in place. You're operating at a level where the data brokers have to work much harder to track you.\"",
        "\"Even just one of these -- the advertising ID -- takes thirty seconds and cuts off a major tracking pipeline. Come back for the rest when you can.\"",
      ),
    },
    estimatedMinutes: 8,
  },
  // Thanksgiving with Grandma (Liz 2026-11-25: "one of those quick quests that helps grandma,
  // like what can you do during Thanksgiving if you're hanging out with grandma, show them or
  // make sure that they know about Reclaim City's Simple mode"). Things to do together at the
  // table. Sources: Liz's holiday guide (themultiverse.school/x/home-for-the-holidays: the family
  // password, the "Help me" paper, "Hang up. Call them back at a number you already have."), the
  // FTC's "Scammers Use Fake Emergencies To Steal Your Money", and this district's own
  // Lock Down Your Phone Number. Steps say "Grandma", never "her" alone, so they read right
  // whoever is holding the phone.
  // A bonus that counts only once done (seasonal): added for everyone at once, it must never lower
  // a finished city's integrity or a district's % (utils/calc.js).
  {
    id: HOLIDAY_GRANDMA_ID,
    accountId: "scam_defense",
    phase: "fortify",
    optional: true,
    seasonal: true,
    title: "Thanksgiving with Grandma",
    briefing: "Scam callers pretend to be a grandchild or other family member in trouble. They say it's urgent, may ask her to keep it secret, and want money fast, by gift card, wire, crypto or a payment app (FTC). Some use AI to copy a loved one's voice. A SIM-swap crew goes after her phone number instead: they call her phone company, say they are her, and move her number to their SIM card, so the codes her bank texts her go to them. None of this needs her to be a tech expert. It needs a few things done together while the family is in one room: Reclaim City on her phone in Simple mode, so it is easy for her to use; a family code word; a \"Help me\" paper by her phone; and a PIN and port-out protection with her phone company.",
    // One physical action a step (Liz 2026-11-25: "more, smaller steps"), so a Level 2-3 reader, or
    // Grandma herself, never has to work out what comes next. Device steps start "If Grandma has",
    // not "iPhone:", because the player's own devices (the device filter) aren't Grandma's.
    steps: [
      // This phone: Simple mode.
      { text: "Turn on Simple mode with the button on this card.", mode: "simplest", help: "If this card says “Simple mode is on”, it is already on. It is also under More, at the top of the screen." },
      { text: "Look at the screen with Grandma: one step at a time, and one big button." },
      { text: "Tap “Read it to me” at the top: Scout reads each step out loud.", help: "On a phone it says “Read”. Tap it again to stop." },
      // Grandma's phone: Reclaim City on her home screen, in Simple mode.
      { text: "On Grandma’s phone, open the web browser: Safari or Chrome.", elsewhere: true },
      { text: "Tap the address bar at the top of the browser.", help: "On some iPhones the bar is at the bottom of the screen." },
      { text: "Type play.multiversegames.ai/reclaim-city in the bar.", help: "Then tap Go on the keyboard." },
      { text: "If Grandma has an iPhone: tap the Share button, a square with an arrow.", help: "Can’t see it? Tap “•••” next to the address bar first." },
      { text: "If Grandma has an iPhone: tap “Add to Home Screen”.", help: "Can’t see it? Scroll down the list." },
      { text: "If Grandma has an iPhone: tap “Add”." },
      { text: "If Grandma has an Android phone: tap ⋮ at the top right of Chrome." },
      { text: "If Grandma has an Android phone: tap “Add to Home screen”.", help: "Some phones say “Install app” instead." },
      { text: "On Grandma’s home screen, tap the new Reclaim City icon." },
      { text: "Tap “Simple mode”.", help: "It is the first bright button." },
      // A family code word.
      { text: "Pick a family code word together.", help: "Any word only the family knows. Skip pet names and words anyone could find online.", note: [
        { label: "Why a code word?", text: "Scam callers pretend to be a grandchild or other family member in trouble. They say it’s urgent and ask for money fast. Some use AI to copy a family member’s voice. The code word tells Grandma it is really you." },
      ] },
      { text: "Both of you say the code word out loud, once." },
      { text: "Agree when to ask for it: when someone calls saying they’re family and need money.", note: [
        { label: "If they can’t say it", open: true, text: "Hang up. Call them back at a number you already have." },
      ] },
      // The "Help me" paper.
      { text: "Get a piece of paper and a pen." },
      { text: "Write your name and phone number on it." },
      { text: "Write one more family member’s name and phone number." },
      { text: "Write the code word." },
      { text: "Write what to do if a caller can’t say it: “Hang up, call them back at a number you already have.”" },
      { text: "Put the paper by Grandma’s phone.", help: "Put it where she sits when she talks on the phone." },
      // A PIN with her phone company (this district's Lock Down Your Phone Number, at the table).
      { text: "Find the name of Grandma’s phone company on her phone bill.", elsewhere: true, help: "No bill nearby? Ask Grandma who she pays for her phone.", note: [
        { label: "Why?", text: "A SIM-swap crew calls the phone company, says they are Grandma, and moves her number to their phone. Then the codes her bank texts her go to them. An account PIN and port-out protection block that call." },
      ] },
      { text: "Find the phone company’s customer service number on the bill.", help: "No bill? Type the company’s website address yourself and find the number there. Never use a number from a text." },
      { text: "Call that number together, on speaker." },
      { text: "Grandma says: “I want to add an account PIN to my account.”", help: "The company may ask Grandma questions first, to check it is her." },
      { text: "Pick the PIN together. Don’t use her birthday.", help: "The company says how many numbers it needs." },
      { text: "Write the PIN somewhere separate and private, not on the “Help me” paper. A note in her wallet or a drawer only she uses works.", help: "The “Help me” paper sits by the phone, where anyone in the house can read it. It keeps the phone numbers and the code word only." },
      { text: "Grandma says: “I also want port-out protection, so no one can move my number.”", help: "If they say they don’t have it, ask for a supervisor.", note: [
        { label: "Other names for it", text: "T-Mobile calls it “Port Out Protection”. AT&T calls it “Wireless Account Lock”. Verizon calls it “Number Lock”. The “Lock Down Your Phone Number” mission, here in The Perimeter, shows where each company puts it." },
      ] },
      // More from Liz's guide.
      { text: "Open the “Cybersecurity for Grandma” holiday guide for more to do together.", url: HOLIDAY_GUIDE_URL, note: [
        { label: "What’s in it?", text: "More fixes to do with Grandma: a password manager, two-step sign-in for her email, cleaning up apps she doesn’t use, and more." },
      ] },
    ],
    debriefQs: [
      {
        id: "action",
        label: "Did you do this with Grandma?",
        options: [
          { value: "completed", text: "We did it", severity: "safe" },
          { value: "already-done", text: "She already had these", severity: "safe" },
          { value: "not-applicable", text: "Not seeing her this year", severity: "safe" },
          { value: "later", text: "We’ll do it later", severity: "skip" },
        ],
      },
    ],
    scoutDialog: {
      briefing: "\"Holidays put the whole family in one room. That's the best time for this. You don't have to make Grandma an expert. A code word, a paper by her phone and a PIN with her phone company make her a much harder target for scam callers and SIM-swap crews.\"",
      debrief: scoutAction(
        "\"Code word picked, paper by the phone, number locked. The next scam caller who rings Grandma hits a wall. Happy Thanksgiving.\"",
        "\"Grandma was ahead of us. Make sure the code word is still one only the family knows.\"",
        "\"Not seeing her this year? A phone call works too. The code word and the phone company PIN can both be done over the phone.\"",
      ),
    },
    estimatedMinutes: 25,
  },

  // Money mules and fake job scams (Liz 2026-12-31). Every claim is from the anti-scam songs' fact
  // sheet (M1, M3, M6): the FTC's "What's a money mule scam?", the DOJ/FBI "Money Mules Fuel Fraud"
  // flyer, the FBI's 2021 notice (ic3.gov/PSA/2021/PSA211203). A bonus, like the mission above: added
  // for everyone at once, so it counts only once done.
  {
    id: EASY_MONEY_ID,
    accountId: "scam_defense",
    phase: "fortify",
    optional: true,
    seasonal: true,
    noAlready: true,
    title: "Say No to Easy Money",
    briefing: "Some offers of easy money are a way to move stolen money. A job, a message or someone you met online asks you to take in money or packages and send them on, or to use your bank card or account. The FBI calls a person who does this a money mule. The money was taken from people who were scammed. A mule can face prison, a fine or community service, even without knowing (FBI).",
    steps: [
      { text: "Read the offer again, slowly.", help: "No offer in front of you? Read the signs below.", note: [
        { label: "What does it look like?", open: true, text: "You are asked to receive money or packages, then send them on. Or to open an account, or buy gift cards or crypto, for someone else." },
      ] },
      { text: "If a job asks you to move money or packages, say no.", note: [
        { label: "Why?", text: "The FTC says: “Don’t accept a job that asks you to transfer money.”" },
      ] },
      { text: "Do not let anyone use your bank card or bank account.", help: "Not for a day, and not for a share of the money." },
      { text: "Do not send money on for someone you only met online.", note: [
        { label: "But they sent it to me", text: "A sweetheart who asks you to pass money on can be using you to move stolen money. A check they send can be fake, and then the bank wants the money back from you." },
      ] },
      { text: "Stop answering the person who asked." },
      { text: "If you already did it: stop now. Send nothing more." },
      { text: "If you already did it: call your bank.", help: "Use the number on the back of your card." },
      { text: "Tell the bank what came to you and where you sent it.", help: "Nothing came to you yet? Tell them who has your card or account details." },
      { text: "If you already did it: report it to the FTC.", url: "https://reportfraud.ftc.gov/" },
      { text: "If you already did it: report it to the FBI.", url: "https://www.ic3.gov/" },
      { text: "Tell someone you trust what happened." },
      { text: "Read the FTC’s page about money mule scams.", url: FTC_MULE_URL },
    ],
    debriefQs: [
      {
        id: "action",
        label: "What happened with the offer?",
        options: [
          { value: "completed", text: "I said no, or I stopped", severity: "safe" },
          { value: "not-applicable", text: "No one has offered me this", severity: "safe" },
          { value: "later", text: "I’ll come back to this", severity: "skip" },
        ],
      },
    ],
    scoutDialog: {
      briefing: "\"Easy money that needs your bank account isn't a job. You're not silly if someone asked you: they make it sound normal. Check it here, and if you already said yes, there's a way back out.\"",
      debrief: {
        "completed": "\"That was the right call. If anyone asks again, you know what it is.\"",
        "not-applicable": "\"Good. Now you'll know it when you see it. Tell someone who might not.\"",
        "later": "\"The Perimeter holds while you regroup. Come back when you're ready.\"",
      },
    },
    estimatedMinutes: 6,
  },

  // ══════════════════════════════════════════════════════
  // BORDER CROSSING -- narrative arc: prep → configure → clean
  // ══════════════════════════════════════════════════════
  {
    id: "border_prep-fortify-clean-email",
    accountId: "border_prep",
    phase: "fortify",
    title: "Create Your Clean Recovery Email",
    briefing: "If you travel internationally -- especially to countries where border agents can demand device access -- you need a clean recovery email. This is the anchor of your travel identity: a separate email account that exists solely to receive password resets for your real accounts while traveling. It's not connected to your name, phone number, or daily email. On the travel device, it looks like an ordinary empty inbox. Behind the scenes, it's your lifeline back to your real accounts.",
    steps: [
      { text: "Go to proton.me/mail and create a new free account", url: "https://proton.me/mail" },
      { text: "Use a name that is not obviously you -- initials, a common name, anything unremarkable. Do NOT use your real name." },
      { text: "Do NOT import contacts, set a profile photo, add a signature, or send any emails from it" },
      { text: "Set a strong, memorizable password -- you may need to type this from memory at your destination" },
      { text: "Write the address down on paper and store it separately from your device -- not in a note on your phone" },
    ],
    debriefQs: ACTION_DEBRIEF,
    scoutDialog: {
      briefing: "\"This is the keystone of your travel kit. Everything else in the border crossing sequence depends on this email existing and being clean. When you're through the border and on safe WiFi, this is how you get back into your real life. Keep it empty, keep it memorized, keep it off your phone until you need it. Journalists, human rights workers and lawyers who cross hostile borders use the same practice. Laws on device searches vary by country, so know the rules where you're going.\"",
      debrief: scoutAction(
        "\"Clean email established. That's the foundation. Next: we'll connect it to your real accounts as a backup recovery path, then prepare the travel device.\"",
        "\"Already have a clean recovery email. Smart -- you've done this drill before. Make sure it's still clean: no sent emails, no contacts, no connection to your real identity.\"",
        "\"If you don't cross borders where device searches happen, this mission can wait. But if your travel plans change, the time to prepare is before the trip, not at the airport.\"",
      ),
    },
    estimatedMinutes: 8,
  },
  {
    id: "border_prep-fortify-recovery-path",
    accountId: "border_prep",
    phase: "fortify",
    title: "Wire the Recovery Path",
    briefing: "Now connect the clean email to your real accounts as a backup recovery method. This is the bridge: your real accounts gain a recovery path through the clean email, so when you're safely through the border, you can reset your way back in. Important: test the recovery flow before you travel. Reset one account's password through the clean email to confirm it works. Don't discover a problem at the airport.",
    steps: [
      { text: "Google: myaccount.google.com/security → under \"How you sign in to Google,\" open Recovery email → add the clean email", url: "https://myaccount.google.com/security" },
      { text: "Apple: account recovery works through the options Apple offers in Sign-In and Security (trusted phone numbers, a recovery contact, a recovery key), not a recovery email. Check they'll work while you travel", url: "https://account.apple.com" },
      { text: "Microsoft: account.live.com/proofs/manage → add the clean email as an alternate email", url: "https://account.live.com/proofs/manage" },
      { text: "Test it: sign out of ONE account" },
      { text: "Test it: Recover it using \"Forgot password\" with the clean email." },
      { text: "Test it: Confirm the reset email arrives and works." },
      { text: "Test it: Change the password back." },
    ],
    debriefQs: ACTION_DEBRIEF,
    scoutDialog: {
      briefing: "\"This is the wiring that makes the clean email useful. Without this step, the clean email is just an empty inbox. With it, it's a master key to your real accounts -- one that exists off-device, in your memory, invisible to a border search. The test step is not optional. If you skip it and the recovery flow doesn't work, you'll find out at your destination with no way to access your accounts.\"",
      debrief: scoutAction(
        "\"Recovery path wired and tested. Your real accounts are now recoverable through the clean email. The bridge is built.\"",
        "\"Already configured. Did you test the flow recently? Recovery methods can change when providers update their security settings.\"",
        "\"If you're not traveling soon, you can set this up before your next trip. Just leave enough time to test before departure.\"",
      ),
    },
    estimatedMinutes: 12,
  },
  {
    id: "border_prep-reclaim-travel-device",
    accountId: "border_prep",
    phase: "reclaim",
    title: "Prepare the Travel Device",
    briefing: "The final step: make your travel device clean. Log out of every real account, clear the browser, remove traces that connect the device to your real identity. When you're done, a border agent who searches the phone sees: a device with a few social accounts, an empty email inbox, and nothing interesting. Your real accounts are logged out, recoverable from a safe location through the clean email, and invisible to inspection.",
    steps: [
      { text: "Log out of ALL real accounts -- email, social media, banking, everything. On iPhone: Settings → [Your Name] → scroll down to see signed-in apps. On Android: Settings → Accounts." },
      { text: "Clear browser: Safari → Settings → Clear History and Website Data. Chrome → Settings → Privacy → Clear browsing data (all time, everything). Make sure saved passwords are cleared too." },
      { text: "Check Photos for screenshots of recovery codes, QR codes, or account settings." },
      { text: "Delete them (and empty the Recently Deleted folder)." },
      { text: "Check Notes/Keep for passwords, account lists, or recovery codes." },
      { text: "Delete them." },
      { text: "If you have a password manager on the device: either remove it entirely, or create a separate vault with only clean account credentials." },
      { text: "Final check: imagine a stranger methodically going through every app on this phone. Is there anything that reveals your real accounts or their connection to the clean email?" },
    ],
    debriefQs: ACTION_DEBRIEF,
    scoutDialog: {
      briefing: "\"This is the part people mess up. They do all the account work and then leave breadcrumbs everywhere -- a password reset email in the clean inbox, a screenshot of a 2FA QR code in Photos, a note titled 'passwords' in Notes. A forensic examiner finds those in minutes. Your clean device needs to tell a consistent story, and that story is: ordinary person with minimal digital life. Not: person who carefully hid their real digital life three hours ago.\"",
      debrief: scoutAction(
        "\"Travel device clean. A border search sees a phone that tells a boring, consistent story. Your real life is recoverable from the other side. That's operational security.\"",
        "\"Already prepped. You know this drill. Safe travels.\"",
        "\"If you're not crossing a border soon, file this away. But when the trip comes, give yourself a full evening to do this properly -- not the morning of the flight.\"",
      ),
    },
    estimatedMinutes: 15,
  },
];
