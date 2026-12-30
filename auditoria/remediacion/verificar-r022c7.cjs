'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='9dc53993941058da948be39a26cbce3a0830efb8';
assert.equal(git(['rev-parse',parent+'^{tree}']),'0f1541c7e8333078a5d3fb4eec0413864e089702');
assert.equal(git(['rev-parse','HEAD^']),parent,'R02.2c7 must directly follow R02.2c6f1');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "index.html": "a2496cf0e836d6c962d6908846f49bff60e378c2",
  "auditoria/m2/seguridad.spec.cjs": "80af2259d4a5e0e8f932be5d62219cb91242a161",
  ".github/workflows/rc1-m2-remediacion-r022c6f1.yml": "865bcdf99ebe7eaaa3b4c2e721d8e17f5c715996",
  "auditoria/remediacion/R02-sesion-integridad.md": "e4cbc91961acf6e60e635897ee9ff5990d587d31"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c7.yml": "bd0d3420838362d1128e32fefb5538a0a3c4920f",
  "auditoria/remediacion/atomicidad-v2-r022c7.spec.cjs": "d410fce876d51a3826244634c511d30032ea2a08",
  "auditoria/remediacion/compatibilidad-csp-r022c7.cjs": "f19366e05ff01b54214a6b2ef07bad2b0c0a6fda",
  "auditoria/remediacion/diagnostico-sw-r022c7.cjs": "ee6441e8eb604f0023630129ed674e1de540b871",
  "auditoria/remediacion/probar-laboratorios-r022c7.cjs": "b4e5af5071e92894323e0b9496bb621717956218",
  "auditoria/remediacion/verificar-r022c7.cjs": null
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
assert.equal(after.get('index.html'),'100644 blob a2496cf0e836d6c962d6908846f49bff60e378c2');
console.log('R022C7_SCOPE_OK '+preserved+' exact prior paths; four reviewed changes and six exact additions; frozen candidate preserved');
