'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='6c25a9dbe607ef5b9f7c52b1c1666bb8ee892e19';
assert.equal(git(['rev-parse',parent+'^{tree}']),'6e4f6d9b787553a9fd48929ca8cb32d4c6e0513a');
assert.equal(git(['rev-parse','HEAD^']),parent,'R02.2c4a must directly follow approved R02.2c3f3');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c3f3.yml": "a3bc672d911ae05362009d57edce355ea92efd25",
  "auditoria/remediacion/R02-sesion-integridad.md": "657c5734007d815b16dfdb2bf24110eaa334bd0e"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c4a.yml": "9d1b16713ec86f6290dc9fed764612a785e8424e",
  "auditoria/remediacion/atomicidad-v2-r022c4a.js": "3b709ab9c1e6db26d49856dee5305f71d11e1ec5",
  "auditoria/remediacion/atomicidad-v2-r022c4a.spec.cjs": "48c16e0e89ac8eb5c9df73138b2cfab113ef5063",
  "auditoria/remediacion/verificar-r022c4a.cjs": null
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
assert.equal(after.get('index.html'),'100644 blob 59fbecef6fb0abefd06e4bbb4a2fefe8c9a326b4');
console.log('R022C4A_SCOPE_OK '+preserved+' exact R02.2c3f3 paths; application and prior tests unchanged; two documentary/trigger changes; four exact additions (isolated adapter, tests, workflow, verifier)');
