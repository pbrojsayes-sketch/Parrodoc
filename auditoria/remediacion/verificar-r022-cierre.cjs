'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='4f4dba25cb45f06fa0514fa3a52611319f0081af';
assert.equal(git(['rev-parse',parent+'^{tree}']),'eb600c9c571662966ab6d03a582a8f59c49f0f31');
assert.equal(git(['rev-parse','HEAD^']),parent,'R02.2 closure must directly follow R02.2c8');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c8.yml": "fa4b55cd4f2ac2e23b42fb4058e11f533a4dc721",
  "auditoria/remediacion/R02-sesion-integridad.md": "e4b84e82804e9be0f0e8a10e949a0a26b6b8524e"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022-cierre.yml": "bca094d6105d67a73f4838d4dc14db3c92079398",
  "auditoria/remediacion/ciclo-atomico-r022-cierre.spec.cjs": "f12ba4d6e0a40c99f8b88087f7b9ab22a765458d",
  "auditoria/remediacion/verificar-r022-cierre.cjs": null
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
assert.equal(after.get('index.html'),'100644 blob 45275b12721e13fa2493f90d0abf5445e92436d5');
for(const [p,sha] of Object.entries({'sw.js':'877d02af265a08be00c037a1c9096d33be94bc1b','manifest.webmanifest':'1ccd9a9e9ea138071c3aeda76606fd41a6438ff1','icon.svg':'dc2784a2c0d850f92d5bdd69b926d15ecceb70cc','auditoria/m2/matriz-250.md':'5f6769f06c6f4b946a8fe896a18888fd66a822d0','auditoria/m2/matriz-consolidada-001-250.md':'8168fb7d62707299a4c1b332352d16725d588545'}))assert.equal(after.get(p),'100644 blob '+sha);
assert.equal(git(['rev-parse','c22bebe5f57dd716e31cfc1e964ee11e71a47faf:index.html']),'9dcab42825ad59fa7fa519b482cb986fb1cffd48');
console.log('R022CI_SCOPE_OK '+preserved+' exact prior paths; two reviewed changes and three additions; application, historical evidence and frozen identity preserved');
