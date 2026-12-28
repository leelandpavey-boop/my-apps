{const $ = i => document.getElementById(i), NOW = 'drum-box-now', SONGS = 'drum-box-songs';
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const copy = x => JSON.parse(JSON.stringify(x));
const grooveOf = s => GROOVES.find(g => g.id === s.groove) || GROOVES[0];
// Saved songs may come from an older version, so fill in anything missing.
const open = s => { const base = newSong(grooveOf(s)); return { ...base, ...s, mix: { ...base.mix, ...s.mix } }; };
let S = open(read(NOW, {})), part = 'a', voice = 'kick', saved = read(SONGS, []);
const save = () => write(NOW, S);
const say = t => { $('msg').textContent = t; };
const clock = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

/* sound */
let ac, master, buffers = {}, ringing = null;
function wake() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  if (!ac) {
    ac = new (window.AudioContext || webkitAudioContext)(); const c = ac.createDynamicsCompressor();
    c.threshold.value = -6; c.ratio.value = 12; c.attack.value = .002; c.release.value = .12; c.connect(ac.destination);
    master = ac.createGain(); master.gain.value = .75; master.connect(c);
  }
  if (ac.state !== 'running') ac.resume();
}
function sound(id) {
  const kit = buffers[S.kit] ||= {};
  if (!kit[id]) { const d = kitSounds(S.kit)[id]; kit[id] = ac.createBuffer(1, d.length, SR); kit[id].copyToChannel(d, 0); }
  return kit[id];
}
let bus;
function hit(id, loud, t) {
  const src = ac.createBufferSource(), g = ac.createGain(), v = VOICES.find(x => x.id === id);
  src.buffer = sound(id); g.gain.value = loud * levelOf(S, id); src.connect(g);
  if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = v.pan; g.connect(p); p.connect(bus); } else g.connect(bus);
  if (id === 'hat' || id === 'open') { if (ringing) ringing.gain.setTargetAtTime(0, t, .008); ringing = id === 'open' ? g : null; }
  src.start(t);
}
const freshBus = () => { bus = ac.createGain(); bus.connect(master); };
function preview(id) { wake(); if (!bus) freshBus(); hit(id, 1, ac.currentTime + .01); }

/* playing: a timer queues steps slightly ahead, and the audio clock keeps them exact */
let mode = '', bars = [], bi = 0, step = 0, next = 0, timer, shown = [];
const barNow = () => mode === 'loop' ? { kind: 'play', part } : bars[bi];
function tick() {
  if (!mode) return;
  if (barNow() && next < ac.currentTime - .3) next = ac.currentTime + .05; // the device slept: pick up from here
  while (next < ac.currentTime + (document.hidden ? 1.6 : .14)) {
    const bar = barNow(); if (!bar) { if (ac.currentTime > next + 1) return stop(); break; }
    const t = next + swingAt(S, step);
    for (const [id, loud] of hitsAt(S, bar, step)) hit(id, loud, t);
    shown.push({ t, bar, step }); next += stepLen(S);
    if (++step >= S.steps) { step = 0; bi++; }
  }
  timer = setTimeout(tick, 30);
}
function play(m, from = 0) {
  stop(); wake(); freshBus(); mode = m; bars = songBars(S); step = 0; bi = 0; shown = [];
  if (from) bi = Math.max(0, bars.findIndex(b => b.sec === from));
  kitSounds(S.kit); next = ac.currentTime + .1; tick(); requestAnimationFrame(follow); buttons();
}
function stop() {
  if (bus) { bus.gain.setTargetAtTime(0, ac.currentTime, .03); bus = null; } ringing = null;
  mode = ''; clearTimeout(timer); mark(-1); buttons(); where();
}
document.addEventListener('visibilitychange', () => { if (mode) { clearTimeout(timer); tick(); } });
function follow() {
  if (!mode) return;
  let s; while (shown.length && shown[0].t <= ac.currentTime) s = shown.shift();
  if (s) {
    if (mode === 'song' && s.bar.part && s.bar.part !== part) { part = s.bar.part; drawParts(); drawGrid(); }
    mark(s.bar.kind === 'play' ? s.step : -1); where(s.bar);
  }
  requestAnimationFrame(follow);
}
function mark(i) {
  document.querySelectorAll('.cells .now,#pads .now').forEach(e => e.classList.remove('now'));
  if (i >= 0) { document.querySelectorAll(`[data-i="${i}"]`).forEach(e => e.classList.add('now')); }
}
function where(bar) {
  const x = bar && S.sections[bar.sec];
  $('where').textContent = !bar ? `${S.name || 'Untitled'}, ${S.bpm} bpm, ${clock(songSeconds(S))}` : bar.kind === 'count' ? 'Counting in' : bar.kind === 'end' ? 'The end' : x ? `${x.name || PARTS[x.part]}, bar ${bar.b + 1} of ${x.bars}` : `Looping the ${PARTS[part].toLowerCase()}`;
  [...$('sections').children].forEach((li, i) => li.classList.toggle('now', !!x && bar.sec === i));
}
function buttons() {
  $('loop').textContent = mode === 'loop' ? 'Stop' : `Loop ${PARTS[part].toLowerCase()}`; $('song').textContent = mode === 'song' ? 'Stop' : 'Play song';
  $('loop').classList.toggle('stop', mode === 'loop'); $('song').classList.toggle('stop', mode === 'song');
}

