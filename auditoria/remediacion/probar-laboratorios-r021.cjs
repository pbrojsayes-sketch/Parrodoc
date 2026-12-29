'use strict';
// Audit both independent identities and fail closed against every altered resource.
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const old=require('../m2/compatibilidad-csp-p95.cjs');
const current=require('./compatibilidad-csp-r021.cjs');
const root=path.resolve(__dirname,'../..');
const frozen='c22bebe5f57dd716e31cfc1e964ee11e71a47faf';
const files=Object.keys(old.FILES);
assert.deepEqual(Object.keys(current.FILES),files);
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'parrodoc-r021-'));
try{
 for(const name of files){
  const historical=execFileSync('git',['show',frozen+':'+name],{cwd:root,maxBuffer:8*1024*1024});
  fs.writeFileSync(path.join(temp,name),historical);
 }
 assert.equal(old.verifyP95Resources(temp).size,5);
 assert.throws(()=>current.verifyP95Resources(temp),/reviewed blob mismatch: index\.html/);
 assert.equal(current.verifyP95Resources(root).size,5);
 assert.throws(()=>old.verifyP95Resources(root),/immutable blob mismatch: index\.html/);
 assert.deepEqual(old.PAGE_STYLES,current.PAGE_STYLES);
 for(const mode of ['static-hashes','page-hashes']){
  const historical=old.documentPolicy(mode);
  const expected=historical.replace('sha256-/iOHXoxygCzXfKSL5oXzDu8runRtw1i965HUOqAxMQo=','sha256-nI01wgsS8FDUyk/1Jm9UV8BH7MwLGCnJU/MfvvEA/gk=');
  assert.notEqual(expected,historical);
  assert.equal(current.documentPolicy(mode),expected);
 }
 for(const name of files)fs.copyFileSync(path.join(root,name),path.join(temp,name));
 assert.equal(current.verifyP95Resources(temp).size,5);
 for(const name of files){
  const p=path.join(temp,name),original=fs.readFileSync(p);
  fs.writeFileSync(p,Buffer.concat([original,Buffer.from('\nR021 synthetic alteration\n')]));
  assert.throws(()=>current.verifyP95Resources(temp),e=>e.message==='R02.1 P95 reviewed blob mismatch: '+name);
  fs.writeFileSync(p,original);
 }
 assert.equal(current.verifyP95Resources(temp).size,5);
 console.log('R02_1_LAB_IDENTITIES_OK frozen and reviewed: 4 exact blobs each; cross-rejection; 4 altered-resource rejections; CSP only reviewed script hash differs');
}finally{fs.rmSync(temp,{recursive:true,force:true})}
