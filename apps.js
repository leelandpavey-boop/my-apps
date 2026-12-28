// The apps on the home page, in order. To add one: put the app in its own folder
// with an icon-180.png, then add an entry here.
// For something private that lives elsewhere, use `url` and `icon` in place of `folder`.
// This site is public: never put private content in it, only the link.
const APPS = [
  { folder: 'numeral', name: 'Numeral', about: 'Learn Roman numeral chords, patterns and tones', color: '#1d56c9' },
  { folder: 'marathons', name: 'Marathons', about: 'Countdown to Tokyo and London', color: '#0b2a66' },
  { url: 'https://claude.ai/artifact/5qckwZ9GdMTQijqVYE6iUD', icon: 'icons/plan.png', name: 'Training plan', about: 'Private. Opens in Claude, sign-in needed', color: '#b3213a' },
];
if (typeof module !== 'undefined') module.exports = APPS;
