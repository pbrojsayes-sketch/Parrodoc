'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const loc = path.resolve(__dirname, '..');
const p = JSON.parse(fs.readFileSync(path.join(loc, 'package.json'), 'utf8'));
const lock = JSON.parse(fs.readFileSync(path.join(loc, 'package-lock.json'), 'utf8'));
assert.equal(p.private, true);
assert.equal(p.name, 'parrodoc-auditoria-remediacion');
assert.equal(p.version, '1.0.0');
assert.deepEqual(p.devDependencies, {'@playwright/test':'1.66.1'});
assert.ok(!p.scripts && !p.dependencies && !p.optionalDependencies && !p.overrides && !p.workspaces);
assert.equal(lock.name, p.name);
assert.equal(lock.version, p.version);
assert.equal(lock.lockfileVersion, 3);
assert.deepEqual(lock.packages[''].devDependencies, p.devDependencies);
const required = ['node_modules/@playwright/test', 'node_modules/playwright', 'node_modules/playwright-core'];
const allowed = new Set([...required, 'node_modules/fsevents', '']);
for (const k of Object.keys(lock.packages)) {
  assert.ok(allowed.has(k), 'Unexpected resolved package ' + k);
  if (!k) continue;
  const v = lock.packages[k];
  assert.ok(!v.link, 'Unexpected link: ' + k);
  if (required.includes(k)) {
    assert.ok(!v.hasInstallScript, 'Unexpected install script: ' + k);
    assert.equal(v.version, '1.66.1', 'Unexpected version: ' + k);
  } else {
    assert.ok(v.optional, 'fsevents must be optional');
    assert.deepEqual(v.os, ['darwin'], 'fsevents must be macOS-only');
  }
  const url = new URL(v.resolved);
  assert.equal(url.origin, 'https://registry.npmjs.org');
  assert.equal(url.username, '');
  assert.equal(url.password, '');
  assert.equal(url.search, '');
  assert.equal(url.hash, '');
  assert.match(v.integrity, /^sha512-[A-Za-z0-9+/]+={0,2}$/);
  assert.equal(Buffer.from(v.integrity.slice(7), 'base64').length, 64);
}
for (const k of required) assert.ok(lock.packages[k], 'Missing dependency ' + k);
assert.equal(lock.packages['node_modules/@playwright/test'].dependencies.playwright, '1.66.1');
assert.equal(lock.packages['node_modules/playwright'].dependencies['playwright-core'], '1.66.1');
console.log('R01_LOCK_OK ' + (Object.keys(lock.packages).length-1) + ' exact resolved packages and integrity fields (metadata; not vulnerability-free attestation)');
