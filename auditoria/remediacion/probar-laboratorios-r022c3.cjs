'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');
const frozen=require('../m2/compatibilidad-csp-p95.cjs'),prior=require('./compatibilidad-csp-r021.cjs'),bridge=require('./compatibilidad-csp-r022b.cjs'),restore=require('./compatibilidad-csp-r022c1.cjs'),deletion=require('./compatibilidad-csp-r022c2.cjs'),current=require('./compatibilidad-csp-r022c3.cjs');
const kits=[frozen,prior,bridge,restore,deletion,current],files=Object.keys(frozen.FILES);
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'parrodoc-r022c3-'));
const dirs=[path.join(temp,'frozen'),path.join(temp,'prior'),path.join(temp,'bridge'),path.join(temp,'restore'),path.join(temp,'deletion'),path.join(temp,'current')];
try{
 for(let i=0;i<6;i++){
  fs.mkdirSync(dirs[i]);
  for(const name of files){
   const data=i===5?fs.readFileSync(path.join(root,name)):execFileSync('git',['show',[ 'c22bebe5f57dd716e31cfc1e964ee11e71a47faf','71f863a53fb1ec7b8f72232c4d02f403547ed087','c1049dcfc2de0c61a74164332dc6ac7b920c2cb4','e84e7a31e77312b79352be28785b066f643ea572','bb2667ef7215a2e0adbda56d0ec590ef4fd50ce6'][i]+':'+name],{cwd:root,maxBuffer:8*1024*1024});
   fs.writeFileSync(path.join(dirs[i],name),data);
  }
 }
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
  if(i===j)assert.equal(kits[i].verifyP95Resources(dirs[j]).size,5);
  else assert.throws(()=>kits[i].verifyP95Resources(dirs[j]),/blob mismatch: index\.html/);
 }
 assert.equal(current.verifyP95Resources(root).size,5);
 assert.deepEqual(current.PAGE_STYLES,deletion.PAGE_STYLES);
 for(const mode of ['static-hashes','page-hashes']){
  const old=deletion.documentPolicy(mode),expected=old.replace('sha256-b6M1i2lfag7p9ESukgChOsVRECwNPd1cQirXiFkU3GQ=','sha256-QhGiFQ5q/5ZkZoQ9kNg0c6Rz3StjrM+DvmksZEmuo0s=');
  assert.notEqual(expected,old);assert.equal(current.documentPolicy(mode),expected);
 }
 for(const name of files){
  const p=path.join(dirs[5],name),b=fs.readFileSync(p);
  fs.writeFileSync(p,Buffer.concat([b,Buffer.from('\nR022c3 synthetic alteration\n')]));
  assert.throws(()=>current.verifyP95Resources(dirs[5]),/reviewed blob mismatch/);
  fs.writeFileSync(p,b);
 }
 assert.equal(current.verifyP95Resources(dirs[5]).size,5);
 console.log('R022C3_LAB_IDENTITIES_OK six independent identities, thirty cross-rejections, four altered-resource rejections, exact CSP change only');
}finally{fs.rmSync(temp,{recursive:true,force:true})}
