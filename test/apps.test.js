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
