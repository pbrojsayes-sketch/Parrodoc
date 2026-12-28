'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const baseline = JSON.parse(fs.readFileSync(path.join(__dirname, 'baseline-r01.json'), 'utf8'));
const readGit = args => execFileSync('git', args, {cwd:root, encoding:'utf8'}).trim();
assert.equal(baseline.schema, 1);
assert.equal(baseline.base, '090f82e0bc9f0149625e0ab2a6278cde6684da81');
assert.equal(baseline.frozen, 'c22bebe5f57dd716e31cfc1e964ee11e71a47faf');
assert.equal(new Set(baseline.entries.map(x => x.path)).size, baseline.entries.length);
// One reviewed test-only portability adaptation, never an application exception.
// The original manifest remains unchanged and preserves the original source SHA.
const adaptation = Object.freeze({path:'auditoria/m2/seguridad.spec.cjs', original:'88c90f1ad7f9eebe2e4fd774070a20b0c5b84471', expected:'b286e1379780aa799fcf7f762b69423ac365a58e'});
assert.equal(baseline.entries.length, 93);
assert.equal(baseline.entries.find(e=>e.path===adaptation.path)?.sha, adaptation.original);
let unchanged=0, adapted=0;
for (const entry of baseline.entries) {
  assert.match(entry.sha, /^[0-9a-f]{40}$/);
  const isAdapted=entry.path===adaptation.path;
  const expected=isAdapted?adaptation.expected:entry.sha;
  assert.equal(readGit(['rev-parse', 'HEAD:' + entry.path]), expected, 'Changed committed baseline: ' + entry.path);
  assert.equal(readGit(['hash-object', '--no-filters', '--', entry.path]), expected, 'Changed checkout bytes: ' + entry.path);
  if(isAdapted) adapted++; else unchanged++;
}
assert.equal(unchanged,92);assert.equal(adapted,1);
console.log('R01_BASELINE_ADAPTED_OK 92/93 exact original Git and checkout blobs; 1/1 fixed reviewed test-only adaptation');
console.log('R01_TEST_ADAPTATION '+JSON.stringify(adaptation));
