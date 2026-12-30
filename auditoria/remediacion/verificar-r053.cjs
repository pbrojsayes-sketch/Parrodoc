'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),raw=args=>execFileSync('git',args,{cwd:root,maxBuffer:32*1024*1024}),git=args=>raw(args).toString('utf8').trim();
const parent='c4308b735bfe2df819e5ca04d5c1c67eaff5600c';
assert.equal(git(['rev-parse',parent+'^{tree}']),'4a5ae30b56323e04f4e5338e8fa618c4bd69de77');
assert.equal(git(['rev-parse','HEAD^']),parent,'Exact green R05.2 parent required');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "index.html": "7b4c70ae369bf37b1c1b5d530d0b5676a9671513",
  "sw.js": "70ecb0413bbf7e2f3b7421e1d462246874bf3c99",
  "auditoria/m2/seguridad.spec.cjs": "11bda1b9753bb6f56605778c32b1b59da645fcdf",
  ".github/workflows/rc1-m2-remediacion-r052.yml": "04a14fd9a9dba9fb22e34de214a15d78f243249c"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r053.yml": "e0ef42e87af03cb863705cd62fddf066f193bd80",
  "auditoria/remediacion/historico-r052.cjs": "d23aaf9398ac6a327bcae63a68a1e972018fc02c",
  "auditoria/remediacion/diagnostico-sw-historico-r052.cjs": "53a869afde8e3481d28712d4cb42c5a3b10f621c",
  "auditoria/remediacion/compatibilidad-csp-r053.cjs": "45388686f2ab532f56eda10c2517ed994f23f160",
  "auditoria/remediacion/probar-laboratorios-r053.cjs": "a6790aa9e35c0ce9946b564bd71a20f43fff462a",
  "auditoria/remediacion/entrega-r053.spec.cjs": "864d8a59310e7f8f20e1757c533943fae4b4c130",
  "auditoria/remediacion/probar-entrega-r053.cjs": "5cd3e1d1146f741ea31be399507efc3b7ef3665c",
  "entrega/servidor-r053.cjs": "523c8aba8ca6a9ed2e72279f10e87cbdf98f195f",
  "auditoria/remediacion/R05-3-entrega-actualizacion.md": "65f965054ee1d78e4cb7c71c57a822d6f24fb234",
  "auditoria/remediacion/verificar-r053.cjs": null
}));
let exact=0;
for(const [p,meta] of before){
 assert(after.has(p),'Deleted prior path: '+p);
 if(changed.has(p))assert.equal(after.get(p),meta.replace(/[0-9a-f]{40}$/,changed.get(p)),'Unexpected reviewed change: '+p);
 else{assert.equal(after.get(p),meta,'Unexpected change: '+p);exact++}
}
for(const [p,meta] of after){
 if(!before.has(p)){assert(added.has(p),'Unexpected path: '+p);if(added.get(p))assert.equal(meta,'100644 blob '+added.get(p),'Unexpected blob: '+p)}
 assert.equal(git(['hash-object','--no-filters','--',p]),meta.split(' ').at(-1),'Different checkout: '+p);
}
for(const p of added.keys())assert(!before.has(p)&&after.has(p),'Missing added path: '+p);
assert.equal(after.size,before.size+added.size);
const spec='auditoria/m2/seguridad.spec.cjs';
const old=raw(['show',parent+':'+spec]).toString();
assert.equal(raw(['show','HEAD:'+spec]).toString(),old.replace("expect(active.cache).toEqual([{name:'parrodoc-rc1-m2-v2',paths:","expect(active.cache).toEqual([{name:'parrodoc-shell-v3::'+encodeURIComponent('http://127.0.0.1:8765/')+'::r053a',paths:").replace("require('../remediacion/compatibilidad-csp-r052.cjs')","require('../remediacion/historico-r052.cjs')").replace("require('../remediacion/diagnostico-sw-r052.cjs')","require('../remediacion/diagnostico-sw-historico-r052.cjs')"),'Only current cache expectation and exact historical lab bindings changed; no assertion deleted');
const wf='.github/workflows/rc1-m2-remediacion-r052.yml';
assert.equal(raw(['show','HEAD:'+wf]).toString(),raw(['show',parent+':'+wf]).toString().replace('  push:\n    branches: [rc1-m2-remediacion]','  workflow_dispatch:'),'Historical workflow unchanged except trigger');
for(const [p,sha] of Object.entries({'index.html':'7b4c70ae369bf37b1c1b5d530d0b5676a9671513','sw.js':'70ecb0413bbf7e2f3b7421e1d462246874bf3c99','manifest.webmanifest':'1ccd9a9e9ea138071c3aeda76606fd41a6438ff1','icon.svg':'dc2784a2c0d850f92d5bdd69b926d15ecceb70cc','auditoria/m2/matriz-250.md':'5f6769f06c6f4b946a8fe896a18888fd66a822d0','auditoria/m2/matriz-consolidada-001-250.md':'8168fb7d62707299a4c1b332352d16725d588545'}))assert.equal(after.get(p),'100644 blob '+sha);
assert.equal(git(['rev-parse','c22bebe5f57dd716e31cfc1e964ee11e71a47faf:index.html']),'9dcab42825ad59fa7fa519b482cb986fb1cffd48');
console.log('R053_SCOPE_OK '+exact+' previous paths byte-exact; release shell, verified delivery and historical tests isolated; frozen candidate unchanged');
