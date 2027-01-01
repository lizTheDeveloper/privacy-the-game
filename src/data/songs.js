// Memento Multiverse's anti-scam songs, taught where they fit (Liz 2026-12-31). The clips are files
// on our own site (src/media/songs/<slug>/): nothing is fetched from YouTube, which is a plain link.
// `teaches` is the plain line; `hook` is the rule as it is sung. No dollar figures on a song screen.
const yt = (id) => `https://www.youtube.com/watch?v=${id}`;
const short = (id) => `https://www.youtube.com/shorts/${id}`;

export const ARTIST = 'Memento Multiverse';

// The quick quest each song leads to (data/quests.js), and what its big button says.
export const SONG_QUESTS = {
  'holiday-grandma': 'Help an older relative stay safe',
  'scam-contact': 'I got a scam call, text, or email',
  'easy-money': 'Someone offered me easy money',
};

export const SONGS = [
  {
    slug: 'dial-it-yourself', title: 'Hang Up and Dial It Yourself', quest: 'scam-contact', youtube: yt('045eoKyXSWA'),
    teaches: 'Caller ID can be faked. Hang up, and call a number you already have.',
    hook: 'Hang up, and dial it yourself.',
  },
  {
    slug: 'whats-our-word', title: 'What’s Our Word?', quest: 'holiday-grandma', youtube: short('evfPL7yEKWk'),
    teaches: 'A voice can be copied. Pick a word only your family knows, and ask for it.',
    hook: 'If it’s really you, then tell me our word.',
  },
  {
    slug: 'call-me-anyway', title: 'Call Me Anyway, Mama', quest: 'holiday-grandma', youtube: yt('XbnkCwa0lOc'),
    teaches: 'It’s OK to tell your family about a scam, even after you paid.',
    hook: 'Call me anyway, even if you already paid.',
  },
  {
    slug: 'never-pay-in-gift-cards', title: 'Never Pay in Gift Cards', quest: 'scam-contact', youtube: short('s-wVOXXvoCw'),
    teaches: 'Someone who calls and asks you to pay with gift cards is a scammer.',
    hook: 'Never pay in gift cards.',
  },
  {
    slug: 'hurry-and-hush', title: 'Hurry and Hush', quest: 'scam-contact', youtube: yt('53-jT3KnT0s'),
    teaches: '“Hurry” and “keep it secret” are warning signs. Slow down and tell someone.',
    hook: 'When it’s hurry and it’s hush, that’s the tell.',
  },
  {
    slug: 'dont-pass-it-on', title: 'Don’t Pass It On', quest: 'easy-money', youtube: short('ye5LE_D4XQA'),
    teaches: 'Asked to take in money or packages and send them on? Stop, and tell your bank.',
    hook: 'Don’t pass it on, tell your bank.',
  },
  {
    slug: 'dont-lend-your-card', title: 'Don’t Lend Your Card', quest: 'easy-money', youtube: short('ajTanoPp0k8'),
    teaches: 'Never let anyone use your bank card or your bank account.',
    hook: 'Don’t lend your card.',
  },
  {
    slug: 'real-jobs-dont-move-money', title: 'Real Jobs Don’t Move Money', quest: 'easy-money', youtube: short('WwQWeD2nGhI'),
    teaches: 'A “job” that has you move money or packages for someone is a scam.',
    hook: 'Real jobs don’t move money.',
  },
  {
    slug: 'nobody-real-gets-paid', title: 'Nobody Real Gets Paid That Way', quest: 'scam-contact', youtube: yt('O_mdvV4IVZc'),
    teaches: 'A caller who demands gift cards, gold, mailed cash, a wire or crypto is a scammer.',
    hook: 'Nobody real gets paid that way.',
  },
];

export const songBySlug = (slug) => SONGS.find((s) => s.slug === slug) || null;

export const songMedia = (slug) => ({ clip: `media/songs/${slug}/rc.mp4`, poster: `media/songs/${slug}/poster.jpg` });

// Where a song teaches. brief: on the mission's first screen (two at most). steps: on the step whose
// text matches, on that step's own screen (one at most).
export const SONG_SPOTS = {
  'scam_defense-fortify-holiday-grandma': {
    brief: ['whats-our-word', 'call-me-anyway'],
    steps: [[/^Pick a family code word/, 'whats-our-word']],
  },
  'sim_protection-fortify-pin': { brief: ['dial-it-yourself', 'never-pay-in-gift-cards'] },
  'scam_defense-fortify-tools': { brief: ['hurry-and-hush', 'nobody-real-gets-paid'] },
  'scam_defense-fortify-easy-money': {
    brief: ['dont-pass-it-on', 'real-jobs-dont-move-money'],
    steps: [
      [/send money on/, 'dont-pass-it-on'],
      [/job/, 'real-jobs-dont-move-money'],
      [/bank card/, 'dont-lend-your-card'],
    ],
  },
};

// On the Quick Quest list itself: two at most.
export const QUEST_LIST_SONGS = ['whats-our-word', 'dial-it-yourself'];

export function stepSong(missionId, step) {
  const spot = SONG_SPOTS[missionId]?.steps?.find(([re]) => re.test(step?.text || ''));
  return spot ? songBySlug(spot[1]) : null;
}
