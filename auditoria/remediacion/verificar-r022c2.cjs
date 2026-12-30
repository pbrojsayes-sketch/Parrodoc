'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='e84e7a31e77312b79352be28785b066f643ea572';
assert.equal(git(['rev-parse',parent+'^{tree}']),'f02b5b00f8f50f2758a058a4d1151368cfef4da4');
assert.equal(git(['rev-parse','HEAD^']),parent,'R02.2c2 must directly follow successful R02.2c1');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "index.html": "853daabee8313073d2453304cbde5e2f148c487d",
  "auditoria/m2/seguridad.spec.cjs": "c7808e7820cd05e92df65f631439eea6798499db",
  ".github/workflows/rc1-m2-remediacion-r022c1.yml": "df2460aa956c97cc98e02fe4e64294ee3965fe46",
  "auditoria/remediacion/R02-sesion-integridad.md": "466c93c42224f6eed5081fe8471dff862490a0a6"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c2.yml": "ffc006d61dbb17f88dd5af6dbde5d8dac134e3f3",
  "auditoria/remediacion/compatibilidad-csp-r022c2.cjs": "2b7f40cb01e92ca0fd2320551571dde8454fbfe6",
  "auditoria/remediacion/diagnostico-sw-r022c2.cjs": "0a6401a6c351ff695140369a2dcd9d82472a0e1c",
  "auditoria/remediacion/probar-laboratorios-r022c2.cjs": "6fb5416476faf9c9c0d2815f761511cef17e0f4b",
  "auditoria/remediacion/verificar-r022c2.cjs": null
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
console.log('R022C2_SCOPE_OK '+preserved+' exact R02.2c1 paths; 2 reviewed app/spec blobs; 2 documentary/trigger changes; 5 exact scope additions');
