'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='c1049dcfc2de0c61a74164332dc6ac7b920c2cb4';
assert.equal(git(['rev-parse',parent+'^{tree}']),'dac13e03b048971c3343586d9d5481568c0ee130');
assert.equal(git(['rev-parse','HEAD^']),parent,'R02.2c1 must directly follow successful R02.2b');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "index.html": "13fc09e54a5755a02569d775a4fb7eecd3a53c2f",
  "auditoria/m2/seguridad.spec.cjs": "76bd4e42c4d8fbf12e007e2ab612265b3a067273",
  "auditoria/recuperacion-ui.spec.cjs": "aa91db178e2e6f2a3cbbe8966ebe5147bd1eb639",
  ".github/workflows/rc1-m2-remediacion-r022b.yml": "6753faa478bd03533ceb73e9d2b9403c5eba30ca",
  "auditoria/remediacion/R02-sesion-integridad.md": "8d2876314a863185e1706dcf5487a129b38f95c9"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c1.yml": "7d6a9ef82f3f44afd34125fb662325a3b2977f88",
  "auditoria/remediacion/compatibilidad-csp-r022c1.cjs": "7a7db9a558a40033ac319b9cedddf3ef1ad63b57",
  "auditoria/remediacion/diagnostico-sw-r022c1.cjs": "534e2e7b34370f4248961034deb2f22c60c1409c",
  "auditoria/remediacion/probar-laboratorios-r022c1.cjs": "119a08096a8702e56ae8e7887261a39661f30bb9",
  "auditoria/remediacion/verificar-r022c1.cjs": null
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
console.log('R022C1_SCOPE_OK '+preserved+' exact R02.2b paths; 3 reviewed app/spec blobs; 2 documentary/trigger changes; 5 exact scope additions');
