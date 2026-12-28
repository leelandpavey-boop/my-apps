// Pure music logic: no screen, no sound. Notes are plain text ("F#", "Bb"); pretty() makes them ♯ and ♭.
(function (root) {
const LETTERS = 'CDEFGAB', PCS = [0, 2, 4, 5, 7, 9, 11];
const STEPS = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] };
const KEYS = {
  major: ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'],
  minor: ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'],
};
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const QUAL = {
  maj: { semis: [0, 4, 7], suffix: '', label: 'major' },
  min: { semis: [0, 3, 7], suffix: 'm', label: 'minor' },
  dim: { semis: [0, 3, 6], suffix: 'dim', label: 'diminished' },
  maj7: { semis: [0, 4, 7, 11], suffix: 'maj7', label: 'major 7th' },
  dom7: { semis: [0, 4, 7, 10], suffix: '7', label: 'dominant 7th' },
  min7: { semis: [0, 3, 7, 10], suffix: 'm7', label: 'minor 7th' },
  hdim7: { semis: [0, 3, 6, 10], suffix: 'm7b5', label: 'half-diminished 7th' },
};
const ROLE = { 0: 'root', 3: 'minor 3rd', 4: 'major 3rd', 6: 'flat 5th', 7: '5th', 10: 'minor 7th', 11: 'major 7th' };
const TRIADS = {
  major: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'],
  minor: ['i', 'ii°', 'III', 'iv', 'v', 'V', 'VI', 'VII'],
};
const SEVENTHS = {
  major: ['Imaj7', 'ii7', 'iii7', 'IVmaj7', 'V7', 'vi7', 'viiø7'],
  minor: ['i7', 'iiø7', 'IIImaj7', 'iv7', 'v7', 'V7', 'VImaj7', 'VII7'],
};
// home = at rest, away = moving, pull = wants to resolve
const FN = {
  major: ['home', 'away', 'home', 'away', 'pull', 'home', 'pull'],
  minor: ['home', 'away', 'home', 'away', 'pull', 'away', 'pull'],
};

