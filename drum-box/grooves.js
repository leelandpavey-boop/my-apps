// The groove templates, and turning a song into drum hits and a WAV file. Needs kits.js first.
// Each groove has four one-bar parts: a = verse, b = chorus, c = break, f = fill.
// b, c and f only list what differs from the verse; '' takes a drum out.
// X = loud, x = normal, o = soft, . = nothing. 16 steps a bar, or 12 for shuffles and 12/8.
const PARTS = { a: 'Verse', b: 'Chorus', c: 'Break', f: 'Fill' };
const BACK = '.... X... .... X...', EIGHTHS = 'x.x. x.x. x.x. x.x.', FLOOR = 'X... X... X... X...', OFFS = '..x. ..x. ..x. ..x.';
const GROOVES = [
  { group: '80s', id: 'arena', name: 'Arena rock', kit: 'stadium', bpm: 118, about: 'Big, simple and driving. Made for guitars and a shout-along chorus.',
    a: { kick: 'X... .... X.x. ....', snare: BACK, hat: EIGHTHS },
    b: { kick: 'X... ..x. X.x. ....', hat: '', ride: 'X.x. X.x. X.x. X.x.' },
    c: { kick: FLOOR, snare: '', hat: 'x... x... x... x...' },
    f: { kick: 'X... .... X... X...', snare: '.... X... XX.. ....', tom1: '.... .... ..XX ....', tom2: '.... .... .... XX..', tom3: '.... .... .... ..XX', hat: 'x.x. x.x. .... ....' } },
  { group: '80s', id: 'ballad', name: 'Power ballad', kit: 'stadium', bpm: 74, about: 'Slow, with a huge snare and lots of space. Lighters in the air.',
    a: { kick: 'X... .... x.x. ....', snare: BACK, hat: EIGHTHS },
    b: { kick: 'X... ...x X.x. ..x.', hat: '', ride: EIGHTHS },
    c: { kick: 'X... .... .... ....', snare: '', rim: '.... x... .... x...', hat: 'x... x... x... x...' },
    f: { kick: 'X... .... X... ....', snare: '.... X... .... ....', tom1: '.... .... X.XX ....', tom2: '.... .... .... X.X.', tom3: '.... .... .... ...X', hat: 'x.x. x.x. .... ....' } },
  { group: '80s', id: 'synthpop', name: 'Synth-pop', kit: 'studio', bpm: 120, about: 'Clean and mechanical, with a steady kick under synth lines.',
    a: { kick: 'X... x... X... x...', snare: BACK, hat: EIGHTHS },
    b: { kick: 'X... x... X... x.x.', clap: BACK, hat: 'xoxo xoxo xoxo xoxo', open: '' },
    c: { snare: '', kick: FLOOR, hat: '', shaker: 'xoxo xoxo xoxo xoxo' },
    f: { snare: '.... X... X..X ..XX', tom1: '.... .... .x.. ....', tom2: '.... .... ..x. x...', hat: 'x.x. x.x. .... ....' } },
  { group: '80s', id: 'newwave', name: 'New wave', kit: 'studio', bpm: 148, about: 'Fast and nervy, with a pushed kick and jittery hats.',
    a: { kick: 'X... ..x. ..x. ....', snare: BACK, hat: 'X.x. X.x. X.x. X.x.' },
    b: { kick: 'X.x. ..x. X.x. ..x.', hat: 'x... x... x... x...', open: OFFS },
    c: { kick: 'X... .... .... ....', snare: '', rim: '...x ..x. ...x ..x.', tom3: '.... ..x. .... ..x.' },
    f: { kick: 'X... .... X... ....', snare: 'X.X. X.X. X.X. XXXX', hat: '' } },
  { group: '80s', id: 'dancepop', name: 'Dance-pop', kit: 'studio', bpm: 116, about: 'The lean pop floor-filler: kick, snare, kick, snare, and even eighths.',
    a: { kick: 'X... .... X... ....', snare: BACK, hat: EIGHTHS, shaker: '' },
    b: { clap: BACK, kick: 'X... .... X... ..x.', shaker: 'xoxo xoxo xoxo xoxo' },
    c: { snare: '', clap: BACK, hat: '', bell: 'x..x ..x. ..x. x...' },
    f: { kick: 'X... .... X... ....', snare: '.... X..x .x.X X.XX', open: '.... .... .... ..x.', hat: 'x.x. x.x. x... ....' } },
  { group: '80s', id: 'minneapolis', name: 'Minneapolis funk', kit: 'studio', bpm: 112, about: 'Sparse, funky machine beat with rim clicks answering the snare.',
    a: { kick: 'X..x .... ..X. ..x.', snare: BACK, rim: '..x. ...x .x.. ..x.', hat: 'x.xx x.x. x.xx x.x.' },
    b: { kick: 'X..x ..x. ..X. ..x.', clap: BACK, open: '.... ..x. .... ..x.' },
    c: { kick: 'X... .... ..X. ....', snare: '', clap: BACK, hat: '', tom1: '..x. .... ..x. ....', tom3: '.... ..x. .... ..x.' },
    f: { snare: '.... X... .X.X ....', tom1: '.... ..X. .... X...', tom2: '.... .... .... .X..', tom3: '.... .... .... ..XX', rim: '' } },
  { group: '80s', id: 'electro', name: 'Electro', kit: 'eight', bpm: 124, about: 'Robotic breakdance beat with a syncopated 808 kick and cowbell.',
    a: { kick: 'X... ..X. ..X. ....', snare: BACK, hat: 'xxxx xxxx xxxx xxxx' },
    b: { kick: 'X... ..X. ..X. ..x.', clap: BACK, bell: 'x.x. .x.x x.x. x.x.' },
    c: { kick: 'X... ..X. ..X. ....', snare: '', hat: '', bell: 'x.x. .x.x x.x. x.x.', clap: '.... X... .... X...' },
    f: { kick: 'X... ..X. .... ....', snare: '.... X... X.XX XXXX', bell: '' } },
  { group: '80s', id: 'slowjam', name: 'Slow jam', kit: 'eight', bpm: 72, about: 'Late-night R&B: deep kick, soft rim and whispering hats.',
    a: { kick: 'X... ...x ..x. ....', rim: '.... x... .... x...', hat: 'xoxo xoxo xoxo xoxo' },
    b: { kick: 'X..x ...x ..x. ...x', rim: '', clap: BACK, snare: '.... x... .... x...', open: '.... .... .... ..x.', bell: '' },
    c: { kick: 'X... .... .... ....', hat: '', shaker: 'xoxo xoxo xoxo xoxo' },
    f: { rim: '', clap: '.... X... .... ....', tom1: '.... .... x.x. ....', tom2: '.... .... ...x x...', tom3: '.... .... .... .xx.', hat: 'xoxo xoxo .... ....' } },
  { group: '80s', id: 'hiphop', name: 'Old-school hip-hop', kit: 'eight', bpm: 96, swing: 58, about: 'Boom and crack with a lazy swing. Leaves room for a voice.',
    a: { kick: 'X..x .... ..Xx ....', snare: BACK, hat: EIGHTHS },
    b: { kick: 'X..x ..x. ..Xx ....', clap: BACK, open: '.... .... .... ..x.', hat: 'x.x. x.xo x.x. x...' },
    c: { kick: 'X... .... ..X. ....', hat: '', snare: BACK, bell: 'x... x... x... x...' },
    f: { kick: 'X..x .... X... ....', snare: '.... X..X .X.. X.XX' } },
  { group: '80s', id: 'hinrg', name: 'Hi-NRG', kit: 'nine', bpm: 130, about: 'Relentless four-on-the-floor with open hats between every kick.',
    a: { kick: FLOOR, clap: BACK, open: OFFS },
    b: { snare: BACK, hat: 'x..x x..x x..x x..x', bell: '..x. .x.. ..x. .xx.' },
    c: { kick: '', open: '', clap: FLOOR, hat: 'xxxx xxxx xxxx xxxx' },
    f: { clap: '', open: '', snare: 'x.x. x.x. xxxx XXXX' } },
  { group: '80s', id: 'house', name: 'Late 80s house', kit: 'nine', bpm: 122, swing: 54, about: 'Warehouse groove: solid kick, claps, and a bouncing rim.',
    a: { kick: FLOOR, clap: BACK, open: OFFS, rim: '...x ..x. .... .x..' },
    b: { hat: 'xxox xxox xxox xxox', ride: OFFS },
    c: { kick: '', clap: '', rim: '...x ..x. .... .x..', shaker: 'xoxo xoxo xoxo xoxo', open: '' },
    f: { clap: '.... X... .... X.XX', snare: '.... .... ..x. xXXX', kick: 'X... X... X... ....' } },
  { group: '80s', id: 'freestyle', name: 'Freestyle', kit: 'eight', bpm: 118, about: 'Latin-flavoured electro: tumbling kick, toms and cowbell.',
    a: { kick: 'X..x ..x. ..x. .x..', snare: BACK, hat: 'x.xx x.xx x.xx x.xx' },
    b: { clap: BACK, bell: 'x.x. xx.x .x.x x.x.' },
    c: { kick: 'X... .... X... ....', snare: '', tom1: '..xx .... ..xx ....', tom2: '.... x.x. .... ....', tom3: '.... .... .... x.x.' },
    f: { snare: '.... X.XX .... XXXX', tom1: '.... .... XX.. ....', tom3: '.... .... ..XX ....' } },
  { group: '80s', id: 'bigshuffle', name: 'Synth shuffle', kit: 'studio', bpm: 112, steps: 12, about: 'Bright, rolling triplet feel. Sunny pop with a skip in it.',
    a: { kick: 'X.. ..x X.. ...', snare: '... X.. ... X..', hat: 'x.x x.x x.x x.x' },
    b: { kick: 'X.. ..x X.x ..x', open: '... ... ... ..x', hat: 'x.x x.x x.x x..', shaker: 'xox xox xox xox' },
    c: { kick: 'X.. ... X.. ...', snare: '', rim: '... x.. ... x..' },
    f: { kick: 'X.. ... X.. ...', snare: '... X.. X.X ...', tom1: '... ... .X. ...', tom2: '... ... ... XX.', tom3: '... ... ... ..X', hat: 'x.x x.x ... ...' } },
  { group: '80s', id: 'halfshuffle', name: 'Half-time shuffle', kit: 'studio', bpm: 94, steps: 12, about: 'Smooth studio-player groove: ghost notes, with the backbeat on 3.',
    a: { kick: 'X.. ..x ... ..x', snare: '.o. .o. X.. .o.', hat: 'x.x x.x x.x x.x' },
    b: { kick: 'X.. ..x ..x ..x', hat: '', ride: 'X.x X.x X.x X.x' },
    c: { snare: '', rim: '... ... x.. ...', kick: 'X.. ... ... ..x' },
    f: { snare: '.o. .o. X.. X.X', tom1: '... ... .XX ...', tom3: '... ... ... .X.', hat: 'x.x x.x ... ...' } },
  { group: 'Standards', id: 'rock', name: 'Straight rock', kit: 'studio', bpm: 110, about: 'The beat every drummer learns first. Fits almost anything.',
    a: { kick: 'X... .... X... ....', snare: BACK, hat: EIGHTHS },
    b: { kick: 'X... .... X.x. ....', hat: '', open: 'x.x. x.x. x.x. x.x.' },
    c: { kick: 'X... .... X... ....', snare: '', rim: '.... x... .... x...' },
    f: { snare: '.... X... X.X. ....', tom1: '.... .... .... X...', tom3: '.... .... .... ..X.', hat: 'x.x. x.x. .... ....' } },
  { group: 'Standards', id: 'disco', name: 'Disco', kit: 'studio', bpm: 118, about: 'Four-on-the-floor with an open hat lifting every offbeat.',
    a: { kick: FLOOR, snare: BACK, hat: 'x..x x..x x..x x..x', open: OFFS },
    b: { clap: BACK, shaker: 'xoxo xoxo xoxo xoxo' },
    c: { snare: '', open: '', hat: 'xoxo xoxo xoxo xoxo' },
    f: { snare: '.... X... XxXx XXXX', open: '', hat: 'x.x. x.x. .... ....' } },
  { group: 'Standards', id: 'motown', name: 'Soul stomp', kit: 'studio', bpm: 126, about: 'Sixties soul: snare on every beat and a dancing kick.',
    a: { kick: 'X.x. ..x. X.x. ..x.', snare: FLOOR, hat: EIGHTHS },
    b: { shaker: 'X.x. X.x. X.x. X.x.', clap: BACK },
    c: { snare: '', clap: BACK, hat: '', shaker: 'X.x. X.x. X.x. X.x.' },
    f: { snare: 'X... X... X.XX X.XX', hat: '' } },
  { group: 'Standards', id: 'twelve8', name: '12/8 ballad', kit: 'studio', bpm: 62, steps: 12, about: 'Slow, swaying triplets for a waltzing love song.',
    a: { kick: 'X.. ... X.x ...', snare: '... X.. ... X..', hat: 'xxx xxx xxx xxx' },
    b: { kick: 'X.. ..x X.x ...', hat: '', ride: 'xxx xxx xxx xxx' },
    c: { snare: '', rim: '... x.. ... x..', kick: 'X.. ... ... ...' },
    f: { snare: '... X.. XXX ...', tom1: '... ... ... X..', tom2: '... ... ... .X.', tom3: '... ... ... ..X', hat: 'xxx xxx ... ...' } },
  { group: 'Standards', id: 'train', name: 'Country train', kit: 'studio', bpm: 104, about: 'Brushed-style rolling sixteenths with accents that push forward.',
    a: { kick: 'X... x... X... x...', snare: 'ooXo ooXo ooXo ooXo' },
    b: { hat: '..x. ..x. ..x. ..x.', shaker: 'xoxo xoxo xoxo xoxo' },
    c: { snare: '', rim: '..x. ..x. ..x. ..x.' },
    f: { snare: 'ooXo ooXo XoXo XXXX' } },
  { group: 'Start fresh', id: 'blank', name: 'Empty grid', kit: 'studio', bpm: 100, about: 'Nothing here yet. Tap in your own beat.', a: {}, b: {}, c: {}, f: {} },
];

