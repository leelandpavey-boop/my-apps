{
const T = Theory, $ = s => document.querySelector(s), P = T.pretty;
const FN = { home: 'at rest', away: 'moving', pull: 'wants to resolve' };

// ---------- saved state ----------
const S = { tab: 'chords', key: 'C', mode: 'major', sevenths: false, deg: 1, pattern: 'pop', bpm: 80, draft: [], mine: [],
  qtype: 'name', anyKey: false, stats: { name: [0, 0], notes: [0, 0], ear: [0, 0] }, streak: 0, misses: [] };
try {
  const o = JSON.parse(localStorage.getItem('numeral') || '{}');
  for (const k in S) if (o[k] !== undefined && typeof o[k] === typeof S[k]) S[k] = o[k];
  if (!T.KEYS[S.mode]?.includes(S.key)) { S.mode = 'major'; S.key = 'C'; }
} catch {}
const save = () => { try { localStorage.setItem('numeral', JSON.stringify(S)); } catch {} };

// ---------- sound ----------
let ctx, out, live = [];
function audio() {
  if (!ctx) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {} // sound even with the silent switch on
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = ctx.createDynamicsCompressor(); out.connect(ctx.destination);
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
function note(midi, at, len, vol) {
  const f = 440 * 2 ** ((midi - 69) / 12), g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .012);
  g.gain.exponentialRampToValueAtTime(vol * .35, at + .35); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  g.connect(out);
  [[1, 1], [2, .35], [3, .14], [4, .06]].forEach(([h, a]) => {
    const o = ctx.createOscillator(), b = ctx.createGain();
    o.frequency.value = f * h; b.gain.value = a; o.connect(b); b.connect(g); o.start(at); o.stop(at + len + .05);
  });
  live.push(g);
}
function hush() {
  for (const g of live) { try { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0.0001, ctx.currentTime, .025); } catch {} }
  live = [];
}
function sound(c, { delay = 0, len = 1.9, spread = 0, keep = false } = {}) {
  audio(); if (!keep) hush();
  const t = ctx.currentTime + .03 + delay;
  note(c.notes[0].midi - 12, t, len, .16);
  c.notes.forEach((n, i) => note(n.midi, t + i * spread, len, .15));
}

// ---------- drawing ----------
const WHITE = [0, 2, 4, 5, 7, 9, 11];
function piano(notes) {
  const at = new Map(notes.map(n => [n.midi, P(n.name)])), w = [], b = [];
  let x = 0;
  for (let m = 60; m < 84; m++) {
    const isW = WHITE.includes(m % 12), t = at.get(m), fill = t ? 'var(--hit)' : isW ? '#fffdf8' : '#171314';
    if (isW) {
      w.push(`<g data-m="${m}"><rect x="${x + .5}" y="0" width="23" height="104" rx="3" fill="${fill}" stroke="#171314"/>${t ? `<text x="${x + 12}" y="93" font-size="${t.length > 2 ? 10 : 14}" fill="#fff">${t}</text>` : ''}</g>`);
      x += 24;
    } else b.push(`<g data-m="${m}"><rect x="${x - 8}" y="0" width="16" height="64" rx="2.5" fill="${fill}" stroke="${t ? '#fff' : '#171314'}" stroke-width="${t ? 1.5 : 1}"/>${t ? `<text x="${x}" y="54" font-size="10.5" fill="#fff">${t}</text>` : ''}</g>`);
  }
  return `<svg viewBox="0 0 336 105" role="img" aria-label="Piano: ${notes.map(n => P(n.name)).join(', ') || 'no notes lit'}" font-family="Figtree,system-ui,sans-serif" font-weight="700" text-anchor="middle">${w.join('')}${b.join('')}</svg>`;
}
const tones = c => `<div class="tones">${c.notes.map(n => `<div><b>${P(n.name)}</b>${n.role}</div>`).join('')}</div>`;
function stage(c) {
  const s = $('#stage'); s.className = c.fn;
  s.innerHTML = `<div class="top"><div class="big ${c.tok.length > 4 ? 'long' : ''}">${P(c.tok)}</div><div class="nm">${P(c.name)}<small>${c.label}, ${FN[c.fn]}</small></div></div>${piano(c.notes)}${tones(c)}`;
}
const ch = tok => T.chord(tok, S.key, S.mode);
const numBtn = (tok, attrs, cls = '') => { const c = ch(tok); return `<button class="num ${c.fn} ${tok.length > 3 ? 's' : ''} ${cls}" ${attrs}>${P(tok)}<small>${P(c.name)}</small></button>`; };

