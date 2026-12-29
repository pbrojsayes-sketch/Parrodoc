'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='20fe6384aed1401978564d7b740f83e10cd08a49';
assert.equal(git(['rev-parse',parent+'^{tree}']),'d93ca56e4e975e16c9dc79c186f74f25963e780e');
assert.equal(git(['rev-parse','HEAD^']),parent,'R02.2b must directly follow successful R02.2a');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
 'index.html':'8b7e2e7cbe1ff014110258b407abc26641015f7c',
 'auditoria/m2/seguridad.spec.cjs':'07d7cc3d8ce902c8fbf57f3e3f4cac740c3c130f',
 '.github/workflows/rc1-m2-remediacion-r022.yml':'c77dd999951e8726ee923d4c906a593154c70c94',
 'auditoria/remediacion/R02-sesion-integridad.md':'b236b7eb93132ec243fb08a2c9d96c1fad66cba6'
}));
const added=new Map(Object.entries({
 '.github/workflows/rc1-m2-remediacion-r022b.yml':'2e3b07b3e6aed95392c8fab3be7f9695075422f7',
 'auditoria/remediacion/compatibilidad-csp-r022b.cjs':'f078afe110666675abef15b342bd163f6b07036b',
 'auditoria/remediacion/diagnostico-sw-r022b.cjs':'498257fcd6aee5bc4b89156df8c9a3adcaca5a74',
 'auditoria/remediacion/probar-laboratorios-r022b.cjs':'fdb88dc06655e67ab4c9871ceeb4a2ba1e6a1a47',
 'auditoria/remediacion/verificar-r022b.cjs':null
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
console.log('R022B_SCOPE_OK '+preserved+' exact R02.2a paths; index and spec exact reviewed blobs; 2 documentary/trigger changes; 5 exact scope additions');
