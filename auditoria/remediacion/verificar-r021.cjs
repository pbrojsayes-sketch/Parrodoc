'use strict';
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname,'../..');
const git = args => execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent = '88b95095546b6cc4ae55de2509f8f7901ea33ebd';
assert.equal(git(['rev-parse',parent+'^{tree}']),'6f96ae81ba0dc39cff46238c6e6715ac33e71929');
const attempt = 'dc32395667fd27fbab9c97a563509a989328924d';
assert.equal(git(['rev-parse',attempt+'^{tree}']),'ffa05b9842ceb04b1ef99ee3a6d1d62b4aeb185d');
assert.equal(git(['rev-parse',attempt+'^']),parent,'Original R02.1 must be a direct child of R01');
const retry='f960a86622aa55fb845cc654c7149bfd591b8a3f';
assert.equal(git(['rev-parse',retry+'^{tree}']),'ba68a8e0fb7a31a132087aaff27520c2bcae17c4');
assert.equal(git(['rev-parse',retry+'^']),attempt,'Selector retry must be a direct child of original R02.1');
assert.equal(git(['rev-parse','HEAD^']),retry,'Lab retry must be a direct child of selector retry');
const tree = rev => new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(line=>{const [meta,p]=line.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
 'index.html':'983d21c12e5d06598a68fb70d21881003afe75c1',
 'auditoria/m2/seguridad.spec.cjs':'eec1b2288224b2c5e5fdec2e919375651709bb78'
}));
const documentary=new Set(['auditoria/remediacion/R01-preparacion.md','.github/workflows/rc1-m2-remediacion-r01.yml']);
const additions=new Set(['auditoria/remediacion/R02-sesion-integridad.md','auditoria/remediacion/verificar-r021.cjs','.github/workflows/rc1-m2-remediacion-r021.yml']);
const previous=tree(retry);
const retryPaths=new Set(['.github/workflows/rc1-m2-remediacion-r021.yml','auditoria/remediacion/verificar-r021.cjs','auditoria/remediacion/R02-sesion-integridad.md','auditoria/m2/seguridad.spec.cjs']);
const newReviewed=new Map(Object.entries({
 'auditoria/remediacion/compatibilidad-csp-r021.cjs':'721a7236834d6292887a612d8a13ddc4196e3440',
 'auditoria/remediacion/diagnostico-sw-r021.cjs':'8c8bd842ef3d8f3b0da7a712e90c03d859150df8',
 'auditoria/remediacion/probar-laboratorios-r021.cjs':'9de98095c7e84c84b8a9699d0968de4717f65613'
}));
for(const p of newReviewed.keys())additions.add(p);
assert.equal(after.size,previous.size+newReviewed.size,'Lab retry path count');
for(const [p,meta] of previous){
 assert(after.has(p),'Lab retry deleted path: '+p);
 if(!retryPaths.has(p))assert.equal(after.get(p),meta,'Lab retry changed a non-approved path: '+p);
 else assert.notEqual(after.get(p),meta,'Expected reviewed retry change missing: '+p);
}
for(const [p,sha] of newReviewed){
 assert(!previous.has(p),'Lab path was already present: '+p);
 assert.equal(after.get(p),'100644 blob '+sha,'Unexpected new lab blob: '+p);
}
console.log('R02_1_LAB_RETRY_SCOPE_OK '+(previous.size-retryPaths.size)+' exact previous paths; only approved test, workflow, verifier, report and three exact new test helpers.');
let preserved=0;
for(const [p,meta] of before){
 assert(after.has(p),'Deleted R01 path: '+p);
 if(changed.has(p)){
  assert.equal(after.get(p),meta.replace(/[0-9a-f]{40}$/,changed.get(p)),'Different reviewed R02.1 blob: '+p);
 }else if(!documentary.has(p)){
  assert.equal(after.get(p),meta,'Unexpected R02.1 change: '+p);preserved++;
 }
}
for(const [p,meta] of after){
 if(!before.has(p))assert(additions.has(p),'Unexpected new path: '+p);
 assert.equal(git(['hash-object','--no-filters','--',p]),meta.split(' ').at(-1),'Different checkout bytes: '+p);
}
for(const p of additions)assert(after.has(p),'Missing required R02.1 file: '+p);
assert.equal(after.size,before.size+additions.size);
console.log('R02_1_SCOPE_OK '+preserved+' exact R01 paths; 2 exact reviewed functional/test blobs; 2 documentary/workflow paths; 6 new paths.');