const LEVEL = { '.': 0, o: 1, x: 2, X: 3 }, LOUD = [0, .32, .7, 1];
const BARS_MAX = 32, clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
// Every part of a groove as { kick: [3,0,0,0,…], … }, with all drums present.
function grooveParts(g) {
  const n = g.steps || 16;
  return Object.fromEntries(Object.keys(PARTS).map(p => {
    const rows = { ...g.a, ...g[p] };
    return [p, Object.fromEntries(VOICES.map(v => { const s = (rows[v.id] || '').replace(/ /g, ''); return [v.id, Array.from({ length: n }, (_, i) => LEVEL[s[i] || '.'])]; }))];
  }));
}
const defaultSections = () => [['Intro', 'a', 4], ['Verse 1', 'a', 8], ['Chorus 1', 'b', 8], ['Verse 2', 'a', 8], ['Chorus 2', 'b', 8], ['Middle', 'c', 8], ['Last chorus', 'b', 16]].map(([name, part, bars]) => ({ name, part, bars, fill: true }));
const useGroove = (song, g) => ({ ...song, groove: g.id, kit: g.kit, bpm: g.bpm, swing: g.swing || 50, steps: g.steps || 16, parts: grooveParts(g) });
const newSong = (g = GROOVES[0]) => useGroove({ name: '', mix: Object.fromEntries(VOICES.map(v => [v.id, v.level])), sections: defaultSections(), count: true, end: true }, g);

