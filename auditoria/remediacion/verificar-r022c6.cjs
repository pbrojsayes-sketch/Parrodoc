'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='73fb597144b005802d1c6703ff50a6a0d22df022';
assert.equal(git(['rev-parse',parent+'^{tree}']),'f1e6ea00e1e3af2e05b3862d3a8b8439fe6999b1');
assert.equal(git(['rev-parse','HEAD^']),parent,'R02.2c6 must directly follow R02.2c5');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "index.html": "27e4257c5f1e049b3fda5a994d2a5d3ed1462033",
  "auditoria/m2/seguridad.spec.cjs": "2f4fc017c58feb823690a5fe127671e94d729f80",
  ".github/workflows/rc1-m2-remediacion-r022c5.yml": "d9748a5d481d5f26717ac75fa4e4163881807714",
  "auditoria/remediacion/R02-sesion-integridad.md": "8fefd5888d5ebc96fb19c370f7208a0be5ce3d43"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c6.yml": "0c0474792685715d43067a6c50231732efd2b166",
  "auditoria/remediacion/atomicidad-v2-r022c6.spec.cjs": "6cb566f902dcdaafc73fb340d7a3abe31cb7bbab",
  "auditoria/remediacion/compatibilidad-csp-r022c6.cjs": "f55872bb792aca4279c5b0457830b223f7f2af09",
  "auditoria/remediacion/diagnostico-sw-r022c6.cjs": "ec8f101506e0a1fa7be13ac2016151208ac294ce",
  "auditoria/remediacion/probar-laboratorios-r022c6.cjs": "7961de2633ed72630605dbe2b4722a87b80d5bdc",
  "auditoria/remediacion/verificar-r022c6.cjs": null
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
assert.equal(after.get('index.html'),'100644 blob 27e4257c5f1e049b3fda5a994d2a5d3ed1462033');
console.log('R022C6_SCOPE_OK '+preserved+' exact prior paths; four reviewed changes and six exact additions; frozen candidate preserved');
