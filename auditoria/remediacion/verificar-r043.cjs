'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),raw=args=>execFileSync('git',args,{cwd:root,maxBuffer:32*1024*1024}),git=args=>raw(args).toString('utf8').trim();
const parent='41d38817c5ef431e3dc9570b3cc6f11b8259a0fb';
assert.equal(git(['rev-parse',parent+'^{tree}']),'ccf01438f1fbb097fcf364c1399e5b7502bb8cc2');
assert.equal(git(['rev-parse','HEAD^']),parent,'Exact green R04.2 parent required');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r042.yml": "1be3aa8621ec1c9152dc39869c64efd65c859466"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r043.yml": "aa420809727b91219265fa47917bb666facd164d",
  "auditoria/remediacion/integrado-r043.spec.cjs": "f8a7b536e074632dece4937e16fdee3aa12bd0b7",
  "auditoria/remediacion/R04-3-cierre-integrado.md": "4cf8551ff7e8bca04c7042c52810df7f0854764c",
  "auditoria/remediacion/F19-validacion-final.md": "44b5982bd5cb2947a7126b774f9fa5cac834b217",
  "auditoria/remediacion/verificar-r043.cjs": null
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
const wf='.github/workflows/rc1-m2-remediacion-r042.yml';
assert.equal(raw(['show','HEAD:'+wf]).toString(),raw(['show',parent+':'+wf]).toString().replace('  push:\n    branches: [rc1-m2-remediacion]','  workflow_dispatch:'),'Historical workflow unchanged except trigger');
for(const [p,sha] of Object.entries({'index.html':'bce902a9a8c8a447ea03afb4e693078a6a150361','sw.js':'877d02af265a08be00c037a1c9096d33be94bc1b','manifest.webmanifest':'1ccd9a9e9ea138071c3aeda76606fd41a6438ff1','icon.svg':'dc2784a2c0d850f92d5bdd69b926d15ecceb70cc','auditoria/m2/matriz-250.md':'5f6769f06c6f4b946a8fe896a18888fd66a822d0','auditoria/m2/matriz-consolidada-001-250.md':'8168fb7d62707299a4c1b332352d16725d588545'}))assert.equal(after.get(p),'100644 blob '+sha);
assert.equal(git(['rev-parse','c22bebe5f57dd716e31cfc1e964ee11e71a47faf:index.html']),'9dcab42825ad59fa7fa519b482cb986fb1cffd48');
console.log('R043_SCOPE_OK '+exact+' previous paths byte-exact; application, every previous test, lock, SW, matrices and historical evidence unchanged');