const mod = (n, m) => ((n % m) + m) % m;
const acc = s => [...s].reduce((n, c) => n + (c === '#' ? 1 : c === 'b' ? -1 : 0), 0);
const pc = name => mod(PCS[LETTERS.indexOf(name[0])] + acc(name.slice(1)), 12);
const pretty = s => s.replace(/([A-G])([#b]+)/g, (_, l, a) => l + a.replace(/#/g, '♯').replace(/b/g, '♭'))
  .replace('b5', '♭5').replace(/b(?=[IVX])/gi, '♭');

// The note `letters` letter names and `semis` half steps above `from`, spelled with the right letter.
function up(from, letters, semis) {
  const letter = LETTERS[(LETTERS.indexOf(from[0]) + letters) % 7];
  const d = mod(pc(from) + semis - pc(letter) + 6, 12) - 6;
  return letter + (d > 0 ? '#' : 'b').repeat(Math.abs(d));
}
const scale = (key, mode) => STEPS[mode].map((s, i) => up(key, i, s));

function parse(tok) {
  const m = /^([b#]?)(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(°|ø)?(maj7|7)?$/.exec(tok);
  if (!m) throw new Error('Not a chord numeral: ' + tok);
  const [, a, num, sym, ext] = m, upper = num === num.toUpperCase();
  const q = sym === '°' ? 'dim' : sym === 'ø' ? 'hdim7'
    : ext === 'maj7' ? 'maj7' : ext ? (upper ? 'dom7' : 'min7') : upper ? 'maj' : 'min';
  return { shift: acc(a), degree: ROMAN.indexOf(num.toUpperCase()), q, upper };
}
function build(rootName, q) {
  const base = 60 + pc(rootName);
  return QUAL[q].semis.map((s, i) => ({ name: up(rootName, i * 2, s), role: ROLE[s], semis: s, midi: base + s }));
}
function chord(tok, key, mode) {
  const p = parse(tok), rootName = up(key, p.degree, STEPS[mode][p.degree] + p.shift);
  const notes = build(rootName, p.q), sc = scale(key, mode);
  return { tok, degree: p.degree, q: p.q, label: QUAL[p.q].label, root: rootName, name: rootName + QUAL[p.q].suffix,
    fn: p.shift ? 'away' : FN[mode][p.degree], notes, outside: notes.filter(n => !sc.includes(n.name)).map(n => n.name) };
}
const numerals = (mode, sevenths) => (sevenths ? SEVENTHS : TRIADS)[mode];
const sameTonic = (key, mode) => KEYS[mode].find(k => pc(k) === pc(key));

const TRAP = { maj: 'min', min: 'maj', dim: 'min', maj7: 'dom7', dom7: 'maj7', min7: 'dom7', hdim7: 'min7' };
function shuffle(a, rnd) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function question(item, rnd = Math.random) {
  const { type, key, mode, tok } = item, c = chord(tok, key, mode), seventh = c.notes.length === 4;
  const list = ns => pretty(ns.map(n => n.name).join(' '));
  const text = x => type === 'ear' ? pretty(x.tok) : type === 'notes' ? list(x.notes) : pretty(x.name);
  const answer = text(c), wrong = new Set();
  // One option has the right root but the wrong quality: the mistake worth catching.
  if (type === 'name') wrong.add(pretty(c.root + QUAL[TRAP[c.q]].suffix));
  if (type === 'notes') wrong.add(list(build(c.root, TRAP[c.q])));
  for (const t of shuffle(numerals(mode, seventh), rnd)) wrong.add(text(chord(t, key, mode)));
  wrong.delete(answer);
  return { ...item, chord: c, answer, options: shuffle([answer, ...[...wrong].slice(0, 3)], rnd) };
}

const PATTERNS = [
  { id: 'pop', mode: 'major', name: 'Four-chord pop', seq: ['I', 'V', 'vi', 'IV'], why: 'Starts at rest, stretches to V, then lands on vi instead of going home. IV leads softly back to I, so it can loop forever.' },
  { id: '251', mode: 'major', name: 'Jazz ii–V–I', seq: ['ii7', 'V7', 'Imaj7'], why: 'Each root falls a fifth: 2 to 5 to 1. The 7th of each chord slips down a step to become the 3rd of the next.' },
  { id: '145', mode: 'major', name: 'Three-chord song', seq: ['I', 'IV', 'V', 'I'], why: 'The three major chords of the key. Together they contain every note of the scale, so they can harmonize almost any simple tune.' },
  { id: 'blues', mode: 'major', name: '12-bar blues', seq: ['I7','I7','I7','I7','IV7','IV7','I7','I7','V7','IV7','I7','V7'], why: 'Every chord is a dominant 7th, even I. That adds notes from outside the key, and the clash with the major scale is the blues sound.' },
  { id: '50s', mode: 'major', name: 'Doo-wop', seq: ['I', 'vi', 'IV', 'V'], why: 'I to vi to IV: the root drops a third each time and two notes stay put. Then V pulls you back to the start.' },
  { id: 'sad', mode: 'major', name: 'Pop from vi', seq: ['vi', 'IV', 'I', 'V'], why: 'The same four chords as four-chord pop, started from vi. Beginning on the minor chord makes the loop feel darker.' },
  { id: 'turn', mode: 'major', name: 'Turnaround', seq: ['Imaj7', 'vi7', 'ii7', 'V7'], why: 'From vi on, each root falls a fifth: 6 to 2 to 5 and back to 1. Jazz tunes use it to circle back to the top.' },
  { id: 'canon', mode: 'major', name: 'Pachelbel’s Canon', seq: ['I', 'V', 'vi', 'iii', 'IV', 'I', 'IV', 'V'], why: 'Roots go down a fourth, then up a step, again and again. That regular shape carries you through iii without it sounding odd.' },
  { id: 'rock', mode: 'major', name: 'Rock ♭VII', seq: ['I', 'bVII', 'IV', 'I'], why: '♭VII is borrowed from the minor key: its root is a half step below the scale’s 7th note. It gives you movement without the strong pull of V.' },
  { id: 'plagal', mode: 'major', name: 'Minor iv', seq: ['I', 'IV', 'iv', 'I'], why: 'Only one note changes from IV to iv: the 3rd drops a half step. It then falls another half step, to the 5th of I.' },
  { id: 'andal', mode: 'minor', name: 'Andalusian cadence', seq: ['i', 'VII', 'VI', 'V'], why: 'The roots walk down the scale, 1 7 6 5, and stop on a major V. That raised 3rd gives it the flamenco tension.' },
  { id: 'm251', mode: 'minor', name: 'Minor ii–V–i', seq: ['iiø7', 'V7', 'i7'], why: 'The minor version of jazz’s favorite move. V7 borrows the raised 7th note so that it leads firmly into i.' },
  { id: 'epic', mode: 'minor', name: 'Epic minor loop', seq: ['i', 'VI', 'III', 'VII'], why: 'The same chords as vi–IV–I–V in the relative major. Hearing i as home is all that changes.' },
  { id: 'm145', mode: 'minor', name: 'Minor three-chord', seq: ['i', 'iv', 'V', 'i'], why: 'Minor chords on 1 and 4, but a major V. Compare it with v in the Chords tab to hear why V pulls harder.' },
  { id: 'aeol', mode: 'minor', name: 'Rock minor', seq: ['i', 'VII', 'VI', 'VII'], why: 'Steps down two chords and climbs back. With no V, it keeps rolling without a firm ending.' },
];

const T = { KEYS, PATTERNS, pc, pretty, scale, chord, numerals, sameTonic, question };
if (typeof module !== 'undefined') module.exports = T; else root.Theory = T;
})(this);
