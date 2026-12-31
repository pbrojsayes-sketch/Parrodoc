'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');
const frozen=require('../m2/compatibilidad-csp-p95.cjs'),prior=require('./compatibilidad-csp-r021.cjs'),bridge=require('./compatibilidad-csp-r022b.cjs'),restore=require('./compatibilidad-csp-r022c1.cjs'),deletion=require('./compatibilidad-csp-r022c2.cjs'),failed=require('./compatibilidad-csp-r022c3.cjs'),fixed=require('./compatibilidad-csp-r022c3f1.cjs'),readOnly=require('./compatibilidad-csp-r022c4b1.cjs'),nameEdit=require('./compatibilidad-csp-r022c4b2.cjs'),editor=require('./compatibilidad-csp-r022c4b3.cjs'),backup=require('./compatibilidad-csp-r022c5.cjs'),rotation=require('./compatibilidad-csp-r022c6.cjs'),atomicDelete=require('./compatibilidad-csp-r022c7.cjs'),reinit=require('./compatibilidad-csp-r022c8.cjs'),photos=require('./compatibilidad-csp-r031.cjs'),documents=require('./compatibilidad-csp-r032.cjs'),graphics=require('./compatibilidad-csp-r033.cjs'),recovery=require('./compatibilidad-csp-r041.cjs'),previous=require('./compatibilidad-csp-r042.cjs'),pdf=require('./compatibilidad-csp-r051.cjs'),history=require('./compatibilidad-csp-r052.cjs'),previousR053=require('./compatibilidad-csp-r053.cjs'),current=require('./compatibilidad-csp-r062.cjs');
const kits=[frozen,prior,bridge,restore,deletion,failed,fixed,readOnly,nameEdit,editor,backup,rotation,atomicDelete,reinit,photos,documents,graphics,recovery,previous,pdf,history,previousR053,current],files=Object.keys(frozen.FILES);
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'parrodoc-r062-'));
const dirs=[path.join(temp,'frozen'),path.join(temp,'prior'),path.join(temp,'bridge'),path.join(temp,'restore'),path.join(temp,'deletion'),path.join(temp,'failed'),path.join(temp,'fixed'),path.join(temp,'readOnly'),path.join(temp,'nameEdit'),path.join(temp,'editor'),path.join(temp,'backup'),path.join(temp,'rotation'),path.join(temp,'atomicDelete'),path.join(temp,'reinit'),path.join(temp,'photos'),path.join(temp,'documents'),path.join(temp,'graphics'),path.join(temp,'recovery'),path.join(temp,'previous'),path.join(temp,'pdf'),path.join(temp,'history'),path.join(temp,'previousR053'),path.join(temp,'current')];
try{
 for(let i=0;i<23;i++){
  fs.mkdirSync(dirs[i]);
  for(const name of files){
   const data=i===22?fs.readFileSync(path.join(root,name)):execFileSync('git',['show',[ 'c22bebe5f57dd716e31cfc1e964ee11e71a47faf','71f863a53fb1ec7b8f72232c4d02f403547ed087','c1049dcfc2de0c61a74164332dc6ac7b920c2cb4','e84e7a31e77312b79352be28785b066f643ea572','bb2667ef7215a2e0adbda56d0ec590ef4fd50ce6','85669da60fae0356b0c3bc36dc79313f3a10d5ea','14fa2670a34566d2ad47e0ff61793d4d51103653','6f07a3243cb6e0c53f6b2e65a5f3b873a05b92a9','510060bcbf2b3c1dff4015c11578315117837f35','48c0ee1cb7eb39f69774246c313279d970c75e12','73fb597144b005802d1c6703ff50a6a0d22df022','9dc53993941058da948be39a26cbce3a0830efb8','7e95d0b15423d03f5a4002f8836030fdc9a07bad','4f4dba25cb45f06fa0514fa3a52611319f0081af','0dfe203879d91452575b38d8b330ca16a7e5190a','7258a723290c5d679614495a8e193ad0a2d311a8','11277a00d1bf0157b530e83c1cbf66e02bec8240','b0d54786c52456f581d7f5033cb2e3d66a5ed16d','2de5862a52a92dfe73e854919bab081bd0607f1c','97383a249405e26905e1272af8240d11fa696b72','c4308b735bfe2df819e5ca04d5c1c67eaff5600c','e8cd73091eaf8fe028e2c2239740e88355a16bf9'][i]+':'+name],{cwd:root,maxBuffer:8*1024*1024});
   fs.writeFileSync(path.join(dirs[i],name),data);
  }
 }
 for(let i=0;i<23;i++)for(let j=0;j<23;j++){
  if(i===j)assert.equal(kits[i].verifyP95Resources(dirs[j]).size,5);
  else assert.throws(()=>kits[i].verifyP95Resources(dirs[j]),/blob mismatch: index\.html/);
 }
 assert.equal(current.verifyP95Resources(root).size,5);
 assert.deepEqual(current.PAGE_STYLES,previousR053.PAGE_STYLES);
 for(const mode of ['static-hashes','page-hashes']){
  const old=previousR053.documentPolicy(mode),expected=old.replace('sha256-/U1uEzC9o8Bo6fzpZou4RWVYbIltWh7fXg6KblhtX6c=','sha256-2r9BWIUj/xA0Mo5v6Z0mcx/h9Zwg06UapUFBxNHyWIg=');
  assert.notEqual(expected,old);assert.equal(current.documentPolicy(mode),expected);
 }
 for(const name of files){
  const p=path.join(dirs[22],name),b=fs.readFileSync(p);
  fs.writeFileSync(p,Buffer.concat([b,Buffer.from('\nR062 synthetic alteration\n')]));
  assert.throws(()=>current.verifyP95Resources(dirs[22]),/reviewed blob mismatch/);
  fs.writeFileSync(p,b);
 }
 assert.equal(current.verifyP95Resources(dirs[22]).size,5);
 console.log('R062_LAB_IDENTITIES_OK 23 independent identities, 506 cross-rejections, four altered-resource rejections, exact script CSP hash change only');
}finally{fs.rmSync(temp,{recursive:true,force:true})}
