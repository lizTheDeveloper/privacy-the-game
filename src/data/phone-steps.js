// Simple guide cards for long paths and steps with choices or safety checks.
// Exact text keeps an edit in the original mission from silently reusing stale directions.
// Each line is a separate card. Keep platform and provider names on conditional cards.
export const PHONE_STEPS = {
  "Open your Proton account → Settings → All settings → Security and privacy": [
    "Open your Proton account. Tap Settings.",
    "Tap All settings, then Security and privacy."
  ],
  "Open Facebook → Accounts Center → Password and security → Security Checkup, and follow it.": [
    "Open Facebook. Go to Accounts Center.",
    "Tap Password and security, then Security Checkup.",
    "Follow one check at a time."
  ],
  "Open Accounts Center (Facebook → Settings & privacy → Settings → Accounts Center)": [
    "Open Facebook. Tap Menu.",
    "Tap Settings & privacy, then Settings.",
    "Open Accounts Center."
  ],
  "Look at who is signed in. Coinbase: the account activity page lists Active sessions and Confirmed devices. Kraken: your name → Security → Overview → Active sessions. Other exchanges: look in the security settings.": [
    "Check who’s signed in. Use your exchange’s steps.",
    "Coinbase users, open the account activity page.",
    "Coinbase users, check Active sessions and Confirmed devices.",
    "Kraken users, tap your name, then Security.",
    "In Kraken, tap Overview, then Active sessions.",
    "Other exchanges may list sessions in security settings."
  ],
  "Open your brokerage’s own security page and look at recent logins or devices. Schwab: Profile → Security Settings → Previous Login. Robinhood: Security and privacy → Devices. Vanguard app: Profile → Login & security / Device management. Fidelity: Security Center.": [
    "Open your brokerage’s security page. Use your firm’s steps.",
    "Schwab users, tap Profile, then Security Settings.",
    "In Schwab, check Previous Login.",
    "In Robinhood, open Security and privacy, then Devices.",
    "In Vanguard, tap Profile, then Login & security.",
    "In Vanguard, check Device management.",
    "In Fidelity, check Security Center for recent sign-ins."
  ],
  "Open USAGov's list of state motor vehicle services and pick your state. Its link is your state's official DMV site, usually ending in .gov. Don't use a search ad or a link from a text. Fake DMV sites are common, and they ask for a phone number, a payment or a license scan. Treat any text with a DMV payment link as a scam.": [
    "DMV payment texts are scams. Avoid text links and search ads.",
    "Open USAGov’s DMV list. Pick your state.",
    "Use the official state link there. It usually ends in .gov."
  ],
  "Open the Instagram app → ☰ → Settings and privacy → Accounts Center → Password and security": [
    "Open Instagram. Tap your profile.",
    "Tap ☰. Open Accounts Center.",
    "Tap Password and security."
  ],
  "Open Instagram → ☰ → Settings and privacy → \"Account privacy\" -- set to Private if you want only followers to see your posts": [
    "Open Instagram. Tap your profile.",
    "Tap ☰. Find Account privacy.",
    "For followers only, choose Private."
  ],
  "Open X → Settings and privacy → Security and account access → Apps and sessions → Connected apps": [
    "Open X. Tap Settings and privacy.",
    "Tap Security and account access, then Apps and sessions.",
    "Tap Connected apps."
  ],
  "Go to Settings → \"Security and account access\" → \"Security\" → \"Two-factor authentication\"": [
    "Open Settings, then Security and account access.",
    "Tap Security, then Two-factor authentication."
  ],
  "Go to Settings → \"Privacy and safety\" → \"Ads preferences\" → turn off \"Personalized ads\"": [
    "Open Settings, then Privacy and safety.",
    "Tap Ads preferences. Turn off Personalized ads."
  ],
  "Go to Settings → Privacy → \"Ads personalization\" → toggle OFF \"Personalized ads\"": [
    "Open Settings, then Privacy.",
    "Tap Ads personalization. Turn off Personalized ads."
  ],
  "Open WhatsApp → Settings → Account → Two-Step Verification": [
    "Open WhatsApp. On Android, tap ⋮.",
    "Tap Settings, then Account.",
    "Tap Two-step verification."
  ],
  "Open Signal → tap your profile icon → Settings → Account": [
    "Open Signal. Tap your profile picture.",
    "Open Account in Settings."
  ],
  "Open Telegram → Settings → Privacy and Security → Two-Step Verification": [
    "Open Telegram. Tap Settings.",
    "Tap Privacy and Security, then Two-Step Verification."
  ],
  "Review every app and integration -- remove anything you don't actively use (select the app → App Details → Configuration tab → Remove App; for a Slack-built app, click the pencil icon → Remove)": [
    "Check which apps you still use.",
    "For an unused app, select it. Open App Details.",
    "Open Configuration. Choose Remove App.",
    "For a Slack-built app, tap the pencil, then Remove."
  ],
  "For each sensitive file (ID scans, tax returns, contracts): right-click → Share → General access → Restricted": [
    "Beside a sensitive file, tap the three dots, then Manage access.",
    "Tap General access. Choose Restricted.",
    "If Save appears, tap it."
  ],
  "Go to Settings → \"Developer settings\" → \"Personal access tokens\" → revoke any old tokens with broad scopes": [
    "Open Settings, then Developer settings.",
    "Tap Personal access tokens. Look for old tokens with broad access.",
    "Revoke old tokens you no longer need."
  ],
  "Go to Amazon → Account → \"Manage Your Data\" → review what Amazon has collected": [
    "Open Amazon. Tap Account.",
    "Open Manage Your Data. Check what Amazon collected."
  ],
  "If you use Alexa: Alexa app → More → Alexa Privacy → Review Alexa History, and review or delete your voice recordings there": [
    "If you use Alexa, open its app. Tap More.",
    "In Alexa, tap Alexa Privacy, then Review Alexa History.",
    "Check your recordings. Delete any you no longer want."
  ],
  "Export your data now — it takes time to generate: Settings → Accounts Center → Your information and permissions → Export your information": [
    "Open Settings, then Accounts Center.",
    "Tap Your information and permissions, then Export your information.",
    "Request your copy. When it’s ready, save it somewhere private."
  ],
  "Export your data: Settings & privacy → Settings → Accounts Center → Your information and permissions → Export your information": [
    "Open Settings & privacy, then Settings.",
    "Tap Accounts Center, then Your information and permissions.",
    "Tap Export your information. Request your copy.",
    "When it’s ready, save it somewhere private."
  ],
  "Check what the Temu app can reach. iPhone: Settings → Apps → Temu (on older iOS, scroll down Settings to Temu). Android: Settings → Apps → Temu → Permissions. Switch off anything a shop doesn’t need: contacts, precise location, microphone, full photo access.": [
    "Open Settings. Tap Apps.",
    "Tap Temu. On older iPhones, find Temu in Settings.",
    "On Android, tap Permissions.",
    "Turn off access to contacts and precise location if unneeded.",
    "Turn off microphone and full photo access if unneeded."
  ],
  "Check what the SHEIN app can reach. iPhone: Settings → Apps → SHEIN (on older iOS, scroll down Settings to SHEIN). Android: Settings → Apps → SHEIN → Permissions. Switch off anything a shop doesn’t need: contacts, precise location, microphone, full photo access.": [
    "Open Settings. Tap Apps.",
    "Tap SHEIN. On older iPhones, find SHEIN in Settings.",
    "On Android, tap Permissions.",
    "Turn off access to contacts and precise location if unneeded.",
    "Turn off microphone and full photo access if unneeded."
  ],
  "T-Mobile: in the T-Life app, Account → gear icon → Security → T-Mobile ID → Account PIN/Passcode.": [
    "For T-Mobile, open T-Life. Tap Account.",
    "Tap the gear, then Security.",
    "Tap T-Mobile ID, then Account PIN/Passcode."
  ],
  "T-Mobile PIN: in the T-Life app, Account → gear icon → Security → T-Mobile ID → Account PIN/Passcode.": [
    "For T-Mobile, open T-Life. Tap Account.",
    "Tap the gear, then Security.",
    "Tap T-Mobile ID, then Account PIN/Passcode."
  ],
  "AT&T: in the myAT&T app, turn on Wireless Account Lock (tap the person icon → Wireless account lock, then swipe to lock). AT&T says it blocks specific changes, including moving your number to another carrier (unlock it yourself when you switch). Also set your account passcode (for calls and stores) and the extra security passcode, which is for signing in online.": [
    "For AT&T, open myAT&T. Tap the person icon.",
    "Select Wireless Account Lock. Swipe to lock.",
    "This blocks number transfers until you unlock it.",
    "Set your account passcode for calls and stores.",
    "Set the extra security passcode for online sign-in."
  ],
  "Verizon: set a 4-digit Account PIN at vzw.com/PIN (or in the My Verizon app). Number Lock is a separate switch: My Verizon app → Me → Edit profile and settings → Security → Number Lock, turned on for each line.": [
    "For Verizon, set a four-digit account PIN at vzw.com/PIN.",
    "For Number Lock, open My Verizon. Tap Me.",
    "Tap Edit profile and settings, then Security.",
    "Turn on Number Lock for each line."
  ],
  "Lock screen: iPhone → Settings → Face ID & Passcode → set a 6-digit (or alphanumeric) passcode. Android → Settings → Security → Screen Lock → set PIN (6+ digits) or password.": [
    "On iPhone, open Settings, then Face ID & Passcode.",
    "On iPhone, set a six-digit or longer passcode.",
    "On Android, open Settings, then Security.",
    "On Android, open Screen Lock. Set a six-digit or longer PIN or password."
  ],
  "Auto-lock: iPhone → Settings → Display & Brightness → Auto-Lock → set to 1 minute. Android → Settings → Display → Screen timeout → 1 minute.": [
    "On iPhone, open Settings, then Display & Brightness.",
    "On iPhone, tap Auto-Lock. Choose one minute.",
    "On Android, open Settings, then Display.",
    "On Android, tap Screen timeout. Choose one minute."
  ],
  "Notification previews: iPhone → Settings → Notifications → Show Previews → \"When Unlocked.\" Android → Settings → Notifications → Notifications on lock screen → \"Hide content.\"": [
    "Open Settings, then Notifications.",
    "On iPhone, tap Show Previews. Choose When Unlocked.",
    "On Android, tap Notifications on lock screen. Choose Hide content."
  ],
  "Find My: iPhone → Settings → [Your Name] → Find My → Find My iPhone → turn on, enable \"Send Last Location.\" Android → search Settings for Find Hub (formerly Find My Device) → turn it on.": [
    "On iPhone, open Settings. Tap your name.",
    "On iPhone, tap Find My, then Find My iPhone.",
    "On iPhone, turn on Find My iPhone and Send Last Location.",
    "On Android, search Settings for Find Hub or Find My Device.",
    "On Android, turn it on."
  ],
  "Encryption: Android → Settings → Security → Encryption -- should say \"Encrypted.\"": [
    "On Android, open Settings, then Security.",
    "Tap Encryption. Look for “Encrypted”."
  ],
  "Mac: System Settings → Privacy & Security → scroll to FileVault → click \"Turn On FileVault\" if it's not already on. (Macs with Apple silicon or a T2 chip encrypt their storage already; FileVault ties that to your login password.) Save the recovery key somewhere safe (not on the Mac).": [
    "On Mac, open System Settings, then Privacy & Security.",
    "Find FileVault. If it’s off, click Turn On FileVault.",
    "Keep your recovery key somewhere safe away from this Mac."
  ],
  "Windows Home: Settings → Privacy & Security → Device encryption → Turn on. (If this option doesn't appear, your hardware may not support it -- search \"Why can't I encrypt my device\" in Windows Help.)": [
    "On Windows Home, open Settings, then Privacy & Security.",
    "Select Device encryption. Turn it on.",
    "Missing? Search Windows Help for “Why can’t I encrypt my device”."
  ],
  "All platforms: Set your computer to require a password after sleep/screen saver. Mac → System Settings → Lock Screen → \"Require password after screen saver begins\" → Immediately. Windows → Settings → Accounts → Sign-in options → \"Require sign-in\" → When PC wakes from sleep.": [
    "On Mac, open System Settings, then Lock Screen.",
    "For “Require password after screen saver begins”, choose Immediately.",
    "On Windows, open Settings, then Accounts.",
    "On Windows, open Sign-in options, then Require sign-in.",
    "On Windows, choose When PC wakes from sleep."
  ],
  "Enable Find My: Mac → System Settings → [Your Name] → iCloud → Find My Mac → on. Windows → Settings → Privacy & Security → Find My Device → on.": [
    "On Mac, open System Settings. Select your name.",
    "On Mac, open iCloud, then Find My Mac.",
    "On Mac, turn on Find My Mac.",
    "On Windows, open Settings, then Privacy & Security.",
    "On Windows, open Find My Device. Turn it on."
  ],
  "Disable advertising ID -- iPhone: Settings → Privacy & Security → Tracking → turn OFF \"Allow Apps to Request to Track.\" Android: Settings → Privacy → Ads → \"Delete advertising ID.\"": [
    "On iPhone, open Settings, then Privacy & Security.",
    "On iPhone, tap Tracking. Turn off Allow Apps to Request to Track.",
    "On Android, open Settings, then Privacy.",
    "On Android, tap Ads, then Delete advertising ID."
  ],
  "Disable your advertising ID -- iOS: Settings → Privacy & Security → Tracking → toggle off; Android: Settings → Privacy → Ads → Delete advertising ID": [
    "On iPhone, open Settings, then Privacy & Security.",
    "On iPhone, tap Tracking. Turn off Allow Apps to Request to Track.",
    "On Android, open Settings, then Privacy.",
    "On Android, tap Ads, then Delete advertising ID."
  ],
  "Log out of ALL real accounts -- email, social media, banking, everything. On iPhone: Settings → [Your Name] → scroll down to see signed-in apps. On Android: Settings → Accounts.": [
    "Sign out of personal accounts one app at a time.",
    "On iPhone, open Settings. Tap your name to check devices.",
    "On Android, open Settings, then Accounts."
  ],
  "Clear browser: Safari → Settings → Clear History and Website Data. Chrome → Settings → Privacy → Clear browsing data (all time, everything). Make sure saved passwords are cleared too.": [
    "Check backup access first. Clearing synced data can affect other devices.",
    "On iPhone, find Safari in Settings. Choose Clear History and Website Data.",
    "In Chrome, open its menu. Choose Delete browsing data.",
    "Check what will be removed, including any synced passwords.",
    "Clear local browsing data only when safe."
  ],
  "Take in the supply chain: public records → brokers → aggregators → banks, insurers, landlords, law enforcement": [
    "Public records reach data brokers. Other companies combine those records.",
    "Banks, insurers, landlords and law enforcement may use them."
  ],
  "Alexa app → More → Alexa Privacy → Review Voice History": [
    "Open Alexa. Tap More.",
    "Tap Alexa Privacy, then Review Voice History.",
    "Play a recording to hear what Alexa saved."
  ],
  "Alexa app → More → Alexa Privacy → Manage Your Alexa Data": [
    "Open the Alexa app. Tap More.",
    "Tap Alexa Privacy, then Manage Your Alexa Data."
  ],
  "Alexa: Open the Alexa app > More > Alexa Privacy > Manage Your Alexa Data": [
    "Open the Alexa app. Tap More.",
    "Tap Alexa Privacy, then Manage Your Alexa Data."
  ],
  "Settings > Siri > Siri & Dictation History > Delete Siri & Dictation History": [
    "Open Settings, then Siri.",
    "Tap Siri & Dictation History, then Delete Siri & Dictation History."
  ],
  "Samsung: Settings → All Settings → General & Privacy → Terms & Privacy → untick Viewing Information Services": [
    "On Samsung, open Settings, then All Settings.",
    "Select General & Privacy, then Terms & Privacy.",
    "Uncheck Viewing Information Services."
  ],
  "LG: Settings > All Settings > General > System > Additional Settings > LivePlus > toggle OFF. Also Settings → General → System → User Agreements → untick Viewing Information (and “Who.Where.What?” on 2022 and later sets)": [
    "On LG, open Settings, then All Settings.",
    "Choose General, then System.",
    "Open Additional Settings, then LivePlus.",
    "Turn off LivePlus.",
    "Return to All Settings. Choose General.",
    "Select System, then User Agreements.",
    "Uncheck Viewing Information. On 2022 or newer TVs, also uncheck Who.Where.What?"
  ],
  "Roku/TCL: Settings > Privacy > Smart TV Experience > toggle OFF 'Use Information from TV Inputs'": [
    "On Roku or TCL, open Settings, then Privacy.",
    "Choose Smart TV Experience. Turn off Use Information from TV Inputs."
  ],
  "Fire TV/Insignia: Settings > Preferences > Privacy Settings > Device Usage Data > toggle OFF; also Collect App Usage Data > OFF": [
    "On Fire TV or Insignia, open Settings, then Preferences.",
    "Open Privacy Settings. Turn off Device Usage Data.",
    "Turn off Collect App Usage Data too."
  ],
  "Vizio: System > Reset & Admin > Viewing Data > toggle OFF. Newer Vizio sets (Vizio is now owned by Walmart) may also have a separate setting for data shared with Walmart": [
    "On Vizio, open System, then Reset & Admin.",
    "Select Viewing Data. Turn it off.",
    "Newer sets may also have separate Walmart sharing settings."
  ],
  "Apple TV: Settings → General → Privacy & Security → Analytics & Improvements → turn off Share Apple TV Analytics": [
    "On Apple TV, open Settings, then General.",
    "Select Privacy & Security, then Analytics & Improvements.",
    "Turn off Share Apple TV Analytics."
  ],
  "Siri (iPhone/Mac): Settings → Siri (on newer iPhones: Apple Intelligence & Siri) → Siri & Dictation History → Delete Siri & Dictation History": [
    "Open Settings. Choose Siri or Apple Intelligence & Siri.",
    "Tap Siri & Dictation History, then Delete Siri & Dictation History."
  ],
  "Siri: Settings → Privacy & Security → Analytics & Improvements → turn off Improve Siri & Dictation": [
    "Open Settings, then Privacy & Security.",
    "Open Analytics & Improvements. Turn off Improve Siri & Dictation."
  ],
  "Alexa: Settings > Alexa Privacy > Manage Your Alexa Data > Enable 'Deletion by voice' so you can say 'Alexa, delete everything I said today'": [
    "In Alexa settings, choose Alexa Privacy, then Manage Your Alexa Data.",
    "Turn on Deletion by voice.",
    "You can now say “Alexa, delete everything I said today”."
  ],
  "Alexa: Settings > Alexa Privacy > Manage Your Alexa Data > 'Choose how long to save recordings' > set to 3 months or 'Don't save'": [
    "In Alexa settings, choose Alexa Privacy, then Manage Your Alexa Data.",
    "Tap Choose how long to save recordings.",
    "Choose three months or Don’t save."
  ],
  "Nest/Google: Google Home app → your profile → Home settings → tap a person → Remove": [
    "Open Google Home. Tap your profile.",
    "Open Home settings. Tap the person who no longer needs access.",
    "Choose Remove."
  ],
  "Arlo: Arlo app → Settings → Account → Grant Access → review and remove": [
    "Open Arlo. Tap Settings.",
    "Tap Account, then Grant Access.",
    "Check the list. Remove people who no longer need access."
  ],
  "Nest: Google Home app > Camera > Settings > review video history length": [
    "Open Google Home. Tap Camera.",
    "Tap Settings. Check how long Nest keeps videos."
  ],
  "Wyze: If your camera has an SD card slot, switch to local recording only (Wyze app > camera > Advanced Settings > Local Storage)": [
    "If your Wyze camera has an SD slot, open Wyze. Select the camera.",
    "Open Advanced Settings, then Local Storage.",
    "Choose local recording only."
  ],
  "Nest Thermostat: Google Home app > thermostat > Settings > disable 'Home/Away Assist' if you don't use it": [
    "Open Google Home. Choose your Nest thermostat.",
    "Open Settings. Turn off Home/Away Assist if unused."
  ],
  "Ecobee: App > Settings > Privacy > review 'Community Energy Savings' and 'Eco+ Demand Response' participation": [
    "Open Ecobee. Choose Settings.",
    "Choose Privacy. Check Community Energy Savings.",
    "Check Eco+ Demand Response too."
  ],
  "Encrypted, phone: Android: Settings > Network > Private DNS > set to 'dns.quad9.net' (Quad9, the not-for-profit) or 'one.one.one.one' (Cloudflare). iPhone: install Cloudflare’s 1.1.1.1 app, which encrypts lookups on Wi-Fi and cellular": [
    "On Android, open Settings, then Network.",
    "On Android, tap Private DNS. Choose the provider hostname option.",
    "On Android, enter dns.quad9.net or one.one.one.one.",
    "On iPhone, install Cloudflare’s 1.1.1.1 app for encrypted lookups."
  ],
  "Encrypted, browser: Firefox: Settings > Privacy & Security > DNS over HTTPS > Increased or Max Protection. Chrome: Settings > Privacy and security > Security > Use secure DNS": [
    "On Android Chrome, open Settings, then Privacy and security.",
    "If offered, open Use secure DNS. Turn it on.",
    "If your browser lacks encrypted DNS, use the phone setting instead."
  ],
  "Plain, whole network: in your router settings, change the DNS servers to Quad9 (9.9.9.9, 149.112.112.112) or Cloudflare (1.1.1.1, 1.0.0.1). This changes who answers, not who can see: the lookups still travel unencrypted, so your ISP can still read them": [
    "This changes who answers. Your provider can still read these lookups.",
    "Open your router’s DNS settings. Use one pair below.",
    "For Quad9, use 9.9.9.9 and 149.112.112.112.",
    "For Cloudflare, use 1.1.1.1 and 1.0.0.1."
  ],
  "Verify it's working: on Quad9, visit on.quad9.net, which says whether you're using Quad9. On Cloudflare, visit one.one.one.one/help, which says whether your lookups are encrypted. dnsleaktest.com shows which servers are answering": [
    "For Quad9, visit on.quad9.net to check whether it’s working.",
    "For Cloudflare, visit one.one.one.one/help to check encryption.",
    "To see which servers answer, visit dnsleaktest.com."
  ],
  "iPhone: Settings → Privacy & Security → Location Services → tap your weather app.": [
    "On iPhone, open Settings, then Privacy & Security.",
    "Tap Location Services, then your weather app."
  ],
  "Android: Settings → Location → App location permissions → tap your weather app → choose \"Allow only while using the app\" or \"Don't allow\"": [
    "On Android, open Settings, then Location.",
    "Tap App location permissions, then your weather app.",
    "Choose Allow only while using the app or Don’t allow."
  ],
  "iPhone: Settings → General → Background App Refresh → turn it off for your weather app": [
    "On iPhone, open Settings, then General.",
    "Tap Background App Refresh. Turn it off for your weather app."
  ],
  "iPhone: Settings → Privacy & Security → Tracking → turn off \"Allow Apps to Request to Track.\" Apps that can't track you get a blank advertising ID": [
    "On iPhone, open Settings, then Privacy & Security.",
    "Tap Tracking. Turn off Allow Apps to Request to Track."
  ],
  "Android: Settings → Apps → your weather app → Mobile data → turn off Background data. Then App battery usage → Restricted (names vary a little by phone maker)": [
    "On Android, open Settings, then Apps.",
    "Tap your weather app, then Mobile data.",
    "Turn off Background data. Return to the app’s settings.",
    "Open App battery usage. Choose Restricted. Names vary by phone."
  ],
  "T-Mobile port-out lock: in T-Life, Manage tab → See Plans → Manage add-ons → tick Port Out Protection → Continue → Agree & Submit. It's free.": [
    "Open T-Life. Tap Manage.",
    "Tap See Plans, then Manage add-ons.",
    "Check Port Out Protection. Tap Continue.",
    "Tap Agree & Submit. This protection is free."
  ],
  "AT&T: in the myAT&T app, tap the person icon → Wireless account lock and swipe to lock. It blocks moving your number to another carrier until you unlock it. Also set your account passcode for calls and store visits": [
    "For AT&T, open myAT&T. Tap the person icon.",
    "Choose Wireless Account Lock. Swipe to lock.",
    "This blocks number transfers until you unlock it.",
    "Set an account passcode for calls and store visits."
  ],
  "Verizon: Turn on Number Lock: My Verizon app → Me → Edit profile and settings → Security → Number Lock, for each line": [
    "Open My Verizon. Tap Me.",
    "Tap Edit profile and settings, then Security.",
    "Turn on Number Lock for each line."
  ],
  "AT&T: sign in at att.com/privacychoices and opt out of Personalized and Personalized Plus (opting in to Plus cancels an earlier Personalized opt-out, so check both), plus any sharing or selling of your information": [
    "Sign in at att.com/privacychoices.",
    "Opt out of Personalized Plus, then Personalized.",
    "Check both are off. Plus can cancel an earlier opt-out.",
    "Opt out of sharing or selling your information."
  ],
  "Fitbit: open the Fitbit app → your profile → Manage connected apps → revoke any you don’t use": [
    "Open Fitbit. Tap your profile.",
    "Choose Manage connected apps. Remove access for unused apps."
  ],
  "Apple Watch: on your iPhone, Settings → Health → Data Access & Devices (iOS 18 and later: Settings → Apps → Health) → review each app listed": [
    "On iPhone, open Settings. On iOS 18 or later, tap Apps.",
    "Tap Health, then Data Access & Devices.",
    "Check each app’s access."
  ],
  "iPhone: Settings → Health → Data Access & Devices (iOS 18 and later: Settings → Apps → Health) → review every app": [
    "On iPhone, open Settings. On iOS 18 or later, tap Apps.",
    "Tap Health, then Data Access & Devices.",
    "Check each app’s access."
  ],
  "Apple Health: Settings → Health → Data Access & Devices (iOS 18 and later: Settings → Apps → Health) → tap each app → turn off any categories you do not want shared": [
    "On iPhone, open Settings. On iOS 18 or later, tap Apps.",
    "Tap Health, then Data Access & Devices.",
    "Choose an app. Turn off access to unwanted categories.",
    "Repeat for the other apps."
  ],
  "Apple Health: Open Health app > tap your profile picture > Export All Health Data > save the zip file": [
    "Open Health. Tap your profile picture.",
    "Tap Export All Health Data. Save the zip file securely."
  ],
  "Android: open Health Connect (Android 14 and later: Settings → Security and privacy → Privacy controls → Health Connect, or search Settings for it; Android 13 and earlier: the Health Connect app) → App permissions → review each app": [
    "On Android 14 or later, search Settings for Health Connect. Open it.",
    "On older Android phones, open the Health Connect app.",
    "Tap App permissions. Check each app."
  ],
  "iPhone: Settings > Privacy & Security > Location Services > Camera > set to 'Never'. This stops new photos from getting GPS coordinates.": [
    "On iPhone, open Settings, then Privacy & Security.",
    "Tap Location Services, then Camera.",
    "Choose Never. This protects new photos."
  ],
  "Android: Open your Camera app > Settings (gear icon) > look for 'Location tags,' 'Save location,' or 'Geo tag' > turn it OFF. The setting name varies by manufacturer.": [
    "On Android, open Camera. Tap the Settings gear.",
    "Turn off Location tags, Save location or Geo tag. Names vary."
  ],
  "To strip EXIF from specific photos before sharing: iPhone > select photo > Share > Options (at the top) > turn off Location. Android > use a free EXIF remover app, or share via a platform that strips it.": [
    "On iPhone, select a photo. Tap Share.",
    "On iPhone, tap Options. Turn off Location before sharing.",
    "On Android, use a trusted tool to remove location details before sharing."
  ],
  "Firefox: Settings > Privacy & Security > Enhanced Tracking Protection > select 'Strict'. This blocks known fingerprinting scripts and cross-site cookies.": [
    "On Firefox for Android, open Settings. Find Enhanced Tracking Protection.",
    "Choose Strict if available. Some sites may work differently."
  ],
  "iPhone: install Cloudflare’s 1.1.1.1 app, which encrypts lookups on Wi-Fi and cellular. Typing Quad9’s 9.9.9.9 and 149.112.112.112 (or Cloudflare’s 1.1.1.1 and 1.0.0.1) into Settings > Wi-Fi > (i) > Configure DNS changes who answers, not who can see: those lookups stay unencrypted": [
    "On iPhone, install Cloudflare’s 1.1.1.1 app for encrypted lookups.",
    "Changing only Wi-Fi DNS addresses leaves lookups unencrypted."
  ],
  "Android: Settings > Network & Internet > Advanced > Private DNS > enter 'dns.quad9.net' (Quad9, the not-for-profit) or 'one.one.one.one' (Cloudflare). This one is encrypted.": [
    "On Android, open Settings, then Network & Internet.",
    "Tap Advanced, then Private DNS.",
    "Use dns.quad9.net for Quad9 or one.one.one.one for Cloudflare."
  ],
  "Mac: the 1.1.1.1 app (Cloudflare WARP) encrypts lookups for the whole Mac. Adding 9.9.9.9 and 149.112.112.112 (Quad9) or 1.1.1.1 and 1.0.0.1 (Cloudflare) under System Settings > Network > Details > DNS changes who answers, not who can see.": [
    "Phone only? Use the phone instructions above. Mac DNS addresses alone won’t encrypt lookups."
  ],
  "Windows 11: Settings > Network & Internet > your connection > DNS server assignment > Manual > enter 9.9.9.9 (Preferred) and 149.112.112.112 (Alternate) for Quad9, or 1.1.1.1 and 1.0.0.1 for Cloudflare, and set DNS over HTTPS to On. Without that setting (and on Windows 10) it's a plain change of who answers, not who can see.": [
    "Phone only? Skip Windows settings. DNS addresses alone don’t encrypt lookups."
  ],
  "Firefox: Settings > Privacy & Security > scroll to bottom > DNS over HTTPS > select 'Max Protection', choose Custom and enter https://dns.quad9.net/dns-query for Quad9 (or pick Cloudflare from the list). Chrome: Settings > Privacy and security > Security > Use secure DNS.": [
    "On Android Chrome, open Settings. Choose Privacy and security.",
    "If available, open Use secure DNS. Turn it on.",
    "Other mobile browser? Keep your phone’s encrypted DNS enabled."
  ],
  "Agree the order to try channels after the main one fails, like Signal → Wire → an agreed paper-mail address → physical drop.": [
    "Agree on which backup channel to try first.",
    "Choose what to try next if that fails."
  ],
  "On iPhone: Settings → your name → Sign-In & Security → Two-Factor Authentication → Security Keys → Add Security Keys (on a Mac: System Settings → your name → Sign-In & Security). You need at least two keys": [
    "You need at least two security keys.",
    "On iPhone, open Settings. On Mac, open System Settings.",
    "Select your name, then Sign-In & Security.",
    "Open Two-Factor Authentication, then Security Keys.",
    "Choose Add Security Keys."
  ],
  "In your Have I Been Pwned results from The Master Keys, look for “Facebook Marketplace” (2023) or “Facebook” (the 2021 scrape). Most people who were in the scrape won’t see it there, because it was matched by phone number.": [
    "In your Have I Been Pwned results, check for Facebook or Facebook Marketplace.",
    "A phone-number leak may not appear in email results."
  ],
  "Under Social permissions, turn off Direct messages to stop DMs from non-friends in your servers. Discord asks whether to apply it to your existing servers, and the Social permissions drop-down sets it server by server": [
    "Under Social permissions, turn off Direct messages from non-friends.",
    "Choose whether to apply this to existing servers.",
    "You can also set this separately for each server."
  ],
  "Apple: account recovery works through the options Apple offers in Sign-In and Security (trusted phone numbers, a recovery contact, a recovery key), not a recovery email. Check they'll work while you travel": [
    "Apple doesn’t use a recovery email. Open Sign-In and Security.",
    "Check which recovery methods will work while traveling."
  ],
  "STARLINK is Subaru’s connected-services brand, not an insurance program. Subaru shares only odometer data, and only with an insurer you authorize for a quote. Check your data-sharing preferences in MySubaru.": [
    "Check data sharing in MySubaru. STARLINK is a connected car service.",
    "Subaru shares mileage with an insurer you authorize for a quote."
  ],
  "For photos you've already taken: if you share via Twitter, Facebook, or Instagram, they strip EXIF automatically. If you share via email, text message, or cloud link (Google Drive, Dropbox) -- the EXIF travels with the file.": [
    "Email, text and cloud links can send photo location details too.",
    "Twitter, Facebook and Instagram usually remove these details from shared photos."
  ],
  "Common ones people forget: drugstore (CVS ExtraCare, Walgreens myWalgreens), grocery (Kroger Plus, Safeway Club, Costco), gas stations, airline miles, hotel points, coffee (Starbucks Rewards), retail (Target Circle, Best Buy, Sephora).": [
    "Think of rewards at pharmacies, grocery stores, gas stations and coffee shops.",
    "Remember airline, hotel and other shopping rewards too."
  ],
  "Kroger (and subsidiaries -- Ralphs, Fred Meyer, Harris Teeter, etc.): in your kroger.com account, review communication preferences. For a data deletion request, use the rights section of its privacy policy.": [
    "In your Kroger account, check communication preferences.",
    "For deletion, use the rights section of Kroger’s privacy policy."
  ],
  "For any loyalty program not listed: look for a link called \"Do Not Sell or Share My Personal Information\", \"Your Privacy Choices\" or \"Your California Privacy Choices\" (California's rules allow any of those labels).": [
    "Look for “Your Privacy Choices” or “Your California Privacy Choices”.",
    "If offered, choose “Do Not Sell or Share My Personal Information”."
  ],
  "If there's no obvious delete option: search '[company name] delete my account' and open only a result on the company's own domain (skip ads and sponsored results), or send a deletion request to the privacy contact listed in their privacy policy.": [
    "Missing the button? Find the company’s own privacy policy. Avoid sponsored links.",
    "Find the privacy contact. Wait until you’ve used your points before requesting deletion."
  ],
  "For any card not listed: search '[your card issuer] privacy opt out' and open only a result on your issuer's own domain (skip ads and sponsored results), or call the number on the back of your card and ask for their privacy department.": [
    "For other cards, call the number on the back.",
    "Ask the privacy department how to opt out."
  ],
  "Pick a rapid-response line for afterward: Freedom of the Press Foundation, Reporters Committee for Freedom of the Press, Committee to Protect Journalists, Access Now (outside the US), your union, or your org's general counsel.": [
    "Choose a rapid-response contact, such as your union or lawyer.",
    "Other options include press freedom groups or Access Now outside the US."
  ],
  "Say: 'the device that held our communications was taken on date X by agency Y; treat any prior communications via channel Z as compromised; if I subsequently contact you via channel Z, do not trust it; we are switching to channel W.'": [
    "Say which device was taken, when and by whom.",
    "Tell contacts to treat earlier messages as compromised.",
    "Warn them not to trust new messages on that channel.",
    "Tell them which channel to use instead."
  ],
  "Review and clear browsing, search, and location data": [
    "Review your browsing and search history.",
    "Check location history. Clear any history you no longer want."
  ],
  "Review \"Sign in with Apple\" — revoke access for apps you no longer use": [
    "Open Sign in with Apple.",
    "Before removing unused apps, make sure you have another way to sign in.",
    "Remove access for apps you no longer use."
  ],
  "Also open Google’s own “Password Checkup”. Sign in if it asks. It shows which of your saved passwords got out, so you can change them.": [
    "Open Google Password Checkup. Sign in if needed.",
    "Check which saved passwords got out."
  ],
  "Review and clear browsing, search, location, and voice data": [
    "Review browsing and search data.",
    "Review location and voice data.",
    "Clear data you no longer need."
  ],
  "Read what it controls now: it changes how Meta uses activity other businesses send it, not whether they send it": [
    "This changes how Meta uses information. Companies can still send it."
  ],
  "While you're here, enable 2FA: click \"Set up\" next to \"2-step verification\"": [
    "Next to 2-step verification, choose Set up."
  ],
  "In Venmo’s privacy settings, set who can see your payments to Private, and check your friends list": [
    "In Venmo privacy settings, set payments to Private."
  ],
  "Go to API Keys -- revoke any you didn't create or no longer use": [
    "Open API Keys. Check which ones you created.",
    "Revoke unfamiliar or unused keys."
  ],
  "If you DO have an account: log in and verify your address, phone, and direct deposit are correct": [
    "Already have an account? Sign in.",
    "Check your address and phone number.",
    "Check your direct deposit details."
  ],
  "Go to that provider's security settings and change the password (use password manager)": [
    "Open the provider’s security settings. Choose Change password.",
    "Use your password manager to set a unique password."
  ],
  "Optional: in myE-Verify (USCIS), turn on Self Lock so your SSN can't be used to confirm a new job without you": [
    "Optional. In myE-Verify, turn on Self Lock.",
    "This helps prevent others using your Social Security number for work."
  ],
  "No account yet? Create one from the sign-in page. Have a photo ID ready: you’ll verify your identity": [
    "No account? Get your photo ID ready.",
    "Create an account on the sign-in page. Verify your identity."
  ],
  "If you do: log in and verify your address and license status": [
    "Have an account? Sign in.",
    "Check your address and license status."
  ],
  "Check for duplicate license requests or address changes you didn't make, and turn on alerts if your state offers them": [
    "Check for duplicate license requests or unexpected address changes.",
    "Turn on alerts if your state offers them."
  ],
  "Sign in to StudentAid.gov with your FSA ID, change the password to a unique one from your password manager, and turn on any extra sign-in protection it offers": [
    "Sign in to StudentAid.gov with your FSA ID.",
    "Use your password manager to set a unique password.",
    "Turn on any extra sign-in protection offered."
  ],
  "Review every device. Tap any you don't recognize and select \"Log out\"": [
    "Check each device. Tap any you don’t recognize.",
    "For that device, choose Log out."
  ],
  "Tap \"Change password\" -- open your password manager, generate a random 20+ character password, save it, then paste it into both fields": [
    "Choose Change password. Open your password manager.",
    "Generate a random password of 20 or more characters. Save it.",
    "Paste it into both new password boxes."
  ],
  "Click \"Change password\" -- open your password manager, generate a 20+ character random password, save it, paste into both fields": [
    "Choose Change password. Open your password manager.",
    "Generate a random password of 20 or more characters. Save it.",
    "Paste it into both new password boxes."
  ],
  "In Accounts Center, look for the setting about activity from other businesses and review it (it changes how Meta uses that activity, not whether businesses send it)": [
    "In Accounts Center, find the activity setting for other businesses.",
    "It changes how Meta uses information. Companies can still send it."
  ],
  "Back in Apps and sessions, open Sessions and log out any you don’t recognize": [
    "Return to Apps and sessions. Open Sessions.",
    "Sign out any sessions you don’t recognize."
  ],
  "Choose \"Authentication app.\" Scan the QR code with your authenticator app. Enter the 6-digit code to confirm": [
    "Choose Authentication app.",
    "On one phone, choose a setup key if offered. Keep it private.",
    "In your authenticator app, add an account using that key.",
    "Only see a QR code? Scan it from another screen or finish later.",
    "Return to X. Enter the six-digit code from your authenticator."
  ],
  "Open your authenticator app, scan the QR code, enter the 6-digit code to confirm": [
    "On one phone, choose a setup key if offered. Keep it private.",
    "In your authenticator app, add an account using that key.",
    "Only see a QR code? Scan it from another screen or finish later.",
    "Return to TikTok. Enter the six-digit code from your authenticator."
  ],
  "Tap Turn on, choose a 6-digit PIN and enter it twice": [
    "Tap Turn on. Choose a six-digit PIN.",
    "Enter that PIN twice."
  ],
  "If you see Devices in your settings, review the sessions there and log out any you don’t recognize. If you don’t have it, skip this": [
    "If Devices appears in settings, check the sessions listed.",
    "Sign out any unfamiliar sessions."
  ],
  "Click \"Change Password\" -- open your password manager, generate a 20+ character random password, save it, paste it in": [
    "Choose Change password. Open your password manager.",
    "Generate a random password of 20 or more characters. Save it.",
    "Paste it into the new password box."
  ],
  "Click \"Change password\" -- open your password manager, generate a random 20+ character password, save it, paste in": [
    "Choose Change password. Open your password manager.",
    "Generate a random password of 20 or more characters. Save it.",
    "Paste it into the new password box."
  ],
  "IMPORTANT: Click \"Download Backup Codes\" and save them in your password manager. Losing these + your authenticator = permanent lockout": [
    "Losing both your backup codes and your authenticator could lock you out permanently.",
    "Tap Download Backup Codes. Save them in your password manager."
  ],
  "If direct password: go to your-workspace.slack.com/account/settings and change your password -- generate a random 20+ character password in your password manager": [
    "Use a Slack password? Open your workspace’s account settings.",
    "Generate a random password of at least 20 characters in your password manager.",
    "Save it. Set it as your new Slack password."
  ],
  "No Remove option? If a Workspace Owner turned on app approval, only Workspace Owners and app managers can remove apps. Ask one of them": [
    "Missing Remove? Ask a workspace owner or app manager for help."
  ],
  "Find files shared with “Anyone with the link”, using Drive’s search filters or the search sharedwith:public": [
    "In Google Drive, search for sharedwith:public.",
    "Check files shared with Anyone with the link."
  ],
  "Review the last 90 days for sign-ins, new SSH keys, new tokens or OAuth grants you didn’t make": [
    "Check the past 90 days for unfamiliar sign-ins or SSH keys.",
    "Check for new tokens or app access you didn’t approve."
  ],
  "Change your password -- open your password manager, generate 20+ characters, save, paste": [
    "Open your password manager. Generate a password of 20 or more characters.",
    "Save the password. Paste it into the new password box."
  ],
  "Change your password to a unique one -- open your password manager, generate 20+ characters, save, paste": [
    "Open your password manager. Generate a password of 20 or more characters.",
    "Save the password. Paste it into the new password box."
  ],
  "Change the password: open your password manager, generate 20+ characters, save, paste": [
    "Open your password manager. Generate a password of 20 or more characters.",
    "Save the password. Paste it into the new password box."
  ],
  "Choose an authenticator app if offered, scan the QR code, and enter the code to confirm": [
    "Choose an authenticator app if available.",
    "On one phone, look for a manual setup key. Keep it private.",
    "Add the key to your authenticator app.",
    "If another screen shows the QR code, you can scan it instead.",
    "Enter the authenticator code to confirm."
  ],
  "Open your password manager's password health or audit feature (1Password: Watchtower, Bitwarden: Reports, LastPass: Security Dashboard)": [
    "Open your password manager’s security report.",
    "It may say Watchtower, Reports or Security Dashboard."
  ],
  "For any that show 'reused\" or \"weak\": click the account, open the service's settings, and generate a new unique password": [
    "Open an account with a weak or reused password. Find its password settings.",
    "Generate a unique password. Save it in your password manager.",
    "Confirm the password change on that account."
  ],
  "Check your Close Friends list: Settings > Close Friends. Is everyone on it still someone you trust with private stories?": [
    "Open Settings, then Close Friends.",
    "Do you trust everyone listed with your private stories?"
  ],
  "Check your account age: open About on your profile, look for 'Joined Facebook' date": [
    "Open About on your profile. Find your Joined Facebook date."
  ],
  "Read through them. Ask: Ask: would this tweet get me in trouble if it went viral today?": [
    "Would this tweet cause trouble if everyone saw it today?"
  ],
  "Other carriers: Call customer service and ask for an account PIN/passcode and port-out protection. If they say they don't have it, ask for a supervisor.": [
    "Call your carrier. Ask for an account PIN or passcode.",
    "Ask for port-out protection. If unavailable, ask for a supervisor."
  ],
  "Google: Open myaccount.google.com/signinoptions/two-step-verification → under \"How you sign in,\" remove your phone number as a verification method. Keep Google Authenticator or your security key.": [
    "Make sure Google Authenticator or your security key works first.",
    "Open myaccount.google.com/signinoptions/two-step-verification. Find How you sign in.",
    "Remove your phone number as a verification method."
  ],
  "Microsoft: Open account.live.com/proofs/manage → remove \"Text a code to my phone\" as a sign-in method. Keep the Microsoft Authenticator app.": [
    "Make sure Microsoft Authenticator works first.",
    "Open account.live.com/proofs/manage. Remove Text a code to my phone."
  ],
  "Test Find My: Open icloud.com/find (iPhone) or Google's Find Hub at google.com/android/find (Android) in a browser and confirm your device shows up.": [
    "For iPhone, open icloud.com/find. For Android, open google.com/android/find.",
    "Check that your device appears."
  ],
  "Do NOT import contacts, set a profile photo, add a signature, or send any emails from it": [
    "Leave contacts and profile photo empty.",
    "Don’t add a signature or send email from this account."
  ],
  "Create an Experian account or log in -- verify your identity with your SSN and personal info": [
    "On Experian’s own site, sign in or create an account.",
    "Verify your identity there using your Social Security number and personal details."
  ],
  "Whitepages: search your name on whitepages.com, copy the web address of your listing, and paste it on the opt-out page": [
    "In another tab, search your name on whitepages.com.",
    "Copy the web address of your listing.",
    "Return to the opt-out page. Paste that address."
  ],
  "SpyDialer: ask for its opt-out link by email (then fill in the form that link opens, to match your listing)": [
    "On SpyDialer, enter your name and email to request the opt-out link.",
    "Open the link SpyDialer emails you.",
    "Fill in the form to match your listing."
  ],
  "BeenVerified: Go to their opt-out FAQ, follow the steps to search and remove": [
    "Open BeenVerified’s opt-out FAQ. Search for your listing.",
    "Follow the removal steps there."
  ],
  "FastPeopleSearch: Go to removal, find your listing, click remove": [
    "On FastPeopleSearch, open removal. Find your listing.",
    "Choose Remove."
  ],
  "CoreLogic (now Cotality): use the Online Privacy Portal on its privacy policy page to ask what it holds, delete it, or opt out of sale. California residents can also call 1-866-221-9291": [
    "Open Cotality’s privacy policy. Choose Online Privacy Portal.",
    "Request your records, deletion or an opt-out from sales.",
    "California residents can also call 1-866-221-9291."
  ],
  "Visit the NAI opt-out page -- use its links to members' own opt-outs, or add its Global Privacy Control extension in Chrome": [
    "Open NAI’s opt-out page. Choose one company’s opt-out link.",
    "Repeat for other companies you use."
  ],
  "Opt out of Gravy Analytics (it now does business as Unacast) -- use its Opt Out & Do Not Sell form. An FTC order also limits its use of sensitive location data": [
    "Gravy Analytics now uses the name Unacast.",
    "Use Unacast’s Opt Out & Do Not Sell form."
  ],
  "If you keep a commercial weather app, look in its own settings for a privacy section and opt out of data sale or sharing (\"Do Not Sell or Share My Personal Information\") where it offers one": [
    "In the weather app’s settings, open Privacy.",
    "If offered, choose Do Not Sell or Share My Personal Information."
  ],
  "iPhone: Open the Photos app, pick any recent photo, tap the (i) info button at the bottom. You'll see a map showing exactly where the photo was taken, the date, time, and camera details.": [
    "On iPhone, open Photos. Choose a recent photo.",
    "Tap the info button. Check for a map."
  ],
  "Desktop: Right-click any photo file > Properties (Windows) or Get Info (Mac). On Windows, go to the Details tab and look for GPS Latitude/Longitude. On Mac, click 'More Info' in the Inspector.": [
    "Phone only? The photo’s map is enough. You can skip the computer check."
  ],
  "Check your wallet (physical cards), your phone (Apple Wallet, Google Pay, store apps), and your email (search for 'rewards,' 'points,' 'member').": [
    "Check for rewards cards in your wallet and phone apps.",
    "Search your email for rewards, points or member."
  ],
  "Go through your loyalty program list from the audit mission. For each one you haven't used in 6+ months, log in and look for 'Delete Account,' 'Close Account,' or 'Deactivate.'": [
    "Choose one account unused for six months. Sign in.",
    "Find Delete Account, Close Account or Deactivate. Don’t confirm yet."
  ],
  "For each one found: log in and check for outstanding balances. Pay off and close any you don't actively use.": [
    "Sign in to one unused account. Check its balance.",
    "Before closing, settle any amount you owe through the official service."
  ],
  "American Express: log in to your account, call the number on the back of your card, or call 1 (855) AXP-PRIV to review whether Amex can share certain data with its business partners": [
    "Sign in to American Express or call the number on your card.",
    "Ask to limit information sharing with business partners."
  ],
  "State tier: give an outside contact your itinerary, the time you expect to clear inspection, and what to do if you don't check in.": [
    "Give a trusted contact your itinerary and expected inspection time.",
    "Agree on what to do if you miss check-in."
  ],
  "On sensitive accounts, set messages, location history and search to auto-delete at the shortest setting.": [
    "For sensitive accounts, choose the shortest automatic deletion time for messages.",
    "Do the same for location and search history."
  ],
  "Say: 'I do not consent to a search.' 'I do not consent to entry.' 'I want to speak to a lawyer.'": [
    "Say “I do not consent to a search.”",
    "Say “I do not consent to entry.”",
    "Say “I want to speak to a lawyer.”"
  ],
  "Tell adults: 'Police at the door. Do not consent to anything. Do not answer questions. Do not let them in unless they have a warrant. If they enter anyway, do not interfere; document.'": [
    "Tell adults “Police at the door. Don’t consent or answer questions.”",
    "“Don’t let them in without a warrant.”",
    "“If they enter anyway, don’t interfere. Document what happens.”"
  ],
  "Session 1, first contact: check the source is who they say, check they understand their own risk, keep nothing in everyday tools.": [
    "At first contact, confirm who the source is. Check they understand the risk.",
    "Keep nothing from the session in everyday tools."
  ],
  "Check their project accounts: 2FA on, a hardware key where the tier warrants, a password manager in use, breach rotation done.": [
    "Check project accounts for two-factor sign-in and any required hardware key.",
    "Check password manager use and whether exposed passwords were changed."
  ],
  "Pick 5-10 of your most recent social media photos. Zoom in on the background of each one. Can you see: house numbers? Street signs? Store names? License plates? School names?": [
    "Pick five to ten recent social media photos.",
    "Zoom in on each background. Look for street signs or house numbers.",
    "Check for plate numbers, store names and school names."
  ],
  "Check location tags and check-ins from the last 6 months. Do any locations repeat? Your gym, your coffee shop, your office, your kids' school?": [
    "Check six months of location tags and check-ins.",
    "Do they show regular stops like work or school?"
  ],
  "Look at tagged photos — not YOUR tags, but photos OTHER PEOPLE tagged you in. Who can see them depends on the poster's settings, unless you review tags before they appear.": [
    "Check photos other people tagged you in.",
    "The poster’s settings control who can see them."
  ],
  "Check your Amazon lists: go to Your Lists and look at each list's privacy setting. Any you made public or shared? Does it show your city?": [
    "In Amazon, open Your Lists. Check each list’s privacy setting.",
    "Do public or shared lists show your city?"
  ],
  "Go to \"Your Account\" → \"Change your password\" -- open your password manager, generate a 20+ character random password, save it, paste into both fields": [
    "Open Your Account, then Change your password.",
    "Open your password manager. Generate a random password of 20 or more characters.",
    "Save the password.",
    "Paste it into both new password boxes."
  ],
  "Tap \"Password\" → open your password manager, generate a 20+ character random password, save it, paste into both fields": [
    "Tap Password. Open your password manager.",
    "Generate a random password of 20 or more characters. Save it.",
    "Paste it into both new password boxes."
  ],
  "Under \"Account\" → \"Change password\" -- open your password manager, generate a 20+ character random password, save it, paste in": [
    "Under Account, choose Change password. Open your password manager.",
    "Generate a random password of 20 or more characters. Save it.",
    "Paste it into the new password box."
  ],
  "Click \"Edit\" next to Password → open your password manager, generate a random 20+ character password, save it, paste in": [
    "Choose Edit next to Password. Open your password manager.",
    "Generate a random password of 20 or more characters. Save it.",
    "Paste it into the new password box."
  ],
  "Banks: log into your primary bank and look in its security settings: if your bank offers an authenticator app or passkey, switch to it from text codes.": [
    "Sign in to your bank. Open its security settings.",
    "If offered, switch from text codes to an authenticator app or passkey."
  ],
  "Linux: If not already using LUKS, this requires reinstalling. For now, check: run `lsblk -f` in terminal and look for \"crypto_LUKS\" on your root partition.": [
    "On Linux, open Terminal. Run lsblk -f.",
    "Check your root partition for “crypto_LUKS”.",
    "If missing, stop here. Setting up LUKS may require reinstalling."
  ],
  "Click \"Add a freeze\" and create a TransUnion account or log in": [
    "Choose Add a freeze.",
    "Sign in to TransUnion or create an account."
  ],
  "TruePeopleSearch: Go to removal page, find your record, submit removal": [
    "Open TruePeopleSearch’s removal page. Find your record.",
    "Submit the removal request."
  ],
  "Or use the National Weather Service: go to weather.gov and type \"City, State\" or a ZIP code into Local forecast. Bookmark the page it gives you": [
    "Open weather.gov. Enter your city and state or ZIP in Local forecast.",
    "Bookmark your local forecast page."
  ],
  "Android: Swipe up or tap the three-dot menu > Details": [
    "On Android, swipe up or open the three dots.",
    "Choose Details."
  ],
  "Target Circle: sign in to target.com → Account and review its privacy and advertising settings.": [
    "Sign in at target.com. Open Account.",
    "Check the privacy and ad settings."
  ],
  "Look for small test charges and transfers you didn’t make. (In the US, Regulation E gives you 60 days from the statement to report unauthorized electronic transfers.)": [
    "Check for unfamiliar test charges or transfers.",
    "Report them promptly. US deadlines can depend on the statement date."
  ],
  "Robinhood customers: your Have I Been Pwned results may show “Robinhood” (2021). Robinhood said that breach exposed email addresses, and names for some customers.": [
    "Use Robinhood? Check your leak results for “Robinhood” from 2021.",
    "That leak included email addresses and some names."
  ],
  "A new PIN is issued every year. Because you got yours online, get each new one online too (sign in in January): the IRS doesn't mail it to people who opted in online": [
    "Online IRS PINs change yearly. The IRS won’t mail yours.",
    "Sign in each January to get the new PIN."
  ],
  "Reddit’s help describes an account activity page that shows recent IP addresses and can log out all your sessions. Reddit doesn’t give the menu path, so look for it in your account settings.": [
    "Open Reddit’s account activity page in your browser.",
    "Check recent internet addresses. You can sign out all sessions there."
  ],
  "Filter for streaming and entertainment accounts: Netflix, Spotify, Disney+, Hulu, YouTube, HBO Max, Apple TV+": [
    "Filter for streaming accounts like Netflix, Spotify and YouTube."
  ],
  "Look for photos of your house or apartment — visible address numbers make your home findable. Porch photos, moving day posts, 'just bought a house!' celebrations.": [
    "Check home photos for visible house numbers, including porch or moving-day posts."
  ],
  "Android: Go through Location, Camera, Microphone, Contacts, Phone, SMS.": [
    "On Android, check Location and Camera.",
    "On Android, check Microphone and Contacts.",
    "On Android, check Phone and SMS."
  ],
  "Final check: imagine a stranger methodically going through every app on this phone. Is there anything that reveals your real accounts or their connection to the clean email?": [
    "Could a stranger link any app here to your real accounts or clean email?"
  ],
  "Run the DAA WebChoices opt-out -- it tries to opt this browser out of the participating companies in one go; a browser that blocks third-party cookies may make some fail": [
    "Run DAA WebChoices for this browser.",
    "Blocking third-party cookies may stop some opt-outs."
  ],
  "Smart Driver ended in April 2024, and a 2026 FTC order bars GM from sharing driving data with consumer reporting agencies for 5 years. The reports above show anything shared before then.": [
    "GM’s Smart Driver ended in April 2024. Earlier sharing may appear in reports.",
    "A 2026 FTC order restricts GM’s sharing with consumer reporting agencies for five years."
  ],
  "Click 'Submit Request' -- 23andMe deletes your account and data, except what its lab must keep by law: your genetic information, date of birth and sex (lab regulations such as CLIA)": [
    "Deletion leaves legally required lab records, including genetic information, birth date and sex.",
    "Ready to delete your 23andMe account and data? Choose Submit Request."
  ],
  "Consider: would you want someone who got into your Google or Apple account to see this map? This is why the Master Keys district comes first -- your email account protects this data.": [
    "Could someone with your Google or Apple password see this map?"
  ],
  "Search your email for 'Affirm,' 'Klarna,' 'Afterpay,' 'Zip,' 'Sezzle,' 'PayPal Pay Later.' Each result is a BNPL account that exists in your name.": [
    "Search your email for Affirm or Klarna.",
    "Search for Afterpay or Zip.",
    "Search for Sezzle or PayPal Pay Later.",
    "Check which results are accounts you opened."
  ],
  "List everything worth protecting: source identities, drafts, location data, your social graph, family, devices, accounts, physical archives.": [
    "Think of people whose safety depends on you. Use initials in private notes."
  ],
  "For each one, name who wants to interfere: an industry, an agency, a company, a faction, a government.": [
    "For each item, name who might interfere."
  ],
  "Name what that adversary can spend: open-source research, paid investigators, platform cooperation, signals intelligence, physical surveillance or physical attack.": [
    "What resources can they use? Consider investigators, surveillance or physical force."
  ],
  "For each work email account, write down what the provider keeps: subjects, senders, recipients, timestamps, login IPs, attachments, bodies.": [
    "For each work email, note whether the provider keeps subjects and message text.",
    "Note whether it keeps senders and recipients.",
    "Check timestamps and sign-in addresses.",
    "Include any stored attachments."
  ],
  "Proton and Tutanota can't produce bodies between two of their own accounts, but can produce recipients, timestamps and login IPs (and subjects on Proton legacy).": [
    "Messages within one service, Proton or Tutanota, have protected contents.",
    "Recipients, times and sign-in addresses may still be available.",
    "Older Proton messages may also expose subjects."
  ],
  "Decision points: first contact, location, the approach, the meet itself, the departure, and contact afterwards.": [
    "Plan decisions for first contact and location.",
    "Include the approach and meeting.",
    "Include departure and later contact."
  ],
  "Refuse Dropbox, Google Drive, iCloud, OneDrive, WeTransfer, email attachments, Slack and Teams.": [
    "Decline file transfers through cloud drives, email attachments or workplace messaging."
  ],
  "Write a one-page record for it in your password manager: model, OS version, encryption, backup, hardware key serial numbers, and today's date.": [
    "In your password manager, record the device model and system version.",
    "Add its encryption and backup details.",
    "Add security key serial numbers and today’s date."
  ],
  "For each platform, list how it leaks your graph by default: follower lists, public likes, suggested follows, contact sync, read receipts.": [
    "For each platform, note who sees followers and likes by default.",
    "Check suggested follows and contact syncing.",
    "Include read receipts too."
  ],
  "Look for unfamiliar sign-ins, new app authorizations, mail-forwarding rules, new recovery email or phone, new 2FA methods, and bulk downloads.": [
    "Check for unfamiliar sign-ins and new app access.",
    "Check mail forwarding and new recovery details.",
    "Check new sign-in methods and bulk downloads."
  ],
  "Warn every source the device could identify, over a pre-arranged out-of-band channel (never the compromised one, and never a channel that runs through any account on the seized device).": [
    "Never use the seized device’s accounts or the compromised channel.",
    "Warn affected sources through your agreed separate channel."
  ],
  "Write down what is retired for good: devices, accounts, identities, Signal numbers, email addresses, drop locations.": [
    "List devices and accounts retired for good.",
    "Add retired identities, Signal numbers and email addresses.",
    "Include any retired drop locations."
  ],
  "Say: 'There has been a compromise on my side.' 'Assume our recent communications may have been observed.' 'Do not respond on the prior channel.' 'Here is what to do next per the runbook we agreed on.'": [
    "Say “There has been a compromise on my side.”",
    "“Assume our recent communications may have been observed.”",
    "“Do not respond on the prior channel.”",
    "“Here is what to do next per the runbook we agreed on.”"
  ],
  "Assign roles for all three sessions: lead reporter, second reporter, editor, and, for groups of 4-5, a digital-security lead.": [
    "For all three sessions, assign a lead reporter and second reporter.",
    "Assign an editor. Groups of four or five also need a digital-security lead."
  ],
  "With each teammate, check their device: full-disk encryption, short auto-lock, OS current, auto-updates on, no unmanaged third-party background processes.": [
    "With each teammate, check device encryption and auto-lock time.",
    "Check system updates and automatic updates.",
    "Check for unmanaged apps running in the background."
  ],
  "Write who needs to know what: source identity, source material, drafts, legal posture, publication date, and the story's facts.": [
    "List who needs the source’s identity and materials.",
    "List who needs drafts and legal details.",
    "Include who needs the publication date and story facts."
  ],
  "Roll the die at six decision points: opening, first ask, escalation, a threat, time pressure, final offer.": [
    "Roll the die at opening and the first request.",
    "Roll again at escalation and a threat.",
    "Roll under time pressure and at the final offer."
  ],
  "Is this the same email address as your iCloud? Then your iCloud check already did this. You can stop here, and say so when you answer the questions at the end.": [
    "Is this the same email address as your iCloud?"
  ],
  "Same address as your iCloud? Then your iCloud login check covers it. Skip the rest and say so in the debrief.": [
    "Is this the same email address as your iCloud?"
  ],
  "Is this the same email address as your Gmail? Then your Gmail check already did this. You can stop here, and say so when you answer the questions at the end.": [
    "Is this the same email address as your Gmail?"
  ],
  "Same address as your Gmail? Then your Gmail login check covers it. Skip the rest and say so in the debrief.": [
    "Is this the same email address as your Gmail?"
  ],
  "Is this the same email address as your Outlook? Then your Outlook check already did this. You can stop here, and say so when you answer the questions at the end.": [
    "Is this the same email address as your Outlook?"
  ],
  "Same address as your Outlook? Then your Outlook login check covers it. Skip the rest and say so in the debrief.": [
    "Is this the same email address as your Outlook?"
  ],
  "Note: some smart devices need to be on the same network as your phone for initial setup -- set them up on main, then move them to the IoT network": [
    "If setup needs your phone nearby, temporarily join the same Wi-Fi.",
    "After setup, keep gadgets on guest Wi-Fi. Return your phone to the main network."
  ],
  "Pick your tier: Low (a routine visit, in a country whose courts would enforce your rights), Mid (tied to your work) or State (the knock may lead to detention).": [
    "Pick Low for routine visits where courts protect your rights.",
    "Pick Mid for work-related visits or State if detention is possible."
  ],
  "Done -- registering your number on a new phone now needs this PIN, or a 7-day wait from your account’s last use (WhatsApp’s rule when the PIN is unknown)": [
    "WhatsApp now needs this PIN when registering your number on a new phone.",
    "Without it, you may wait seven days from your last use."
  ],
  "Say the script word for word: \"I do not consent to a search. I would like to speak to a lawyer. I would like to contact my consulate.\"": [
    "Say “I do not consent to a search.”",
    "“I would like to speak to a lawyer.”",
    "“I would like to contact my consulate.”"
  ],
  "In your Have I Been Pwned results from The Master Keys, look for “LinkedIn” (2012). “LinkedIn Scraped Data (2021)” had no passwords, so it doesn’t count here.": [
    "Check Have I Been Pwned for LinkedIn’s 2012 leak.",
    "LinkedIn Scraped Data (2021) didn’t include passwords."
  ],
  "Look for photos showing the outside of your home — especially address numbers on the house or mailbox. These make your home findable on Google Street View.": [
    "Look for photos showing your home’s address or mailbox number."
  ],
  "Only if one truly exists: set up a duress or decoy unlock, like a guest profile, a 'secure folder' used in reverse, or a decoy password database.": [
    "If available, set up a separate guest profile or decoy unlock."
  ],
  "If you've shared photos on blogs, forums, or messaging apps (not just social media), check if they still have EXIF data: upload one to an EXIF viewer": [
    "Open a shared photo on your phone. Tap Info or Details.",
    "Look for a location. Keep private photos off upload sites."
  ],
  "This website does not show the very old Yahoo break-ins. If you had Yahoo back then, think of what was in that old account as already out.": [
    "Older Yahoo leaks aren’t listed here. Treat that old information as exposed."
  ],
  "Radaris: its site now shows a notice saying the domain was transferred by court order, and no opt-out is left there (checked October 2026). Nothing to submit": [
    "Radaris no longer has an opt-out form. There’s nothing to submit."
  ],
  "Under Data Sharing, uncheck \"Allow your public data as well as your interactions, inputs, and results with Grok and xAI to be used for training and fine-tuning\"": [
    "Under Data Sharing, uncheck the Grok and xAI training option."
  ],
  "Agree an abort signal with the source in advance: an innocuous text on a clean channel, a missed call from a set number, or a public post.": [
    "Agree on a signal to cancel the meeting in advance."
  ],
  "State: the destination detains journalists or activists, you carry source material in your head, or you've named the regime (a travel device that never comes home unwiped).": [
    "Choose State if the destination detains journalists or activists.",
    "This also applies if you know source details or named the regime.",
    "A returning State travel device needs wiping."
  ],
  "If a threat is specific and credible (it names a time or a place), treat it as imminent: contact police and a lawyer, and leave the location.": [
    "Specific and credible threat? Move to safety. Contact emergency services.",
    "Contact your lawyer as soon as you’re safe."
  ],
  "Carry a travel device that is actually empty: a new account, no source contacts, no drafts, no old mail or chats, no geotags (The Crossing covers it).": [
    "Carry an empty travel device with a new account.",
    "Leave source contacts, drafts, old messages and location tags off it."
  ],
  "Then remove text messages as a sign-in method where the service allows it — keep the phone number for account recovery only if you want to": [
    "Remove text sign-in if another method works and the service allows it.",
    "Keeping the number for recovery is optional."
  ],
  "If the travel device can't be ready in time, postpone the trip, change the device, or write down that you're traveling at a lower tier.": [
    "Travel device not ready? Postpone or change devices.",
    "If traveling at a lower protection level, record that decision."
  ],
  "Keep it encrypted at rest, with a per-session unlock, open only on devices confirmed to the project's baseline, and never synced to any cloud account.": [
    "Encrypt it. Require unlocking every session.",
    "Use approved devices only. Keep it off cloud storage."
  ],
  "Read what it says. “Good news” means it was not found. “Oh no — pwned!” means a business lost it to someone who broke in.": [
    "Read your result. “Good news” means no match.",
    "“Oh no — pwned!” means your email appeared in a leak."
  ],
  "Write the PIN somewhere separate and private, not on the “Help me” paper. A note in her wallet or a drawer only she uses works.": [
    "Keep the PIN private and separate from the “Help me” paper."
  ],
  "Google Photos: search for your town or neighborhood. Every photo that comes up was tagged with a place. Notice how many are tagged at home.": [
    "Search Google Photos for your neighborhood. Count photos tagged at home."
  ],
  "Read the results: if it says your browser is unique among the tested browsers, that means trackers can identify you specifically -- without any cookies.": [
    "A unique browser can be identified without cookies."
  ],
  "If just having Signal is risky where you are, don't hide it on the phone: meet in person or use a dead drop (The Meet).": [
    "If having Signal is risky, choose an in-person meeting or a dead drop."
  ],
  "State tier: use a check-in channel that is hard to block where you are, like a Signal number on a SIM from outside your country.": [
    "At State tier, choose a check-in channel that’s hard to block locally."
  ],
  "If you use Strava or a fitness tracker: check your privacy controls and map visibility. Does a public route start or end at your home?": [
    "Check your fitness tracker’s privacy and map settings.",
    "Can someone see routes starting or ending at your home?"
  ],
  "Not a regular shopper? Temu’s policy says you can delete your account from the app’s Settings. Do that instead of keeping it “just in case.”": [
    "Rarely use Temu? Consider deleting your account in the app’s Settings."
  ],
  "Notice how precise the GPS is -- it's usually accurate to within a few meters. That's your home, your workplace, your gym, your therapist's office.": [
    "GPS may reveal your home or workplace within a few meters."
  ],
  "Know what Signal doesn't hide: that you use it, when you use it, and your IP address from Signal's servers if you're not on Tor.": [
    "Signal doesn’t hide that you use it or when.",
    "Without Tor, Signal’s servers can see your internet address."
  ],
  "Name the signs of a directed inspection: questions about specific people, a second agent, a separate counter, or a request to power on a device.": [
    "Name signs of a targeted inspection, like questions about specific people.",
    "Other signs include another agent, a separate counter or device requests."
  ],
  "Fire your trigger only if no one will notice (a one-tap shortcut, a missed call, a code phrase said to someone else in the room).": [
    "Use your trigger only if nobody will notice."
  ],
  "Journalist: fill in the bargain map before anyone speaks (what they want, what they can do if you refuse, what refusing costs you, your pre-commitments).": [
    "Before speaking, note their demands and possible responses to refusal.",
    "Add the cost of refusing and your prior commitments."
  ],
  "Refuse any 'just this once' request (over normal email, on the personal phone, without the lawyer in the room). The request itself is the alarm.": [
    "Refuse requests to bend your rules “just this once”."
  ],
  "Agree five things out loud: the fallback meet, a 'need to meet now' signal, an abort signal, the channel order, and what triggers a rebuild.": [
    "Agree aloud on a backup meeting place and an urgent meeting signal.",
    "Agree on a cancel signal and the order to try channels.",
    "Agree on when to rebuild."
  ],
  "In the Toyota app, open the Data Privacy Portal and find Insure Connect for your vehicle. Decline it if you don’t want it on.": [
    "In Toyota’s app, open Data Privacy Portal. Find your vehicle’s Insure Connect.",
    "Decline it if you don’t want it."
  ],
  "If your bank has a sign-in history or devices page, open it too. Many banks show trusted devices or alerts instead of a history.": [
    "Look for sign-in history or devices in your bank account.",
    "Some banks show trusted devices or alerts instead."
  ],
  "Pick exactly one signal method: a chalk mark near (not at) the drop, one short pre-set Signal text, or a schedule with no signal.": [
    "Choose one signal method or a fixed schedule without signals."
  ],
  "Use a container with no radio: a cash-bought USB stick never used on a personal machine, a microSD card, or paper in an envelope.": [
    "Choose a container without a radio, like paper in an envelope."
  ],
  "Make sure its recovery key is offline (or in another identity’s password manager), never in the iCloud or Microsoft account that controls the device.": [
    "Keep the recovery key offline or in another identity’s password manager.",
    "Avoid storing it in the account controlling the device."
  ],
  "Check your followers/following list. On a public account, this reveals who you know. Can someone identify your family, partner, or coworkers from the list?": [
    "Open your public friends list. Can a stranger spot your family?"
  ],
  "Print a sheet with each bureau's login name and any PIN, and store it with your backup codes (not on your phone or computer)": [
    "Write a private paper backup of each login and any PIN.",
    "Store it with your backup codes. Don’t photograph it."
  ],
  "PrivateEye: it now passes searches on to partner sites and has no removal form of its own (checked October 2026). Nothing to submit there": [
    "PrivateEye now redirects to other sites. It has no removal form."
  ],
  "They have up to 45 days to respond (extendable to 90). The report lists the categories they collect and who they share them with": [
    "Replies can take 45 days, sometimes 90.",
    "The report lists data categories and sharing partners."
  ],
  "BetterHelp customers: the FTC sent refunds automatically in 2024 and 2025. There was no claim form. (The FTC refund page has since been removed.)": [
    "The FTC sent BetterHelp refunds automatically in 2024 and 2025.",
    "There was no claim form."
  ],
  "Name what you will memorize for later: badge numbers, the time, the lane, what was asked, and what the agent did with the device.": [
    "Remember badge numbers and the inspection’s time and lane.",
    "Recall the questions and how agents handled your device."
  ],
  "Say: 'Do you have a warrant?' 'Please slide it under the door, or hold it up to the window so I can read it.'": [
    "Ask “Do you have a warrant?”",
    "“Please slide it under the door or show it through the window.”"
  ],
  "Agents may do a limited protective sweep, but an arrest warrant alone generally doesn't allow a general search of the home. Still don't consent.": [
    "An arrest warrant alone generally doesn’t allow a full home search.",
    "A limited protective sweep may be allowed. Don’t consent to a search."
  ],
  "Mid tier or above, or any sign of physical or institutional pressure? Activate your outside contact's trigger with the agreed activation phrase or signal.": [
    "Mid tier or higher, or under pressure? Use your agreed outside-contact signal."
  ],
  "Mid tier: a dedicated Signal account on your side, an agreed channel and schedule, and a written agreement on what goes over which channel.": [
    "Mid tier needs a separate Signal account and an agreed contact schedule.",
    "Write down which channels to use for each purpose."
  ],
  "Don't pick fallbacks that depend on infrastructure that may also be down (a hotel front desk, a mutual friend's phone, the city's power grid).": [
    "Choose backups that can still work in the same outage."
  ],
  "Apple: If you use Trusted Phone Numbers, make sure you also have trusted devices as alternatives (iPhone, iPad, or Mac signed into iCloud).": [
    "Using trusted phone numbers? Check you have a trusted Apple device too."
  ],
  "If you have a password manager on the device: either remove it entirely, or create a separate vault with only clean account credentials.": [
    "Remove the password manager or use a separate vault for travel accounts only."
  ],
  "Write the trigger that moves it up a tier: \"Mid normally; State if I receive a preservation letter or a source goes dark.\"": [
    "Write what would raise the risk level, like receiving a preservation letter."
  ],
  "Write a per-trip install list first: a browser, one or two messaging apps, and a notes app you'd be willing to hand over.": [
    "List the apps you need for this trip.",
    "Include only notes apps you’d be willing to hand over."
  ],
  "Check you have one or two people you trust to be your outside contact, not with you and reachable when you'd need them.": [
    "Choose a trusted person who could call for help.",
    "Pick a backup person if possible."
  ],
  "Pick one place for source notes: an offline encrypted notebook, an air-gapped notes file, or a paper notebook that lives in one drawer.": [
    "Pick one secure place for source notes, like an encrypted offline file."
  ],
  "Search your recent screenshots — any showing WiFi network names? An SSID can be looked up on WiGLE to find your physical location.": [
    "Open a screenshot you shared. Can you see your Wi-Fi name?"
  ],
  "If SSO: ensure the identity provider (Google, Okta) has a unique password and 2FA (you may have done this in The Master Keys)": [
    "Using single sign-on? Check that account’s password is unique and two-step sign-in works."
  ],
  "For each reel: what's in the background? House numbers, street signs, car license plates, school names, workplace logos — these are OSINT goldmines.": [
    "Check the background for house numbers, street signs and license plates.",
    "Look for school names, workplace logos or personal mail."
  ],
  "For each video: what's visible in the background? House numbers, street signs, car plates, school logos, mail with your name on it?": [
    "Check the background for house numbers, street signs and license plates.",
    "Look for school names, workplace logos or personal mail."
  ],
  "If having two phones is itself the risk where you're going (some authoritarian borders, prison visits, police stops), don't bring the second identity.": [
    "If carrying two phones creates risk, leave the second identity behind."
  ],
  "Tell the source to keep their identity out of the files: no identifying file names, no cover letter naming them or their workplace.": [
    "Ask the source to avoid identifying filenames or cover letters."
  ],
  "Say the seizure questions: \"Am I being detained? Will I receive a receipt for the device? When and where will it be returned?\"": [
    "Ask “Am I being detained?”",
    "“Will I receive a receipt for the device?”",
    "“When and where will it be returned?”"
  ],
  "US, as a non-citizen: expect a refusal to unlock to mean denial of entry, which in most cases you can't challenge in court.": [
    "Noncitizens refusing to unlock a device risk being denied US entry.",
    "Court challenges may be limited."
  ],
  "Any sign of tampering (new profiles, accounts or MDM, a firmware version mismatch, signs it was opened)? Destroy it or shelve it permanently.": [
    "Signs of tampering? Stop using the device. Set it aside permanently."
  ],
  "Open Accounts Center and look for the setting about activity from other businesses (Meta has renamed and changed this control over time)": [
    "Open Accounts Center. Find activity from other businesses. The name may vary."
  ],
  "In each pharmacy or prescription app, check the privacy settings for marketing or “personalized offers” and turn off what you don’t want": [
    "Check each pharmacy app’s privacy settings. Disable unwanted marketing offers."
  ],
  "If any line lands at State, stop and set up separate identities and the Lockdown device baseline before more work on it.": [
    "Any State-level risk? Pause this work.",
    "Set up separate identities and complete the Lockdown device checks first."
  ],
  "Under Security logs: if logging is off, turn it on. It only records sign-ins from now on, so nothing will show yet": [
    "Under Security logs, turn logging on if needed.",
    "Only future sign-ins will appear."
  ],
  "While you’re in Venmo’s privacy settings, note who can see your payments and your friends list. The privacy mission deals with it.": [
    "In Venmo privacy settings, check who sees payments and your friends list."
  ],
  "Request your Verisk report and look for Driving Data. Verisk’s driving-data exchange shut down in April 2024, so it shows past data": [
    "Request your Verisk report.",
    "When it arrives, check Driving Data. The exchange closed in April 2024."
  ],
  "For each device, check: does it have an app? What permissions does that app have? When did you last update its firmware?": [
    "Open one device’s app. Check permissions.",
    "Check when its software was last updated."
  ],
  "While you're in that list, look at which other apps have \"Allowed all the time.\" Weather apps are rarely the only ones": [
    "Check which other apps have location access all the time."
  ],
  "Mobile: On iPhone, use Firefox Focus or Safari (which has built-in fingerprinting protection). On Android, Firefox or Brave both have fingerprinting resistance.": [
    "For protection against fingerprinting on iPhone, try Firefox Focus or Safari.",
    "On Android, try Firefox or Brave."
  ],
  "Install Signal from your platform's official store, on the device tied to this identity (on Android you can verify the APK signature).": [
    "Download Signal from your phone’s app store.",
    "Open Signal. Tap your profile picture."
  ],
  "For group calls, skip every dial-in number: use Signal group calls, or Jitsi Meet with a strong room name and no dial-in.": [
    "Use Signal group calls or Jitsi Meet without dial-in numbers.",
    "For Jitsi, choose a hard-to-guess room name."
  ],
  "Pick a site that isn't a regular spot for either of you, and isn't on a transit line either of you takes.": [
    "Choose somewhere outside both people’s routines and usual travel routes."
  ],
  "Choose a drop only if the source's network is monitored or filtered, the material is air-gapped, or any meet is too risky.": [
    "Consider a drop only for monitored networks, isolated files or unsafe meetings."
  ],
  "Start a custody record when you open it: the time, a SHA-256 hash of every file, and the medium's make and model.": [
    "Record the opening time and storage device model.",
    "Record each file’s SHA-256 hash."
  ],
  "For each site, write the location, a reason for each person to be there, every camera, two approach paths and a fallback.": [
    "For each site, record the location and reasons to be there.",
    "Note cameras and two ways to approach.",
    "Add a backup location."
  ],
  "Log the receipt time, the medium, the path and where the sealed original is kept (never the source or the drop site).": [
    "Record receipt time and medium. Omit the source and drop location.",
    "Add the transfer path and the sealed original’s storage location."
  ],
  "Set cloud accounts to pull files only when you ask (trip files come home by an upload you choose, not by sync).": [
    "Turn off automatic cloud syncing. Transfer trip files only when you choose."
  ],
  "Untouched: copy notes off only by a removable drive that goes to a clean-up step, never by plugging into a home device.": [
    "Untouched device? Transfer notes using a removable drive destined for cleanup.",
    "Don’t connect the travel device to a home device."
  ],
  "Write down exactly what you saw, on paper: 'Login from unfamiliar location at time T from IP P, flagged by provider notification.'": [
    "Write the warning on paper. Include the time.",
    "Include the IP address if shown."
  ],
  "Ask your lawyer whether legal process caused it: a subpoena to a provider, an NSL (National Security Letter), or a foreign equivalent.": [
    "Ask your lawyer whether a legal demand caused this."
  ],
  "Set a contact who acts if you're silent past time T: notify counsel, post a pre-drafted statement, alert sources on backup channels.": [
    "Choose who acts if you miss check-in. Agree on a deadline.",
    "Plan how they’ll alert counsel and release a prepared statement.",
    "Agree how to warn sources on backup channels."
  ],
  "Look at your last 20 posts. What times were they posted? Do they reveal your timezone? Your work schedule? When you sleep?": [
    "Check when you published your last 20 posts.",
    "Could they reveal your time zone, work schedule or sleeping hours?"
  ],
  "Try it in a private/incognito window too. Notice that the fingerprint is nearly identical -- private browsing doesn't change your browser's configuration.": [
    "Optional: open the same test in a private tab.",
    "Run it again. Compare the results."
  ],
  "Score one more: will it break its own laws? Yes, no, or sometimes (many states will against one group and not another).": [
    "Would the adversary break its own laws? Choose yes, no or sometimes."
  ],
  "Tag each identity with the highest tier of any project it touches (by use, not intent: \"but I DM sources from it\").": [
    "Give each identity the highest risk level of any project using it."
  ],
  "Treat disappearing timers as tidying up (anyone with the open phone, a screen recording or an earlier backup still has the message).": [
    "Disappearing messages don’t erase screenshots, recordings or earlier backups."
  ],
  "Mid: your normal phone in a Faraday pouch (a signal-blocking bag), or fully powered off (not airplane mode) for the whole meet.": [
    "Mid tier means a signal-blocking bag or powering off throughout the meeting.",
    "Airplane mode isn’t enough."
  ],
  "If police approach you at or near the site, don't consent to a search of the container or yourself (see The Door).": [
    "If police approach, don’t consent to searches of yourself or the container."
  ],
  "Low: a routine trip across a press-friendly border, with no source material on the device (one device, cut down for the trip).": [
    "Low means a routine press-friendly crossing with one device and no source material."
  ],
  "Mid and State tier: the travel laptop and phone get their own SIMs and contact lists, and the home pair stays home.": [
    "Mid and State travel devices need separate SIMs and contact lists.",
    "Leave home devices behind."
  ],
  "If a device is taken and returned, plan to leave it off (don't power it on at the hotel \"just to check\").": [
    "If a device is taken and returned, keep it off."
  ],
  "US: courts have mostly treated a forced face or fingerprint unlock as less protected than a forced passcode, though this is contested.": [
    "US legal protections for face or fingerprint unlocks may differ from passcodes.",
    "This is contested."
  ],
  "Carry no paper that names sources or the people you're meeting: no source notebooks, no itineraries with names, no sensitive business cards.": [
    "Leave behind papers identifying sources or meeting contacts."
  ],
  "If you want a lab to study it, seal it in a Faraday bag, or a foil-wrapped bag in a closed box.": [
    "For lab examination, seal it in a signal-blocking bag."
  ],
  "Wear press credentials only if your role and the local law make them protective (they can also mark you as a target).": [
    "Wear press credentials only when your role and local law make that safer."
  ],
  "State tier: bring no phone tied to your real name (if a phone is essential, a clean burner with no logged-in accounts).": [
    "At State tier, avoid phones linked to your name.",
    "If essential, use an empty phone without signed-in accounts."
  ],
  "If you consented before you understood, revoke it calmly: 'I am revoking my consent to this search.' (Anything found before still counts.)": [
    "If needed, say “I am revoking my consent to this search.”",
    "This doesn’t undo earlier findings."
  ],
  "Tell minors: 'Stay where you are. Do not answer questions. It is okay to say \"I want to talk to my parent.\"'": [
    "Tell children “Stay where you are. Don’t answer questions.”",
    "“You can say I want to talk to my parent.”"
  ],
  "Give each member a project alias, used only inside the project, that never connects to their real identity in any project communication.": [
    "Give each member a project-only name unrelated to their real identity."
  ],
  "Say out loud: 'I will not speak in the first five minutes.' 'My first move under pressure is to listen without responding.'": [
    "Say “I will not speak in the first five minutes.”",
    "“My first move under pressure is to listen without responding.”"
  ],
  "Google your full name in quotes. Then try your name + city. Then your name + employer. What does a stranger find?": [
    "Search your full name in quotes.",
    "Search your name with your city, then with your employer.",
    "What can a stranger find?"
  ],
  "Write what to do if a caller can’t say it: “Hang up, call them back at a number you already have.”": [
    "Write “If they don’t know it, hang up.”",
    "Add “Call back using a number you already know.”"
  ],
  "Note: the block also stops you using your record online. To remove it, call SSA again and prove who you are": [
    "This block also stops you accessing your record online.",
    "To remove it, call Social Security again. Verify your identity."
  ],
  "Also: in Settings → Preferences, turn off biobanking so your physical saliva sample isn't kept. This is separate from data deletion.": [
    "Open Settings, then Preferences.",
    "Turn off biobanking to stop sample storage. Data deletion is separate."
  ],
  "Chase: sign in and review the privacy and marketing preferences in your profile settings to opt out of sharing for marketing": [
    "Sign in to Chase. Open your profile settings.",
    "Check privacy and marketing preferences. Opt out of marketing sharing."
  ],
  "Set it up with an authenticator app or a security key — save the recovery codes Proton gives you somewhere safe": [
    "Choose an authenticator app or security key.",
    "Save Proton’s recovery codes somewhere safe."
  ],
  "In the TikTok app, open Settings and privacy, then its security section (Security & permissions on recent versions), then Manage devices": [
    "In TikTok, open Settings and privacy, then Security & permissions.",
    "Tap Manage devices."
  ],
  "Open Activity Log — this is your master record, with your posts, comments and likes back to the year you joined": [
    "Open Activity Log to see your posts, comments and likes."
  ],
  "Use a name that is not obviously you -- initials, a common name, anything unremarkable. Do NOT use your real name.": [
    "Choose a name that doesn’t identify you. Avoid your real name."
  ],
  "Write the address down on paper and store it separately from your device -- not in a note on your phone": [
    "Write the address on paper. Keep it separate from your device."
  ],
  "Nuwber: the site didn’t answer when we checked (October 2026). If you find yourself there later, use its own removal link": [
    "If Nuwber lists you, use its own removal link."
  ],
  "ClustrMaps: the site didn’t answer when we checked (October 2026). If you find yourself there later, use its own opt-out link": [
    "If ClustrMaps lists you, use its own opt-out link."
  ],
  "Read Thomson Reuters CLEAR’s privacy page. Thomson Reuters may limit who can get records deleted; you can still submit a request": [
    "Check Thomson Reuters CLEAR’s privacy page. You can request deletion despite eligibility limits."
  ],
  "Note: TransUnion TLO is separate from your credit freeze -- opting out here does not affect your credit file or freeze": [
    "Opting out of TransUnion TLO doesn’t change your credit file or freeze."
  ],
  "EU/UK: in the Privacy Center, use the “right to object” form. Since May 27, 2025 an objection only covers future data": [
    "In the EU or UK, use the Privacy Center’s right-to-object form.",
    "Since May 27, 2025, this covers future data only."
  ],
  "Note: since March 2025, Echo devices send audio to the cloud. The old “Do Not Send Voice Recordings” option is gone": [
    "Since March 2025, Echo sends audio to the cloud. Local-only mode ended."
  ],
  "Find the physical mute button on your device and learn where it is -- press it when you have sensitive conversations": [
    "Find the physical mute button. Press it during sensitive conversations."
  ],
  "iPhone: on the same screen, turn off Precise Location. The app gets your general area, which is all a forecast needs": [
    "On iPhone, turn off Precise Location. A general area works for forecasts."
  ],
  "If you can't name the adversaries yet, mark the line Mid and look again within two weeks (never default to Low).": [
    "Unsure who poses a threat? Mark Mid. Check again within two weeks."
  ],
  "Ask what it costs that adversary to hit the wrong person or get caught (a low cost means sloppy and frequent).": [
    "What would a mistake or getting caught cost them?"
  ],
  "Create a Proton Mail or Tutanota account just for this work (for most reporters, Proton with a custom domain you own).": [
    "Create a dedicated Proton Mail or Tutanota account for this work."
  ],
  "Pick an alias service: SimpleLogin (now part of Proton), AnonAddy, Proton's built-in aliases, or Apple's Hide My Email for low-tier work.": [
    "Choose an email alias service, like SimpleLogin or AnonAddy."
  ],
  "Look for a second device that might be on, a Bluetooth tracker, or a work badge with an active RFID chip.": [
    "Check for extra devices, Bluetooth trackers or active electronic badges."
  ],
  "Make sure it has several exits in different directions, and a seat where you can watch the door for ten minutes.": [
    "Check for several exits and a seat with a view of the door."
  ],
  "Make sure both of you have a real reason to be there: a park bench, a library shelf, a numbered locker.": [
    "Check that both people have a real reason to be there."
  ],
  "Keep sensitive messages off roaming data until you reach trusted lodging (at Mid and State tier, roaming is for logistics only).": [
    "Keep sensitive messages off roaming data until you reach trusted lodging."
  ],
  "If it shows signs of an implant (battery drain, network traffic while offline, reboots by itself), keep it sealed and off.": [
    "Signs of tampering, such as unexplained restarts? Keep it sealed and off."
  ],
  "Write a trip debrief in a notebook kept only for trips: anything odd, faces seen more than once, strange network behavior.": [
    "In your travel notebook, record anything unusual, including repeated faces or network problems."
  ],
  "If the network blocks your VPN, switch to cellular, or to Tor with bridges where VPN blocking is the local norm.": [
    "VPN blocked? Switch to cellular or use Tor with bridges where appropriate."
  ],
  "If your phone goes missing, treat it as seized, and from a clean device end its sessions and change its passwords.": [
    "Missing phone? Treat it as seized. Use a clean device.",
    "End the missing phone’s sessions. Change its passwords."
  ],
  "If you doubt the agents are who they say, call the agency's published number to verify before you do anything else.": [
    "Unsure who the agents are? Verify using the agency’s published number first."
  ],
  "Write the runbook: the lawyer and editor to call, the accounts to rotate, and the sources to notify on which channels.": [
    "List the lawyer and editor to call.",
    "Note which accounts need changes and how to notify affected sources."
  ],
  "Make abort a clear change from normal, seen passively on the way (a missing light, a moved planter, a skipped check-in).": [
    "Choose a cancellation signal that’s an obvious change from normal."
  ],
  "X-Mode Social (later Outlogic): an FTC order bars it from selling sensitive location data, and its opt-out page no longer works": [
    "An FTC order bars Outlogic from selling sensitive location data.",
    "Its opt-out page no longer works."
  ],
  "Driver Feedback ended in April 2024. It sent driving data to Verisk, so the Verisk report shows anything shared before then.": [
    "Honda ended Driver Feedback in April 2024. Earlier sharing may appear in your Verisk report.",
    "Check your Honda app’s privacy settings for other sharing."
  ],
  "T-Mobile: Under Advertising and analytics turn off each toggle (such as \"Use my data to make ads more relevant to me\").": [
    "Under T-Mobile Advertising and analytics, turn off the options listed."
  ],
  "If a link can't be removed (like a payment app tying two identities), treat the two as merged and re-tier them.": [
    "If two names can’t be separated, treat them as one. Recheck the risk."
  ],
  "Mid: pay for its things through a separate trail (a prepaid card, or a business card not linked to your name).": [
    "At Mid tier, use a separate payment method unlinked to your name."
  ],
  "If an identity is publicly linked to another, don't repair it: retire it and build a fresh one (see Burn Protocol).": [
    "Identity publicly linked to another? Retire it. Create a new one."
  ],
  "Treat regular phone calls as fully observable: carriers keep who, when, how long and which cell tower for months to years.": [
    "Regular calls expose participants, timing, duration and approximate location to the carrier."
  ],
  "If Tor is blocked on the source's network, get bridges from the Tor Project's bridges page or the in-browser bridge request.": [
    "Tor blocked? Get bridges from the Tor Project or the browser’s bridge request."
  ],
  "If the layout could identify the source (a watermark, a printer fingerprint), publish a rescan or a transcription, not the original.": [
    "Could a document’s layout identify the source? Publish a rescan or transcript instead."
  ],
  "Wipe the travel laptop and phone, and reinstall the system from a verified image (a reset in place is not enough).": [
    "Stop before erasing anything. Check your backups with a trusted technician.",
    "Only reset the dedicated travel devices with help."
  ],
  "Leave at home: source notes, other contact lists, your work laptop, and your daily phone if you have a field phone.": [
    "Leave source notes, extra contact lists and your work laptop at home.",
    "Have a field phone? Leave your daily phone home too."
  ],
  "Multi-day operation: a daily check-in by a set time. Single high-risk day: an 'I am in' / 'I am out' pair.": [
    "Several days? Check in daily at an agreed time.",
    "One high-risk day? Check in at the start and end."
  ],
  "No trustworthy contact? Don't set up the trigger with an unreliable one. Put the effort into compartmentation and an empty device.": [
    "No trustworthy contact? Avoid relying on someone unreliable.",
    "Focus on keeping identities separate and carrying an empty device."
  ],
  "Do the same for any 'anonymous' usernames you use. Does the same name appear on platforms tied to your real identity?": [
    "Search your anonymous usernames. Are they also linked to your real identity?"
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for Facebook": [
    "Open the security report where you save passwords.",
    "Search for Facebook."
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for your bank": [
    "Open the security report where you save passwords.",
    "Search for your bank."
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for your card issuer": [
    "Open the security report where you save passwords.",
    "Search for your card issuer."
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for PayPal": [
    "Open the security report where you save passwords.",
    "Search for PayPal."
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for Venmo": [
    "Open the security report where you save passwords.",
    "Search for Venmo."
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for Cash App": [
    "In your password report, search for Cash App. It normally uses sign-in codes."
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for your exchange": [
    "Open the security report where you save passwords.",
    "Search for your exchange."
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for your brokerage": [
    "Open the security report where you save passwords.",
    "Search for your brokerage."
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for your insurer or patient portal": [
    "Open the security report where you save passwords.",
    "Search for your insurer or patient portal."
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for Instagram": [
    "Open the security report where you save passwords.",
    "Search for Instagram."
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for X or Twitter": [
    "Open the security report where you save passwords.",
    "Search for X or Twitter."
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for LinkedIn": [
    "Open the security report where you save passwords.",
    "Search for LinkedIn."
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for Discord": [
    "Open the security report where you save passwords.",
    "Search for Discord."
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for Reddit": [
    "Open the security report where you save passwords.",
    "Search for Reddit."
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for Dropbox": [
    "Open the security report where you save passwords.",
    "Search for Dropbox."
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for Amazon": [
    "Open the security report where you save passwords.",
    "Search for Amazon."
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for eBay": [
    "Open the security report where you save passwords.",
    "Search for eBay."
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for Uber": [
    "Open the security report where you save passwords.",
    "Search for Uber."
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for Temu": [
    "Open the security report where you save passwords.",
    "Search for Temu."
  ],
  "Open the security report where your passwords are saved (your phone, browser or password manager) and search for Shein": [
    "Open the security report where you save passwords.",
    "Search for Shein."
  ],
  "Natural Cycles: it says it never sells or shares cycle or health data. It does share identifiers (device, IP, hashed email) with ad platforms. Check Settings → Privacy for tracking toggles": [
    "Natural Cycles says it doesn’t share health data. Advertisers can still receive identifiers.",
    "Open Settings, then Privacy.",
    "Check the tracking switches."
  ]
};
