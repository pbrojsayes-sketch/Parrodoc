'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='510060bcbf2b3c1dff4015c11578315117837f35';
assert.equal(git(['rev-parse',parent+'^{tree}']),'d7e62952de54c272915769874a02488b97a96038');
assert.equal(git(['rev-parse','HEAD^']),parent,'R02.2c4b3 must directly follow approved R02.2c4b2');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "index.html": "9c55a3f995250458ad9f7371f22f944963fa0e3e",
  "auditoria/m2/seguridad.spec.cjs": "e2d1791248b132451ded676978caf66a47eb40d7",
  ".github/workflows/rc1-m2-remediacion-r022c4b2.yml": "5b67abb5dc3115f3b7294015f72112c37e73d073",
  "auditoria/remediacion/R02-sesion-integridad.md": "cd97fed29a06a74ca8a05b357e5c0d32f30f7c89"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c4b3.yml": "ca57d30f40feab07323a7c5a0f8243ce7996c4c9",
  "auditoria/remediacion/compatibilidad-csp-r022c4b3.cjs": "3ce06c8c0f4fbc0bb0f44fb8c075c37ffd0afd6d",
  "auditoria/remediacion/diagnostico-sw-r022c4b3.cjs": "d2b623548791a96c697da28dc461a0919bb9b558",
  "auditoria/remediacion/probar-laboratorios-r022c4b3.cjs": "60e2f2e1454ad24627b7c67c296407123f9d2799",
  "auditoria/remediacion/atomicidad-v2-r022c4b3.spec.cjs": "3e3c415577372f4ff9e7460d75fde3a133d3f63c",
  "auditoria/remediacion/verificar-r022c4b3.cjs": null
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
console.log('R022C4B3_SCOPE_OK '+preserved+' exact R02.2c4b2 paths; two reviewed app/spec blobs; two documentary/trigger changes; six exact scope additions');
