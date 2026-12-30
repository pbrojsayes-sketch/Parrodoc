'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='7e95d0b15423d03f5a4002f8836030fdc9a07bad';
assert.equal(git(['rev-parse',parent+'^{tree}']),'39c9287876c042d84ed06774be7aa273ce5edf32');
assert.equal(git(['rev-parse','HEAD^']),parent,'R02.2c8 must directly follow R02.2c7');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "index.html": "45275b12721e13fa2493f90d0abf5445e92436d5",
  "auditoria/m2/seguridad.spec.cjs": "496dfaefda8e4a4d4cdec898e0f49c94df3204fd",
  ".github/workflows/rc1-m2-remediacion-r022c7.yml": "a7508548fdec8ec507bc52aaf1a86c3c21041c63",
  "auditoria/remediacion/R02-sesion-integridad.md": "a4b12f41ef576e2c2f2d9ab32efbc3c6573cd193"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c8.yml": "66d06210aa1e0ba0850814f69553e04628902a3d",
  "auditoria/remediacion/atomicidad-v2-r022c8.spec.cjs": "bfc71eede66c432853b00888779d33604ef37e92",
  "auditoria/remediacion/compatibilidad-csp-r022c8.cjs": "62ad838917ecfc01b68f1ad954d6807a53d7c58e",
  "auditoria/remediacion/diagnostico-sw-r022c8.cjs": "fd4572757097dd7dde57e2ae4afe849cbf932002",
  "auditoria/remediacion/probar-laboratorios-r022c8.cjs": "5d9e420a89f7bba5afb9cfbe424f780ddcba8331",
  "auditoria/remediacion/verificar-r022c8.cjs": null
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
console.log('R022C8_SCOPE_OK '+preserved+' exact prior paths; four reviewed changes and six exact additions; frozen candidate preserved');
