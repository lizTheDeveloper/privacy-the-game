// ══════════════════════════════════════════════════════════════════
// THE RECLAMATION -- Chapter 8
// Data broker opt-outs, credit freezes, government ID defense.
// The endgame: getting your data back from the brokers who sell it.
// ══════════════════════════════════════════════════════════════════

const FREEZE_STATUS_DEBRIEF = [
  {
    id: "freeze_status",
    label: "Is your credit already frozen here?",
    options: [
      { value: "already-frozen", text: "Yes, already frozen", severity: "safe" },
      { value: "now-frozen", text: "Just froze it", severity: "safe" },
      { value: "no-account-yet", text: "Need to create an account first -- I'll come back", severity: "skip" },
      { value: "skip", text: "Couldn't do this right now", severity: "skip" },
    ],
  },
];

const FREEZE_EXTRAS_DEBRIEF = [
  {
    id: "freeze_extras",
    label: "Did you freeze these extra bureaus?",
    options: [
      { value: "both-frozen", text: "Both frozen -- Innovis and ChexSystems", severity: "safe" },
      { value: "one-frozen", text: "Got one, will come back for the other", severity: "warn" },
      { value: "skip", text: "I'll come back to this", severity: "skip" },
    ],
  },
];

const PINS_STORED_DEBRIEF = [
  {
    id: "pins_stored",
    label: "Are your freeze logins and any PINs stored safely?",
    options: [
      { value: "stored-both", text: "Yes -- in password manager AND printed", severity: "safe" },
      { value: "stored-digital", text: "In my password manager only", severity: "warn" },
      { value: "skip", text: "I'll organize these later", severity: "skip" },
    ],
  },
];

const BROKER_RECON_DEBRIEF = [
  {
    id: "broker_recon",
    label: "What did you find?",
    options: [
      { value: "not-found", text: "Couldn't find myself on these sites", severity: "safe" },
      { value: "found-some", text: "Found my info on some of them", severity: "warn" },
      { value: "found-all", text: "I'm listed on all of them", severity: "crit" },
      { value: "skip", text: "I'll look later", severity: "skip" },
    ],
  },
];

// Recon audit #52: the steps request reports, so the answer records that (a
// new question id; an old save's broker_recon answer still shows).
const REPORT_REQUESTS_DEBRIEF = [
  {
    id: "report_requests",
    label: "Did you request your reports?",
    legacy: BROKER_RECON_DEBRIEF[0],
    options: [
      { value: "requested-both", text: "Requested both reports", severity: "safe" },
      { value: "requested-one", text: "Requested one", severity: "warn" },
      { value: "skip", text: "I'll do it later", severity: "skip" },
    ],
  },
];

// Recon audit #53: what the ad profiles showed (new id; old answers still show).
const AD_PROFILE_DEBRIEF = [
  {
    id: "ad_profile",
    label: "What did your ad profiles show?",
    legacy: BROKER_RECON_DEBRIEF[0],
    options: [
      { value: "few-signals", text: "Not much: ads are mostly generic", severity: "safe" },
      { value: "some-signals", text: "Some interests and apps tracking me", severity: "warn" },
      { value: "lots-signals", text: "Detailed profile, lots of apps allowed to track", severity: "crit" },
      { value: "skip", text: "I'll look later", severity: "skip" },
    ],
  },
];

const OPTOUT_DEBRIEF = [
  {
    id: "optout_result",
    label: "How did the opt-outs go?",
    options: [
      { value: "all-submitted", text: "Submitted all of them", severity: "safe" },
      { value: "some-submitted", text: "Got through some -- will finish later", severity: "warn" },
      { value: "skip", text: "I'll come back to this", severity: "skip" },
    ],
  },
];

const DEFENSE_DEBRIEF = [
  {
    id: "defense_done",
    label: "Did you complete this?",
    options: [
      { value: "done", text: "Yes, it's done", severity: "safe" },
      { value: "already-done", text: "Already had this in place", severity: "safe" },
      { value: "skip", text: "I'll come back to this", severity: "skip" },
    ],
  },
];

const ID_SURVEY_DEBRIEF = [
  {
    id: "id_exposure",
    label: "How many services have a copy of your government ID?",
    options: [
      { value: "few", text: "Just a few (bank, employer)", severity: "safe" },
      { value: "moderate", text: "More than I expected (5-10)", severity: "warn" },
      { value: "many", text: "A lot -- I've uploaded my ID everywhere", severity: "crit" },
      { value: "skip", text: "I'll think about this later", severity: "skip" },
    ],
  },
];

const CREDIT_CHECK_DEBRIEF = [
  {
    id: "credit_report",
    label: "What did your credit reports show?",
    options: [
      { value: "all-clean", text: "Everything is mine -- no surprises", severity: "safe" },
      { value: "found-something", text: "Found something I don't recognize", severity: "warn" },
      { value: "found-fraud", text: "Multiple accounts I didn't open", severity: "crit" },
      { value: "skip", text: "I'll pull reports later", severity: "skip" },
    ],
  },
];

