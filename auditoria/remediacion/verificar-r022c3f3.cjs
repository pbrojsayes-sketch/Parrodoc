'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='5de2267a80a60dd48a79cf701c64ff9638800f2c';
assert.equal(git(['rev-parse',parent+'^{tree}']),'497dffbcac9d4b6211fd22546e35710c5437c622');
assert.equal(git(['rev-parse','HEAD^']),parent,'R02.2c3f3 must directly follow failed R02.2c3f2');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c3f2.yml": "7afa013bb318a7774c13c7de19d2c15d422c0cbb",
  "auditoria/cierre.spec.cjs": "750f998cceff31fcdd98b2b9900991e3d4877f68",
  "auditoria/remediacion/R02-sesion-integridad.md": "66a7241c3be10a57e4fa138a352f56b7db48acb0"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c3f3.yml": "d26e6eec673a95d177bd5532067feeaffc5eefb4",
  "auditoria/remediacion/verificar-r022c3f3.cjs": null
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
console.log('R022C3F3_SCOPE_OK '+preserved+' exact R02.2c3f2 paths; no application changes; one reviewed test-only change; two documentary/trigger changes; two exact scope additions');
