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
for (const entry of baseline.entries) {
  assert.match(entry.sha, /^[0-9a-f]{40}$/);
  assert.equal(readGit(['rev-parse', 'HEAD:' + entry.path]), entry.sha, 'Changed committed baseline: ' + entry.path);
  assert.equal(readGit(['hash-object', '--no-filters', '--', entry.path]), entry.sha, 'Changed checkout bytes: ' + entry.path);
}
console.log('R01_BASELINE_OK ' + baseline.entries.length + '/' + baseline.entries.length + ' exact Git and checkout blobs');
