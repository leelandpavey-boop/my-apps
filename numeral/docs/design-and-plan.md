# Numeral: design and plan (approved 2026-12-28)

**Why:** help one learner understand Roman numeral chords, their tones and common patterns, in any key.

**Approach:** Home Screen web app (no Mac or developer account needed). Considered: native Swift
(needs Xcode, untestable here) and a cross-platform wrapper (same Mac requirement, more parts).

**What it does**
- Key picker (12 tonics, major/minor) is always visible.
- Chords: every numeral in the key; hear it, see it on a piano, see each tone's role; 7ths switch.
- Patterns: common progressions, played with the current chord lit; build and save your own.
- Practice: name the chord, name the notes, name by ear; score kept; misses come back.
- Notes are spelled for the key. No accounts; progress stays on the device.
- Minor shows both v and V (V uses the raised 7th). Minor numerals count from the minor scale, so VI, not bVI.

**Not doing:** inversions, secondary dominants, instruments other than piano.

**Parts**
1. `theory.js`: pure music logic and quiz questions. Tests: `node --test`.
2. `app.js`, `index.html`: screens, sound (Web Audio), saved state.
3. `manifest.webmanifest`, `sw.js`, icons: Home Screen install and offline use.

**Watch for:** double sharps (V in G# minor), storage blocked, key or mode changed mid-playback,
iPhone silent switch, two quiz options that read the same.
