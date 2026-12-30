'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='bb2667ef7215a2e0adbda56d0ec590ef4fd50ce6';
assert.equal(git(['rev-parse',parent+'^{tree}']),'d6a73657d3a0fb62eb7bcf8787210ba37b382b0e');
assert.equal(git(['rev-parse','HEAD^']),parent,'R02.2c3 must directly follow successful R02.2c2');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "index.html": "eb0a7832d6b6625d82a85f56d49a7bc8816b6fb6",
  "auditoria/m2/seguridad.spec.cjs": "ff0a8fe70a2ed042e285151606ca278b81c05671",
  ".github/workflows/rc1-m2-remediacion-r022c2.yml": "4a3029496bf46f6f1c198ed5b19dd9b6c274fda2",
  "auditoria/remediacion/R02-sesion-integridad.md": "6f53c97a26aebffba8abec965ebc1f9d41d9793c"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c3.yml": "08f9e64710a2a4b827d1457a598123ebf3f52e25",
  "auditoria/remediacion/compatibilidad-csp-r022c3.cjs": "4a0e09f834dc7530f63a06ed313190005b8adebe",
  "auditoria/remediacion/diagnostico-sw-r022c3.cjs": "4d47be6919aac4f61ed9dc04bf21ade1f7b6ae7e",
  "auditoria/remediacion/probar-laboratorios-r022c3.cjs": "645f60abb822fdf52fea1a5b958d4d8901006496",
  "auditoria/remediacion/verificar-r022c3.cjs": null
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
console.log('R022C3_SCOPE_OK '+preserved+' exact R02.2c2 paths; 2 reviewed app/spec blobs; 2 documentary/trigger changes; 5 exact scope additions');
