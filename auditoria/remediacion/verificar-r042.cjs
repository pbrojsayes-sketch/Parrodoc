'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),raw=args=>execFileSync('git',args,{cwd:root,maxBuffer:32*1024*1024}),git=args=>raw(args).toString('utf8').trim();
const parent='b0d54786c52456f581d7f5033cb2e3d66a5ed16d';
assert.equal(git(['rev-parse',parent+'^{tree}']),'fd38d0b0a9ea49509bbf641f44406267426509f6');
assert.equal(git(['rev-parse','HEAD^']),parent,'Exact approved R04.1f1 parent required');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "index.html": "bce902a9a8c8a447ea03afb4e693078a6a150361",
  "auditoria/m2/seguridad.spec.cjs": "cecc1c3828960aa078d522a985352d42aaed3387",
  ".github/workflows/rc1-m2-remediacion-r041f1.yml": "cfdfe9de7662e829b762a037d41a70dbc1679e15"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r042.yml": "f72e6855ff2e18613aaa6b837f43c3d37a83b44e",
  "auditoria/remediacion/sensibles-r042.spec.cjs": "613547d73b17a7ceac1edfd7a4ff1bc9f934f2d1",
  "auditoria/remediacion/compatibilidad-csp-r042.cjs": "2d7e2d9827fa563cc347ae4639f5411aa1e7589c",
  "auditoria/remediacion/diagnostico-sw-r042.cjs": "b8e5600b73fbe5c04105a3a496795e7f0432fd69",
  "auditoria/remediacion/probar-laboratorios-r042.cjs": "f7b1b522c6bb89ef1a02b132455b75637b52d283",
  "auditoria/remediacion/R04-2-operaciones-sensibles.md": "d71085ba11414393b902ce34cc147fbdaf438d9e",
  "auditoria/remediacion/verificar-r042.cjs": null
}));
let exact=0;
for(const [p,meta] of before){
 assert(after.has(p),'Deleted prior path: '+p);
 if(changed.has(p))assert.equal(after.get(p),meta.replace(/[0-9a-f]{40}$/,changed.get(p)),'Unexpected reviewed change: '+p);
 else{assert.equal(after.get(p),meta,'Unexpected change: '+p);exact++}
}
for(const [p,meta] of after){
 if(!before.has(p)){assert(added.has(p),'Unexpected path: '+p);if(added.get(p))assert.equal(meta,'100644 blob '+added.get(p),'Unexpected blob: '+p)}
 assert.equal(git(['hash-object','--no-filters','--',p]),meta.split(' ').at(-1),'Different checkout: '+p);
}
for(const p of added.keys())assert(!before.has(p)&&after.has(p),'Missing added path: '+p);
assert.equal(after.size,before.size+added.size);
const spec='auditoria/m2/seguridad.spec.cjs';
assert.equal(raw(['show','HEAD:'+spec]).toString(),raw(['show',parent+':'+spec]).toString().replaceAll('R04.1','R04.2').replaceAll('compatibilidad-csp-r041.cjs','compatibilidad-csp-r042.cjs').replaceAll('diagnostico-sw-r041.cjs','diagnostico-sw-r042.cjs'),'Only current CSP/SW binding changes');
const wf='.github/workflows/rc1-m2-remediacion-r041f1.yml';
assert.equal(raw(['show','HEAD:'+wf]).toString(),raw(['show',parent+':'+wf]).toString().replace('  push:\n    branches: [rc1-m2-remediacion]','  workflow_dispatch:'),'Historical workflow unchanged except trigger');
for(const [p,sha] of Object.entries({'index.html':'bce902a9a8c8a447ea03afb4e693078a6a150361','sw.js':'877d02af265a08be00c037a1c9096d33be94bc1b','manifest.webmanifest':'1ccd9a9e9ea138071c3aeda76606fd41a6438ff1','icon.svg':'dc2784a2c0d850f92d5bdd69b926d15ecceb70cc','auditoria/m2/matriz-250.md':'5f6769f06c6f4b946a8fe896a18888fd66a822d0','auditoria/m2/matriz-consolidada-001-250.md':'8168fb7d62707299a4c1b332352d16725d588545'}))assert.equal(after.get(p),'100644 blob '+sha);
assert.equal(git(['rev-parse','c22bebe5f57dd716e31cfc1e964ee11e71a47faf:index.html']),'9dcab42825ad59fa7fa519b482cb986fb1cffd48');
console.log('R042_SCOPE_OK '+exact+' previous paths byte-exact; frozen candidate, SW, matrices and historical evidence unchanged');