// ---------- chords ----------
const JOB = {
  major: ['Home. Songs usually start and end here, and it can go to any other chord.',
    'Moves away from home. It most often leads to V.',
    'A soft relative of I that shares two of its notes. It often leads to vi or IV.',
    'The gentle move away from home. It goes on to V, or falls straight back to I.',
    'The strongest pull home. Its 3rd sits a half step below the key note and wants to rise to it.',
    'The home of the relative minor. It shares two notes with I, so it often stands in for it.',
    'Tense and unstable. It acts like V7 with the root missing, and resolves to I.'],
  minor: { i: 'Home in a minor key.', ii: 'Moves away from home. It usually leads to V.',
    III: 'The home of the relative major, and a bright resting place inside a minor key.',
    iv: 'The gentle move away from home. It goes to V, or falls back to i.',
    v: 'Uses only notes of the natural minor scale, so its pull home is mild. Compare it with V.',
    V: 'The scale’s 7th note is raised a half step to make this chord major. That raised note pulls strongly up to i.',
    VI: 'A warm major chord that shares two notes with i. It often moves to VII or V.',
    VII: 'Leads up a whole step to i, or on to III.' },
};
const caseWhy = c => {
  const [a, b, d] = c.notes.map(n => P(n.name)), sym = P(c.tok);
  const third = c.notes[1].semis, cap = third === 4;
  let s = `The numeral is ${cap ? 'a capital' : 'lowercase'} because the 3rd is ${cap ? 'major' : 'minor'}: ${a} up to ${b} is ${third} half steps.`;
  if (c.notes[2].semis === 6) s += ` The ${c.q === 'dim' ? '°' : 'ø'} means the 5th, ${d}, is a half step lower than usual.`;
  if (c.notes[3]) s += c.q === 'maj7' ? ` The maj7 in ${sym} adds ${P(c.notes[3].name)}, a half step below the root.` : ` The 7 adds ${P(c.notes[3].name)}, a whole step below the root.`;
  return s;
};
function chordsTab() {
  const list = T.numerals(S.mode, S.sevenths); S.deg = Math.min(Math.max(S.deg | 0, 0), list.length - 1);
  const c = ch(list[S.deg]); stage(c);
  const plain = T.numerals(S.mode, false)[S.deg].replace('°', '');
  $('#panel').innerHTML = `<div class="grid">${list.map((t, i) => numBtn(t, `data-deg="${i}" aria-pressed="${i === S.deg}"`, S.mode === 'major' && i === 0 ? 'wide' : '')).join('')}</div>
  <div class="row"><button data-act="arp">Play one note at a time</button><button data-act="sev" aria-pressed="${S.sevenths}" class="${S.sevenths ? 'go' : ''}">7ths ${S.sevenths ? 'on' : 'off'}</button></div>
  <p>${S.mode === 'major' ? JOB.major[S.deg] : JOB.minor[plain]}</p><p>${caseWhy(c)}</p>
  <p class="mute">The number is the root’s place in the scale: ${T.scale(S.key, S.mode).map((n, i) => `${i + 1}&nbsp;${P(n)}`).join(', ')}.</p>`;
}

// ---------- patterns ----------
let playing = null, step = 0, timer;
const all = () => [...T.PATTERNS, ...S.mine].filter(p => p.mode === S.mode);
const current = () => all().find(p => p.id === S.pattern) || all()[0];
function stop() { clearTimeout(timer); if (playing) hush(); playing = null; }
function tick() {
  const seq = playing === 'draft' ? S.draft : current().seq;
  if (!seq.length) { stop(); return render(); }
  step %= seq.length;
  const c = ch(seq[step]), beat = 60 / S.bpm; stage(c);
  document.querySelectorAll('[data-step],[data-dstep]').forEach(b => b.classList.toggle('on', +(playing === 'draft' ? b.dataset.dstep : b.dataset.step) === step));
  sound(c, { len: beat * 2.1 });
  timer = setTimeout(() => { step++; tick(); }, beat * 2000);
}
function play(what) { const same = playing === what; stop(); step = 0; if (!same) playing = what; render(); if (playing) tick(); }
function patternsTab() {
  const p = current(), mine = S.mine.includes(p);
  if (!playing) stage(ch(p.seq[0]));
  $('#panel').innerHTML = `<h2 style="margin-top:0">${p.name}</h2>
  <div class="grid">${p.seq.map((t, i) => numBtn(t, `data-step="${i}"`)).join('')}</div>
  <div class="row"><button class="go" data-act="play">${playing === 'main' ? 'Stop' : 'Play pattern'}</button><label for="bpm">Speed</label><input id="bpm" type="range" min="50" max="160" value="${S.bpm}">${mine ? '<button data-act="del">Delete</button>' : ''}</div>
  <p>${p.why}</p><p class="mute">Change the key at the top: the numerals stay the same and the chord names move.</p>
  <h2>Patterns in ${S.mode}</h2><div class="list">${all().map(q => `<button data-pat="${q.id}" aria-pressed="${q === p}">${q.name}<span>${P(q.id === 'blues' ? 'I7 IV7 V7' : q.seq.join(' – '))}</span></button>`).join('')}</div>
  <h2>Build your own</h2>
  ${S.draft.length ? `<div class="grid">${S.draft.map((t, i) => numBtn(t, `data-dstep="${i}"`)).join('')}</div>
  <div class="row"><button class="go" data-act="dplay">${playing === 'draft' ? 'Stop' : 'Play mine'}</button><button data-act="undo">Undo</button><button data-act="clear">Clear</button><button data-act="keep">Save</button></div>` : ''}
  <p class="mute">Tap numerals to add them, up to 16.</p>
  <div class="row">${[...T.numerals(S.mode, false), ...(S.mode === 'major' ? ['iv', 'bVII', 'V7'] : ['V7'])].map(t => `<button data-add="${t}">${P(t)}</button>`).join('')}</div>`;
}

