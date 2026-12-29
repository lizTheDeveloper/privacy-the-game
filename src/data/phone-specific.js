// Touch instructions and safety checks for steps whose original wording assumes other equipment.
export const PHONE_SPECIFIC = {
  "Open Discord User Settings (the cogwheel at the bottom left) → Content & Social": [
    "In Discord, tap your profile picture, then the gear.",
    "Open Content & Social."
  ],
  "Review \"Authorized Apps\" one more time -- some apps have permission to read your messages": [
    "Check which Authorized Apps can read your messages."
  ],
  "Under \"Privacy\" → disable \"Personalization based on general location\" and \"Personalization based on activity\"": [
    "Under Privacy, turn off personalization based on general location.",
    "Turn off personalization based on activity too."
  ],
  "Open Telegram on your phone or desktop": [
    "Open Telegram on your phone."
  ],
  "Check if your workspace uses SSO or direct password login (look at how you sign in)": [
    "Do you sign in through another account, like Google, or with a Slack password?"
  ],
  "Or go to your-workspace.slack.com/apps/manage": [
    "Or add /apps/manage after your workspace’s slack.com address.",
    "If controls are missing, ask your workspace owner for help."
  ],
  "Pay special attention to apps with \"Read messages\" permissions": [
    "Check which apps can read messages."
  ],
  "Click each one → \"Remove Access\" on anything you don't actively use": [
    "Tap an unused app. Choose Remove Access."
  ],
  "Review web browsers, devices and linked apps.": [
    "Check signed-in browsers and devices.",
    "Check linked apps too."
  ],
  "Review every shared folder -- click each one to see who has access": [
    "Tap a shared folder. Check who has access.",
    "Repeat for each shared folder."
  ],
  "Review 'Connected apps\" and remove any you don't use": [
    "Check Connected apps. Remove unused ones."
  ],
  "Under \"Two-factor authentication\" → enable with authenticator app if not already on": [
    "If needed, turn on two-factor authentication. Choose an authenticator app.",
    "On one phone, look for a setup key. Keep it private.",
    "Add GitHub to your authenticator. Enter its code on GitHub."
  ],
  "For any exposed secret: rotate it immediately at the source (AWS console, Stripe dashboard, etc.)": [
    "Replace exposed keys or passwords immediately through the service that issued them.",
    "Make sure the old ones no longer work."
  ],
  "In Your Account, check your saved addresses and Your Payments. Any address or card you don’t know?": [
    "In Your Account, check saved addresses.",
    "Open Your Payments. Check saved cards."
  ],
  "The goal isn't to protect Netflix -- it's to make sure Netflix's password doesn't unlock something that matters": [
    "A stolen streaming password shouldn’t unlock your other accounts."
  ],
  "In eBay’s Sign in and security settings, review any devices or activity it lists, and anything you don’t recognize.": [
    "Open eBay’s Sign in and security settings.",
    "Check for unfamiliar devices or activity."
  ],
  "Look through your trips. Any you didn’t take?": [
    "Check for rides you didn’t take."
  ],
  "Open Wallet. Any payment method you don’t know?": [
    "Open Wallet. Check for unfamiliar payment methods."
  ],
  "Review \"Data sharing\" and \"Advertising preferences\" -- limit what you can": [
    "Limit sharing under Data sharing.",
    "Check Advertising preferences. Turn off unwanted options."
  ],
  "Count your posts (it's in your profile header). This tells you how big the job is.": [
    "Find your post count at the top of your profile."
  ],
  "Check 'Photos of you' from this period — Profile > tagged photos. Untag anything you're not comfortable with.": [
    "Open your profile. Tap tagged photos.",
    "Check that year’s photos. Remove unwanted tags."
  ],
  "Now check Reels specifically: Profile > Reels tab. Sort by views — the high-view ones reached strangers.": [
    "Open your profile. Tap Reels.",
    "Look closely at reels with lots of views."
  ],
  "Check which apps still have access: Settings > Apps and websites.": [
    "In Settings, open Apps and websites. Check which apps have access."
  ],
  "Check which apps still have access: Revoke old ones now while you're here.": [
    "Remove access for apps you no longer use."
  ],
  "While it processes: try searching 'from:yourhandle' to browse your old tweets.": [
    "In X search, type from: followed by your username without @."
  ],
  "Search your tweets from one year: 'from:yourhandle since:YYYY-01-01 until:YYYY-12-31'": [
    "For 2020, search from:yourname since:2020-01-01 until:2021-01-01.",
    "Replace yourname with your username. Adjust both years to match your review."
  ],
  "Check quote tweets and replies — these have more context collapse risk than regular tweets.": [
    "Check quoted posts and replies. Could someone misunderstand them today?"
  ],
  "Decide your cutoff: do you want to keep tweets from the last year? Two years? All time?": [
    "Choose how far back you want to keep posts."
  ],
  "If a bulk-delete tool still works with X, consider one for tweets before your cutoff date; otherwise delete by hand.": [
    "Remove older posts individually, or use a trusted bulk tool if available.",
    "Check the dates before confirming deletion."
  ],
  "Review your media tab (Profile > Media) for photos and videos you've shared.": [
    "Open your profile. Tap Media.",
    "Look for photos or videos you no longer want public."
  ],
  "Download your data for a full record": [
    "Request a copy of your TikTok data.",
    "Save the download somewhere private."
  ],
  "Settings > Visibility: who can see your email, phone, connections list?": [
    "Open Settings, then Visibility.",
    "Check who sees your contact information and connections."
  ],
  "In the Temu app or on its website, open Your orders and look through them.": [
    "In Temu, tap Your orders. Check for unfamiliar purchases."
  ],
  "Open Your payment methods and remove any card you don’t want stored. Checkout takes ten more seconds without it.": [
    "Open Your payment methods. Remove cards you don’t want saved."
  ],
  "In the Shein app or on its website, open My Orders and look through them.": [
    "In Shein, tap My Orders. Check for unfamiliar purchases."
  ],
  "Click “Do Not Sell or Share My Personal Information” (it may say “Manage Cookies”).": [
    "Tap Do Not Sell or Share My Personal Information. It may say Manage Cookies."
  ],
  "Open Shein’s Privacy Center while signed in, and request a copy of your data. Seeing the list is the point.": [
    "Signed in? Open Shein’s Privacy Center. Request a copy of your data."
  ],
  "For any account where SMS is the ONLY 2FA option: add an authenticator app first": [
    "Only text codes available? Keep them until another sign-in method works.",
    "If offered, add an authenticator app first."
  ],
  "Confirm it works": [
    "Test your new sign-in method while you’re still signed in elsewhere."
  ],
  "Remove the phone number.": [
    "Remove text sign-in only after the new method works. Keep needed recovery numbers."
  ],
  "Encryption: Modern iPhones and Androids encrypt by default when you have a lock screen. Confirm yours is on: iPhone -- if you have a passcode, it's encrypted.": [
    "A passcode protects data on modern iPhones and most Android phones.",
    "Check that your screen lock is on."
  ],
  "iPhone: Same screen → Camera, Microphone, Contacts, Photos.": [
    "On iPhone, go back to Privacy & Security.",
    "Check Camera and Microphone access.",
    "Check Contacts and Photos access."
  ],
  "iPhone: Revoke access from any app that doesn't need it for core functionality. A shopping app doesn't need your microphone.": [
    "On iPhone, turn off permissions each app doesn’t need."
  ],
  "Find the most recent security-related email (password change confirmation, login alert, anything from a company about your account).": [
    "Find a recent account warning or password change email."
  ],
  "Look at the FULL sender address -- not the display name, the actual email address.": [
    "Look for the sender’s full email address."
  ],
  "Click the sender name to expand it if needed.": [
    "If it’s hidden, tap the sender’s name."
  ],
  "Hover over any link in the email WITHOUT clicking.": [
    "Don’t tap the link. If safe, press and hold it for a menu."
  ],
  "Read the URL that appears in the tooltip or bottom-left of your browser.": [
    "Read the address in the menu. Avoid opening previews or links."
  ],
  "Does the domain match?": [
    "Does the website name match the company’s real address?"
  ],
  "On mobile, long-press the link instead.": [
    "Dismiss the menu without opening the link."
  ],
  "Memorize this rule: if the domain doesn't match, don't click.": [
    "A mismatch is a warning. Even matching links can be unsafe."
  ],
  "Memorize this rule: Go to the company's website directly by typing the URL yourself.": [
    "Open the company’s app or type its known address yourself."
  ],
  "Verify GPC is working": [
    "Check whether your browser sends Global Privacy Control."
  ],
  "Bookmark VirusTotal -- paste suspicious URLs here instead of clicking them": [
    "Bookmark VirusTotal for checking public web addresses.",
    "Never submit personal links, sign-in links or password resets."
  ],
  "Bookmark Google Safe Browsing checker -- paste a web address there to see if Google lists the site as unsafe": [
    "Bookmark Google Safe Browsing. Check public addresses only."
  ],
  "Turn on Simple mode with the button on this card.": [
    "Simple mode is on."
  ],
  "Look at the screen with Grandma: one step at a time, and one big button.": [
    "Show Grandma how to follow one step at a time."
  ],
  "Tap “Read it to me” at the top: Scout reads each step out loud.": [
    "If Read is off, tap Read to hear Scout."
  ],
  "Tap the address bar at the top of the browser.": [
    "Tap the browser’s address bar."
  ],
  "Type play.multiversegames.ai/reclaim-city in the bar.": [
    "Type play.multiversegames.ai/reclaim-city. Tap Go."
  ],
  "Tap “Simple mode”.": [
    "Choose Simple mode on Grandma’s phone."
  ],
  "Test it: sign out of ONE account": [
    "First confirm you have a backup way to sign in.",
    "Test just one account. Keep another session signed in if possible."
  ],
  "Test it: Recover it using \"Forgot password\" with the clean email.": [
    "For accounts with recovery email, use Forgot password. Choose the new address."
  ],
  "Test it: Change the password back.": [
    "If you reset your password, save the new unique password securely."
  ],
  "Delete them (and empty the Recently Deleted folder).": [
    "Keep a safe backup first. Delete only those screenshots from the travel phone.",
    "If safe, remove those screenshots from Recently Deleted too."
  ],
  "Delete them.": [
    "Check for synced copies. Don’t erase your only backup.",
    "Delete the sensitive notes from the travel phone when safe."
  ],
  "Click \"Place a freeze\" -- you'll need to create an Equifax account if you don't have one": [
    "Tap Place a freeze. Create an Equifax account if needed."
  ],
  "Enter your name, SSN, date of birth, and address to verify your identity": [
    "Only on Equifax’s official form, enter your name and Social Security number.",
    "Enter your birth date and address."
  ],
  "Click \"Add a Security Freeze\" -- you don't need any paid product for the freeze": [
    "Tap Add a Security Freeze. You don’t need a paid plan."
  ],
  "Verify your identity with your SSN and personal details": [
    "Verify your identity only on TransUnion’s official form."
  ],
  "Fill out the freeze form -- same process as the big three (SSN, address, DOB)": [
    "Use Innovis’s official freeze form. Enter your Social Security number there if required.",
    "Provide your address and birth date if asked."
  ],
  "Gather your freeze logins and any PINs: Equifax, Experian, TransUnion, Innovis, ChexSystems": [
    "Gather Equifax and Experian logins, including any PINs.",
    "Gather your TransUnion login and PIN.",
    "Add Innovis and ChexSystems details."
  ],
  "Test: can you find each bureau's login (and PIN, if any) from both your password manager and the printed sheet?": [
    "Can you find each login and PIN in your password manager and on paper?"
  ],
  "Note what's visible: your address, phone number, age, relatives, past addresses": [
    "Note any visible address or phone number.",
    "Check for age, relatives and old addresses."
  ],
  "Spokeo: search your name on spokeo.com and copy the web address of the page about you": [
    "Search for your name on Spokeo. Open your listing.",
    "Copy your listing’s web address."
  ],
  "Spokeo: on the opt-out page, paste that web address with your email and tap “Opt Out”": [
    "Paste that address into Spokeo’s opt-out form. Enter your email.",
    "Tap Opt Out."
  ],
  "USPhonebook: on the opt-out page, find your listing and submit the opt-out": [
    "On USPhonebook’s opt-out page, find your listing. Request removal."
  ],
  "ThatsThem: on the opt-out page, find your listing and submit the opt-out": [
    "On ThatsThem’s opt-out page, find your listing. Request removal."
  ],
  "MyLife: use its privacy request form to ask for removal of your listing and \"reputation score\"": [
    "Ask MyLife to remove your listing and reputation score through its privacy form."
  ],
  "California residents only: submit one DROP request to the data brokers registered in California": [
    "California residents can use DROP to reach registered brokers with one request."
  ],
  "AdvancedPeopleSearch: its domain is parked now, so there’s nothing left to remove there": [
    "AdvancedPeopleSearch has no active site. Nothing to submit here."
  ],
  "PeopleWhiz (covers all Peoplewiz* mirrors): use the opt-out link on its site": [
    "Use PeopleWhiz’s opt-out link. It covers its mirror sites."
  ],
  "RocketReach: use its profile removal option (it may ask you to create an account first)": [
    "Use RocketReach’s profile removal option. You may need an account first."
  ],
  "FindPeopleSearch: its domain is parked now (checked October 2026), so there’s nothing left to remove there": [
    "FindPeopleSearch has no active site. Nothing to submit here."
  ],
  "Select \"Consumer Opt Out\" and fill in your personal information": [
    "Choose Consumer Opt Out. Enter personal details only on the official form."
  ],
  "Fill in the privacy request, even if you’re not sure it applies to you": [
    "Complete CLEAR’s privacy request. Only provide details needed for the request."
  ],
  "Verisk / ISO ClaimSearch (insurance claims): find the consumer privacy request on Verisk’s privacy page": [
    "For insurance claims, find Verisk’s consumer request on its privacy page."
  ],
  "Merlin Information Services (utility connection records): its site didn’t answer when we checked (October 2026)": [
    "Merlin’s utility records site was unavailable. Leave this one for later."
  ],
  "Meta: Go to Ad Preferences → Ad Settings, limit data use for ads": [
    "In Meta, open Ad Preferences, then Ad Settings.",
    "Limit how Meta uses data for ads."
  ],
  "Oracle Data Cloud / BlueKai: Oracle shut down its advertising business in 2024, so there’s no opt-out left to file": [
    "Oracle closed its advertising business in 2024. No request is needed."
  ],
  "Count how many apps have \"Always\" access vs \"While Using\" vs \"Never\"": [
    "Count apps with location access all the time.",
    "Count those allowed only while in use. Leave out denied apps."
  ],
  "Set most to \"While Using\" or \"Never\"": [
    "Choose While Using or Never. On Android, choose Don’t allow to deny access."
  ],
  "Only maps and ride-sharing should be \"While Using.\" Nothing should be \"Always\" unless you have a specific reason": [
    "Reserve background access for apps that truly need it.",
    "Maps and ride apps often work with access only while open."
  ],
  "Deny location entirely to games, calculators, flashlights, shopping apps, and social media": [
    "Deny access to apps that don’t need location, one at a time."
  ],
  "Submit through California DROP (covers Gravy Analytics, registered as Unacast, and its Venntel unit, and hundreds more)": [
    "California residents can use DROP for registered brokers, including Unacast."
  ],
  "Generate a GDPR erasure request if applicable (EU/UK)": [
    "In the EU or UK, prepare a data deletion request if eligible.",
    "Send it to the company’s privacy contact."
  ],
  "If any broker ignores your request: file an FTC complaint": [
    "In the US, report ignored requests to the FTC when applicable."
  ],
  "Also file with the California Privacy Protection Agency (CPPA)": [
    "If California rules apply, you can also contact its Privacy Protection Agency."
  ],
  "Banks, employers (I-9 verification), landlords (rental applications)": [
    "Think about banks and employers.",
    "Did any landlord copy your ID?"
  ],
  "Car rental, rideshare/gig platforms (Uber, Lyft), crypto exchanges (Coinbase, Kraken)": [
    "Consider car rentals and rideshare apps.",
    "Include any cryptocurrency exchanges."
  ],
  "Dating apps with verification, social media verification, age verification services": [
    "Consider dating and social apps.",
    "Include age verification services."
  ],
  "Online notary, telehealth, insurance, hotels, background check companies (Checkr, HireRight)": [
    "Consider online notaries and health services.",
    "Include insurance companies and hotels.",
    "Remember background checks too."
  ],
  "ID verification services themselves: ID.me, Jumio, Onfido -- and government portals that use them": [
    "Include verification providers like ID.me, Jumio or Onfido.",
    "Check which government services used them."
  ],
  "Click \"Get an IP PIN\" and verify your identity (through ID.me: your SSN or ITIN and a photo ID)": [
    "On IRS.gov, tap Get an IP PIN.",
    "If sent to ID.me, verify your identity there using your tax number and photo ID."
  ],
  "Create an account if you don't have one, with a unique password and two-factor": [
    "No account? Create one using a unique password.",
    "Turn on two-step sign-in."
  ],
  "If your SSN has been compromised: call SSA at 1-800-772-1213 (TTY 1-800-325-0778) and ask to Block Electronic Access": [
    "Exposed Social Security number? Blocking online access blocks you too.",
    "To request a block, call Social Security at 1-800-772-1213 or TTY 1-800-325-0778.",
    "Ask to Block Electronic Access."
  ],
  "Pull reports from Equifax, Experian, and TransUnion": [
    "Request your Equifax and Experian reports.",
    "Request your TransUnion report too."
  ],
  "Open Vehicle Privacy Report and enter your VIN (on your registration or the driver-side door jamb)": [
    "Find your vehicle number, called a VIN, on your registration or driver’s door frame.",
    "Open Vehicle Privacy Report. Enter your VIN."
  ],
  "Read the Vehicle Privacy Label: what this vehicle collects, shares and sells": [
    "Check what the Vehicle Privacy Label says the car collects.",
    "Look for what it shares or sells."
  ],
  "Choose the request to see your data (the brand’s privacy request form names it)": [
    "Choose the option to see your data."
  ],
  "Request your LexisNexis Consumer Disclosure Report. Its telematics section shows driving data insurers received": [
    "Request your LexisNexis Consumer Disclosure Report.",
    "When it arrives, check Telematics for driving data sent to insurers."
  ],
  "Choose the opt-out of selling or sharing your data (the brand’s privacy request form names it)": [
    "Choose “Do Not Sell or Share” or the matching option."
  ],
  "Choose the request to delete your personal information (the brand’s privacy request form names it)": [
    "Choose the option to delete your personal information."
  ],
  "Enter your VIN and verify your identity": [
    "Enter your vehicle identification number (VIN) on the official form. Verify your identity."
  ],
  "Submit the request — save your confirmation number": [
    "Submit the request. Save the confirmation number."
  ],
  "Turn off any data-sharing setting you don’t want, and confirm the change is saved": [
    "Turn off unwanted sharing. Check that it stays off."
  ],
  "Verify your identity with VIN or account credentials": [
    "On the official form, verify your identity with your vehicle identification number (VIN) or account."
  ],
  "Submit the deletion request and save confirmation": [
    "Ready to lose that data? Submit your deletion request. Save confirmation."
  ],
  "Verify your identity with your VIN or account email, and submit": [
    "Verify with your vehicle identification number (VIN) or account email. Submit the request."
  ],
  "In the Kia Access app, open Driving Score. It’s opt-in and feeds the LexisNexis Telematics Exchange. Check whether it’s on.": [
    "In Kia Access, open Driving Score. Check if it’s on.",
    "This optional service sends driving information to LexisNexis."
  ],
  "Open the Kia app on your phone": [
    "Open Kia Access on your phone."
  ],
  "Open the Subaru app on your phone": [
    "Open MySubaru on your phone."
  ],
  "Open the Volkswagen app on your phone": [
    "Open myVW on your phone."
  ],
  "Review what driving data they have on file": [
    "When the report arrives, check for driving data."
  ],
  "Submit an opt-out or deletion request": [
    "Request an opt-out. Only choose deletion if you want the data erased."
  ],
  "Review what data they hold": [
    "When your report arrives, check for driving data."
  ],
  "File an opt-out or deletion request": [
    "Look for an opt-out. Only request deletion if you want the data erased."
  ],
  "US: there’s no opt-out. Check which of your Facebook and Instagram posts are Public, because those are what Meta trains on.": [
    "US: There’s no general opt-out. Meta can train on public posts.",
    "Check which Facebook posts are Public.",
    "Check which Instagram posts are public."
  ],
  "Facebook: in your post settings, change who sees future posts to “Friends”": [
    "In Facebook settings, open Posts.",
    "For future posts, choose Friends."
  ],
  "Check Google Account > Data & privacy for broader AI settings": [
    "Open your Google Account. Tap Data & privacy.",
    "Check for other AI settings."
  ],
  "Click \"Delete activity\" to clear conversation history": [
    "To erase your chats, tap “Delete activity”."
  ],
  "Select \"All time\" and confirm deletion": [
    "Ready to erase all past chats? Choose “All time” and confirm."
  ],
  "Open ChatGPT and go to Settings (your profile menu)": [
    "Open ChatGPT.",
    "Tap your profile. Choose Settings."
  ],
  "Click \"Data controls\"": [
    "Tap Data controls."
  ],
  "Clear Copilot conversation history": [
    "Ready to erase your Copilot chats? Clear Copilot history."
  ],
  "Check Bing/Edge settings for AI data sharing toggles": [
    "In Bing or Edge settings, check AI data sharing."
  ],
  "Check Creative Cloud app settings for local analysis toggles": [
    "If your Creative Cloud app offers analysis settings, check them too."
  ],
  "Check whether Help improve Alexa → Use of voice recordings is on": [
    "Open Help improve Alexa. Check “Use of voice recordings”."
  ],
  "Back in Review Voice History, delete the recordings already saved": [
    "In Review Voice History, delete old recordings if you’re ready."
  ],
  "Scroll to \"Data sharing and personalization\" and select \"Grok & Third-party Collaborators\"": [
    "Find “Data sharing and personalization”. Tap “Grok & Third-party Collaborators”."
  ],
  "Under Grok Personalization, uncheck \"Allow X to personalize your experience with Grok\" if you don't want that either": [
    "Optional: In Grok Personalization, turn off “Allow X to personalize your experience with Grok”."
  ],
  "Disable all personalization toggles": [
    "Turn off personalization options individually. This doesn’t prevent all AI training."
  ],
  "Review your post history for sensitive content that's now AI training data": [
    "Check your past posts for private details."
  ],
  "Consider editing or deleting posts you don't want in training sets": [
    "Edit or delete a sensitive post if you want. Past training cannot be undone here."
  ],
  "Delete or disable apps you never use -- they still collect data in the background": [
    "Remove unused TV apps one at a time. Some still collect data."
  ],
  "Check which apps have microphone or camera permissions and revoke any you don't need": [
    "Check one TV app’s camera and microphone access.",
    "Turn off permissions it doesn’t need."
  ],
  "If your TV has a camera (some Samsung and LG models), cover it with tape or disable it in settings": [
    "If your TV has a camera, cover it or turn it off."
  ],
  "Disable 'personalized ads' or 'ad tracking' -- usually in Settings > Privacy or Ads": [
    "In TV settings, open Privacy or Ads.",
    "Turn off personalized ads or ad tracking."
  ],
  "Google: Go to myactivity.google.com > Filter by 'Voice & Audio'": [
    "Open myactivity.google.com. Filter by Voice & Audio."
  ],
  "Google: Delete all voice recordings": [
    "Ready to erase those voice recordings? Delete the filtered results."
  ],
  "HomePod: in the Home app’s HomePod settings, turn off sharing audio to improve Siri": [
    "Open Home. Select your HomePod.",
    "In its settings, turn off sharing audio to improve Siri."
  ],
  "Ring: in the Ring app’s Control Center, review shared users and remove anyone who shouldn’t have access": [
    "Open Ring. Choose Control Center.",
    "Check Shared Users. Remove anyone who shouldn’t have access."
  ],
  "Wyze: in the Wyze app’s account settings, review sharing and remove old shared users": [
    "Open Wyze. Choose Account.",
    "Check sharing. Remove anyone who no longer needs access."
  ],
  "Find the public safety section (Community Requests). There you can turn off the emails Ring sends about police requests": [
    "Find Community Requests. Turn off request emails if you want."
  ],
  "Know the rule that matters more: sharing is your choice. Each request asks you, and you can decline it": [
    "You decide whether to share video. You can decline requests even with emails on."
  ],
  "Also review the devices and services listed in Control Center, and remove any you don’t recognize": [
    "In Control Center, check devices and services.",
    "Remove unfamiliar connections after confirming they aren’t yours."
  ],
  "Ring: in each camera’s video settings, set the storage time to the shortest period you’re comfortable with": [
    "In Ring, choose a camera. Open its video settings.",
    "Choose the shortest storage time you’re comfortable with."
  ],
  "Delete old cloud recordings you no longer need": [
    "Delete old online recordings only if you no longer need them."
  ],
  "Check your Wi-Fi router's connected devices list (usually at 192.168.1.1 or in your router app)": [
    "Open your router app. Find Connected Devices.",
    "No app? Use the router address on its label while on home Wi-Fi."
  ],
  "Write down every smart device you find -- many people discover devices they forgot about": [
    "List the smart devices you find, one at a time."
  ],
  "Robot vacuum: in its app’s privacy settings, review map sharing": [
    "Robot vacuum: open its app’s privacy settings. Check map sharing."
  ],
  "Baby monitors: Check if the feed is accessible via a web URL (some cheap monitors broadcast unencrypted)": [
    "Baby monitor: check if a web link opens its feed. Some links aren’t secure."
  ],
  "iRobot/Roomba: in the iRobot app’s privacy settings, turn off map and usage data sharing": [
    "In iRobot, open privacy settings.",
    "Turn off map sharing and usage sharing."
  ],
  "Roborock: in the app’s privacy settings, opt out of the user experience improvement program": [
    "In Roborock, open privacy settings. Leave the user experience improvement program."
  ],
  "Smart plugs/switches: check each app for usage analytics sharing and disable": [
    "Smart plugs or switches: check usage sharing in their app. Turn off unwanted sharing."
  ],
  "Update firmware on all connected appliances -- old firmware has known vulnerabilities": [
    "Update one appliance at a time. Older software can have security flaws."
  ],
  "Open your router's admin panel (usually http://192.168.1.1 or http://192.168.0.1 -- check the sticker on your router)": [
    "Connect to your home Wi-Fi. Check the router label for its settings address.",
    "Open that address in your phone browser, or use the router’s app."
  ],
  "Change the admin password from the default to something strong and unique": [
    "Replace the default router admin password with a strong, unique one. Save it securely."
  ],
  "Disable WPS (Wi-Fi Protected Setup) -- it has a known brute-force vulnerability": [
    "Turn off WPS (Wi-Fi Protected Setup). Its PIN can be guessed."
  ],
  "Disable UPnP (Universal Plug and Play) -- it lets devices open network ports without your permission": [
    "Turn off UPnP. It can let devices open network ports without your permission."
  ],
  "Check for firmware updates and install them -- router vulnerabilities are actively exploited": [
    "Check for router software updates. Install available updates."
  ],
  "Change your Wi-Fi password if it's the default one printed on the router": [
    "Still using the printed Wi-Fi password? Set a unique one. Your devices will need it to reconnect."
  ],
  "Open your router's admin panel": [
    "On home Wi-Fi, open your router’s app or its settings page."
  ],
  "Enable it with a different name (SSID) and password than your main network -- e.g., 'HomeNet-IoT'": [
    "Turn on the guest network. Give it a different name.",
    "Set a different password from your main Wi-Fi."
  ],
  "Enable 'AP Isolation' or 'Client Isolation' if available -- this prevents devices on the guest network from seeing each other": [
    "If available, turn on AP Isolation or Client Isolation. This separates guest devices."
  ],
  "Reconnect all smart devices (TVs, speakers, cameras, vacuums, thermostats) to the IoT network": [
    "Connect one smart device at a time to guest Wi-Fi."
  ],
  "iPhone: Choose \"While Using the App\" (or \"Never\" if you'll type in a city instead). Never leave it on \"Always\"": [
    "iPhone: choose While Using the App or Never for manual forecasts. Avoid Always."
  ],
  "In your weather app, add your town by name or ZIP code (usually a + or search button)": [
    "In your weather app, tap Search or +. Enter your town or ZIP code."
  ],
  "Another carrier: call customer service and ask for an account PIN and port-out protection by name.": [
    "Other carrier: call the official number. Ask for an account PIN.",
    "Ask for a port-out lock to prevent number transfers."
  ],
  "Garmin: open Garmin Connect settings → Profile & Privacy": [
    "Open Garmin Connect settings. Choose Profile & Privacy."
  ],
  "Fitbit: download your data first (Fitbit accounts are now Google accounts, so it comes from Google Takeout)": [
    "Fitbit: open Google Takeout. Select Fitbit data only.",
    "Create an export. Download it when ready."
  ],
  "Check for connected apps like Strava, MyFitnessPal, insurance apps -- revoke access from any you do not actively use": [
    "Check connected fitness and insurance apps. Remove access from unused apps."
  ],
  "Fitbit: Fitbit accounts are now Google accounts. Download your data from Google Takeout": [
    "For Fitbit, open Google Takeout. Choose Fitbit data only.",
    "Create your export. Download it when ready."
  ],
  "Flo: in the app’s privacy settings, look for Anonymous Mode and review data processing settings.": [
    "In Flo, open privacy settings. Find Anonymous Mode.",
    "Review data processing choices."
  ],
  "Clue: Review their privacy policy -- they are GDPR-bound and have committed to never selling data": [
    "Read Clue’s privacy policy. Clue says it won’t sell your data."
  ],
  "For each one, search “<app> FTC” and “<app> data breach”": [
    "Search for one app’s name plus “FTC”.",
    "Search for that name plus “data breach”."
  ],
  "Delete the account for any you’ve stopped using": [
    "For unused apps, save needed records before deleting any account."
  ],
  "MyFitnessPal: use the delete-account option in your account settings. Do not just uninstall the app.": [
    "MyFitnessPal: save records you need.",
    "If ready, choose Delete Account in settings. Uninstalling alone won’t erase the account."
  ],
  "Check haveibeenpwned.com to see if your email was in the MyFitnessPal breach or other health app breaches": [
    "Enter only your email at haveibeenpwned.com. Tap Check.",
    "Look for MyFitnessPal or other health apps in your results."
  ],
  "Confirm the request in the email they send.": [
    "Confirm using the email for the request you started. Ignore unexpected deletion links."
  ],
  "AncestryDNA: in your account's DNA settings, find the research consent and withdraw it": [
    "Open AncestryDNA settings. Find research consent.",
    "Withdraw consent if that’s what you want."
  ],
  "MyHeritage: in your account's DNA settings, review and restrict data sharing": [
    "Open MyHeritage DNA settings. Review sharing.",
    "Restrict sharing as needed."
  ],
  "GEDmatch: If you uploaded your DNA, review your privacy settings -- law enforcement access requires your opt-in": [
    "GEDmatch users: check your privacy settings. Review the law enforcement matching option."
  ],
  "Review and restrict each one.": [
    "In each DNA service, review sharing. Restrict it as needed."
  ],
  "If they have: encourage them to review privacy settings and consider deletion (especially 23andMe, which changed owners in 2025)": [
    "If so, suggest reviewing privacy settings or considering deletion. 23andMe changed owners in 2025."
  ],
  "Understand: even after deletion, familial connections already identified may persist in law enforcement databases": [
    "Family matches already identified may remain in law enforcement records after deletion."
  ],
  "Telehealth prescriptions: list which pharmacies and apps have your prescription history (the telehealth service, its partner pharmacy, mail-order apps)": [
    "List the apps and pharmacies with your prescription history. Include mail-order pharmacies."
  ],
  "For any telehealth app: search “<app> FTC” or “<app> data breach” to check its record": [
    "Search the app’s name plus “FTC” or “data breach”. Keep personal health details out of searches."
  ],
  "GoodRx: sign in and look for its privacy settings to opt out of data sharing": [
    "Sign in to GoodRx. Open privacy settings.",
    "Opt out of data sharing where available."
  ],
  "Check other pharmacy/prescription apps: Amazon Pharmacy, Cost Plus Drugs, PillPack -- review their privacy settings": [
    "Check one pharmacy app’s privacy settings. Include Amazon Pharmacy, Cost Plus Drugs or PillPack if used."
  ],
  "If your pharmacy has an app (CVS, Walgreens): check its privacy settings for 'personalized offers' or 'marketing'": [
    "In your pharmacy app’s privacy settings, look for “personalized offers” or “marketing”."
  ],
  "If so: review what data the wellness platform collects. Look for the privacy policy on the platform (Personify Health, Rally Health, Vitality, etc.)": [
    "If connected, find the wellness program’s privacy policy.",
    "Check which health details it collects."
  ],
  "Review your health insurance plan documents for references to 'wellness incentives' or 'biometric screenings' -- these feed data to insurers": [
    "Search your insurance documents for “wellness incentives” or “biometric screenings”. Insurers may receive that information."
  ],
  "For each app: ask 'does this app need access to ALL my health data, or just the data it creates?'": [
    "Does this app need all your health data or just its own?"
  ],
  "For each one, consider: when did you last actually use the rewards? Is the discount worth the data they're collecting?": [
    "For each program, recall your last reward. Is the discount worth sharing your data?"
  ],
  "CVS ExtraCare: sign in at CVS.com and review its privacy choices to opt out of sharing for marketing": [
    "Sign in to CVS. Open privacy choices.",
    "Opt out of marketing sharing."
  ],
  "Before deleting: redeem any points or rewards you've accumulated. They disappear with the account.": [
    "Redeem rewards first. Closing the account can erase them.",
    "Ready? Close the account or send the privacy contact a deletion request."
  ],
  "After deleting: unsubscribe from their emails and remove any physical cards from your wallet or phone.": [
    "After closing, unsubscribe from emails. Remove the rewards card from your wallet or phone."
  ],
  "Open the Plaid Portal and sign in with your phone number. It lists every app you’ve connected through Plaid": [
    "Open Plaid Portal. Sign in with your phone number.",
    "Review the apps linked through Plaid."
  ],
  "Capital One: sign in and review its privacy choices to limit sharing": [
    "Sign in to Capital One. Open privacy choices.",
    "Limit marketing sharing where offered."
  ],
  "Bank of America: sign in and review its privacy and ad choices": [
    "Sign in to Bank of America. Open privacy choices.",
    "Limit ad sharing where offered."
  ],
  "Click 'Test Your Browser' and wait for the results. It will tell you how unique your browser fingerprint is.": [
    "Tap “Test Your Browser”. Wait for your result."
  ],
  "Install uBlock Origin: the most effective content blocker. It blocks tracking scripts before they can fingerprint you.": [
    "Firefox for Android: install uBlock Origin from Mozilla’s add-ons page.",
    "On iPhone, skip this extension. Use Safari or Firefox Focus instead."
  ],
  "List every active project on one page, one line each (every beat, investigation, movement or sensitive personal situation).": [
    "Use a protected offline note. List one sensitive project or situation per line."
  ],
  "Split \"my reporting\" into one line per beat (different beats have different adversaries).": [
    "Give each reporting topic its own line. Different topics may face different threats."
  ],
  "Mid: organized civil litigants, companies with investigators, local police, or harassment networks that pay for OSINT.": [
    "Mid: companies with investigators, lawsuits, local police or organized harassment groups with money for research."
  ],
  "State: national intelligence services, federal law enforcement with subpoena and NSL power, or a government that ignores its own laws.": [
    "State: national intelligence, federal law enforcement or a government willing to ignore its own laws."
  ],
  "For each line, write down exactly who the adversary is: \"the company's outside counsel\", not \"bad guys\".": [
    "For each project, name the specific threat, such as a company’s lawyer."
  ],
  "Score each adversary's budget, as a rough order of magnitude.": [
    "Estimate how much each person or group could spend."
  ],
  "Score jurisdiction: where can this adversary force you, and where can it only persuade?": [
    "Where could they legally force action? Where could they only ask?"
  ],
  "Score time horizon: will this adversary care in a week, a year, a decade?": [
    "Estimate how long they’ll care: a week, year or decade."
  ],
  "List every identity you use: legal name, byline, pseudonyms, source-facing handles, personal and work social.": [
    "Use an encrypted note protected at your highest risk level, separate from the accounts listed.",
    "List each name you use, including handles, work names and aliases."
  ],
  "For each identity, write its name, main email, phone number, password vault and browser profile.": [
    "For one name, note its main email and phone number.",
    "Note its password vault and browser profile. Never write down the actual passwords."
  ],
  "Add the devices it touches, its payment methods, known social links and recovery contacts.": [
    "Add its devices and payment methods.",
    "Add its social connections and recovery contacts."
  ],
  "Circle every detail one identity shares with another (same recovery email, phone, card, family account or browser).": [
    "Mark shared details, including recovery emails, numbers, cards, family accounts and browsers."
  ],
  "Give each identity its own browser profile (Firefox containers, or a separate Chrome or Brave profile).": [
    "Use a separate browser profile for each name where supported.",
    "If profiles aren’t available, use separate browser apps without shared sync. This alone cannot guarantee anonymity."
  ],
  "Use a real browser profile per identity, not Incognito.": [
    "Private tabs don’t separate identities. Use distinct profiles or separate browser apps."
  ],
  "Set each profile to clear cookies when it closes.": [
    "If supported, clear cookies automatically when closing each profile. Otherwise clear them manually."
  ],
  "Payments: check whether PayPal, Venmo or Stripe links two identities through ID checks (KYC).": [
    "Check whether payment providers link names through identity checks."
  ],
  "Keep it out of the vaults it lists (the highest-tier vault is the only exception).": [
    "Keep this list out of the vaults it names. Only the highest-security vault is an exception."
  ],
  "For each project, write the tier you work at day to day.": [
    "In a secure note, record each project’s usual risk level."
  ],
  "Pick triggers you'll see (\"if my editor receives a subpoena\"), not ones you'd notice too late (\"if I'm being followed\").": [
    "Choose a warning you can spot early, like your editor receiving a subpoena."
  ],
  "Set a recurring 6-month reminder to redo your threat model.": [
    "Set a reminder every six months to review your risks."
  ],
  "Add \"redo the relevant rows\" to your routine for starting a new beat.": [
    "When you start a new topic, review the relevant entries."
  ],
  "Set a second 6-month reminder to redo your shared-details map and leak-point check.": [
    "Add another six-month reminder to review shared details and leaks."
  ],
  "Also redo that check whenever you add an account, change carriers or start a new beat.": [
    "Review again after a new account, carrier switch or change in reporting topic."
  ],
  "Go down the page to “Your devices” and “Recent security events”": [
    "Scroll to “Your devices”. Check “Recent security events” too."
  ],
  "Click \"Password\" under \"How you sign in to Google\"": [
    "Under “How you sign in to Google”, tap Password."
  ],
  "Under \"How you sign in to Google,\" click \"Password\"": [
    "Under “How you sign in to Google”, tap Password."
  ],
  "Set a new password that’s unique to this account (16+ characters, use a password manager)": [
    "Use a password manager. Make a new Gmail password with at least 16 characters."
  ],
  "Do this on your iPhone, iPad or Mac. That’s where your passwords are saved (the Passwords app).": [
    "Use the Passwords app on your Apple device."
  ],
  "Do this in Chrome or on your Android phone. That’s where your passwords are saved (Google Password Manager).": [
    "Use Google Password Manager on your phone."
  ],
  "When it asks for a new password, click the new password box. Pick the “Suggested strong password”. Edge saves it for you.": [
    "Tap the new password box. Choose “Suggested strong password” if offered.",
    "No suggestion? Use your password app to make one."
  ],
  "When it asks for a new password, click the new password box. Pick “Use a securely generated password”. Firefox saves it for you.": [
    "Tap the new password box. Choose “Use a securely generated password” if offered.",
    "No suggestion? Use your password app to make one."
  ],
  "Review each section: Web & App Activity, Timeline (formerly Location History), YouTube History": [
    "Check Web & App Activity.",
    "Check Timeline and YouTube History."
  ],
  "Review Web & App Activity, Timeline (formerly Location History), YouTube History": [
    "Check Web & App Activity.",
    "Check Timeline and YouTube History."
  ],
  "Review third-party app access and revoke anything unnecessary": [
    "Check which apps have access. Remove access for apps you no longer use."
  ],
  "Select the Change password link at the top of the page": [
    "Tap Change password."
  ],
  "Set a new unique password (16+ characters, password manager recommended)": [
    "Make a new, unique password with at least 16 characters. A password app can help."
  ],
  "Add the Microsoft Authenticator app or another authenticator": [
    "Choose Microsoft Authenticator or another authenticator app."
  ],
  "Adjust ad personalization settings": [
    "Turn down personalized ads if you want fewer targeted ads."
  ],
  "Open Devices. Every device listed is signed in to your Apple Account": [
    "Open Devices. Check the list of signed-in devices."
  ],
  "Tap any device you don’t recognize → Remove from account": [
    "Tap a device you know isn’t yours. Choose “Remove from Account”."
  ],
  "Go to \"Sign-In and Security\" and change your password": [
    "Tap “Sign-In and Security”, then “Change Password”."
  ],
  "On your iPhone: Settings > Privacy & Security": [
    "On iPhone, open Settings. Tap Privacy & Security."
  ],
  "Review Location Services, Tracking, and app permissions": [
    "On iPhone, check Location Services and Tracking.",
    "Check app permissions one app at a time."
  ],
  "On the web: Open Apple Privacy": [
    "In your phone browser, open Apple’s privacy page."
  ],
  "Download or delete data Apple has collected": [
    "Request a copy of your data if needed. Deleting your Apple Account is permanent."
  ],
  "Open the “Have I Been Pwned” website. You will check your Yahoo email address there.": [
    "Open Have I Been Pwned. Only enter your email there."
  ],
  "Open the “Have I Been Pwned” website. You will check your Apple Account email address there.": [
    "Open Have I Been Pwned. Only enter your email there."
  ],
  "Open the “Have I Been Pwned” website. You will check your Google Account email address there.": [
    "Open Have I Been Pwned. Only enter your email there."
  ],
  "Open the “Have I Been Pwned” website. You will check your Microsoft Account email address there.": [
    "Open Have I Been Pwned. Only enter your email there."
  ],
  "On that website, type your Yahoo email address in the “Email address” box, and tap “Check”": [
    "Type your Yahoo email address. Tap “Check”."
  ],
  "On that website, type your Apple Account email address in the “Email address” box, and tap “Check”": [
    "Type your Apple Account email address. Tap “Check”."
  ],
  "On that website, type your Google Account email address in the “Email address” box, and tap “Check”": [
    "Type your Google Account email address. Tap “Check”."
  ],
  "On that website, type your Microsoft Account email address in the “Email address” box, and tap “Check”": [
    "Type your Microsoft Account email address. Tap “Check”."
  ],
  "Click \"Recent activity\" or \"View login activity\"": [
    "Tap “Recent activity” or “View login activity”."
  ],
  "Click \"Change password\"": [
    "Tap “Change password”."
  ],
  "Set up with an authenticator app for best security": [
    "Choose an authenticator app if available."
  ],
  "Click the pencil button next to your password": [
    "Tap the pencil next to your password."
  ],
  "Enter your current one": [
    "Enter your current Proton password on Proton’s page."
  ],
  "Set a strong, unique password and save it where you keep your passwords": [
    "Make a strong, unique password. Save it in your password app.",
    "Check that you have a recovery method before signing out."
  ],
  "Review recovery methods — a recovery email on Gmail exposes your Proton use": [
    "Check your recovery email. Using Gmail can reveal that you use Proton."
  ],
  "Check that PGP encryption defaults are sensible for your threat model": [
    "Check your PGP email encryption settings. Unsure? Leave them unchanged."
  ],
  "Go to Sign-In and Security > Password": [
    "Tap Sign-In and Security, then Password."
  ],
  "Check for unfamiliar devices, locations, or failed attempts": [
    "Look for unfamiliar devices or places.",
    "Check failed sign-ins. A failed attempt alone doesn’t mean someone got in."
  ],
  "Set a new, unique password (consider going passwordless with Microsoft Authenticator)": [
    "Set a new, unique password. Microsoft Authenticator may also offer passwordless sign-in."
  ],
  "Set up with an authenticator app (not SMS)": [
    "Choose an authenticator app instead of text messages."
  ],
  "Go to your bank’s site or app yourself.": [
    "Use your bank’s app or type its address yourself."
  ],
  "Type the address or open the app; don’t use a link from an email or text.": [
    "Avoid banking links in emails and texts."
  ],
  "Open payees, Zelle recipients and linked external accounts.": [
    "Check payees and Zelle recipients.",
    "Check linked bank accounts."
  ],
  "Delete anyone you don’t know.": [
    "Not sure who a payee is? Ask your bank.",
    "Remove payees you know you didn’t add."
  ],
  "Log into your bank's website or app": [
    "Sign in through your bank’s app or official website."
  ],
  "Find the password option in your account's security settings (each provider names it differently)": [
    "Open security settings. Look for Password."
  ],
  "Log into your bank's website": [
    "Sign in to your bank’s website in your phone browser."
  ],
  "Enable it -- choose authenticator app if available, SMS if not": [
    "Choose an authenticator app if available. Otherwise choose text messages.",
    "Turn on two-step sign-in."
  ],
  "Enable alerts for new payees, large withdrawals, and login attempts": [
    "Turn on alerts for new payees and large withdrawals.",
    "Turn on sign-in alerts."
  ],
  "Log into your credit card portal": [
    "Sign in to your card issuer’s app or website."
  ],
  "Generate a new unique password in your password manager": [
    "Use your password app to make a unique password.",
    "Set it on the account. Save it in your password app."
  ],
  "Enable alerts for new authorized users, balance threshold, and payment due dates": [
    "Turn on alerts for new authorized users.",
    "Turn on balance and payment reminders."
  ],
  "Click \"Update\" next to Password": [
    "Tap Update next to Password."
  ],
  "Change your password (generate in password manager)": [
    "Use your password app to make a unique password.",
    "Set it on Venmo. Save it in your password app."
  ],
  "Scroll through your past transactions -- change any public ones to private": [
    "Check past payments. Change any public ones to Private."
  ],
  "Verify the email connected to Cash App is secured (unique password + 2FA from Chapter 1)": [
    "Check that your linked email has a unique password.",
    "Check that two-step sign-in protects that email."
  ],
  "Check the withdrawal-address allowlist and API keys.": [
    "Check approved withdrawal addresses.",
    "Check API keys. These let apps access your account."
  ],
  "Delete any you didn’t create.": [
    "Remove any keys or addresses you know you didn’t create."
  ],
  "Change your password -- use your password manager, 20+ characters": [
    "Make a unique password with at least 20 characters in your password app.",
    "Set it on your exchange. Save it in your password app."
  ],
  "Enable 2FA with an authenticator app or hardware key (NOT SMS)": [
    "Use an authenticator app or security key for two-step sign-in. Avoid text codes."
  ],
  "Enable withdrawal address whitelisting (only pre-approved addresses can receive funds)": [
    "Turn on withdrawal address whitelisting. Only approved addresses can receive funds."
  ],
  "Check beneficiaries, linked bank accounts and the mailing address.": [
    "Check who would inherit your account.",
    "Check linked bank accounts and your mailing address."
  ],
  "Check your beneficiary designations while you're here -- make sure they're correct": [
    "Check that your beneficiaries are correct. These are the people who would inherit the account."
  ],
  "If you DON'T have an account: click \"Create an Account\" -- this prevents someone else from claiming your SSN": [
    "No account yet? Tap “Create an Account”."
  ],
  "Signed in? Check your tax records (returns, transcripts, W-2s and 1099s) and the address on file": [
    "Check your returns and tax transcripts.",
    "Review W-2s and 1099s.",
    "Check your address."
  ],
  "Look for any return you didn’t file, or address or bank changes you didn’t make": [
    "Look for returns you didn’t file.",
    "Look for address or bank changes you didn’t make."
  ],
  "Click \"Get an IP PIN\" and verify your identity through ID.me": [
    "Tap “Get an IP PIN”. Verify your identity through ID.me."
  ],
  "The IRS will issue you a 6-digit PIN -- write it down and store it with your tax documents": [
    "Write down the six-digit PIN. Keep it with your tax documents."
  ],
  "Look for visits, prescriptions or equipment you never got.": [
    "Look for visits or prescriptions you never received.",
    "Check for equipment you never received."
  ],
  "Search your insurer and your main hospital or clinic on the HHS breach portal.": [
    "Open the HHS breach list. Search for your insurer.",
    "Search for your main hospital or clinic too."
  ],
  "Do the same for any separate patient portals (MyChart, etc.)": [
    "For each separate patient portal, repeat these steps later, one portal at a time."
  ],
  "Signed in? Open My Aid and review every loan and grant": [
    "Sign in to StudentAid.gov. Open My Aid.",
    "Review your loans and grants."
  ],
  "Look for any loans you don’t recognize -- they mean someone used your identity for federal aid": [
    "See a loan you don’t recognize? Contact Federal Student Aid. It could be identity theft."
  ],
  "In your Have I Been Pwned results from The Master Keys, look for “Instagram”.": [
    "Look for “Instagram” in your Have I Been Pwned results."
  ],
  "Go to \"Messages and story replies\" → set \"Message controls\" to restrict who can DM you": [
    "Tap Messages and story replies, then Message controls.",
    "Choose who can message you."
  ],
  "In your Have I Been Pwned results from The Master Keys, look for “Twitter (200M)” or “Twitter”.": [
    "Check your Have I Been Pwned results for “Twitter” or “Twitter (200M)”."
  ],
  "Open Twitter Settings": [
    "Open X settings."
  ],
  "Open Twitter Privacy": [
    "Open Privacy and safety in X."
  ],
  "Under \"Discoverability and contacts\" → turn OFF \"Let people who have your email address find you\" and same for phone": [
    "Open Discoverability and contacts.",
    "Turn off account lookup by email and by phone number."
  ],
  "Under \"Interactions\" → restrict who can comment, duet, stitch, and send you messages": [
    "Under Interactions, choose who can comment or message you.",
    "Choose who can use Duet or Stitch."
  ],
  "Click \"Where you're signed in\"": [
    "Tap “Where you’re signed in”."
  ],
  "Review every linked device listed -- each one can see all your messages in real time": [
    "Check each linked device. Someone with access could read your messages."
  ],
  "Optional: turn off \"Read Receipts\" if you want to read messages without the sender knowing": [
    "Optional. Turn off Read Receipts to hide when you read individual chats."
  ],
  "Open Discord and click the cog (User Settings)": [
    "Open Discord. Tap your profile picture.",
    "Tap the gear for Settings."
  ],
  "Open Discord Settings → \"My Account\"": [
    "Open Discord. Tap your profile picture.",
    "Tap the gear. Choose Account or My Account."
  ],
  "Open your authenticator app": [
    "Look for a setup key near the QR code. Keep the key private."
  ],
  "Scan the QR code": [
    "In your authenticator app, add an account using that key.",
    "Only see a QR code? Scan it from another screen or finish later."
  ],
  "Enter the 6-digit code": [
    "Return to Instagram. Enter the six-digit code from your authenticator."
  ],
  "Choose \"Authenticator app.\"": [
    "Choose Authenticator app."
  ],
  "Scan the QR code.": [
    "On one phone, choose a setup key if offered. Keep it private.",
    "In your authenticator app, add an account using that key.",
    "Only see a QR code? Scan it from another screen or finish later."
  ],
  "Enter the code to confirm": [
    "Return to LinkedIn. Enter the code from your authenticator."
  ],
  "Add other people's safety: a source's safety, a colleague's location, a family member's school.": [
    "Could a photo or message show where someone lives or goes to school?"
  ],
  "Add the ones people forget: your cloud backup, your password manager export, your texts with a source.": [
    "Include backups and saved passwords.",
    "Include private chats too."
  ],
  "For each adversary, mark which assets it wants and can plausibly reach.": [
    "For each person who might cause harm, mark what they could reach."
  ],
  "For each line, write one sentence on the cost of guessing too high (treating Mid as State).": [
    "What could you lose by taking too many precautions?"
  ],
  "Write one sentence on the cost of guessing too low (treating State as Mid).": [
    "What could happen if you took too few precautions?"
  ],
  "State: give the identity its own phone and laptop, bought with cash or through an unlinked entity.": [
    "High risk? Get expert help choosing separate equipment before creating accounts."
  ],
  "List every project, beat or movement you're on, including the boring work, side projects and unpaid organizing.": [
    "List one project at a time. Include unpaid work."
  ],
  "With a partner: swap lists, write the tier you'd give each one you disagree with, and talk it through.": [
    "With a partner, compare your risk ratings.",
    "Discuss one difference at a time."
  ],
  "Check where your voice memos go (iOS Voice Memos sync to iCloud unless you turn it off).": [
    "Check where your voice recorder saves files.",
    "On iPhone, look for Voice Memos in iCloud settings."
  ],
  "Pin the Signal version in your team record.": [
    "Working with a team? Tell them which Signal version you use."
  ],
  "Compare the numbers in person, on a Signal video call you've already verified, or over another channel you trust.": [
    "Compare the numbers with your contact in person or over a trusted call."
  ],
  "Mark the contact verified only after you really compared (it's a comparison, not a checkbox).": [
    "Only tap Mark as Verified if the numbers match."
  ],
  "Enroll a hardware key as its second factor, not an app.": [
    "Open your mail account’s security settings. Look for Security keys.",
    "Add your physical security key when prompted."
  ],
  "Strip attachment metadata before saving anything long term (exiftool or a provider feature).": [
    "Check attachments for hidden names or locations. If unsure, ask for help before sharing."
  ],
  "Export and archive any thread older than your active-story window.": [
    "Archive old conversations securely. If your app can’t export them, wait for a computer."
  ],
  "Delete the archived threads from the server.": [
    "Check that the archive opens. Keep anything you’re required to preserve.",
    "Only delete old server copies if allowed."
  ],
  "After each recording, move the file into encrypted storage.": [
    "Move the recording to encrypted storage. Check that the copy plays."
  ],
  "Delete the original from the recorder.": [
    "Only remove the original if it’s safe and legal to do so."
  ],
  "Register Signal to a low-cost number used for nothing else (ideally a SIM bought without ID, where lawful).": [
    "Stop if this is your only phone. This setup needs a separate device and number."
  ],
  "Check every synced calendar for meet entries: Google Calendar, iCloud, work Outlook, Notion, a shared family calendar.": [
    "Open your calendar. Look for meeting entries.",
    "Check each shared calendar too."
  ],
  "Pick which identity goes to the meet, and match your clothes, bag, payment and transit card to it.": [
    "Pick the identity you will use.",
    "Check your clothes and bag.",
    "Check your payment method and transit card."
  ],
  "Inside, turn every phone off and get it out of the room (at minimum off the table, face-down, cameras covered).": [
    "Practice at home first. You won’t have this guide with the phone off.",
    "During the meeting, turn phones off. Keep them out of the room."
  ],
  "Assign roles: one journalist plans, the facilitator plays the source, and observers may play an editor or a hostile actor.": [
    "Choose a reporter and a person to play their contact.",
    "Anyone else can watch."
  ],
  "Open the container only on a non-daily-driver analysis machine (see Open Leaked Files).": [
    "Never open unknown files on your phone. Ask your team for a separate computer."
  ],
  "Have a real errand at or near the site, like buying a sandwich or returning a library book.": [
    "Read the practice plan first. Leave your phone behind for the exercise."
  ],
  "Agree a meeting point, start time and return time before you split up.": [
    "Agree where to meet and when to start.",
    "Agree when to come back."
  ],
  "Pick the tool: SecureDrop if your org runs one and the source is unknown, OnionShare for a one-off handoff.": [
    "You need a separate computer. Discuss the transfer with your security team first."
  ],
  "Pick a real SecureDrop that accepts test submissions, or your own org's, arranged with them in advance.": [
    "Only use an approved test site. Never send practice files to a live tip line without permission."
  ],
  "Pick the machine before you open anything, and never your daily driver.": [
    "Don’t open unknown files on your phone. Use a separate analysis computer with expert help."
  ],
  "List every laptop, phone, tablet, storage card and cable you own.": [
    "List your devices. Include watches and storage drives."
  ],
  "Your cover story leaves things out, but it never states a false fact an agent can check.": [
    "Practice a short, truthful answer. Ask a lawyer if you’re unsure what you must say."
  ],
  "Read the legal annex for your destination.": [
    "Ask a qualified lawyer about the rules at your destination and any stops."
  ],
  "Make every lock screen anonymous: no full name, no employer, no \"If found, return to\" contact details.": [
    "Lock your phone. Check what a stranger can read."
  ],
  "Turn off calendar entries and sender names on the lock screen.": [
    "Hide calendar and message previews in notification settings."
  ],
  "Leave the travel device off: no home Wi-Fi, no charging from a USB data port, no pairing.": [
    "Keep your travel device off. Read the rest on a different trusted device."
  ],
  "Look for a published third-party audit of the company.": [
    "Search the VPN company’s website for an independent privacy review."
  ],
  "Print a map of the area with rally points marked.": [
    "Get a paper map before you go. Mark your meeting place."
  ],
  "Before you join, ask: do I need to be online now, here, on this device?": [
    "Do you need Wi-Fi? If mobile data works, use that instead."
  ],
  "Mid tier: use Tor Browser over the VPN for research that shouldn't be tied to you.": [
    "There’s no official Tor Browser for iPhone. Ask your security team about a suitable device."
  ],
  "Turn off Face ID or Touch ID for the day.": [
    "Check that your passcode works first.",
    "Turn off face or fingerprint unlock in phone settings."
  ],
  "Say the words out loud: \"I am invoking my right to remain silent and I want a lawyer.\"": [
    "Practice saying “I am invoking my right to remain silent and I want a lawyer.”"
  ],
  "List every phone and laptop you use for work.": [
    "Start with your phone. Add any other work devices you use."
  ],
  "For each one, confirm full-disk encryption is on (FileVault, BitLocker or Device encryption).": [
    "Check whether your phone encrypts stored data. Ask support if you can’t tell."
  ],
  "Buy two FIDO2 hardware keys per identity (YubiKey 5 series or equivalent).": [
    "Check which security keys fit your phone. You’ll need two compatible keys."
  ],
  "Switch to hardware-key-only wherever an account allows it.": [
    "Test both keys before removing any other sign-in option."
  ],
  "Print backup recovery codes, and store them on paper apart from your devices and your password manager.": [
    "Write down your backup codes. Keep the paper somewhere safe."
  ],
  "Practice taking a screenshot that shows the URL bar and a timestamp.": [
    "Practice a screenshot with the date and account name visible."
  ],
  "Set your domain WHOIS records to private at your registrar.": [
    "Own a website? Ask your domain provider to hide your contact details."
  ],
  "Set an alphanumeric passcode: 6+ characters for Low, 8+ for Mid, 10+ for State.": [
    "Open your phone’s passcode settings. Choose a long code with letters and numbers."
  ],
  "Test a restore from that backup once.": [
    "Test the backup on a spare device if possible. Never erase your only phone for practice."
  ],
  "Open each major account's active sessions and end any you don't recognize or no longer use.": [
    "Open one account’s security settings. Look for signed-in devices."
  ],
  "Download your data with each platform's export tool to see what it really holds.": [
    "Request a copy of your data. Wait until you have safe storage before downloading."
  ],
  "If a platform tells you it got legal process about you, call your lawyer before anything else.": [
    "Got a legal notice? Stop making changes. Call your lawyer."
  ],
  "Imagine an adversary who can read your follower lists and a year of your likes and replies.": [
    "Look at your public profile as a stranger would."
  ],
  "Hide your following list, followers and liked posts wherever the platform allows it.": [
    "In privacy settings, hide your friends list if possible.",
    "Look for similar controls for followers and following."
  ],
  "Check your phone and laptop are encrypted with strong passcodes, not biometrics only.": [
    "Check that your phone’s storage is encrypted. Repeat on any laptop you use."
  ],
  "Tape the SIM ejector pin inside your phone case.": [
    "Only physical SIM cards need an ejector tool. Keep one handy if yours has a tray."
  ],
  "Power your phone and laptop fully off before you open anything.": [
    "Practice with devices already off. Read the words from paper."
  ],
  "Check: is it signed by a judge?": [
    "Use a sample warrant. Look for a judge’s signature."
  ],
  "Ask yourself: who else is home? Are minors present? Is anyone on the phone with someone sensitive?": [
    "Who else lives with you? Practice together."
  ],
  "Eject any mounted external drive first, if you have one second to do it.": [
    "Read the whole plan before switching off your phone. Ask a lawyer about local rules."
  ],
  "Pop the SIM with the ejector pin, and pocket it separately.": [
    "No SIM tray? Skip this part. Never force anything into your phone."
  ],
  "Use a known-clean device, ideally one never tied to the seized device's accounts.": [
    "Use a different trusted device. Ask your security team for one if needed."
  ],
  "Ideally pick two people: a primary and a backup (in different countries at State tier).": [
    "Ask one trusted person to help. Agree on a backup if possible."
  ],
  "iPhone: turn on 'Erase Data' after 10 failed passcodes.": [
    "Automatic erasure can destroy your only copy. Ask an expert before changing this setting."
  ],
  "Android: use the device-admin or enterprise enforcement equivalent.": [
    "On Android, ask a trusted expert about data loss before changing any erase settings."
  ],
  "Use a clean device on a clean network, not the affected device.": [
    "Use a separate trusted device. Stop if the only phone available could be affected."
  ],
  "State or commercial spyware plausible? Contact Citizen Lab, which takes targeted-attack cases.": [
    "Suspect spyware? Contact a trusted security expert from a different device."
  ],
  "Take a first real action within 5 minutes (talking about it is not an action).": [
    "Practice with a test account. Keep real accounts and contacts out of the drill."
  ],
  "Check public records: LinkedIn history, court filings, a prior byline of theirs.": [
    "Compare their public work history with what they told you."
  ],
  "Use only the channels you agreed on. No email 'just to confirm a time'.": [
    "Use the contact method you both agreed on."
  ],
  "Before publication, decide the records: return, destroy, or keep in an encrypted archive with a written retention policy.": [
    "Agree which records you must keep. Get legal advice before deleting anything."
  ],
  "Get a group of 3-5 people.": [
    "Gather three to five people. Use a made-up story."
  ],
  "Check their passcode is alphanumeric: 6+ characters, 8+ at Mid tier, 10+ at State.": [
    "Ask your teammate to check their passcode privately. Never ask them to tell you the code."
  ],
  "Match each category to named people, and keep the sensitive ones small.": [
    "Match each kind of information to the people who need it."
  ],
  "Video calls: close the document, hide the tab, use a dedicated browser profile.": [
    "Before a video call, close private files. Hide message previews."
  ],
  "Check the file's metadata: author fields, last-edited-by, tracked-change names.": [
    "Open file details. Look for names and locations.",
    "If the app hides those details, ask your editor to check on a computer."
  ],
  "Map what's on office machines, in filing cabinets and in the server room.": [
    "List what the office stores on computers.",
    "Add paper files and shared online folders."
  ],
  "Keep the project repository on infrastructure the wider newsroom can't access and doesn't know about.": [
    "Ask the team to store files on dedicated equipment. Keep them off your personal phone."
  ],
  "Ask for their name, agency, badge, supervisor, and the demand in writing.": [
    "Ask for their name and agency.",
    "Ask for their badge number and supervisor.",
    "Request the demand in writing."
  ],
  "Get 3-6 players: a facilitator who plays the adversary, a journalist under pressure, and observers.": [
    "Gather three to six players. Choose someone to lead the exercise."
  ],
  "Keep a written internal record of who has trusted you and how it went.": [
    "Keep a private record of agreements. Leave out details that could put people at risk."
  ],
  "With each active source, team and lawyer, agree a default fallback meeting place, time and repeat schedule.": [
    "Choose one person. Agree where to meet if messages stop working."
  ],
  "Turn your phones off.": [
    "Read the rest first. You won’t have this guide during the walk."
  ],
  "Reverse image search your main profile photo — drag it into Google Images and see where else it appears": [
    "Use only a public profile photo. Tap the camera icon in Google Images.",
    "Choose the public photo. Look for other sites showing it."
  ],
  "Now try Yandex — a different engine sometimes finds different matches": [
    "Optional second search. Only use a photo you’re comfortable sharing with Yandex."
  ],
  "Try uploading a landscape/outdoor photo you've posted to an AI geolocation tool — can it guess where you were?": [
    "Could a landmark give away the location? Avoid sending private photos to a search service."
  ],
  "Open your most active social media account": [
    "Open your favorite social app. Go to your profile."
  ],
  "Search your posts for food/restaurant photos. Do they reveal your neighborhood or regular spots?": [
    "Look for restaurant posts. Do they show where you eat regularly?"
  ],
  "Reverse image search your profile photos from EACH platform. Do they cross-link?": [
    "Tap the camera in Google Images. Choose only a public profile photo."
  ],
  "Try your email on Have I Been Pwned — breached data links your email to account names": [
    "Check only your email address at haveibeenpwned.com. Never enter your password here."
  ],
  "Apple (iPhone, iPad or Mac): open the Passwords app and tap Security": [
    "On iPhone, open Passwords. Tap Security."
  ],
  "Google (Android phone or Chrome): open Google Password Checkup": [
    "On Android, open Google Password Checkup."
  ]
};
