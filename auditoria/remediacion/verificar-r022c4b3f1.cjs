'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='82a118eaf8066e422272a7e8d6ebd001b9d6da39';
assert.equal(git(['rev-parse',parent+'^{tree}']),'95771a7168e325aac08b61e408d0d20eafb8fcc0');
assert.equal(git(['rev-parse','HEAD^']),parent,'R02.2c4b3f1 must directly follow R02.2c4b3');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "auditoria/remediacion/atomicidad-v2-r022c4b3.spec.cjs": "5ca9498daac69bf3aeaebbb7fc5b4821d64ae26e",
  ".github/workflows/rc1-m2-remediacion-r022c4b3.yml": "eb68be539d7438dee8aaca8019a2f32b1dca013e",
  "auditoria/remediacion/R02-sesion-integridad.md": "665900639fdfb1efd7ef99cacbe931bf1336a7b0"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c4b3f1.yml": "c47f6f939427a77129dab350f4e6e91fdbfe002c",
  "auditoria/remediacion/verificar-r022c4b3f1.cjs": null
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
assert.equal(after.get('index.html'),'100644 blob 9c55a3f995250458ad9f7371f22f944963fa0e3e');
console.log('R022C4B3F1_SCOPE_OK '+preserved+' exact R02.2c4b3 paths; unchanged application; one reviewed test correction; two documentary/trigger changes; two exact scope additions');
