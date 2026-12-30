'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='14fa2670a34566d2ad47e0ff61793d4d51103653';
assert.equal(git(['rev-parse',parent+'^{tree}']),'342991de2c8a03145457fcc03942051d5d8a46d9');
assert.equal(git(['rev-parse','HEAD^']),parent,'R02.2c4b1 must directly follow approved R02.2c4a');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "index.html": "74c7b5f33c60662d138c3604e65d4990cceba40a",
  "auditoria/m2/seguridad.spec.cjs": "654f5731fb9123979a3d2078096ce70923dbfd8d",
  ".github/workflows/rc1-m2-remediacion-r022c4a.yml": "c6b99f0fcaf4f2a05c90ff3b6a79adadc3496238",
  "auditoria/remediacion/R02-sesion-integridad.md": "97f7e0806172a033a9d4dec62d7ed755232b4578"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c4b1.yml": "e4439535380dfc1e57942410adcc530a95a08210",
  "auditoria/remediacion/compatibilidad-csp-r022c4b1.cjs": "2d2efb7fd516bd479b4db4e5becfbc53d48b360e",
  "auditoria/remediacion/diagnostico-sw-r022c4b1.cjs": "71c003011ede791366701345dc9d670de8e1c5e7",
  "auditoria/remediacion/probar-laboratorios-r022c4b1.cjs": "0995117c4076a5a4204beb829ee7500a0df1ed34",
  "auditoria/remediacion/atomicidad-v2-r022c4b1.spec.cjs": "0b09d48155f485fb55393d42ea92a14320dd73c5",
  "auditoria/remediacion/verificar-r022c4b1.cjs": null
}));
let preserved=0;
for(const [p,meta] of before){
 assert(after.has(p),'Deleted prior path: '+p);
 if(changed.has(p))assert.equal(after.get(p),meta.replace(/[0-9a-f]{40}$/,changed.get(p)),'Unexpected reviewed change: '+p);
 else{assert.equal(after.get(p),meta,'Unexpected prior path change: '+p);preserved++}
}
for(const [p,meta] of after){
 if(!before.has(p)){assert(added.has(p),'Unexpected new path: '+p);if(added.get(p))assert.equal(meta,'100644 blob '+added.get(p),'Unexpected new blob: '+p)}
 assert.equal(git(['hash-object','--no-filters','--',p]),meta.split(' ').at(-1),'Different checkout bytes: '+p);
}
for(const p of added.keys())assert(!before.has(p)&&after.has(p),'Missing added path: '+p);
assert.equal(after.size,before.size+added.size);
assert.equal(after.get('index.html'),'100644 blob 74c7b5f33c60662d138c3604e65d4990cceba40a');
console.log('R022C4B1_SCOPE_OK '+preserved+' exact R02.2c4a paths; two reviewed app/spec blobs; two documentary/trigger changes; six exact scope additions');
