'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='48c0ee1cb7eb39f69774246c313279d970c75e12';
assert.equal(git(['rev-parse',parent+'^{tree}']),'e5513818813f1f96d75406d520a41207c2f77410');
assert.equal(git(['rev-parse','HEAD^']),parent,'R02.2c5 must directly follow R02.2c4b3f1');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "index.html": "c5fa6c8311216987331f9dc47dd5be89e2eb99d9",
  "auditoria/m2/seguridad.spec.cjs": "3c27633918a5d395f0cd24cd1faba90aaf6a8d96",
  "auditoria/remediacion/atomicidad-v2-r022c4b3.spec.cjs": "0c031b5d5942174e2f68672ab973d75feb2ee8de",
  ".github/workflows/rc1-m2-remediacion-r022c4b3f1.yml": "1b6684d119860dabb5245fa6fe2ed3bf7c6aeff9",
  "auditoria/remediacion/R02-sesion-integridad.md": "76168ab0dd83caefdba46ea945f609e9bc143c64"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c5.yml": "cbfb129a258ea6d631b1b0d478a119e4909c05a7",
  "auditoria/remediacion/atomicidad-v2-r022c5.spec.cjs": "fd8bcfcd0fa9416f59fc6a5f033caf6694fbae31",
  "auditoria/remediacion/compatibilidad-csp-r022c5.cjs": "bb4a2210621949ff402ec63b35b401ff048501d5",
  "auditoria/remediacion/diagnostico-sw-r022c5.cjs": "d0795453c557683057e4013a36286e7359f5db0c",
  "auditoria/remediacion/probar-laboratorios-r022c5.cjs": "4b74fa74639b6d78b1df530a458d3b7a03dbe4bb",
  "auditoria/remediacion/verificar-r022c5.cjs": null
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
assert.equal(after.get('index.html'),'100644 blob c5fa6c8311216987331f9dc47dd5be89e2eb99d9');
console.log('R022C5_SCOPE_OK '+preserved+' exact prior paths; five reviewed changes and six exact additions; frozen candidate preserved');
