'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='7258a723290c5d679614495a8e193ad0a2d311a8';
assert.equal(git(['rev-parse',parent+'^{tree}']),'67f362d30430528bf15e9f0e98e141e2305e2df4');
assert.equal(git(['rev-parse','HEAD^']),parent,'R03.3 must directly follow the approved R03.2f1 run');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "index.html": "7b3633ae0da017aacb62f6da4e979b3bc78b9270",
  "auditoria/m2/seguridad.spec.cjs": "b787525e3a363f28792e59075f4863c203645611",
  ".github/workflows/rc1-m2-remediacion-r032f1.yml": "cc9ed043b1b48663e3eba91fe1b81750f0fe29a7"
}));
const added=new Map(Object.entries({
  "auditoria/remediacion/imagenes-r033.spec.cjs": "19699c9a6d6d398b1a8f2f845a30d91c8e8679ce",
  "auditoria/remediacion/compatibilidad-csp-r033.cjs": "9e1a7c2e4b73b3e31f73a8a471179c5ae8e3d203",
  "auditoria/remediacion/diagnostico-sw-r033.cjs": "f17bbd82666201834fa73617662d814738ef7c53",
  "auditoria/remediacion/probar-laboratorios-r033.cjs": "58bd0988c97459a1b28dd08d21a42f6755427cc3",
  "auditoria/remediacion/R03-3-imagenes-institucionales.md": "6beb8a9fd44a354f7d77ba1229c353cfb3f0e48b",
  ".github/workflows/rc1-m2-remediacion-r033.yml": "3305871ab0884db64df32288ef2e862cfc4b03b9",
  "auditoria/remediacion/verificar-r033.cjs": null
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
assert.equal(after.get('index.html'),'100644 blob 7b3633ae0da017aacb62f6da4e979b3bc78b9270');
for(const [p,sha] of Object.entries({'sw.js':'877d02af265a08be00c037a1c9096d33be94bc1b','manifest.webmanifest':'1ccd9a9e9ea138071c3aeda76606fd41a6438ff1','icon.svg':'dc2784a2c0d850f92d5bdd69b926d15ecceb70cc','auditoria/m2/matriz-250.md':'5f6769f06c6f4b946a8fe896a18888fd66a822d0','auditoria/m2/matriz-consolidada-001-250.md':'8168fb7d62707299a4c1b332352d16725d588545'}))assert.equal(after.get(p),'100644 blob '+sha);
assert.equal(git(['rev-parse','c22bebe5f57dd716e31cfc1e964ee11e71a47faf:index.html']),'9dcab42825ad59fa7fa519b482cb986fb1cffd48');
console.log('R033_SCOPE_OK '+preserved+' exact prior paths; exact institutional graphics changes, prior controls and frozen identity preserved');
