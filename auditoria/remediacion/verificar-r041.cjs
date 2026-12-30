'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),raw=args=>execFileSync('git',args,{cwd:root,maxBuffer:32*1024*1024}),git=args=>raw(args).toString('utf8').trim();
const parent='11277a00d1bf0157b530e83c1cbf66e02bec8240';
assert.equal(git(['rev-parse',parent+'^{tree}']),'ab0cc6dcd43b6694180d0281ece481a3747fd215');
assert.equal(git(['rev-parse','HEAD^']),parent,'R04.1 must follow exact R03.4f1 run');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "index.html": "69f0a3b0963176c294bccfbdf4e83b91216681d1",
  "auditoria/m2/seguridad.spec.cjs": "ffbac93dde3f514cc5168bbd741a5f39e5fc02a8",
  ".github/workflows/rc1-m2-remediacion-r034f1.yml": "e417283641d163f47ae10d8e49cb53e91cedc0b5"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r041.yml": "9c07edbaf7672a8df09d8959a91b186a8b473dd7",
  "auditoria/remediacion/recuperacion-r041.spec.cjs": "c97ed0eeb306f7d4e95bc86a3dc28af70851d55a",
  "auditoria/remediacion/compatibilidad-csp-r041.cjs": "b535c9313a7a8eee9d3c15a29fba7ee6bbb9c023",
  "auditoria/remediacion/diagnostico-sw-r041.cjs": "dc85092bf84c2a8e24c604e02275da1ad972c632",
  "auditoria/remediacion/probar-laboratorios-r041.cjs": "e5af479bbac2b807ce718cbd51b325ef16933169",
  "auditoria/remediacion/probar-recuperacion-r041.cjs": "dd86cbf565788783cdb86839ba8563bfe3a6e0d1",
  "auditoria/remediacion/R04-1-recuperacion-integrada.md": "6089dcf16d57816c429eefd4803220a259f298bf",
  "auditoria/remediacion/verificar-r041.cjs": null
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
assert.equal(raw(['show','HEAD:'+spec]).toString(),raw(['show',parent+':'+spec]).toString().replaceAll('R03.3','R04.1').replaceAll('compatibilidad-csp-r033.cjs','compatibilidad-csp-r041.cjs').replaceAll('diagnostico-sw-r033.cjs','diagnostico-sw-r041.cjs'),'Only current CSP/SW binding may change');
const wf='.github/workflows/rc1-m2-remediacion-r034f1.yml';
assert.equal(raw(['show','HEAD:'+wf]).toString(),raw(['show',parent+':'+wf]).toString().replace('  push:\n    branches: [rc1-m2-remediacion]','  workflow_dispatch:'),'Unexpected historical workflow change');
for(const [p,sha] of Object.entries({'index.html':'69f0a3b0963176c294bccfbdf4e83b91216681d1','sw.js':'877d02af265a08be00c037a1c9096d33be94bc1b','manifest.webmanifest':'1ccd9a9e9ea138071c3aeda76606fd41a6438ff1','icon.svg':'dc2784a2c0d850f92d5bdd69b926d15ecceb70cc','auditoria/m2/matriz-250.md':'5f6769f06c6f4b946a8fe896a18888fd66a822d0','auditoria/m2/matriz-consolidada-001-250.md':'8168fb7d62707299a4c1b332352d16725d588545'}))assert.equal(after.get(p),'100644 blob '+sha);
assert.equal(git(['rev-parse','c22bebe5f57dd716e31cfc1e964ee11e71a47faf:index.html']),'9dcab42825ad59fa7fa519b482cb986fb1cffd48');
console.log('R041_SCOPE_OK '+exact+' previous paths byte-exact; frozen candidate, service worker and historical evidence preserved');
