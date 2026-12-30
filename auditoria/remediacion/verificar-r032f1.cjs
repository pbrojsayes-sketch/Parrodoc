'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='f5c2de062b6a46e642cb249b5c0fbc76f3ea8d74';
assert.equal(git(['rev-parse',parent+'^{tree}']),'a7d0826a84d2ed6aac9200c7dedb72a0ee3fcb48');
assert.equal(git(['rev-parse','HEAD^']),parent,'R03.2f1 must directly follow the diagnostic run');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "auditoria/remediacion/documentos-r032.spec.cjs": "915b5eb86340c4674c9b14d4dee151fd05c05364",
  ".github/workflows/rc1-m2-remediacion-r032.yml": "ed79e1db8c0ee06c6bc39b5be20f178898cee6dc",
  "auditoria/remediacion/R03-2-integridad-documental.md": "eded4114f54eff0f84032f12fcd045e8a1bc9c66"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r032f1.yml": "915a95101a5eb18e3d8093d6e2bb2de7e75842b8",
  "auditoria/remediacion/verificar-r032f1.cjs": null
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
assert.equal(after.get('index.html'),'100644 blob 41d7fbd7a001b4ef31c1caef34da3d032763d89f');
for(const [p,sha] of Object.entries({'sw.js':'877d02af265a08be00c037a1c9096d33be94bc1b','manifest.webmanifest':'1ccd9a9e9ea138071c3aeda76606fd41a6438ff1','icon.svg':'dc2784a2c0d850f92d5bdd69b926d15ecceb70cc','auditoria/m2/matriz-250.md':'5f6769f06c6f4b946a8fe896a18888fd66a822d0','auditoria/m2/matriz-consolidada-001-250.md':'8168fb7d62707299a4c1b332352d16725d588545'}))assert.equal(after.get(p),'100644 blob '+sha);
assert.equal(git(['rev-parse','c22bebe5f57dd716e31cfc1e964ee11e71a47faf:index.html']),'9dcab42825ad59fa7fa519b482cb986fb1cffd48');
console.log('R032F1_SCOPE_OK '+preserved+' exact prior paths; one test synchronization correction, documentary evidence, workflow-only changes; all application bytes, prior controls and frozen identity preserved');