/* the grid */
const HEIGHT = [0, 34, 70, 100], WORD = ['off', 'soft', 'on', 'loud'], NEXT = [2, 0, 3, 1];
function buildGrid() {
  const n = S.steps, q = n / 4, beat = i => Math.floor(i / q);
  $('grid').innerHTML = VOICES.map(v => `<div class="row" data-v="${v.id}"><button>${v.name}</button><div class="cells" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i data-i="${i}" class="b${beat(i)}${i % q ? '' : ' b'}"></i>`).join('')}</div></div>`).join('');
  $('pads').style.gridTemplateColumns = `repeat(${n / 2},minmax(0,1fr))`;
  $('pads').innerHTML = Array.from({ length: n }, (_, i) => `<button data-i="${i}" class="b${beat(i)}"></button>`).join('');
  drawGrid();
}
function drawGrid() {
  for (const row of $('grid').children) {
    const on = row.dataset.v === voice, r = S.parts[part][row.dataset.v]; row.classList.toggle('on', on); row.firstChild.setAttribute('aria-pressed', on);
    [...row.lastChild.children].forEach((c, i) => c.style.setProperty('--v', HEIGHT[r[i]]));
  }
  const q = S.steps / 4, v = VOICES.find(x => x.id === voice), r = S.parts[part][voice];
  [...$('pads').children].forEach((b, i) => { b.style.setProperty('--v', HEIGHT[r[i]]); b.setAttribute('aria-label', `Beat ${Math.floor(i / q) + 1}, step ${i % q + 1}, ${WORD[r[i]]}`); });
  $('pads').setAttribute('aria-label', `${v.name} steps`); $('vname').textContent = v.name; $('level').value = S.mix[voice]; $('level').setAttribute('aria-label', `${v.name} level`);
}
function drawParts() { $('parts').innerHTML = Object.entries(PARTS).map(([p, n]) => `<button data-p="${p}" aria-pressed="${p === part}">${n}</button>`).join(''); buttons(); }
function toggle(i) { const r = S.parts[part][voice]; r[i] = NEXT[r[i]]; if (r[i] && !mode) preview(voice); drawGrid(); save(); }
$('grid').onclick = e => {
  const row = e.target.closest('.row'); if (!row) return; const cell = e.target.closest('i'), same = row.dataset.v === voice; voice = row.dataset.v;
  if (cell && matchMedia('(min-width:700px)').matches) return toggle(+cell.dataset.i);
  drawGrid(); if (!mode && (!cell || !same)) preview(voice);
};
$('pads').onclick = e => { const b = e.target.closest('button'); if (b) toggle(+b.dataset.i); };
$('clear').onclick = () => { S.parts[part][voice].fill(0); drawGrid(); save(); };
$('level').oninput = e => { S.mix[voice] = +e.target.value; save(); };
$('level').onchange = () => { if (!mode) preview(voice); };
// Picking a part while the song plays switches to looping that part.
$('parts').onclick = e => { const b = e.target.closest('button'); if (!b) return; part = b.dataset.p; drawParts(); drawGrid(); if (mode === 'song') play('loop'); $('parts').querySelector('[aria-pressed=true]').focus(); };

/* groove, kit and feel */
const groups = [...new Set(GROOVES.map(g => g.group))];
$('groove').innerHTML = groups.map(g => `<optgroup label="${g}">${GROOVES.filter(x => x.group === g).map(x => `<option value="${x.id}">${x.name}</option>`).join('')}</optgroup>`).join('');
$('kit').innerHTML = KITS.map(k => `<option value="${k.id}">${k.name}</option>`).join('');
const edited = () => JSON.stringify(S.parts) !== JSON.stringify(grooveParts(grooveOf(S)));
$('groove').onchange = e => {
  if (edited() && !confirm('Change groove? This replaces the beats you’ve edited. Your song sections stay.')) { e.target.value = S.groove; return; }
  const was = mode; if (was) stop(); S = useGroove(S, GROOVES.find(g => g.id === e.target.value)); part = part === 'f' ? 'a' : part; save(); draw(); if (was) play(was);
};
$('kit').onchange = e => { S.kit = e.target.value; save(); drawFeel(); if (!mode) preview('snare'); };
function drawFeel() {
  $('groove').value = S.groove; $('kit').value = S.kit; $('about').textContent = `${grooveOf(S).about} ${KITS.find(k => k.id === S.kit).name} kit: ${KITS.find(k => k.id === S.kit).about.replace(/^[A-Z]/, c => c.toLowerCase())}.`;
  $('bpm').value = S.bpm; $('bpmv').textContent = S.bpm; $('swing').value = S.swing; $('swingv').textContent = S.swing === 50 ? 'Off' : S.swing + '%'; $('swingrow').hidden = S.steps === 12; total();
}
const setBpm = b => { S.bpm = clamp(Math.round(b), 50, 180); save(); drawFeel(); };
$('bpm').oninput = e => setBpm(+e.target.value);
$('swing').oninput = e => { S.swing = +e.target.value; save(); drawFeel(); };
let taps = [];
$('tap').onclick = e => { const t = e.timeStamp; if (t - taps.at(-1) > 2000) taps = []; taps.push(t); taps = taps.slice(-6); if (taps.length > 2) setBpm(60000 * (taps.length - 1) / (t - taps[0])); };

/* the song */
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
function drawSections() {
  $('sections').innerHTML = S.sections.map((x, i) => { const n = esc(x.name || PARTS[x.part]); return `<li data-s="${i}"><button class="go" data-do="go" aria-label="Play from ${n}">▶\uFE0E</button><input data-f="name" value="${esc(x.name)}" maxlength="30" aria-label="Section name"><select data-f="part" aria-label="Beat for ${n}">${Object.entries(PARTS).map(([p, l]) => `<option value="${p}"${p === x.part ? ' selected' : ''}>${l}</option>`).join('')}</select>
