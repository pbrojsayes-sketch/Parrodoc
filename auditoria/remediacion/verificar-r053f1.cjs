'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),raw=args=>execFileSync('git',args,{cwd:root,maxBuffer:32*1024*1024}),git=args=>raw(args).toString('utf8').trim();
const parent='8ced5a10ac80a3b2169dd44d50e76f80c2d7e0ac';assert.equal(git(['rev-parse',parent+'^{tree}']),'082dfd29db4c93c2980066f1acc28699056141cf');assert.equal(git(['rev-parse','HEAD^']),parent);
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD'),changed=new Map(Object.entries({"sw.js":"4693cf71078e1c6d2b3c891619f34c2aaa5316f0","entrega/servidor-r053.cjs":"e3647bb623223cbcc312801fea803844a1d9511e","auditoria/remediacion/compatibilidad-csp-r053.cjs":"30154150f2df413096ddb2c932c0d25d70275be0",".github/workflows/rc1-m2-remediacion-r053.yml":"44f01b19597d371bf7a93102dc14379dbe954ecc"})),added=new Map(Object.entries({".github/workflows/rc1-m2-remediacion-r053f1.yml":"5ac0621b462a7b7f20c0c64a9c709e8a4eb2a29b","auditoria/remediacion/R05-3f1-huella-manifiesto.md":"5db3957cd65916043a801da4bb1b667d9afc9cd8","auditoria/remediacion/verificar-r053f1.cjs":null}));
let exact=0;for(const [p,m] of before){assert(after.has(p));if(changed.has(p))assert.equal(after.get(p),m.replace(/[0-9a-f]{40}$/,changed.get(p)),p);else{assert.equal(after.get(p),m,p);exact++}}
for(const [p,m] of after){if(!before.has(p)){assert(added.has(p),p);if(added.get(p))assert.equal(m,'100644 blob '+added.get(p),p)}assert.equal(git(['hash-object','--no-filters','--',p]),m.split(' ').at(-1),p)}
for(const p of added.keys())assert(!before.has(p)&&after.has(p));assert.equal(after.size,before.size+added.size);
const rr=p=>raw(['show',parent+':'+p]).toString(),nn=p=>raw(['show','HEAD:'+p]).toString();
assert.equal(nn('sw.js'),rr('sw.js').replace('002024e042ff3d28dd126c7a0613b144aa21471a1e92356531471f6fed61990a','8e98e04a56bd5842837f172fd6997ed25e6a5be4ecdbd9bd9e7ca4551ab30564'));
assert.equal(nn('entrega/servidor-r053.cjs'),rr('entrega/servidor-r053.cjs').replace('002024e042ff3d28dd126c7a0613b144aa21471a1e92356531471f6fed61990a','8e98e04a56bd5842837f172fd6997ed25e6a5be4ecdbd9bd9e7ca4551ab30564').replace('b0599e62356fb868e5834be2d14bffc47012937b6f0b19a4b738d014467f032b','163f6184df2c96db0e135dcc43a0e3a8a33af8cc9f3a245907f2c4de7091d82f'));
assert.equal(nn('auditoria/remediacion/compatibilidad-csp-r053.cjs'),rr('auditoria/remediacion/compatibilidad-csp-r053.cjs').replace('70ecb0413bbf7e2f3b7421e1d462246874bf3c99','4693cf71078e1c6d2b3c891619f34c2aaa5316f0'));
assert.equal(nn('.github/workflows/rc1-m2-remediacion-r053.yml'),rr('.github/workflows/rc1-m2-remediacion-r053.yml').replace('  push:\n    branches: [rc1-m2-remediacion]','  workflow_dispatch:'));
assert.equal(git(['rev-parse','HEAD:manifest.webmanifest']),'1ccd9a9e9ea138071c3aeda76606fd41a6438ff1');
assert.equal(git(['rev-parse','c22bebe5f57dd716e31cfc1e964ee11e71a47faf:index.html']),'9dcab42825ad59fa7fa519b482cb986fb1cffd48');
console.log('R053F1_SCOPE_OK '+exact+' unchanged paths, manifest exact, pin correction only');
