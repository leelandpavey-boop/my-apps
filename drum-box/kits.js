// The drum sounds. Everything is synthesised here, so there are no sample files to download or license.
const SR = 44100, TAU = Math.PI * 2;
// id, name, default level, left/right position
const VOICES = [
  ['kick', 'Kick', 95, 0], ['snare', 'Snare', 85, 0], ['clap', 'Clap', 65, .1], ['rim', 'Rim', 55, -.15],
  ['hat', 'Hi-hat', 42, .25], ['open', 'Open hat', 42, .25], ['ride', 'Ride', 40, -.35], ['crash', 'Crash', 55, -.3],
  ['tom1', 'High tom', 75, .35], ['tom2', 'Mid tom', 75, 0], ['tom3', 'Low tom', 80, -.35],
  ['bell', 'Cowbell', 38, -.2], ['shaker', 'Shaker', 32, .4],
].map(([id, name, level, pan]) => ({ id, name, level, pan }));
const KITS = [
  { id: 'stadium', name: 'Stadium', about: 'Huge gated-reverb snare and toms' },
  { id: 'studio', name: 'Studio', about: 'Tight and punchy, like an early sampled drum machine' },
  { id: 'eight', name: 'Boom', about: '808 style: long deep kick, thin snare, cowbell' },
  { id: 'nine', name: 'Club', about: '909 style: hard kick, bright hats' },
];

