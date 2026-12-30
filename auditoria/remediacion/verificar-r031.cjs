'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='5e45179f6128507d583cc5213e637bf9b4a730be';
assert.equal(git(['rev-parse',parent+'^{tree}']),'c5d58552d65504c27299b59436bd86f13884c9e1');
assert.equal(git(['rev-parse','HEAD^']),parent,'R03.1 must directly follow approved R02.2 closure');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "index.html": "ed2846eea9d40b04d22623a36eb4aa78369c876f",
  "auditoria/m2/seguridad.spec.cjs": "015b07ff23b6ea5687fce8ea8215e0e46db4c2cc",
  ".github/workflows/rc1-m2-remediacion-r022-cierre.yml": "63c829b94c22e79040234bcd79f726a799103aab",
  "auditoria/remediacion/atomicidad-v2-r022c4b3.spec.cjs": "2288660a97534a5f0ca45c0f16b4583f39d23e57",
  "auditoria/remediacion/atomicidad-v2-r022c5.spec.cjs": "21c3c73790b404aacf82157fe786304020ff2e06",
  "auditoria/remediacion/atomicidad-v2-r022c6.spec.cjs": "b8bfe837061e19ec056fb5e941bbb9a930351857",
  "auditoria/remediacion/atomicidad-v2-r022c7.spec.cjs": "e37d5379c693bbea82293ac11d9a81035609c202",
  "auditoria/remediacion/atomicidad-v2-r022c8.spec.cjs": "c370504e9cc6048e41d73ed20cfa9fae5a83b8a4",
  "auditoria/remediacion/ciclo-atomico-r022-cierre.spec.cjs": "8515ecef61ea0559d1a2be382e30c97a9fa5d482"
}));
const added=new Map(Object.entries({
  "auditoria/remediacion/fotografias-r031.spec.cjs": "3077cedc8b6490306162f315c85d2fe104b71304",
  "auditoria/remediacion/compatibilidad-csp-r031.cjs": "d6f4d700046f4460c50828bb69fbd21243e07802",
  "auditoria/remediacion/diagnostico-sw-r031.cjs": "150a92c0fbb5348b37c346043204890af3ea45b9",
  "auditoria/remediacion/probar-laboratorios-r031.cjs": "36fa823c6cb38c34dacf3ed00c01f425649cfa5d",
  "auditoria/remediacion/R03-fotografias-semantica.md": "5b49c79ce41851871862d5ae4e303af6b0cc14f0",
  "auditoria/remediacion/verificar-r031.cjs": null,
  ".github/workflows/rc1-m2-remediacion-r031.yml": "ce4ac15363e9adddd089e888aecf073216644dd0"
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
assert.equal(after.get('index.html'),'100644 blob ed2846eea9d40b04d22623a36eb4aa78369c876f');
for(const [p,sha] of Object.entries({'sw.js':'877d02af265a08be00c037a1c9096d33be94bc1b','manifest.webmanifest':'1ccd9a9e9ea138071c3aeda76606fd41a6438ff1','icon.svg':'dc2784a2c0d850f92d5bdd69b926d15ecceb70cc','auditoria/m2/matriz-250.md':'5f6769f06c6f4b946a8fe896a18888fd66a822d0','auditoria/m2/matriz-consolidada-001-250.md':'8168fb7d62707299a4c1b332352d16725d588545'}))assert.equal(after.get(p),'100644 blob '+sha);
assert.equal(git(['rev-parse','c22bebe5f57dd716e31cfc1e964ee11e71a47faf:index.html']),'9dcab42825ad59fa7fa519b482cb986fb1cffd48');
console.log('R031_SCOPE_OK '+preserved+' exact prior paths; nine reviewed changes and seven additions; frozen identity preserved');
