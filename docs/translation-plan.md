# Translated Simple mode: plan and decisions

From the 2026-12 Simple mode walkthrough review: read-aloud helps people who read slowly, but it does nothing for someone who doesn't understand the English. The fix that helps them is translated text, with the read-aloud in the same language. This page lays out what exists, the choices that are Liz's, and the work once those are made. Nothing here is built yet.

## What exists

- **The text is English strings in the mission data.** About 388 built-in missions live in `src/data/missions*.js`. Simple mode's short versions are in `src/data/phone-steps.js`, `src/data/mission-simple.js` and `src/data/simple-report.js`, and `plainWords()` in `src/utils/reading.js` swaps game words for plain ones. There is no lookup by language: each screen reads its English string directly.
- **Scout's recorded voice is keyed by the English text.** `src/data/voice-ids.txt` holds a hash of each line's text, and `collective/voice-lines.json` is generated from the data by `scripts/voice-lines.mjs`. A translated line would get a new hash with no recording, so it falls back to the browser's voice.
- **The browser voice is fixed to English.** `src/utils/read-aloud.js` sets `u.lang = 'en-US'`. It runs on the device and sends nothing anywhere, which is the reason it's the fallback.
- **Outside sites carry their own labels.** Steps quote buttons and menus exactly ("Password Checkup", "Your Addresses"). Apple, Google, Amazon and Microsoft translate their own pages to match the browser or account language, so the label a player sees depends on that setting, not on ours. Most data-broker opt-out pages are English only.

## Decisions for Liz

1. **Which languages, in what order.** Spanish reaches the most US players who are learning English. After that, the candidates depend on who the school and its partners serve (for example Chinese, Vietnamese, Tagalog, Arabic or Haitian Creole). Recommendation: Spanish alone first, then add languages based on who actually uses it.
2. **Who checks each translation.** Machine translation can make a first draft, but it can't be trusted for safety lines ("never enter your password here") or for steps that name buttons. Recommendation: no language ships until a fluent reviewer has read every line, and the safety lines get a second reviewer.
3. **How outside labels appear.** Choices:
   - (a) Show the label in the player's language, with the English one in brackets.
   - (b) Show only the English label, with a translated explanation.
   - (c) Ask once which language their phone and accounts use, and show labels in that language.

   Recommendation: (a). It works whichever language the outside site shows, and (c) can come later.
4. **Voice.** Choices:
   - (a) The browser's own voice in that language. It's free and private, but quality varies by device.
   - (b) Record Scout in each language, which costs money and needs a voice for every language.

   Recommendation: (a) first; record Scout only for a language that sticks.
5. **Scope.** Simple mode only, or the whole game? Recommendation: Simple mode, plus the broker opt-out steps those players reach. Advanced-mode lore and Scout's long dialogue stay in English.

## Work, once decided

1. **A text lookup.** Move the Simple-mode strings behind one function keyed by language, with English as the fallback, so a missing translation shows English rather than nothing. Add a language choice to the start screen next to the Simple / Advanced choice, and store it in `rc.state`. Add a test that fails when a Simple-mode string has no English key.
2. **Matching voice.** Set `u.lang` from the chosen language, and send only English lines to Scout's recorded voice. The rule that nothing leaves the device stays as it is.
3. **The first language.** Do a full draft, have a fluent reviewer read every line, show outside labels as chosen in decision 3, and keep a list of lines that still need review so they show English until they're checked.
4. **Test with people.** Test with players whose first language it is, recruited separately from people who need help with reading, memory or technology, as the review asked. The test is whether they finish a mission and say what it did, not whether they liked it.