let seed = 1;
const noise = () => ((seed = (seed * 48271) % 2147483647) / 1073741823.5) - 1;
const make = (len, f) => { const b = new Float32Array(Math.round(len * SR)); for (let i = 0; i < b.length; i++) b[i] = f(i / SR); return b; };
const dec = (t, d) => Math.exp(-t / d);
const sweep = (t, from, to, time) => Math.sin(TAU * (to * t + (from - to) * time * (1 - dec(t, time))));
const sum = (...bs) => { const o = new Float32Array(Math.max(...bs.map(b => b.length))); for (const b of bs) for (let i = 0; i < b.length; i++) o[i] += b[i]; return o; };
const gain = (b, g) => b.map(x => x * g);
function filter(b, type, f, q = .707) {
  const w = TAU * f / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al;
  const [b0, b1, b2] = type === 'hp' ? [(1 + c) / 2, -1 - c, (1 + c) / 2] : type === 'lp' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : [al, 0, -al];
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return b.map(x => { const y = (b0 * x + b1 * x1 + b2 * x2 + 2 * c * y1 - (1 - al) * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; });
}
// Six clashing square waves: the classic recipe for machine cymbals.
const metal = (t, k) => { let s = 0, i = 0; for (const f of [205.3, 304.4, 369.6, 522.7, 540, 800]) s += (t * f * k + i++ * .37) % 1 < .5 ? 1 : -1; return s / 6; };
// A small room. With `gate` set it stays loud, then shuts abruptly: the big 80s snare.
function room(b, { len, wet, size = 1, gate = 0, tail = .3 }) {
  const n = Math.round(len * SR), dry = new Float32Array(n); dry.set(b.subarray(0, n));
  let w = new Float32Array(n);
  for (const ms of [29.7, 37.1, 41.1, 43.7, 31.9, 47.3]) {
    const d = Math.round(ms * size * SR / 1000), fb = 10 ** (-3 * ms * size / 1000 / tail), l = new Float32Array(n);
    let lp = 0;
    for (let i = 0; i < n; i++) { const e = i >= d ? l[i - d] : 0; lp += (e - lp) * .6; l[i] = dry[i] + lp * fb; w[i] += (i >= d ? l[i - d] : 0) / 6; }
  }
  for (const ms of [5, 1.7, 9.3]) {
    const d = Math.round(ms * SR / 1000), l = new Float32Array(n), o = new Float32Array(n);
    for (let i = 0; i < n; i++) { const e = i >= d ? l[i - d] : 0; l[i] = w[i] + e * .6; o[i] = e - l[i] * .6; }
    w = o;
  }
  return dry.map((x, i) => { const t = i / SR; return x + w[i] * wet * (gate && t > gate ? dec(t - gate, .012) : 1); });
}
// Push the body of a sound up towards its first spike, so it sounds as loud as it measures.
const FAT = { snare: 3, clap: 2.2, rim: 1.8, hat: 2.2, open: 1.8 };
const fatten = (b, k = 0) => { if (!k) return b; let p = 0; for (const x of b) p = Math.max(p, Math.abs(x)); return b.map(x => Math.tanh(k * x / p)); };
// Level to a peak of 1 and fade the last few milliseconds, so nothing clicks.
function finish(b) {
  let p = 0; for (const x of b) p = Math.max(p, Math.abs(x));
  const n = b.length, f = Math.min(n, 400); return b.map((x, i) => x / p * Math.min(1, (n - 1 - i) / f));
}

const kick = (len, from, to, time, d, click, drive) => sum(
  make(len, t => Math.tanh(drive * sweep(t, from, to, time) * dec(t, d)) / Math.tanh(drive)),
  filter(make(.03, t => noise() * dec(t, .004) * click), 'lp', 6500));
const snare = (len, f, body, bodyD, hiss, hissD, hp) => sum(
  make(len, t => (sweep(t, f * 1.5, f, .012) + .6 * sweep(t, f * 2.4, f * 1.78, .012)) * body * dec(t, bodyD)),
  filter(make(len, t => noise() * hiss * (dec(t, hissD) + .5 * dec(t, .012))), 'hp', hp));
const clap = (len, f, d) => filter(make(len, t => { let e = 0; for (const s of [0, .011, .022]) if (t >= s) e += dec(t - s, .0035); return noise() * (e + (t > .03 ? .75 * dec(t - .03, d) : 0)); }), 'bp', f, 1.1);
const cymbal = (len, k, hp, d, air) => filter(make(len, t => (metal(t, k) * (1 - air) + noise() * air) * (dec(t, d) + .35 * dec(t, d / 6))), 'hp', hp);
const ride = (d, k) => sum(gain(cymbal(1.1, k, 6000, d, .25), .8), make(1.1, t => (Math.sin(TAU * 3120 * t) + .7 * Math.sin(TAU * 4480 * t)) * .12 * dec(t, .09)));
const tom = (len, f, d, hit) => sum(make(len, t => sweep(t, f * 1.7, f, .035) * dec(t, d)), filter(make(.05, t => noise() * hit * dec(t, .01)), 'lp', 3500));
const rim = f => filter(make(.08, t => (Math.sin(TAU * f * t) + .7 * Math.sin(TAU * f * .29 * t) + noise() * .3) * dec(t, .009)), 'hp', 350);
const bell = d => filter(make(.45, t => (((t * 540) % 1 < .5 ? 1 : -1) + ((t * 800) % 1 < .5 ? 1 : -1)) * (.6 * dec(t, .012) + .4 * dec(t, d))), 'bp', 900, .9);
const shaker = d => filter(make(.16, t => noise() * Math.min(1, t / .012) * dec(Math.max(0, t - .012), d)), 'hp', 5500);

const SOUNDS = {
  stadium() {
    const big = (b, len, gate, wet = 2) => room(b, { len, wet, gate, size: 1.15, tail: 1.6 });
    return {
      kick: room(kick(.4, 170, 52, .022, .11, .9, 2.2), { len: .5, wet: .35, gate: .16, tail: .5 }),
      snare: big(snare(.35, 178, .8, .07, .7, .08, 1300), .5, .3), clap: big(clap(.3, 1150, .06), .45, .25, 1.4), rim: big(rim(1650), .35, .2, 1.2),
      hat: cymbal(.12, 1.7, 7200, .028, .5), open: cymbal(.55, 1.7, 6800, .17, .5), ride: ride(.32, 1.5), crash: cymbal(2.4, 1.35, 3200, .62, .65),
      tom1: big(tom(.5, 165, .13, .6), .6, .36, 1.5), tom2: big(tom(.5, 118, .15, .6), .65, .4, 1.5), tom3: big(tom(.6, 82, .18, .6), .7, .45, 1.5),
      bell: bell(.09), shaker: shaker(.03),
    };
  },
  studio() {
    const small = (b, len, wet = .35) => room(b, { len, wet, size: .5, tail: .22 });
    return {
      kick: kick(.3, 210, 60, .014, .075, 1.1, 1.8), snare: small(snare(.28, 205, .85, .055, .75, .065, 1800), .35),
      clap: small(clap(.3, 1300, .07), .35), rim: small(rim(1850), .2), hat: cymbal(.09, 1.9, 8000, .02, .6), open: cymbal(.4, 1.9, 7500, .12, .6),
      ride: ride(.25, 1.7), crash: cymbal(1.8, 1.5, 3800, .45, .7), tom1: small(tom(.4, 190, .1, .4), .45), tom2: small(tom(.4, 138, .12, .4), .45), tom3: small(tom(.5, 98, .14, .4), .5),
      bell: bell(.06), shaker: shaker(.022),
    };
  },
  eight: () => ({
    kick: kick(1, 115, 47, .02, .3, .25, 1.15), snare: snare(.25, 180, .9, .045, .5, .055, 2200), clap: clap(.4, 1050, .09), rim: rim(1700),
    hat: cymbal(.09, 1.3, 7400, .02, .12), open: cymbal(.6, 1.3, 7000, .19, .12), ride: ride(.3, 1.2), crash: cymbal(1.8, 1.05, 4200, .5, .2),
    tom1: tom(.5, 172, .13, .1), tom2: tom(.6, 124, .16, .1), tom3: tom(.7, 86, .2, .1), bell: bell(.1), shaker: shaker(.018),
  }),
  nine: () => ({
    kick: kick(.5, 230, 50, .024, .14, 1, 2.8), snare: snare(.3, 200, .75, .05, .85, .085, 1500), clap: room(clap(.35, 1250, .08), { len: .45, wet: .4, size: .6, tail: .3 }), rim: rim(2100),
    hat: cymbal(.1, 1.8, 7600, .025, .4), open: cymbal(.55, 1.8, 7000, .16, .4), ride: ride(.35, 1.6), crash: cymbal(2, 1.45, 3600, .55, .5),
    tom1: tom(.45, 200, .12, .3), tom2: tom(.5, 145, .14, .3), tom3: tom(.6, 100, .17, .3), bell: bell(.07), shaker: shaker(.025),
  }),
};
const made = {};
// { kick: Float32Array, … } for a kit, made the first time it is asked for.
function kitSounds(id) {
  if (!made[id]) { seed = 20341; made[id] = Object.fromEntries(Object.entries(SOUNDS[id]()).map(([k, b]) => [k, finish(fatten(b, FAT[k]))])); }
  return made[id];
}