<div class="more"><span class="step"><button data-do="less" aria-label="Fewer bars"${x.bars <= 1 ? ' disabled' : ''}>−</button><span>${x.bars} ${x.bars === 1 ? 'bar' : 'bars'}</span><button data-do="more" aria-label="More bars"${x.bars >= BARS_MAX ? ' disabled' : ''}>+</button></span><label><input type="checkbox" data-f="fill"${x.fill ? ' checked' : ''}>Fill</label><span class="end"><button data-do="up" aria-label="Move ${n} up"${i ? '' : ' disabled'}>↑</button><button data-do="copy" aria-label="Duplicate ${n}">⧉</button><button data-do="remove" aria-label="Remove ${n}"${S.sections.length < 2 ? ' disabled' : ''}>✕</button></span></div></li>`; }).join('');
  $('count').checked = S.count; $('end').checked = S.end; total();
}
function total() { const n = S.sections.reduce((a, x) => a + x.bars, 0); $('total').textContent = `${n} ${n === 1 ? 'bar' : 'bars'}, ${clock(songSeconds(S))} at ${S.bpm} bpm`; if (!mode) where(); }
const songChanged = redraw => { if (mode === 'song') stop(); save(); redraw ? drawSections() : total(); };
$('sections').onclick = e => {
  const b = e.target.closest('[data-do]'); if (!b) return; const i = +b.closest('li').dataset.s, a = S.sections, x = a[i], d = b.dataset.do;
  if (d === 'go') return play('song', i);
  if (d === 'less') x.bars--; if (d === 'more') x.bars++;
  if (d === 'up') a.splice(i - 1, 0, ...a.splice(i, 1)); if (d === 'copy') a.splice(i + 1, 0, { ...x }); if (d === 'remove') a.splice(i, 1);
  songChanged(true); const at = Math.min(d === 'up' ? i - 1 : d === 'copy' ? i + 1 : i, a.length - 1); $('sections').children[at].querySelector(`[data-do="${d}"]`).focus({ preventScroll: d !== 'up' && d !== 'copy' });
};
$('sections').onchange = e => { const f = e.target.dataset.f, x = S.sections[+e.target.closest('li').dataset.s]; x[f] = f === 'fill' ? e.target.checked : e.target.value; if (f === 'name') { save(); if (!mode) where(); } else songChanged(false); };
$('add').onclick = () => { S.sections.push({ name: 'New section', part: 'a', bars: 8, fill: true }); songChanged(true); $('sections').lastChild.querySelector('input').focus(); };
$('count').onchange = e => { S.count = e.target.checked; songChanged(false); }; $('end').onchange = e => { S.end = e.target.checked; songChanged(false); };

/* keeping it */
function drawSaved() { $('name').value = S.name; $('saved').innerHTML = saved.map((s, i) => `<li><button data-o="${i}">${esc(s.name)}</button><button data-x="${i}" aria-label="Delete ${esc(s.name)}">Delete</button></li>`).join(''); }
$('name').oninput = e => { S.name = e.target.value.trim(); save(); if (!mode) where(); };
$('saveform').onsubmit = e => {
  e.preventDefault(); S.name ||= 'My song'; const i = saved.findIndex(s => s.name === S.name), list = saved.filter((_, j) => j !== i);
  if (i >= 0 && !confirm(`Replace the saved “${S.name}”?`)) return;
  list.unshift(copy(S)); if (!write(SONGS, list)) return say('Couldn’t save: this browser’s storage is full or turned off.');
  saved = list; save(); drawSaved(); where(); say(`Saved “${S.name}” on this device.`);
};
$('saved').onclick = e => {
  const { o, x } = e.target.dataset;
  if (o) { const known = saved.some(s => JSON.stringify(open(s)) === JSON.stringify(S)); if (!known && !confirm('Open this song? Changes you haven’t saved will be lost.')) return; if (mode) stop(); S = open(copy(saved[o])); part = 'a'; save(); draw(); say(`Opened “${S.name}”.`); }
  if (x && confirm(`Delete “${saved[x].name}”?`)) { const list = saved.filter((_, i) => i !== +x); if (write(SONGS, list)) { saved = list; drawSaved(); } }
};
async function deliver(bars, loop, label) {
  say('Making your file…'); await new Promise(r => setTimeout(r, 40));
  try {
    const name = `${(S.name || grooveOf(S).name).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'drums'}-${label}${S.bpm}bpm.wav`, file = new File([wav(mixdown(S, bars, loop))], name, { type: 'audio/wav' });
    // On a phone, offer the share sheet so it can go straight to Files or GarageBand.
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) try { await navigator.share({ files: [file] }); return say('Done.'); } catch (e) { if (e.name === 'AbortError') return say(''); }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); say(`Downloaded ${name}`);
  } catch { say('Couldn’t make the file. The song may be too long for this device, so try fewer bars.'); }
}
$('wavsong').onclick = () => deliver(songBars(S), false, '');
$('wavloop').onclick = () => deliver(Array(4).fill({ kind: 'play', part }), true, `${PARTS[part].toLowerCase()}-loop-`);

$('loop').onclick = () => mode === 'loop' ? stop() : play('loop'); $('song').onclick = () => mode === 'song' ? stop() : play('song');
document.addEventListener('keydown', e => { if (e.key === ' ' && !e.target.closest('button,input,select')) { e.preventDefault(); mode ? stop() : play('loop'); } });
function draw() { drawFeel(); drawParts(); buildGrid(); drawSections(); drawSaved(); where(); }
draw();}
