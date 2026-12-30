'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');
const frozen=require('../m2/compatibilidad-csp-p95.cjs'),prior=require('./compatibilidad-csp-r021.cjs'),bridge=require('./compatibilidad-csp-r022b.cjs'),restore=require('./compatibilidad-csp-r022c1.cjs'),deletion=require('./compatibilidad-csp-r022c2.cjs'),failed=require('./compatibilidad-csp-r022c3.cjs'),fixed=require('./compatibilidad-csp-r022c3f1.cjs'),readOnly=require('./compatibilidad-csp-r022c4b1.cjs'),nameEdit=require('./compatibilidad-csp-r022c4b2.cjs'),editor=require('./compatibilidad-csp-r022c4b3.cjs'),backup=require('./compatibilidad-csp-r022c5.cjs'),current=require('./compatibilidad-csp-r022c6.cjs');
const kits=[frozen,prior,bridge,restore,deletion,failed,fixed,readOnly,nameEdit,editor,backup,current],files=Object.keys(frozen.FILES);
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'parrodoc-r022c6-'));
const dirs=[path.join(temp,'frozen'),path.join(temp,'prior'),path.join(temp,'bridge'),path.join(temp,'restore'),path.join(temp,'deletion'),path.join(temp,'failed'),path.join(temp,'fixed'),path.join(temp,'readOnly'),path.join(temp,'nameEdit'),path.join(temp,'editor'),path.join(temp,'backup'),path.join(temp,'current')];
try{
 for(let i=0;i<12;i++){
  fs.mkdirSync(dirs[i]);
  for(const name of files){
   const data=i===11?fs.readFileSync(path.join(root,name)):execFileSync('git',['show',[ 'c22bebe5f57dd716e31cfc1e964ee11e71a47faf','71f863a53fb1ec7b8f72232c4d02f403547ed087','c1049dcfc2de0c61a74164332dc6ac7b920c2cb4','e84e7a31e77312b79352be28785b066f643ea572','bb2667ef7215a2e0adbda56d0ec590ef4fd50ce6','85669da60fae0356b0c3bc36dc79313f3a10d5ea','14fa2670a34566d2ad47e0ff61793d4d51103653','6f07a3243cb6e0c53f6b2e65a5f3b873a05b92a9','510060bcbf2b3c1dff4015c11578315117837f35','48c0ee1cb7eb39f69774246c313279d970c75e12','73fb597144b005802d1c6703ff50a6a0d22df022'][i]+':'+name],{cwd:root,maxBuffer:8*1024*1024});
   fs.writeFileSync(path.join(dirs[i],name),data);
  }
 }
 for(let i=0;i<12;i++)for(let j=0;j<12;j++){
  if(i===j)assert.equal(kits[i].verifyP95Resources(dirs[j]).size,5);
  else assert.throws(()=>kits[i].verifyP95Resources(dirs[j]),/blob mismatch: index\.html/);
 }
 assert.equal(current.verifyP95Resources(root).size,5);
 assert.deepEqual(current.PAGE_STYLES,backup.PAGE_STYLES);
 for(const mode of ['static-hashes','page-hashes']){
  const old=backup.documentPolicy(mode),expected=old.replace('sha256-1LhbYv4MklrHoBfoKh8LRwV46FtxRjonqkcwPymhK5s=','sha256-qQyH3GslnPuYI/CAZUFLfdihWaqWDbLBSm9VxYjwLQ0=');
  assert.notEqual(expected,old);assert.equal(current.documentPolicy(mode),expected);
 }
 for(const name of files){
  const p=path.join(dirs[11],name),b=fs.readFileSync(p);
  fs.writeFileSync(p,Buffer.concat([b,Buffer.from('\nR022c6 synthetic alteration\n')]));
  assert.throws(()=>current.verifyP95Resources(dirs[11]),/reviewed blob mismatch/);
  fs.writeFileSync(p,b);
 }
 assert.equal(current.verifyP95Resources(dirs[11]).size,5);
 console.log('R022C6_LAB_IDENTITIES_OK twelve independent identities, one hundred thirty-two cross-rejections, four altered-resource rejections, exact CSP change only');
}finally{fs.rmSync(temp,{recursive:true,force:true})}
