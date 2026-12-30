'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');
const raw=args=>execFileSync('git',args,{cwd:root,maxBuffer:32*1024*1024}),git=args=>raw(args).toString('utf8').trim();
const parent='68027e4fcd1b9365534d11f58aec0a1c9c85827e';
assert.equal(git(['rev-parse',parent+'^{tree}']),'9d15753cd2d19c1a90393d97e7720d9b5d3f14b9');
assert.equal(git(['rev-parse','HEAD^']),parent,'R03.4 must directly follow the verified R03.3 commit');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "auditoria/remediacion/imagenes-r033.spec.cjs": "9bd7a59551000ac8090e6a04e75aa253dce6910c",
  ".github/workflows/rc1-m2-remediacion-r033.yml": "275992dfb9946fe952f62d6dd414a6e10460bdfd"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r034.yml": "3bad09bfbaeb86cac692e128a1801ec0d90e1baf",
  "auditoria/remediacion/R03-4-cierre-integrado.md": "daff44dda5f44170300c3927a45c738160b27e5e",
  "auditoria/remediacion/verificar-r034.cjs": null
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
const spec='auditoria/remediacion/imagenes-r033.spec.cjs',prior=raw(['show',parent+':'+spec]),next=raw(['show','HEAD:'+spec]);
assert(next.length>prior.length&&next.subarray(0,prior.length).equals(prior),'Historical R03.3 test bytes changed');
const workflow='.github/workflows/rc1-m2-remediacion-r033.yml';
const oldWF=raw(['show',parent+':'+workflow]).toString(),newWF=raw(['show','HEAD:'+workflow]).toString();
assert.equal(newWF,oldWF.replace('  push:\n    branches: [rc1-m2-remediacion]','  workflow_dispatch:'),'Prior workflow changed beyond disabling duplicate automatic trigger');
for(const [p,sha] of Object.entries({'index.html':'7b3633ae0da017aacb62f6da4e979b3bc78b9270','sw.js':'877d02af265a08be00c037a1c9096d33be94bc1b','manifest.webmanifest':'1ccd9a9e9ea138071c3aeda76606fd41a6438ff1','icon.svg':'dc2784a2c0d850f92d5bdd69b926d15ecceb70cc','auditoria/m2/matriz-250.md':'5f6769f06c6f4b946a8fe896a18888fd66a822d0','auditoria/m2/matriz-consolidada-001-250.md':'8168fb7d62707299a4c1b332352d16725d588545'}))assert.equal(after.get(p),'100644 blob '+sha);
assert.equal(git(['rev-parse','c22bebe5f57dd716e31cfc1e964ee11e71a47faf:index.html']),'9dcab42825ad59fa7fa519b482cb986fb1cffd48');
console.log('R034_SCOPE_OK '+preserved+' exact previous paths; production, original test prefix and frozen candidate preserved; no new runtime dependency');