const stepLen = s => 240 / s.bpm / s.steps;
const barLen = s => 240 / s.bpm;
const swingAt = (s, i) => s.steps === 16 && i % 2 ? stepLen(s) * (s.swing / 50 - 1) : 0;
// The song as a list of bars. The bar after a fill opens with a crash.
function songBars(s) {
  const out = s.count ? [{ kind: 'count' }] : []; let crash = false;
  s.sections.forEach((x, sec) => { for (let b = 0; b < x.bars; b++) { const part = x.fill && b === x.bars - 1 ? 'f' : x.part; out.push({ kind: 'play', part, sec, b, crash }); crash = part === 'f'; } });
  if (s.end) out.push({ kind: 'end' });
  return out;
}
// Which drums sound on one step of a bar: [[drum, loudness], …]
function hitsAt(s, bar, i) {
  if (bar.kind === 'count') return i % (s.steps / 4) ? [] : [['rim', i ? .8 : 1]];
  if (bar.kind === 'end') return i ? [] : [['kick', 1], ['crash', 1]];
  const p = s.parts[bar.part], out = [];
  for (const v of VOICES) { const l = v.id === 'crash' && bar.crash && !i ? 3 : p[v.id][i]; if (l) out.push([v.id, LOUD[l]]); }
  return out;
}
const levelOf = (s, id) => (s.mix[id] / 100) ** 1.5;
const songSeconds = s => songBars(s).length * barLen(s);

