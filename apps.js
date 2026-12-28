// The apps on the home page, in order. To add one: put the app in its own folder
// with an icon-180.png, then add an entry here.
// For something private that lives elsewhere, use `url` and `icon` in place of `folder`.
// This site is public: never put private content in it, only the link.
// Exception, by the owner's choice: run-hq/ and piano-hq/ hold personal training and practice data.
// They are built and uploaded by tools/publish in garmin-dashboard on the Mac; don't edit them here.
const APPS = [
  { folder: 'numeral', name: 'Numeral', about: 'Learn Roman numeral chords, patterns and tones', color: '#1d56c9' },
  { folder: 'chord-listener', name: 'Chord listener', about: 'Hear famous chord patterns in any key', color: '#74112d' },
  { folder: 'drum-box', name: 'Drum box', about: '80s drum grooves and backing tracks for your songs', color: '#a63410' },
  { folder: 'piano-quiz', name: 'Piano quiz', about: 'Questions from piano lessons and Grade 3', color: '#0b6b5e' },
  { folder: 'run-hq', name: 'RUN HQ', about: 'Training, race plan, fitness and form. Data uploaded hourly from the Mac', color: '#c2410c' },
  { folder: 'piano-hq', name: 'Piano HQ', about: 'Lessons, practice and the intros medley', color: '#4c2a85' },
  { folder: 'marathons', name: 'Marathons', about: 'Countdown to Tokyo and London', color: '#0b2a66' },
  { url: 'https://claude.ai/artifact/5qckwZ9GdMTQijqVYE6iUD', icon: 'icons/plan.png', name: 'Training plan', about: 'Private. Opens in Claude, sign-in needed', color: '#b3213a' },
];
if (typeof module !== 'undefined') module.exports = APPS;
