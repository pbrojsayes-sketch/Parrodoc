'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),raw=args=>execFileSync('git',args,{cwd:root,maxBuffer:32*1024*1024}),git=args=>raw(args).toString('utf8').trim();
const parent='97383a249405e26905e1272af8240d11fa696b72';
assert.equal(git(['rev-parse',parent+'^{tree}']),'1942e86c031f9cfb5b4ac96370f4f911889c5d8b');
assert.equal(git(['rev-parse','HEAD^']),parent,'Exact green R05.1 parent required');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "index.html": "af950d677ddfab49bd75070027918e2ecef4bd8b",
  "auditoria/m2/seguridad.spec.cjs": "92d9ca78baf213f26fd1578cc3f6e6f3cd453b85",
  ".github/workflows/rc1-m2-remediacion-r051.yml": "2de3863a8e120d92ca9f5060a2a31d088b7f86b8"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r052.yml": "ca48f31f81d61a8e4d58806e17c86c65aa550441",
  "auditoria/remediacion/historial-r052.spec.cjs": "0aced78affaeaae26746cc4b67b892158b43d77a",
  "auditoria/remediacion/compatibilidad-csp-r052.cjs": "e25ec3cef2f647f40c0528aa6e4b9c2d5b7be69b",
  "auditoria/remediacion/diagnostico-sw-r052.cjs": "c6bfebf19ea39df49048e49efeac57f1ce6c6c9c",
  "auditoria/remediacion/probar-laboratorios-r052.cjs": "fbafb046b23d9b3d7d258a235c2681f869b570c6",
  "auditoria/remediacion/probar-historial-r052.cjs": "ba8faaf973069eb1da2bcb771c890287a705619a",
  "auditoria/remediacion/R05-2-historial-panel.md": "1dfe6826d43ed2169c13297e070cedc72d047004",
  "auditoria/remediacion/verificar-r052.cjs": null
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
assert.equal(raw(['show','HEAD:'+spec]).toString(),raw(['show',parent+':'+spec]).toString().replaceAll('reviewed R05.1','reviewed R05.2').replaceAll('compatibilidad-csp-r051.cjs','compatibilidad-csp-r052.cjs').replaceAll('diagnostico-sw-r051.cjs','diagnostico-sw-r052.cjs'),'Only exact CSP/SW binding updated; all prior assertions unchanged');
const wf='.github/workflows/rc1-m2-remediacion-r051.yml';
assert.equal(raw(['show','HEAD:'+wf]).toString(),raw(['show',parent+':'+wf]).toString().replace('  push:\n    branches: [rc1-m2-remediacion]','  workflow_dispatch:'),'Historical workflow unchanged except trigger');
for(const [p,sha] of Object.entries({'index.html':'af950d677ddfab49bd75070027918e2ecef4bd8b','sw.js':'877d02af265a08be00c037a1c9096d33be94bc1b','manifest.webmanifest':'1ccd9a9e9ea138071c3aeda76606fd41a6438ff1','icon.svg':'dc2784a2c0d850f92d5bdd69b926d15ecceb70cc','auditoria/m2/matriz-250.md':'5f6769f06c6f4b946a8fe896a18888fd66a822d0','auditoria/m2/matriz-consolidada-001-250.md':'8168fb7d62707299a4c1b332352d16725d588545'}))assert.equal(after.get(p),'100644 blob '+sha);
assert.equal(git(['rev-parse','c22bebe5f57dd716e31cfc1e964ee11e71a47faf:index.html']),'9dcab42825ad59fa7fa519b482cb986fb1cffd48');
console.log('R052_SCOPE_OK '+exact+' previous paths byte-exact; protected technical history and truthful panel, historical evidence and frozen candidate unchanged');
