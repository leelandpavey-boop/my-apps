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
