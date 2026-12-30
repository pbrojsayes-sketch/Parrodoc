'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='0dfe203879d91452575b38d8b330ca16a7e5190a';
assert.equal(git(['rev-parse',parent+'^{tree}']),'eea2893344a2a86d27c794d75570654fcd72ccf2');
assert.equal(git(['rev-parse','HEAD^']),parent,'R03.2 must directly follow approved R03.1');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "index.html": "41d7fbd7a001b4ef31c1caef34da3d032763d89f",
  "auditoria/m2/seguridad.spec.cjs": "69c1dd6e6d933c3cf899abeaaf6b55ac26bf200b",
  ".github/workflows/rc1-m2-remediacion-r031.yml": "74719a4e1743dd161fd57d359949b83678b1d5a9"
}));
const added=new Map(Object.entries({
  "auditoria/remediacion/documentos-r032.spec.cjs": "86b602cfbca2bcac11ada188a9eb7adb9d930a93",
  "auditoria/remediacion/compatibilidad-csp-r032.cjs": "7c34c3388634b20752eedd62f1130ce905711bf9",
  "auditoria/remediacion/diagnostico-sw-r032.cjs": "ca889664e4679ca8659a95d2b57b8e6a738ae7d2",
  "auditoria/remediacion/probar-laboratorios-r032.cjs": "57a7fcc1f8b3eeaebf15e1586a1f6283662fb1c7",
  "auditoria/remediacion/R03-2-integridad-documental.md": "64f2d57f12f84560a8a167da5492094101ea23a5",
  "auditoria/remediacion/verificar-r032.cjs": null,
  ".github/workflows/rc1-m2-remediacion-r032.yml": "ba3b1a43a2c8c748e92aaccbf8074bcf53fb3738"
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
console.log('R032_SCOPE_OK '+preserved+' exact prior paths; three reviewed changes and seven additions; frozen identity preserved');
