const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const APPS = require('../apps.js'), at = (...p) => path.join(__dirname, '..', ...p);
test('every listed app has a page, an icon and its details', () => {
  assert.equal(new Set(APPS.map(a => a.folder)).size, APPS.length);
  for (const a of APPS) {
    for (const f of ['index.html', 'icon-180.png']) assert.ok(fs.existsSync(at(a.folder, f)), `${a.folder}/${f}`);
    assert.ok(a.name && a.about && a.color);
  }
});
