'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='6f07a3243cb6e0c53f6b2e65a5f3b873a05b92a9';
assert.equal(git(['rev-parse',parent+'^{tree}']),'6bad9add254eb184e30f5206996345b06604115d');
assert.equal(git(['rev-parse','HEAD^']),parent,'R02.2c4b2 must directly follow approved R02.2c4b1');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "index.html": "c65fe45b3575b8580537b40a8058333857de9da0",
  "auditoria/m2/seguridad.spec.cjs": "941cff0aa85ad6ae00b618e1054d7cda97a275cc",
  ".github/workflows/rc1-m2-remediacion-r022c4b1.yml": "ebe6fc75aa25ceac696c118b8639725885ae00b2",
  "auditoria/remediacion/R02-sesion-integridad.md": "a0fddc0b2278e006f6333c2cbb90bf1fa4d624f5"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c4b2.yml": "a03bdd3f24ad48d50957fe086d29de672b4c18da",
  "auditoria/remediacion/compatibilidad-csp-r022c4b2.cjs": "4db125801b0e07319438556d4bcb00c56c14afe4",
  "auditoria/remediacion/diagnostico-sw-r022c4b2.cjs": "6fa956d2430562f7bdf58415583d36ea57a5f76e",
  "auditoria/remediacion/probar-laboratorios-r022c4b2.cjs": "3837c8e1c13b46dfb8eaba8e3069f38eb082680a",
  "auditoria/remediacion/atomicidad-v2-r022c4b2.spec.cjs": "00768f5e784b0008259d36da2eb625661f179772",
  "auditoria/remediacion/verificar-r022c4b2.cjs": null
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
assert.equal(after.get('index.html'),'100644 blob c65fe45b3575b8580537b40a8058333857de9da0');
console.log('R022C4B2_SCOPE_OK '+preserved+' exact R02.2c4b1 paths; two reviewed app/spec blobs; two documentary/trigger changes; six exact scope additions');
