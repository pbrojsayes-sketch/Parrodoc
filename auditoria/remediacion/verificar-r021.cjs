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
assert.equal(git(['rev-parse','HEAD^']),attempt,'Retry must be a direct child of the original R02.1');
const tree = rev => new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(line=>{const [meta,p]=line.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
 'index.html':'983d21c12e5d06598a68fb70d21881003afe75c1',
 'auditoria/m2/seguridad.spec.cjs':'b372ad84950051a858355c5712630f8985cf32d9'
}));
const documentary=new Set(['auditoria/remediacion/R01-preparacion.md','.github/workflows/rc1-m2-remediacion-r01.yml']);
const additions=new Set(['auditoria/remediacion/R02-sesion-integridad.md','auditoria/remediacion/verificar-r021.cjs','.github/workflows/rc1-m2-remediacion-r021.yml']);
const originalAttempt=tree(attempt);
const retryPaths=new Set(['.github/workflows/rc1-m2-remediacion-r021.yml','auditoria/remediacion/verificar-r021.cjs','auditoria/remediacion/R02-sesion-integridad.md']);
assert.equal(after.size,originalAttempt.size,'Retry cannot add or remove paths');
for(const [p,meta] of originalAttempt){
 assert(after.has(p),'Retry deleted path: '+p);
 if(!retryPaths.has(p))assert.equal(after.get(p),meta,'Retry changed a non-infrastructure path: '+p);
}
for(const p of retryPaths)assert.notEqual(after.get(p),originalAttempt.get(p),'Expected retry correction missing: '+p);
console.log('R02_1_RETRY_SCOPE_OK '+(originalAttempt.size-retryPaths.size)+' exact R02.1 paths; only workflow, validator and report adjusted.');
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
console.log('R02_1_SCOPE_OK '+preserved+' exact R01 paths; 2 exact reviewed functional/test blobs; 2 documentary/workflow paths; 3 new paths.');