// ---------- practice ----------
let q = null, picked = null, since = 0;
const pick = a => a[Math.floor(Math.random() * a.length)];
const same = (a, b) => ['type', 'key', 'mode', 'tok'].every(k => a[k] === b[k]);
function newQ() {
  since++; const last = q; picked = null;
  const due = S.misses.filter(m => m.type === S.qtype && (S.anyKey || (m.key === S.key && m.mode === S.mode)) && !(last && same(m, last)));
  let it;
  if (due.length && since >= 3) { it = due[0]; since = 0; }
  else for (let i = 0; i < 9; i++) {
    const mode = S.anyKey ? pick(['major', 'minor']) : S.mode, key = S.anyKey ? pick(T.KEYS[mode]) : S.key;
    it = { type: S.qtype, key, mode, tok: pick(T.numerals(mode, S.qtype !== 'ear' && Math.random() < .3)) };
    if (!last || !same(it, last)) break;
  }
  q = T.question({ type: it.type, key: it.key, mode: it.mode, tok: it.tok });
}
function hear() {
  sound(T.chord(q.mode === 'major' ? 'I' : 'i', q.key, q.mode), { len: 1.1 });
  sound(q.chord, { delay: 1.2, keep: true });
}
function answer(o) {
  if (picked !== null) return;
  picked = o; const ok = o === q.answer, st = S.stats[q.type]; st[1]++;
  const it = { type: q.type, key: q.key, mode: q.mode, tok: q.tok };
  S.misses = S.misses.filter(m => !same(m, it));
  if (ok) { st[0]++; S.streak++; } else { S.streak = 0; S.misses.push(it); S.misses = S.misses.slice(-40); }
  sound(q.chord); render();
}
function practiceTab() {
  if (!q) newQ();
  const k = `${P(q.key)} ${q.mode}`, s = $('#stage'), [r, n] = S.stats[S.qtype];
  if (picked !== null) stage(q.chord);
  else { s.className = ''; s.innerHTML = `<div class="top"><div class="ask">${q.type === 'name' ? `What is ${P(q.tok)} in ${k}?` : q.type === 'notes' ? `Which notes are in ${P(q.tok)} of ${k}?` : `You’ll hear home in ${k}, then another chord. Which numeral is it?`}</div></div>${piano([])}`; }
  const ok = picked === q.answer;
  $('#panel').innerHTML = `${q.type === 'ear' ? `<div class="row"><button class="go" data-act="hear">Play the chords</button></div>` : ''}
  <div class="opts">${q.options.map(o => `<button data-opt="${o}" ${picked !== null ? 'disabled' : ''} class="${picked === null ? '' : o === q.answer ? 'yes' : o === picked ? 'no' : ''}">${o}</button>`).join('')}</div>
  ${picked !== null ? `<div class="row"><button class="go" data-act="next">Next question</button></div><p role="status" aria-live="polite"><b>${ok ? 'Right.' : `It’s ${q.answer}.`}</b> ${P(q.tok)} in ${k} is ${P(q.chord.name)}. ${caseWhy(q.chord)}${ok ? '' : ' This one will come back.'}</p>` : ''}
  <p class="mute">${n ? `${r} of ${n} right. Streak ${S.streak}.` : 'No answers yet.'} ${S.misses.length ? `${S.misses.length} to review.` : ''}</p>
  <h2>Quiz me on</h2><div class="row">${[['name', 'Chord names'], ['notes', 'Notes'], ['ear', 'By ear']].map(([v, t]) => `<button data-q="${v}" aria-pressed="${S.qtype === v}" class="${S.qtype === v ? 'go' : ''}">${t}</button>`).join('')}</div>
  <div class="row"><button data-act="any" aria-pressed="${S.anyKey}" class="${S.anyKey ? 'go' : ''}">${S.anyKey ? 'Any key' : 'This key only'}</button>${n || S.misses.length ? '<button data-act="reset">Reset scores</button>' : ''}</div>`;
}

