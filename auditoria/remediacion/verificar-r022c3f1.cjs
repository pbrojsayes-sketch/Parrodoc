'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='85669da60fae0356b0c3bc36dc79313f3a10d5ea';
assert.equal(git(['rev-parse',parent+'^{tree}']),'5aae74baf25aa5c24c1b15f6ec4114092aa6edd7');
assert.equal(git(['rev-parse','HEAD^']),parent,'R02.2c3f1 must directly follow failed R02.2c3');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "index.html": "59fbecef6fb0abefd06e4bbb4a2fefe8c9a326b4",
  "auditoria/m2/seguridad.spec.cjs": "dc2040e25d5bc42a03b8edeb93f538723b91519b",
  ".github/workflows/rc1-m2-remediacion-r022c3.yml": "d0850ac1fedc53a26bcf342ea89cce55bd8c5cd6",
  "auditoria/remediacion/R02-sesion-integridad.md": "eb3becb4c475ae2ee3a856aaacad14f3f3ac82e0"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c3f1.yml": "dbb9ac130870868730aa6b2fa09a814acc0b74d7",
  "auditoria/remediacion/compatibilidad-csp-r022c3f1.cjs": "67675ddf9b6b63ede5d0a1bbe531da7dc83895cd",
  "auditoria/remediacion/diagnostico-sw-r022c3f1.cjs": "f561eb79e1b168c71d0f8408f25c2cf3addc1e87",
  "auditoria/remediacion/probar-laboratorios-r022c3f1.cjs": "ed7976c276346cf00846351bd85af0814a54cbaf",
  "auditoria/remediacion/probar-anclaje-crypto-r022c3f1.cjs": "a397ba55319618a44a6cf6ffaa0330f69d6033e8",
  "auditoria/remediacion/verificar-r022c3f1.cjs": null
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
console.log('R022C3F1_SCOPE_OK '+preserved+' exact R02.2c3 paths; 2 reviewed app/spec blobs; 2 documentary/trigger changes; 6 exact scope additions');