export const RECLAMATION_MISSIONS = [

  // ══════════════════════════════════════════════════════
  // CREDIT BUREAU FREEZE -- one mission per bureau
  // ══════════════════════════════════════════════════════
  {
    id: "credit_freeze-fortify-equifax",
    accountId: "credit_freeze",
    phase: "fortify",
    title: "Freeze Credit: Equifax",
    briefing: "A credit freeze stops new credit in your name at that bureau -- even for someone who has your Social Security number. It's free, and it's one of the strongest defenses against new-account fraud. Equifax is the bureau whose 2017 breach exposed about 147 million people's SSNs. Freeze them first.",
    steps: [
      { text: "Go to the Equifax Security Freeze page", url: "https://www.equifax.com/personal/credit-report-services/credit-freeze/" },
      { text: "Click \"Place a freeze\" -- you'll need to create an Equifax account if you don't have one" },
      { text: "Enter your name, SSN, date of birth, and address to verify your identity" },
      { text: "Once confirmed, you may get a PIN, or you'll manage the freeze through your account -- keep whichever you get" },
      { text: "Save any PIN or login in your password manager, and keep a paper copy with your backup codes" },
    ],
    debriefQs: FREEZE_STATUS_DEBRIEF,
    scoutDialog: {
      briefing: "\"Equifax -- the bureau whose 2017 breach exposed about 147 million people's Social Security numbers and then set up a breach-check website that was itself riddled with security problems. They've earned the right to be frozen first. Free. Stops new credit in your name that checks Equifax.\"",
      debrief: {
        "already-frozen": "\"Already frozen. Good. One of three major bureaus locked.\"",
        "now-frozen": "\"Equifax frozen. You'll lift it with your account login (or a PIN, if you were given one) when you apply for a mortgage, credit card, or apartment. Lifting it is free too.\"",
        "no-account-yet": "\"The account creation process is the longest part. Come back when you have ten minutes and your SSN handy.\"",
        "skip": "\"Don't sit on this one. A credit freeze is the single biggest bang-for-your-time security action you can take.\"",
      },
    },
    estimatedMinutes: 5,
  },
  {
    id: "credit_freeze-fortify-experian",
    accountId: "credit_freeze",
    phase: "fortify",
    title: "Freeze Credit: Experian",
    briefing: "Experian is the second major credit bureau. Expect offers for paid products along the way. Stay focused: the freeze is free by law. Monitoring is their upsell -- it only tells you about fraud after it happens, while a freeze prevents it.",
    steps: [
      { text: "Go to the Experian Security Freeze Center", url: "https://www.experian.com/help/credit-freeze/" },
      { text: "Click \"Add a Security Freeze\" -- you don't need any paid product for the freeze" },
      { text: "Create an Experian account or log in -- verify your identity with your SSN and personal info" },
      { text: "Confirm the freeze, and keep your account login (and any PIN they give you)" },
      { text: "If you land on a paid product page, look for the freeze option: the free freeze is there" },
    ],
    debriefQs: FREEZE_STATUS_DEBRIEF,
    scoutDialog: {
      briefing: "\"Experian will try very hard to sell you credit monitoring instead. You don't need it. A freeze is free and actually prevents fraud. Monitoring just sends you an alert after someone has already opened a credit card in your name. Ignore the upsells. Find the freeze.\"",
      debrief: {
        "already-frozen": "\"Already frozen. Two of three locked.\"",
        "now-frozen": "\"Experian frozen. They probably tried to sell you something on the way out -- that's their entire business model around freeze pages.\"",
        "no-account-yet": "\"Experian's account creation can be finicky. Come back with your SSN and some patience.\"",
        "skip": "\"Two out of three frozen still leaves one door open. Come back for this.\"",
      },
    },
    estimatedMinutes: 5,
  },
  {
    id: "credit_freeze-fortify-transunion",
    accountId: "credit_freeze",
    phase: "fortify",
    title: "Freeze Credit: TransUnion",
    briefing: "TransUnion is the third major bureau. With all three frozen, lenders that check these bureaus can't open new credit in your name. Some lenders use Innovis and other bureaus, which the next mission covers.",
    steps: [
      { text: "Go to the TransUnion Credit Freeze page", url: "https://www.transunion.com/credit-freeze" },
      { text: "Click \"Add a freeze\" and create a TransUnion account or log in" },
      { text: "Verify your identity with your SSN and personal details" },
      { text: "Confirm the freeze -- keep your account login (and any PIN) with the others" },
    ],
    debriefQs: FREEZE_STATUS_DEBRIEF,
    scoutDialog: {
      briefing: "\"Last of the big three. After this, an application that checks Equifax, Experian or TransUnion stops at the freeze. Innovis is next.\"",
      debrief: {
        "already-frozen": "\"All three major bureaus frozen. The triple lock is in place.\"",
        "now-frozen": "\"Equifax, Experian, TransUnion -- all frozen. New credit that checks them now needs you to lift the freeze first.\"",
        "no-account-yet": "\"Almost there. Come back and finish this one -- two out of three is like locking two of three doors.\"",
        "skip": "\"You're close. This is the last of the big three.\"",
      },
    },
    estimatedMinutes: 5,
  },
  {
    id: "credit_freeze-fortify-extras",
    accountId: "credit_freeze",
    phase: "fortify",
    title: "Freeze the Hidden Bureaus: Innovis & ChexSystems",
    briefing: "Most people freeze the big three and stop. But Innovis is a fourth credit bureau used by some lenders, and ChexSystems is one of the screening companies banks check when someone applies for an account. A ChexSystems freeze stops new applications at banks that check ChexSystems. Some banks use a different screening company, Early Warning Services; it may offer a freeze too, so call them to ask.",
    steps: [
      { text: "Go to Innovis Security Freeze", url: "https://www.innovis.com/personal/securityFreeze" },
      { text: "Fill out the freeze form -- same process as the big three (SSN, address, DOB)" },
      { text: 'Then go to ChexSystems Security Freeze', url: 'https://www.chexsystems.com/security-freeze/information' },
      { text: "Fill out their freeze request -- it stops new account applications at banks that check ChexSystems" },
      { text: "Keep both logins (and any PINs) with your other freeze logins" },
    ],
    debriefQs: FREEZE_EXTRAS_DEBRIEF,
    scoutDialog: {
      briefing: "\"Everyone gets Equifax, Experian, TransUnion. Almost nobody gets Innovis and ChexSystems. That's the gap. When the credit bureaus are locked, a bank account application can still go through a screening company. ChexSystems is one many banks check, and it lets you freeze it.\"",
      debrief: {
        "both-frozen": "\"Five bureaus frozen. You just closed the gaps most people don't even know exist.\"",
        "one-frozen": "\"One down. Come back for the other -- ChexSystems covers the banks that check it.\"",
        "skip": "\"The big three are the priority, but these close real gaps. Come back when you have ten minutes.\"",
      },
    },
    estimatedMinutes: 10,
  },
  {
    id: "credit_freeze-reclaim-pins",
    accountId: "credit_freeze",
    phase: "reclaim",
    title: "Store Your Freeze Logins and PINs",
    briefing: "Most bureaus now manage a freeze through an online account, and some still give a PIN. Losing access means calling the bureau and verifying your identity to get back in. Store your freeze logins and any PINs in two places: your password manager (for quick access) and a printed sheet (for if you lose access to your password manager).",
    steps: [
      { text: "Gather your freeze logins and any PINs: Equifax, Experian, TransUnion, Innovis, ChexSystems" },
      { text: "Create an entry in your password manager for each bureau with its login and any PIN" },
      { text: "Print a sheet with each bureau's login name and any PIN, and store it with your backup codes (not on your phone or computer)" },
      { text: "Test: can you find each bureau's login (and PIN, if any) from both your password manager and the printed sheet?" },
    ],
    debriefQs: PINS_STORED_DEBRIEF,
    scoutDialog: {
      briefing: "\"Your freeze login (or PIN) is the key to your credit lock. Lose it and you're on hold with bureau phone systems while someone named 'AI Virtual Assistant' asks you to describe your issue. Print them. Store them. Don't trust a single device.\"",
      debrief: {
        "stored-both": "\"Freeze logins secured in two places. The Credit Bureau Freeze building is fully liberated -- locked down and the keys are safe.\"",
        "stored-digital": "\"Good start, but a single point of failure. Print a backup. If you lose access to your password manager, you lose access to your freeze logins.\"",
        "skip": "\"Don't skip this. A freeze you can't lift is a different kind of locked out.\"",
      },
    },
    estimatedMinutes: 5,
  },

  // ══════════════════════════════════════════════════════
  // PEOPLE-SEARCH BROKERS -- search, then batched opt-outs
  // ══════════════════════════════════════════════════════
  {
    id: "people_search-recon-find-yourself",
    accountId: "people_search",
    phase: "recon",
    title: "Find Yourself on People-Search Sites",
    briefing: "Data brokers compile your name, address, phone number, email, age, and relatives -- then publish it for anyone to search. Before we start removing you, let's see how bad it is. Search your full name on a few of the biggest sites and see what comes up.",
    steps: [
      { text: "Go to Spokeo and search your full name", url: "https://www.spokeo.com" },
      { text: "Go to Whitepages and search your name + city", url: "https://www.whitepages.com" },
      { text: "Go to TruePeopleSearch and search your name", url: "https://www.truepeoplesearch.com" },
      { text: "Note what's visible: your address, phone number, age, relatives, past addresses" },
    ],
    debriefQs: BROKER_RECON_DEBRIEF,
    scoutDialog: {
      briefing: "\"People-search sites are the retail layer of the data broker economy. They buy records from public sources, purchase histories, loyalty programs, and court records, then publish your profile for anyone to search. Your name, address, phone number, age, relatives -- it's all there. Let's see how much.\"",
      debrief: {
        "not-found": "\"Rare. Either you've been through this before, or you've lived an unusually private life. Let's check the deeper layers too.\"",
        "found-some": "\"Some exposure. That's typical. The opt-out process is tedious but each broker has a web form. We'll work through them in small batches.\"",
        "found-all": "\"Everywhere. Also typical, unfortunately. The good news: most brokers take opt-outs, and in states with privacy laws many have to. The bad news: there are a lot of them. Let's start.\"",
        "skip": "\"This one's worth seeing. Knowing what's out there is the first step to taking it back.\"",
      },
    },
    estimatedMinutes: 8,
  },
  {
    id: "people_search-fortify-web-forms",
    accountId: "people_search",
    phase: "fortify",
    title: "The Big Purge: Web Form Brokers",
    briefing: "These three brokers all have simple web form opt-outs: search for your listing, paste the URL or enter your email, click remove. Each one takes 2-3 minutes. Most removals process within 24-72 hours.",
    steps: [
      { text: "Spokeo: search your name on spokeo.com and copy the web address of the page about you", url: "https://www.spokeo.com" },
      { text: "Spokeo: on the opt-out page, paste that web address with your email and tap “Opt Out”", url: "https://www.spokeo.com/optout" },
      { text: "Spokeo: tap the link in the email Spokeo sends you", elsewhere: true },
      { text: "Whitepages: search your name on whitepages.com, copy the web address of your listing, and paste it on the opt-out page", url: "https://www.whitepages.com/suppression-requests" },
      { text: "BeenVerified: Go to their opt-out FAQ, follow the steps to search and remove", url: "https://www.beenverified.com/faq/opt-out/" },
    ],
    debriefQs: OPTOUT_DEBRIEF,
    optOut: { optout_result: ["all-submitted", "some-submitted"] },
    scoutDialog: {
      briefing: "\"Three brokers, three web forms, three minutes each. Spokeo, Whitepages, BeenVerified. These are the highest-traffic people-search sites -- removing yourself here has the biggest impact per minute of effort.\"",
      debrief: {
        "all-submitted": "\"Three down. Most take 24-72 hours to process -- check back in a few days to confirm your listings are gone.\"",
        "some-submitted": "\"Each one you finish is one fewer place your info is listed. Come back for the rest.\"",
        "skip": "\"These are quick wins -- three minutes each. Worth the time.\"",
      },
    },
    estimatedMinutes: 10,
  },
  {
    id: "people_search-fortify-removal-links",
    accountId: "people_search",
    phase: "fortify",
    title: "The Big Purge: Removal Link Brokers",
    briefing: "These brokers have dedicated removal pages. Intelius and TruePeopleSearch require you to find your listing first, then click through to their removal flow. FastPeopleSearch has its own removal portal.",
    steps: [
      { text: 'Intelius: use the suppression request in its privacy center' },
      { text: "TruePeopleSearch: Go to removal page, find your record, submit removal", url: "https://www.truepeoplesearch.com/removal" },
      { text: "FastPeopleSearch: Go to removal, find your listing, click remove", url: "https://www.fastpeoplesearch.com/removal" },
    ],
    debriefQs: OPTOUT_DEBRIEF,
    optOut: { optout_result: ["all-submitted", "some-submitted"] },
    scoutDialog: {
      briefing: "\"Second wave. Intelius, TruePeopleSearch, FastPeopleSearch. Skip tracers and private investigators use these. Each one you remove narrows the field of places someone can look you up for free.\"",
      debrief: {
        "all-submitted": "\"Six brokers down total. You're systematically dismantling your public profile. Most people never get this far.\"",
        "some-submitted": "\"Every form you submit is progress. The links aren't going anywhere.\"",
        "skip": "\"These are slightly lower traffic than the first batch but still widely used. Come back when you have ten minutes.\"",
      },
    },
    estimatedMinutes: 10,
  },
  {
    id: "people_search-fortify-privacy-portals",
    accountId: "people_search",
    phase: "fortify",
    title: "The Big Purge: Privacy Portal Brokers",
    briefing: "The remaining people-search brokers. USPhonebook, ThatsThem and PeopleFinder each have their own opt-out links. Radaris used to have a privacy control center, but its site now shows a court-transfer notice instead.",
    steps: [
      { text: 'Radaris: its site now shows a notice saying the domain was transferred by court order, and no opt-out is left there (checked October 2026). Nothing to submit' },
      { text: "USPhonebook: on the opt-out page, find your listing and submit the opt-out", url: "https://www.usphonebook.com/opt-out" },
      { text: "ThatsThem: on the opt-out page, find your listing and submit the opt-out", url: "https://thatsthem.com/optout" },
      { text: 'PeopleFinder: use the opt-out link on its site', elsewhere: true },
    ],
    debriefQs: OPTOUT_DEBRIEF,
    optOut: { optout_result: ["all-submitted", "some-submitted"] },
    scoutDialog: {
      briefing: "\"The long tail. These individually get less traffic but collectively they're a big surface. Every one you remove is one fewer copy of your personal information floating around for anyone to find. Radaris's site is just a court notice now -- one fewer form for you.\"",
      debrief: {
        "all-submitted": "\"Another batch cleared. The retail layer is thinning out. A few more and we hit the nuclear option.\"",
        "some-submitted": "\"Steady progress. Every form submitted is one fewer listing.\"",
        "skip": "\"Come back in small batches. Two or three at a time is fine.\"",
      },
    },
    estimatedMinutes: 12,
  },
  {
    id: "people_search-reclaim-stragglers",
    accountId: "people_search",
    phase: "reclaim",
    title: "The Stragglers + California DROP",
    briefing: "The last individual brokers -- including MyLife, which publishes a public \"reputation score\" for you -- plus, for California residents, the state's Delete Request and Opt-out Platform (DROP): one deletion request that goes to the data brokers registered in California. To use DROP you must be a California resident.",
    steps: [
      { text: 'MyLife: use its privacy request form to ask for removal of your listing and "reputation score"' },
      { text: 'Nuwber: the site didn’t answer when we checked (October 2026). If you find yourself there later, use its own removal link' },
      { text: 'ClustrMaps: the site didn’t answer when we checked (October 2026). If you find yourself there later, use its own opt-out link' },
      { text: "California residents only: submit one DROP request to the data brokers registered in California", url: "https://privacy.ca.gov/drop/" },
      { text: "Google Results About You: Request removal of personal info from search results", url: "https://support.google.com/websearch/contact/content_removal_form" },
    ],
    debriefQs: OPTOUT_DEBRIEF,
    optOut: { optout_result: ["all-submitted", "some-submitted"] },
    scoutDialog: {
      briefing: "\"MyLife publishes a public 'reputation score' for you that anyone can see -- get it removed. And if you live in California, DROP: one request, and California's Delete Act requires the registered data brokers to process it. Nothing else in data broker defense reaches that far.\"",
      debrief: {
        "all-submitted": "\"People-Search Brokers: liberated. One opt-out at a time, plus DROP for the brokers registered in California. Your name is being scrubbed from the retail layer of the data economy. Brokers re-add you from public records over time -- check back every 3-6 months.\"",
        "some-submitted": "\"If you're in California, DROP alone reaches the registered brokers -- the law says they have to process it. If you can only do one thing in this batch, do that.\"",
        "skip": "\"The DROP platform is the single highest-impact form in this whole district. Start there when you come back.\"",
      },
    },
    estimatedMinutes: 15,
  },

  // ══════════════════════════════════════════════════════
  // EXTENDED BROKER SWEEP (smaller sites that commonly list people)
  // ══════════════════════════════════════════════════════
  {
    id: "people_search-fortify-extended-sweep-1",
    accountId: "people_search",
    phase: "fortify",
    title: "Extended Sweep: Background Check Sites",
    briefing: "These background-check and people-search sites commonly list people's names, addresses, and phone numbers. They're smaller than Spokeo or WhitePages but still serve that up to anyone who searches. Look yourself up on each one first; most have their own opt-out page.",
    steps: [
      { text: "SmartBackgroundChecks: on the removal page, find your record and submit the removal", url: "https://www.smartbackgroundchecks.com/remove" },
      { text: 'AdvancedBackgroundChecks: use the removal link on its site', elsewhere: true },
      { text: 'AdvancedPeopleSearch: its domain is parked now, so there’s nothing left to remove there' },
      { text: 'PrivateEye: it now passes searches on to partner sites and has no removal form of its own (checked October 2026). Nothing to submit there' },
      { text: "SearchPeopleFree: on the opt-out page, find your listing and submit the opt-out", url: "https://www.searchpeoplefree.com/opt-out" },
    ],
    debriefQs: OPTOUT_DEBRIEF,
    optOut: { optout_result: ["all-submitted", "some-submitted"] },
    scoutDialog: {
      briefing: "\"These are the second-tier brokers. Fewer visitors than Spokeo, but they list people all the same. Look yourself up on each one -- if you're there, take it down. Every one you remove shrinks the footprint.\"",
      debrief: {
        "all-submitted": "\"More brokers cleared. You're cutting deeper than most people ever get.\"",
        "some-submitted": "\"Every form counts. Come back for the rest.\"",
        "skip": "\"These are quick — most take under two minutes each.\"",
      },
    },
    estimatedMinutes: 10,
  },
  {
    id: "people_search-fortify-extended-sweep-2",
    accountId: "people_search",
    phase: "fortify",
    title: "Extended Sweep: Phone & People Lookup",
    briefing: "Phone-lookup and people-finder sites that aggregate public records. PeopleWhiz runs a whole network of mirror sites (Peoplewhizr, Peoplewiz, Peoplewizard, etc.) — one opt-out covers them all. SpyDialer, Anywho, and QuickPeopleTrace each need their own removal.",
    steps: [
      { text: 'PeopleWhiz (covers all Peoplewiz* mirrors): use the opt-out link on its site' },
      { text: "SpyDialer: ask for its opt-out link by email (then fill in the form that link opens, to match your listing)", url: "https://www.spydialer.com/optout" },
      { text: 'Anywho: its opt-out link now leads to Spokeo’s opt-out form', url: 'https://www.anywho.com/optout' },
      { text: 'QuickPeopleTrace: use the opt-out link on its site', elsewhere: true },
      { text: 'Usatrace: use the opt-out link on its site' },
    ],
    debriefQs: OPTOUT_DEBRIEF,
    optOut: { optout_result: ["all-submitted", "some-submitted"] },
    scoutDialog: {
      briefing: "\"PeopleWhiz runs a dozen mirror sites under different names — one opt-out nukes them all. The rest are phone-lookup sites that serve up your number to robocallers and scammers.\"",
      debrief: {
        "all-submitted": "\"Mirror network taken down plus the phone-lookup pipeline. That's a big chunk of your exposure gone.\"",
        "some-submitted": "\"The PeopleWhiz one is the highest value — it covers a dozen sites at once.\"",
        "skip": "\"PeopleWhiz alone is worth coming back for. One form, twelve sites.\"",
      },
    },
    estimatedMinutes: 10,
  },
  {
    id: "people_search-fortify-extended-sweep-3",
    accountId: "people_search",
    phase: "fortify",
    title: "Extended Sweep: Professional & B2B",
    briefing: "RocketReach scrapes LinkedIn and public records to build professional profiles — your email, phone, employer, and job title packaged for sales teams and recruiters. FindPeopleSearch used to aggregate public records into searchable profiles; its domain is parked now.",
    steps: [
      { text: 'RocketReach: use its profile removal option (it may ask you to create an account first)' },
      { text: 'FindPeopleSearch: its domain is parked now (checked October 2026), so there’s nothing left to remove there' },
    ],
    debriefQs: OPTOUT_DEBRIEF,
    optOut: { optout_result: ["all-submitted", "some-submitted"] },
    scoutDialog: {
      briefing: "\"RocketReach is the one recruiters and salespeople use. Your work email and phone number are the product. Filing the opt-out cuts the B2B pipeline.\"",
      debrief: {
        "all-submitted": "\"Professional data pipeline severed. Salespeople and cold-callers just lost a source.\"",
        "some-submitted": "\"RocketReach is the priority if you only do one.\"",
        "skip": "\"These are lower urgency than the people-search sites but still worth doing.\"",
      },
    },
    estimatedMinutes: 8,
  },

  // ══════════════════════════════════════════════════════
  // ENTERPRISE DATA AGGREGATORS
  // ══════════════════════════════════════════════════════
  {
    id: "enterprise_data-recon-supply-chain",
    accountId: "enterprise_data",
    phase: "recon",
    title: "Intel Brief: The Data Supply Chain",
    briefing: "People-search sites are the retail end of the data broker economy. Enterprise aggregators are the wholesale end. Companies like LexisNexis, Thomson Reuters, and CoreLogic buy records from courts, utilities, employers, and DMVs -- then repackage everything into profiles they sell to banks, insurers, employers, landlords, and law enforcement. Even if you removed yourself from Spokeo and Whitepages, LexisNexis still has your data because they buy from different sources. You have to opt out of both layers.",
    steps: [
      { text: 'Request your LexisNexis Consumer Disclosure Report. It arrives by mail or download and shows what they hold', url: 'https://consumer.risk.lexisnexis.com/request' },
      { text: 'Request your employment data report from The Work Number (Equifax). The same site offers a data freeze', url: 'https://employees.theworknumber.com/employment-data-report' },
      { text: 'Read Thomson Reuters CLEAR’s privacy page. Thomson Reuters may limit who can get records deleted; you can still submit a request', url: 'https://legal.thomsonreuters.com/en/legal-notices/privacy-records' },
      { text: 'Take in the supply chain: public records → brokers → aggregators → banks, insurers, landlords, law enforcement', elsewhere: true },
    ],
    debriefQs: REPORT_REQUESTS_DEBRIEF,
    scoutDialog: {
      briefing: "\"People-search sites are the corner stores. Enterprise aggregators are the warehouses. LexisNexis sells to law enforcement, insurance, and landlords. Thomson Reuters CLEAR is what investigators actually use to find people. CoreLogic knows every property you've ever rented or owned. And The Work Number, run by Equifax and separate from your credit file, holds employment and salary history from the employers that use it. The supply chain goes: public records flow into brokers, brokers sell to aggregators, aggregators sell to banks, insurers, landlords, and law enforcement. You have to cut the chain at every level.\"",
      debrief: {
        "requested-both": "\"Both requested. When they arrive, you'll see what the wholesale layer holds on you.\"",
        "requested-one": "\"One down. The other report is worth asking for too -- they buy from different sources.\"",
        "not-found": "\"Unusual. Either you're very new to the system or very good at staying out of it.\"",
        "found-some": "\"Some enterprise exposure. Normal -- these companies have been building profiles for decades.\"",
        "found-all": "\"Deep exposure. These aggregators have been compiling your data since before you had an email address. But they're all subject to opt-out laws.\"",
        "skip": "\"This briefing is dense. Come back when you have time to absorb it -- understanding the supply chain matters for what comes next.\"",
      },
    },
    estimatedMinutes: 10,
  },
  {
    id: "enterprise_data-fortify-lexisnexis",
    accountId: "enterprise_data",
    phase: "fortify",
    title: "Opt Out: LexisNexis",
    briefing: "LexisNexis is one of the two largest enterprise data aggregators. They sell your data to law enforcement, insurance companies, landlords, and background check services. Your CLUE report -- your insurance claims history -- lives here. Opting out involves submitting a form and verifying your identity.",
    steps: [
      { text: "Go to the LexisNexis Consumer Opt-Out page", url: "https://consumer.risk.lexisnexis.com/opt" },
      { text: "Select \"Consumer Opt Out\" and fill in your personal information" },
      { text: "They may ask for identity verification -- have your ID ready" },
      { text: "Submit the request -- processing takes several weeks" },
    ],
    debriefQs: DEFENSE_DEBRIEF,
    optOut: { defense_done: ["done", "already-done"] },
    scoutDialog: {
      briefing: "\"LexisNexis has your insurance claims history, address history, and sometimes criminal records. Many landlord background checks and insurance quotes pull from LexisNexis. This is one of the two most important enterprise opt-outs you can do.\"",
      debrief: {
        "done": "\"LexisNexis opt-out submitted. This takes weeks to process -- they're not in a hurry. The prescreen opt-out is your right under the Fair Credit Reporting Act, and where your state's privacy law applies, they have to answer that request too.\"",
        "already-done": "\"Already opted out. Good -- this is one most people never think to do.\"",
        "skip": "\"High priority. LexisNexis feeds data to thousands of downstream services.\"",
      },
    },
    estimatedMinutes: 8,
  },
  {
    id: "enterprise_data-fortify-thomson",
    accountId: "enterprise_data",
    phase: "fortify",
    title: "Opt Out: Thomson Reuters CLEAR",
    briefing: "Thomson Reuters CLEAR is a tool investigators and law enforcement use for skip tracing and background checks. Thomson Reuters settled a California class action over CLEAR for $27.5 million. Thomson Reuters may limit who can get records deleted. Submit the request anyway.",
    steps: [
      { text: 'Open Thomson Reuters’ privacy page for CLEAR records', url: 'https://legal.thomsonreuters.com/en/legal-notices/privacy-records' },
      { text: "Fill in the privacy request, even if you’re not sure it applies to you" },
      { text: "Submit the form -- they may follow up with identity verification" },
    ],
    debriefQs: DEFENSE_DEBRIEF,
    optOut: { defense_done: ["done", "already-done"] },
    scoutDialog: {
      briefing: "\"Thomson Reuters CLEAR is one of the tools law enforcement and private investigators use to find people. They may limit who gets records deleted. Send the request anyway.\"",
      debrief: {
        "done": "\"CLEAR request submitted. They may follow up to verify who you are.\"",
        "already-done": "\"Already submitted. You're thorough.\"",
        "skip": "\"This one matters. Thomson Reuters feeds investigative databases across the country.\"",
      },
    },
    estimatedMinutes: 8,
  },
  {
    id: "enterprise_data-fortify-property",
    accountId: "enterprise_data",
    phase: "fortify",
    title: "Opt Out: CoreLogic & TransUnion TLO",
    briefing: "CoreLogic (now Cotality) holds property records used in many background and tenant checks -- ownership records, and in some cases rental history. TransUnion TLO is TransUnion's skip-tracing product, separate from your credit file. Freezing your credit does NOT freeze TLO. You have to opt out separately.",
    steps: [
      { text: 'CoreLogic (now Cotality): use the Online Privacy Portal on its privacy policy page to ask what it holds, delete it, or opt out of sale. California residents can also call 1-866-221-9291', url: 'https://www.cotality.com/legal/privacy-policy' },
      { text: "Submit a TransUnion consumer privacy request (TLO is included)", url: "https://www.transunion.com/consumer-privacy" },
      { text: "Note: TransUnion TLO is separate from your credit freeze -- opting out here does not affect your credit file or freeze" },
    ],
    debriefQs: OPTOUT_DEBRIEF,
    optOut: { optout_result: ["all-submitted", "some-submitted"] },
    scoutDialog: {
      briefing: "\"CoreLogic holds property records on homes you've owned, and its data feeds many tenant and background checks. TransUnion TLO is their skip-tracing product -- it's a separate database from your credit file. Freezing your credit at TransUnion does NOT freeze TLO. You have to opt out separately. Most people don't know this.\"",
      debrief: {
        "all-submitted": "\"Property and skip-tracing databases -- both processing your removal. Two more layers of the supply chain severed.\"",
        "some-submitted": "\"One down. Come back for the other -- both matter if you've ever rented.\"",
        "skip": "\"If landlords and background checks matter to you, these are high priority.\"",
      },
    },
    estimatedMinutes: 10,
  },
  {
    id: "enterprise_data-reclaim-deep-layer",
    accountId: "enterprise_data",
    phase: "reclaim",
    title: "The Deep Layer: Remaining Aggregators",
    briefing: "The rest of the wholesale layer. Verisk holds insurance claims data. The Work Number, run by Equifax, holds employment and salary records from the employers that use it. Data Axle sells consumer marketing lists. Sift scores the fraud risk of activity on the sites that use it. These are the companies nobody's heard of that have the most data.",
    steps: [
      { text: 'Verisk / ISO ClaimSearch (insurance claims): find the consumer privacy request on Verisk’s privacy page', url: 'https://www.verisk.com/privacy-policies/' },
      { text: 'The Work Number (Equifax): request your employment data report, and freeze it if you want', url: 'https://employees.theworknumber.com/employment-data-report' },
      { text: 'Data Axle: use the consumer choices in its privacy policy', url: 'https://www.data-axle.com/privacy-policy/' },
      { text: 'Sift: read its service privacy notice for how to request or delete your data', url: 'https://sift.com/legal-and-compliance/service-privacy-notice/' },
      { text: 'Merlin Information Services (utility connection records): its site didn’t answer when we checked (October 2026)', elsewhere: true },
      { text: 'Tracers (debt collectors and PIs): find the consumer privacy request on its site' },
    ],
    debriefQs: OPTOUT_DEBRIEF,
    optOut: { optout_result: ["all-submitted", "some-submitted"] },
    scoutDialog: {
      briefing: "\"The deep layer. The Work Number may hold your salary history, and lenders and landlords check it. Verisk holds insurance claims. Sift scores your activity on the sites that use it. Data Axle sells marketing lists. Utility-connection records show when you moved. This is the infrastructure of the surveillance economy. Every form you submit rips another wire out of the machine.\"",
      debrief: {
        "all-submitted": "\"Wholesale-layer requests filed. They take time to process, so watch for the confirmations.\"",
        "some-submitted": "\"Every form is another data pipeline severed. The Work Number and Sift are the ones most people don't know about -- start there.\"",
        "skip": "\"Start with The Work Number when you come back -- it may have your salary history.\"",
      },
    },
    estimatedMinutes: 20,
  },

  // ══════════════════════════════════════════════════════
  // AD & TRACKING NETWORKS
  // ══════════════════════════════════════════════════════
  {
    id: "ad_trackers-recon-understand",
    accountId: "ad_trackers",
    phase: "recon",
    title: "Intel Brief: Ad & Tracking Brokers",
    briefing: "People-search brokers sell your identity. Ad data brokers sell your behavior -- what you browse, buy, search for, and where you go. These profiles include your real name, email, phone, home address, and detailed behavioral data. The distinction matters: people-search opt-outs remove your public records. Ad network opt-outs remove your behavioral profile.",
    steps: [
      { text: 'Check what Google uses for your ads in My Ad Center', url: 'https://myadcenter.google.com/home' },
      { text: 'Check your Meta ad preferences in Accounts Center', url: 'https://accountscenter.facebook.com/ad_preferences' },
      { text: 'On iPhone, check how many apps can track you: Settings → Privacy & Security → Tracking', elsewhere: true },
    ],
    debriefQs: AD_PROFILE_DEBRIEF,
    scoutDialog: {
      briefing: "\"Three layers of data brokers, three kinds of data. People-search sells your identity. Enterprise aggregators sell your records. Ad brokers sell your behavior -- what you buy, where you go, what you read, what you search for. Together, they let a stranger build a complete picture of who you are. We cleared the first two layers. This is the third.\"",
      debrief: {
        "few-signals": "\"Not much to go on. Either you're already using privacy tools or you don't use many apps.\"",
        "some-signals": "\"Some behavioral tracking. Google and Meta are the biggest -- we'll tackle them plus the DAA bulk opt-out.\"",
        "lots-signals": "\"A detailed profile. That's the default for anyone who uses the internet normally. The DAA bulk opt-out is next.\"",
        "not-found": "\"Minimal tracking footprint. Either you're already using privacy tools or you don't use many apps.\"",
        "found-some": "\"Some behavioral tracking. Google and Meta are the biggest -- we'll tackle them plus the DAA bulk opt-out.\"",
        "found-all": "\"Deep behavioral tracking. That's the default for anyone who uses the internet normally. The good news: the DAA's bulk opt-out tries about a hundred ad companies at once.\"",
        "skip": "\"Understanding what's being tracked is step one. Come back when you have a few minutes.\"",
      },
    },
    estimatedMinutes: 8,
  },
  {
    id: "ad_trackers-fortify-bulk",
    accountId: "ad_trackers",
    phase: "fortify",
    title: "Bulk Opt-Out: About 100 Ad Companies",
    briefing: "DAA WebChoices is the bulk opt-out: one run tries to opt this browser out of targeted advertising from about a hundred participating ad companies, by setting an opt-out cookie for each. Browsers that block third-party cookies, including Firefox, Brave and DuckDuckGo, which this mission recommends, can make some or all of those opt-outs fail; the tool shows which ones didn't take. The NAI no longer has a one-click tool: its opt-out page links to each member's own opt-out and offers a Global Privacy Control extension for Chrome. Also: disable your phone's advertising ID (the unique identifier that ties your app usage to your real identity) and install Global Privacy Control (built into Firefox, Brave, and DuckDuckGo), which businesses covered by laws like California's must honor as an opt-out.",
    steps: [
      { text: "Visit the NAI opt-out page -- use its links to members' own opt-outs, or add its Global Privacy Control extension in Chrome", url: "https://thenai.org/how-to-opt-out/" },
      { text: "Run the DAA WebChoices opt-out -- it tries to opt this browser out of the participating companies in one go; a browser that blocks third-party cookies may make some fail", url: "https://optout.aboutads.info/" },
      { text: "Disable your advertising ID -- iOS: Settings → Privacy & Security → Tracking → toggle off; Android: Settings → Privacy → Ads → Delete advertising ID", elsewhere: true },
      // Not a hidden move (Liz 2026-11-18): a new browser leaves the saved passwords behind.
      { text: "Optional: try a browser with Global Privacy Control built in (Firefox, Brave, or DuckDuckGo)", note: [{ label: "Do I have to switch?", text: "No. You can keep the browser you use now. Your saved passwords stay in it. Trying a new one is fine too." }] },
    ],
    debriefQs: OPTOUT_DEBRIEF,
    optOut: { optout_result: ["all-submitted", "some-submitted"] },
    scoutDialog: {
      briefing: "\"One bulk tool and one signpost. DAA WebChoices tries to opt this browser out of about a hundred ad companies in one run -- it works by cookies, so a browser that blocks third-party cookies can make it fail, and it'll tell you which. The NAI page doesn't do a bulk opt-out any more -- it points you to each member's own opt-out, and to a Global Privacy Control extension. Both are industry self-regulation, not law. Global Privacy Control has law behind it: it tells websites you visit not to sell or share your data, and businesses covered by laws like California's must honor it. And disabling your advertising ID breaks the link between your apps and your real identity. This is the most efficient mission in the whole district.\"",
      debrief: {
        "all-submitted": "\"Bulk opt-outs submitted, GPC installed, ad ID disabled. Fewer ad networks can target you on your behavior now. You'll still see ads.\"",
        "some-submitted": "\"DAA WebChoices covers the most ground in one run. Come back for the rest.\"",
        "skip": "\"The DAA tool is the highest leverage here -- one run tries about a hundred ad companies in this browser.\"",
      },
    },
    estimatedMinutes: 10,
  },
  {
    id: "ad_trackers-fortify-platforms",
    accountId: "ad_trackers",
    phase: "fortify",
    title: "Platform Settings: Google, Meta, Apple",
    briefing: "Google, Meta, and Apple are the three biggest advertising platforms. Each has ad personalization settings that control how much of your data feeds their ad targeting. Google and Meta default to maximum tracking. Apple defaults to asking per-app since iOS 14.5. These settings are buried but powerful.",
    steps: [
      { text: 'Google: open My Ad Center and turn off Personalized ads', url: 'https://myadcenter.google.com/home' },
      { text: "Meta: Go to Ad Preferences → Ad Settings, limit data use for ads", url: "https://www.facebook.com/adpreferences/ad_settings" },
      { text: "Apple: read Apple’s page on App Tracking Transparency. Then on your iPhone, open Settings → Privacy & Security → Tracking and turn off any app you don’t want tracking you", url: "https://support.apple.com/en-us/102420" },
    ],
    debriefQs: OPTOUT_DEBRIEF,
    optOut: { optout_result: ["all-submitted", "some-submitted"] },
    scoutDialog: {
      briefing: "\"Every 'personalized experience' toggle is a euphemism for 'we watch what you do and tell advertisers about it.' You can turn most of them off without the service noticeably degrading. They just won't admit that on the settings page.\"",
      debrief: {
        "all-submitted": "\"Big three platforms limited. You'll still see ads -- they just won't be eerily specific about that thing you searched for yesterday.\"",
        "some-submitted": "\"Google and Meta are the two that matter most.\"",
        "skip": "\"Buried but powerful settings. Come back when you have ten minutes.\"",
      },
    },
    estimatedMinutes: 10,
  },
  {
    id: "ad_trackers-reclaim-individual",
    accountId: "ad_trackers",
    phase: "reclaim",
    title: "Individual Opt-Outs: The Invisible Brokers",
    briefing: "These are the behind-the-scenes ad data brokers most people never hear of. LiveRamp ties your offline identity to your online activity. Acxiom has been building consumer profiles since the 1960s. Oracle Data Cloud tracks browsing across millions of sites. These companies are invisible by design -- nobody opts out of a company they've never heard of. That's the business model.",
    steps: [
      { text: 'Opt out of LiveRamp -- they match your real name to your browser cookies', url: 'https://liveramp.com/privacy/my-privacy-choices/' },
      { text: "Opt out of Acxiom -- one of the oldest and largest consumer data brokers", url: "https://www.acxiom.com/opt-out/" },
      { text: 'Oracle Data Cloud / BlueKai: Oracle shut down its advertising business in 2024, so there’s no opt-out left to file', elsewhere: true },
      { text: "Opt out of Lotame (cross-device audience data): its privacy-choices page links the request form", url: "https://www.lotame.com/privacy/information-privacy-choices-services/" },
      { text: "Opt out of Epsilon (its email lists were breached in 2011)", url: "https://legal.epsilon.com/us/consumer-information" },
    ],
    debriefQs: OPTOUT_DEBRIEF,
    optOut: { optout_result: ["all-submitted", "some-submitted"] },
    scoutDialog: {
      briefing: "\"LiveRamp is the company that connects your real name to your browser cookies -- they're the reason ads follow you across devices. Acxiom has been building consumer profiles since before the internet existed. They started with direct mail in the 1960s. These companies are invisible by design. Nobody opts out of a company they've never heard of. That's the business model. Until now.\"",
      debrief: {
        "all-submitted": "\"Ad & Tracking Networks: liberated. Bulk opt-outs, platform settings, and the invisible brokers -- you just disconnected from the behavioral tracking layer. Three layers of the data economy dismantled: retail, wholesale, and advertising.\"",
        "some-submitted": "\"Every opt-out is one fewer company profiling your behavior. Come back for the rest.\"",
        "skip": "\"Lower urgency than people-search and enterprise, but these are the ones that make ads feel like surveillance.\"",
      },
    },
    estimatedMinutes: 15,
  },

  // ══════════════════════════════════════════════════════
  // LOCATION DATA BROKERS
  // ══════════════════════════════════════════════════════
  {
    id: "location_brokers-recon-understand",
    accountId: "location_brokers",
    phase: "recon",
    title: "Intel Brief: Location Data Brokers",
    briefing: "Location data brokers buy raw GPS coordinates from apps on your phone, then sell \"anonymized\" movement patterns. The data is almost never truly anonymous -- a daily path from one house to one workplace can identify one person. This data has been used to track people visiting abortion clinics, mosques, protest sites, and immigration lawyers. X-Mode Social sold location data from Muslim prayer apps to US military contractors. Gravy Analytics was breached in January 2025, exposing millions of people's movements. Near Intelligence sold location data of Planned Parenthood visitors to anti-abortion groups.",
    steps: [
      { text: "Go to your phone's Location Services settings (iOS: Settings → Privacy & Security → Location Services)" },
      { text: "Count how many apps have \"Always\" access vs \"While Using\" vs \"Never\"" },
      { text: "Look for apps that have no reason to know your location -- games, calculators, flashlights, social media" },
      { text: "Note: every app with location permission is a potential feed into the location data pipeline" },
    ],
    debriefQs: [
      {
        id: "location_review",
        label: "How many apps have location access?",
        options: [
          { value: "few-apps", text: "Very few -- most are set to Never", severity: "safe" },
          { value: "more-than-expected", text: "More than I expected", severity: "warn" },
          { value: "many-apps", text: "Dozens of apps have location permission", severity: "crit" },
          { value: "skip", text: "I'll check later", severity: "skip" },
        ],
      },
    ],
    scoutDialog: {
      briefing: "\"This is where privacy becomes a safety issue. Location data has been used to track people visiting abortion clinics, mosques, protest sites, and immigration lawyers. This isn't theoretical -- it happened. X-Mode Social sold GPS data from Muslim prayer apps to US military contractors. Location data from the broker Near Intelligence was used by an anti-abortion group to target people who visited 600 Planned Parenthood locations; Near was already in bankruptcy when Senator Wyden made that public in 2024. Gravy Analytics was breached in 2025 and millions of people's movements were dumped online. The data comes from apps on your phone. Every app with location permission is a potential feed into this pipeline.\"",
      debrief: {
        "few-apps": "\"Tight permissions. Most apps should be 'While Using' or 'Never.' You're ahead of most people on the most sensitive data category.\"",
        "more-than-expected": "\"More than expected. That's normal -- apps ask for location during setup and most people tap Allow without thinking. Time to review and tighten.\"",
        "many-apps": "\"Dozens of feeds into the location data market. Let's shut most of them off.\"",
        "skip": "\"Come back to this. Location data is the most sensitive thing data brokers trade.\"",
      },
    },
    estimatedMinutes: 8,
  },
  {
    id: "location_brokers-fortify-phone",
    accountId: "location_brokers",
    phase: "fortify",
    title: "Lock Down Phone Location Permissions",
    briefing: "The most effective defense against location data brokers is restricting which apps can see your GPS. Set everything to \"While Using\" or \"Never\" except navigation apps. Apps set to \"Always\" broadcast your coordinates around the clock -- that data enters the ad bidstream and can be bought by anyone.",
    steps: [
      { text: "Open Settings → Privacy & Security → Location Services on your phone" },
      { text: "Review every app." },
      { text: "Set most to \"While Using\" or \"Never\"" },
      { text: "Only maps and ride-sharing should be \"While Using.\" Nothing should be \"Always\" unless you have a specific reason" },
      { text: "Deny location entirely to games, calculators, flashlights, shopping apps, and social media" },
    ],
    debriefQs: DEFENSE_DEBRIEF,
    scoutDialog: {
      briefing: "\"An app set to 'Always' can send your location whenever it likes, and some of that data has been sold through the ad bidstream -- to investors, governments, anti-abortion groups and military contractors. Set everything to 'While Using' or 'Never.' Your flashlight does not need to know where you are.\"",
      debrief: {
        "done": "\"Location permissions locked down. You just cut off the primary data feed that location brokers rely on.\"",
        "already-done": "\"Already locked down. Good -- you're ahead of most people on the most sensitive category of data.\"",
        "skip": "\"This is the single most impactful thing you can do for location privacy. Five minutes in Settings.\"",
      },
    },
    estimatedMinutes: 8,
  },
  {
    id: "location_brokers-fortify-optout",
    accountId: "location_brokers",
    phase: "fortify",
    title: "Opt Out: Location Data Companies",
    briefing: "Individual opt-outs from the major location data brokers. Most require an email rather than a web form -- these companies don't make it easy. SafeGraph sells foot-traffic data. X-Mode (now Outlogic) sold prayer app data to the military. Gravy Analytics was breached in 2025.",
    steps: [
      { text: "Opt out of SafeGraph -- email privacy@safegraph.com citing your right to data deletion", url: "https://www.safegraph.com/privacy-policy" },
      { text: 'X-Mode Social (later Outlogic): an FTC order bars it from selling sensitive location data, and its opt-out page no longer works', elsewhere: true },
      { text: 'Opt out of Placer.ai -- use the contact in its privacy policy', url: 'https://www.placer.ai/privacy-policy/consumer-privacy-policy' },
      { text: 'Opt out of Gravy Analytics (it now does business as Unacast) -- use its Opt Out & Do Not Sell form. An FTC order also limits its use of sensitive location data', url: 'https://gravyanalytics.com/opt-out-do-not-sell' },
    ],
    debriefQs: OPTOUT_DEBRIEF,
    optOut: { optout_result: ["all-submitted", "some-submitted"] },
    scoutDialog: {
      briefing: "\"These companies buy your GPS data from apps, package it into movement profiles, and sell it. SafeGraph to businesses. X-Mode to US military contractors. Near Intelligence to anti-abortion groups. Most hide their opt-outs behind email addresses instead of web forms. They're betting you won't bother. Prove them wrong.\"",
      debrief: {
        "all-submitted": "\"Location broker opt-outs submitted. Email ones take longer -- follow up if you don't get confirmation within 30 days.\"",
        "some-submitted": "\"Partial progress. SafeGraph, Placer.ai and Gravy Analytics are the ones with a working route today.\"",
        "skip": "\"Location data is the most sensitive category. Come back when you can send a few emails.\"",
      },
    },
    estimatedMinutes: 12,
  },
  {
    id: "location_brokers-reclaim-legal",
    accountId: "location_brokers",
    phase: "reclaim",
    title: "Legal Tools: DROP + GDPR + Complaints",
    briefing: "For location brokers without opt-out pages -- or to catch ones you missed -- use the legal tools. If you're in California, DROP reaches the brokers registered there. GDPR erasure requests work for EU/UK data. And filing complaints creates the paper trail regulators use to build enforcement cases -- the FTC has brought cases against several location brokers since 2024.",
    steps: [
      { text: "Submit through California DROP (covers Gravy Analytics, registered as Unacast, and its Venntel unit, and hundreds more)", url: "https://privacy.ca.gov/drop/" },
      { text: "Generate a GDPR erasure request if applicable (EU/UK)", url: "https://www.datarequests.org/generator/" },
      { text: "If any broker ignores your request: file an FTC complaint", url: "https://reportfraud.ftc.gov/" },
      { text: 'Also file with the California Privacy Protection Agency (CPPA)', url: 'https://cppa.ca.gov/webapplications/complaint' },
    ],
    debriefQs: OPTOUT_DEBRIEF,
    optOut: { optout_result: ["all-submitted", "some-submitted"] },
    scoutDialog: {
      briefing: "\"When there is no opt-out page, that does not mean no legal obligation to delete your data. Having no web form is a bet that you won't send a letter. Make them lose that bet. The FTC has brought cases against several location data brokers since 2024, and its orders restrict selling sensitive location data and cover the location data they'd already collected. Your request matters even when it's ignored -- it becomes evidence in the next enforcement case. Your letter is part of the paper trail that makes lawsuits and regulations possible.\"",
      debrief: {
        "all-submitted": "\"Location Data Brokers: liberated. Phone permissions locked, individual opt-outs sent, legal tools deployed. You've dismantled the location tracking layer as thoroughly as an individual can. Check phone permissions whenever you install a new app.\"",
        "some-submitted": "\"California DROP is the highest leverage. One form, hundreds of brokers.\"",
        "skip": "\"The DROP platform is the most important tool here. Start there when you come back.\"",
      },
    },
    estimatedMinutes: 10,
  },

  // ══════════════════════════════════════════════════════
  // GOVERNMENT ID DEFENSE
  // ══════════════════════════════════════════════════════
  {
    id: "govt_id_defense-recon-who-has-it",
    accountId: "govt_id_defense",
    phase: "recon",
    title: "Survey: Who Has Your Government ID?",
    briefing: "Your driver's license isn't just in your wallet -- it's in databases at every service that ever asked you to verify your identity. When one gets breached, attackers get a copy. Unlike a password, you can't change your face or license number. The list is longer than you think: banks, employers, landlords, car rental, rideshare, crypto, dating apps, telehealth, insurance, background check companies, and the ID verification services themselves (ID.me, Jumio, Onfido).",
    steps: [
      { text: "Think through every time you uploaded or showed a photo of your ID" },
      { text: "Banks, employers (I-9 verification), landlords (rental applications)" },
      { text: "Car rental, rideshare/gig platforms (Uber, Lyft), crypto exchanges (Coinbase, Kraken)" },
      { text: "Dating apps with verification, social media verification, age verification services" },
      { text: "Online notary, telehealth, insurance, hotels, background check companies (Checkr, HireRight)" },
      { text: "ID verification services themselves: ID.me, Jumio, Onfido -- and government portals that use them" },
    ],
    debriefQs: ID_SURVEY_DEBRIEF,
    scoutDialog: {
      briefing: "\"The list is longer than you think. Every time someone asked for a photo of your ID, that photo went into a database. And the ID verification services -- ID.me, Jumio, Onfido -- are the companies that other companies hire to check your license. A single breach at one of them exposes millions of government IDs at once. You cannot un-breach a driver's license. The defense is layering other protections on top.\"",
      debrief: {
        "few": "\"Limited exposure. Still worth setting up the layered defenses -- IRS PIN and SSA lock are free and close common identity theft routes.\"",
        "moderate": "\"More than expected. Each service with your ID is a potential breach surface. Let's layer defenses.\"",
        "many": "\"Widely distributed. The defense isn't retrieval -- it's layering: credit freeze (done), IRS PIN, SSA lock, fraud alerts. These make a stolen ID much harder to exploit.\"",
        "skip": "\"Think about this when you have time. The list is longer than most people expect.\"",
      },
    },
    estimatedMinutes: 8,
  },
  {
    id: "govt_id_defense-fortify-irs-pin",
    accountId: "govt_id_defense",
    phase: "fortify",
    title: "Get an IRS Identity Protection PIN",
    briefing: "An IRS IP PIN is a six-digit number that has to be on any return filed with your SSN. An e-filed return without the right IP PIN is rejected; a paper return is delayed while the IRS verifies it. Without one, someone with your SSN can file a fraudulent return and claim your refund. It's free, and a new PIN is issued each year.",
    steps: [
      { text: "Go to the IRS IP PIN request tool", url: "https://www.irs.gov/identity-theft-fraud-scams/get-an-identity-protection-pin" },
      { text: "Click \"Get an IP PIN\" and verify your identity (through ID.me: your SSN or ITIN and a photo ID)" },
      { text: "The IRS generates a six-digit PIN for the current tax year" },
      { text: "Save the PIN with your tax documents -- you'll need it when filing your return" },
    ],
    debriefQs: DEFENSE_DEBRIEF,
    scoutDialog: {
      briefing: "\"After the Equifax breach, assume someone has your SSN. One use of a stolen Social Security number is a fraudulent tax return -- file before you do, claim your refund, disappear. The IRS IP PIN blocks that. Six digits, issued every year. An e-filed return without the right IP PIN is rejected; a paper return is delayed while the IRS verifies it. It's free.\"",
      debrief: {
        "done": "\"IRS PIN set. A return filed with your SSN now needs that code, or it's rejected or held for verification.\"",
        "already-done": "\"Already set up. You refresh it each year, right?\"",
        "skip": "\"High priority if tax season is approaching. A fake return is one of the ways a stolen SSN gets used.\"",
      },
    },
    estimatedMinutes: 10,
  },
  {
    id: "govt_id_defense-fortify-ssa-lock",
    accountId: "govt_id_defense",
    phase: "fortify",
    title: "Lock Down Your SSA Record",
    briefing: "Your Social Security record has an online door: my Social Security. Opening your own account makes it harder for someone else to open one in your name and change your direct deposit. If your SSN has been compromised, SSA can Block Electronic Access: no one, including you, can see or change your record online or through its automated phone line until you ask SSA to remove the block.",
    steps: [
      { text: "Go to my Social Security", url: "https://www.ssa.gov/myaccount/" },
      { text: "Create an account if you don't have one, with a unique password and two-factor" },
      { text: "If your SSN has been compromised: call SSA at 1-800-772-1213 (TTY 1-800-325-0778) and ask to Block Electronic Access", elsewhere: true },
      { text: "Note: the block also stops you using your record online. To remove it, call SSA again and prove who you are" },
    ],
    debriefQs: DEFENSE_DEBRIEF,
    scoutDialog: {
      briefing: "\"Open your own my Social Security account before someone else tries. And if your SSN is out there, SSA can block electronic access to your record entirely. It's a phone call.\"",
      debrief: {
        "done": "\"Done. Your SSA record is yours, and harder for anyone else to reach online.\"",
        "already-done": "\"Already locked. Smart -- SSA fraud is one of the harder kinds to untangle.\"",
        "skip": "\"Creating the account is itself a defense. Come back when you have ten minutes.\"",
      },
    },
    estimatedMinutes: 10,
  },
  {
    id: "govt_id_defense-reclaim-credit-check",
    accountId: "govt_id_defense",
    phase: "reclaim",
    title: "Pull Credit Reports & Check for Fraud",
    briefing: "Even with a credit freeze, pull your actual credit reports to check for accounts you didn't open. AnnualCreditReport.com gives you free reports from all three bureaus. If you find anything, IdentityTheft.gov generates an official FTC report and a personalized recovery plan -- you don't have to figure it out alone.",
    steps: [
      { text: "Go to AnnualCreditReport.com -- the only official free credit report site", url: "https://www.annualcreditreport.com/" },
      { text: "Pull reports from Equifax, Experian, and TransUnion" },
      { text: "Review every account listed -- look for anything you don't recognize" },
      { text: "If you find fraud: file a report at IdentityTheft.gov for a recovery plan", url: "https://www.identitytheft.gov/" },
    ],
    debriefQs: CREDIT_CHECK_DEBRIEF,
    scoutDialog: {
      briefing: "\"Credit reports are the definitive record of accounts opened in your name. If someone used your identity, it shows up here -- credit cards, loans, phone contracts. AnnualCreditReport.com is the only official site -- ignore any others. If you find something, IdentityTheft.gov generates an official FTC report and a step-by-step recovery plan.\"",
      debrief: {
        "all-clean": "\"Government ID Defense: liberated. Credit frozen, IRS PIN set, SSA locked, credit reports verified clean. You've layered the main defenses against identity theft. Your face and license number can't be changed -- but you've made them much harder to exploit.\"",
        "found-something": "\"Found something. Don't panic -- go to IdentityTheft.gov. It generates an official FTC report and walks you through recovery step by step.\"",
        "found-fraud": "\"Multiple fraudulent accounts. Serious but recoverable. IdentityTheft.gov gives you an official report and a personalized plan. With credit frozen and IRS PIN set, the bleeding is stopped -- now we clean up.\"",
        "skip": "\"Pulling credit reports is the final verification. Come back when you have twenty minutes.\"",
      },
    },
    estimatedMinutes: 15,
  },
];
