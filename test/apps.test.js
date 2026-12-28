const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const APPS = require('../apps.js'), at = (...p) => path.join(__dirname, '..', ...p);
test('every listed app has a page, an icon and its details', () => {
  assert.equal(new Set(APPS.map(a => a.folder || a.url)).size, APPS.length);
  for (const a of APPS) {
    const files = a.url ? [a.icon] : ['index.html', 'icon-180.png'].map(f => `${a.folder}/${f}`);
    for (const f of files) assert.ok(fs.existsSync(at(f)), f);
    assert.ok(a.name && a.about && a.color);
  }
});

test('marathon countdowns count calendar days', () => {
  const { RACES: [tokyo, london], countdown } = require('../marathons/countdown.js');
  const on = (r, ...d) => countdown(r, new Date(...d));
  assert.equal(on(tokyo, 2026, 11, 28, 23, 59).left, 69);
  assert.equal(on(tokyo, 2026, 11, 28).toGo, '9 weeks, 6 days');
  assert.equal(on(london, 2026, 11, 28).left, 118);
  assert.equal(on(london, 2027, 2, 29).left, 27); // after the clocks change
  assert.equal(on(tokyo, 2027, 2, 6).big, '1 day');
  assert.equal(on(tokyo, 2027, 2, 7, 6).big, 'Today');
  assert.deepEqual([on(tokyo, 2027, 2, 8).big, on(tokyo, 2027, 2, 8).share], ['Done', 1]);
});
test('every file an app saves for offline use exists', () => {
  for (const dir of ['.', ...APPS.filter(a => a.folder).map(a => a.folder)]) {
    const list = fs.readFileSync(at(dir, 'sw.js'), 'utf8').match(/FILES = \[(.*?)\]/)[1].match(/'([^']+)'/g).map(s => s.slice(1, -1));
    for (const f of list) assert.ok(fs.existsSync(at(dir, f)), `${dir}/${f}`);
  }
});
const load = (file, names) => new Function(fs.readFileSync(at(file), 'utf8') + `;return {${names}}`)();
test('piano quiz: every question has different options', () => {
  const { ITEMS } = load('piano-quiz/bank.js', 'ITEMS'), bad = new Set();
  for (const it of ITEMS) for (let i = 0; i < 300; i++) {
    const m = it.make();
    if (new Set(m.o).size !== m.o.length || m.o.some(o => !o || /undefined|NaN/.test(o)) || /undefined|NaN/.test(m.q + m.ex)) bad.add(it.id + ': ' + m.q + ' ' + m.o.join(' | '));
  }
  assert.deepEqual([...bad].slice(0, 8), []);
});
test('chord listener: every pattern plays in every home key', () => {
  const { PATS, HOMES, LO, HI, build } = load('chord-listener/chords.js', 'PATS,HOMES,LO,HI,build');
  for (const p of PATS) for (let h = 0; h < HOMES.length; h++) for (const c of build(h, p)) {
    assert.ok(c.rh?.length === c.ns.length, `${p.id} ${h} ${c.name}`);
    for (const m of c.rh) assert.ok(m >= LO && m <= HI && c.ns.some(n => n.p === m % 12));
  }
});
const drums = () => new Function(['kits.js', 'grooves.js'].map(f => fs.readFileSync(at('drum-box', f), 'utf8')).join('\n') + ';return {SR,VOICES,KITS,GROOVES,PARTS,kitSounds,grooveParts,newSong,songBars,hitsAt,swingAt,stepLen,barLen,mixdown,wav}')();
test('drum box: every groove is written correctly', () => {
  const { GROOVES, KITS, VOICES, PARTS, newSong } = drums(), ids = VOICES.map(v => v.id);
  assert.equal(new Set(GROOVES.map(g => g.id)).size, GROOVES.length);
  for (const g of GROOVES) {
    assert.ok(KITS.some(k => k.id === g.kit), g.id);
    for (const p of Object.keys(PARTS)) for (const [v, row] of Object.entries(g[p])) {
      assert.ok(ids.includes(v), `${g.id} ${v}`);
      if (row) assert.match(row.replace(/ /g, ''), new RegExp(`^[.oxX]{${g.steps || 16}}$`), `${g.id} ${p} ${v}`);
    }
    const s = newSong(g), all = p => JSON.stringify(s.parts[p]);
    if (g.id !== 'blank') assert.equal(new Set(Object.keys(PARTS).map(all)).size, 4, `${g.id}: parts should differ`);
  }
});
test('drum box: every sound is clean', () => {
  const { KITS, VOICES, kitSounds } = drums();
  for (const k of KITS) for (const v of VOICES) {
    const b = kitSounds(k.id)[v.id], peak = b.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
    assert.ok(Math.abs(peak - 1) < 1e-4 && b.every(Number.isFinite), `${k.id} ${v.id}`);
    assert.ok(Math.abs(b.at(-1)) < 1e-3, `${k.id} ${v.id} ends in a click`);
  }
});
test('drum box: song order, fills and crashes', () => {
  const { newSong, songBars, hitsAt } = drums(), s = newSong();
  s.sections = [{ name: 'V', part: 'a', bars: 2, fill: true }, { name: 'C', part: 'b', bars: 2, fill: false }];
  const bars = songBars(s);
  assert.deepEqual(bars.map(b => b.part || b.kind), ['count', 'a', 'f', 'b', 'b', 'end']);
  const crash = b => hitsAt(s, b, 0).some(([v]) => v === 'crash');
  assert.deepEqual(bars.map(crash), [false, false, false, true, false, true]);
});
test('drum box: swing and WAV files', () => {
  const { newSong, GROOVES, SR, swingAt, stepLen, barLen, mixdown, wav } = drums(), s = newSong();
  s.swing = 75; assert.equal(swingAt(s, 1), stepLen(s) / 2); assert.equal(swingAt(s, 2), 0);
  const bar = { kind: 'play', part: 'a' }, d = new DataView(wav(mixdown(s, [bar, bar], true)));
  assert.equal(d.byteLength, 44 + Math.round(2 * barLen(s) * SR) * 4);
  assert.equal(d.getUint32(40, true), d.byteLength - 44);
  const blank = newSong(GROOVES.find(g => g.id === 'blank'));
  assert.ok(mixdown(blank, [bar], true)[0].every(x => x === 0));
});
