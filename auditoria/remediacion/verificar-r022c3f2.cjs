'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='756a4d1ec8bb7d68b43665f5b7ea318e552c81f2';
assert.equal(git(['rev-parse',parent+'^{tree}']),'592df53a31c3eb47de16d98023ea97c492de8a9e');
assert.equal(git(['rev-parse','HEAD^']),parent,'R02.2c3f2 must directly follow failed R02.2c3f1');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c3f1.yml": "1f33e823b6abcaa5b1193160c4833eafc37eef55",
  "auditoria/m2/seguridad.spec.cjs": "bdc7213dcae5e333305ff5cae2d5b5c40bb8c65a",
  "auditoria/remediacion/R02-sesion-integridad.md": "c78edf198618dd6b8882a6eea25e0ed4c263b71f"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c3f2.yml": "89a6db49ac6c66cbced88b2dbd2345fb1b5a0ba8",
  "auditoria/remediacion/verificar-r022c3f2.cjs": null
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
assert.equal(after.get('index.html'),'100644 blob 59fbecef6fb0abefd06e4bbb4a2fefe8c9a326b4');
console.log('R022C3F2_SCOPE_OK '+preserved+' exact R02.2c3f1 paths; no application changes; one reviewed test-only change; two documentary/trigger changes; two exact scope additions');