// Mix bars down to stereo. With `loop` the ringing tail wraps round to the start, so the file repeats without a seam.
function mixdown(s, bars, loop) {
  const kit = kitSounds(s.kit), hits = [], len = bars.length * barLen(s);
  bars.forEach((bar, b) => { for (let i = 0; i < s.steps; i++) for (const [id, loud] of hitsAt(s, bar, i)) hits.push({ id, loud, t: b * barLen(s) + i * stepLen(s) + swingAt(s, i) }); });
  const n = Math.round((len + (loop ? 0 : 1)) * SR), L = new Float32Array(n), R = new Float32Array(n);
  const hats = hits.filter(h => h.id === 'hat' || h.id === 'open').map(h => h.t);
  for (const h of hits) {
    const b = kit[h.id], v = VOICES.find(x => x.id === h.id), a = (v.pan + 1) * Math.PI / 4, g = h.loud * levelOf(s, h.id), gl = g * Math.cos(a), gr = g * Math.sin(a), at = Math.round(h.t * SR);
    let cut = Infinity; // a hi-hat stops an open hat that is still ringing
    if (h.id === 'open') { const next = hats.find(t => t > h.t + 1e-6) ?? (loop ? hats[0] + len : Infinity); cut = Math.round((next - h.t) * SR); }
    for (let i = 0; i < b.length; i++) {
      let j = at + i; if (j >= n) { if (!loop) break; j %= n; }
      let x = b[i]; if (i > cut) { const f = Math.exp((cut - i) / 350); if (f < .001) break; x *= f; }
      L[j] += x * gl; R[j] += x * gr;
    }
  }
  let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  if (peak) for (let i = 0, k = .9 / peak; i < n; i++) { L[i] *= k; R[i] *= k; }
  return [L, R];
}
// 16-bit stereo WAV
function wav([L, R]) {
  const n = L.length, d = new DataView(new ArrayBuffer(44 + n * 4)), text = (o, s) => [...s].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0)));
  text(0, 'RIFF'); d.setUint32(4, 36 + n * 4, true); text(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 2, true);
  d.setUint32(24, SR, true); d.setUint32(28, SR * 4, true); d.setUint16(32, 4, true); d.setUint16(34, 16, true); text(36, 'data'); d.setUint32(40, n * 4, true);
  for (let i = 0, o = 44; i < n; i++, o += 4) { d.setInt16(o, L[i] * 32767, true); d.setInt16(o + 2, R[i] * 32767, true); }
  return d.buffer;
}