// ---------- shell ----------
function render() {
  $('#key').innerHTML = T.KEYS[S.mode].map(k => `<option value="${k}" ${k === S.key ? 'selected' : ''}>${P(k)}</option>`).join('');
  for (const m of ['major', 'minor']) $('#mode-' + m).setAttribute('aria-pressed', S.mode === m);
  document.querySelectorAll('nav button').forEach(b => b.dataset.tab === S.tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  // Rebuilding the panel drops keyboard focus, so put it back on the same control.
  const f = document.activeElement?.closest?.('#panel button'), at = f && [...f.attributes].find(a => a.name.startsWith('data-'));
  ({ chords: chordsTab, patterns: patternsTab, practice: practiceTab })[S.tab]();
  if (at) document.querySelector(`#panel [${at.name}="${CSS.escape(at.value)}"]`)?.focus({ preventScroll: true });
  save();
}
function changeKey(key, mode) {
  const was = S.mode; S.key = key; S.mode = mode;
  if (was !== mode) {
    // The draft's numerals belong to the old mode, so it can't carry on. A main pattern keeps playing, in the new mode.
    if (playing === 'draft') stop();
    S.draft = []; S.deg = 0; step = 0;
  }
  if (!S.anyKey) q = null;
  render();
  if (playing) { clearTimeout(timer); tick(); } else if (S.tab === 'chords') ACT.chord();
  else if (S.tab === 'patterns') sound(ch(current().seq[0]));
}
$('#key').addEventListener('change', e => changeKey(e.target.value, S.mode));
for (const m of ['major', 'minor']) $('#mode-' + m).addEventListener('click', () => { if (S.mode !== m) changeKey(T.sameTonic(S.key, m), m); });
$('nav').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; stop(); S.tab = b.dataset.tab; render(); $('#main').scrollTop = 0; });
$('#stage').addEventListener('pointerdown', e => { const g = e.target.closest('[data-m]'); if (g) { audio(); note(+g.dataset.m, ctx.currentTime + .01, 1.4, .22); } });
$('#panel').addEventListener('input', e => { if (e.target.id === 'bpm') { S.bpm = +e.target.value; save(); } });

const ACT = {
  arp: () => sound(ch(T.numerals(S.mode, S.sevenths)[S.deg]), { spread: .45, len: 2.8 }),
  sev: () => { S.sevenths = !S.sevenths; render(); ACT.chord(); },
  chord: () => sound(ch(T.numerals(S.mode, S.sevenths)[S.deg])),
  play: () => play('main'), dplay: () => play('draft'),
  del: () => { stop(); const p = current(); S.mine = S.mine.filter(m => m !== p); S.pattern = ''; render(); },
  undo: () => { stop(); S.draft.pop(); render(); }, clear: () => { stop(); S.draft = []; render(); },
  keep: () => { stop(); const id = 'my' + Date.now(); S.mine.push({ id, mode: S.mode, name: 'My pattern ' + (S.mine.length + 1), seq: S.draft, why: 'A pattern you built.' }); S.draft = []; S.pattern = id; render(); $('#main').scrollTop = 0; },
  hear, next: () => { newQ(); render(); $('#main').scrollTop = 0; if (q.type === 'ear') hear(); },
  any: () => { S.anyKey = !S.anyKey; q = null; render(); },
  reset: () => { for (const k in S.stats) S.stats[k] = [0, 0]; S.streak = 0; S.misses = []; render(); },
};
$('#panel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.act) ACT[d.act]();
  else if (d.deg) { S.deg = +d.deg; render(); ACT.chord(); }
  else if (d.step || d.dstep) { const c = ch(d.step ? current().seq[+d.step] : S.draft[+d.dstep]); if (playing) { stop(); render(); } stage(c); sound(c); }
  else if (d.pat) { stop(); S.pattern = d.pat; render(); $('#main').scrollTop = 0; }
  else if (d.add) { if (playing) stop(); if (S.draft.length < 16) S.draft.push(d.add); render(); const c = ch(d.add); stage(c); sound(c); }
  else if (d.opt) answer(d.opt);
  else if (d.q) { hush(); S.qtype = d.q; q = null; render(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && playing) { stop(); render(); } });
render();
try { $('#back').hidden = !sessionStorage.getItem('from-my-apps'); } catch {}
if (location.protocol === 'https:' && 'serviceWorker' in navigator) try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {}
}
