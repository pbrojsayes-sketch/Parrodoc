'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),raw=args=>execFileSync('git',args,{cwd:root,maxBuffer:32*1024*1024}),git=args=>raw(args).toString('utf8').trim();
const parent='e671689bdccadb1d1e614feca92c125212fb8aaf';assert.equal(git(['rev-parse','HEAD^']),parent);assert.equal(git(['rev-parse',parent+'^{tree}']),'0b32f2f7dc93bcac31af11de01f4a5d1726812b9');
const tree=ref=>new Map(git(['ls-tree','-r','--full-tree',ref]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD'),changed=new Map([["sw.js","0a6187af301f80f11f522e824b9eac9f789f605d"],["index.html","18e7cccaf9a0fbd58238e7b83969d5b23e3cb072"],["auditoria/remediacion/entrega-r053.spec.cjs","fcf4079acbdfb6887ca3e58157873a23623881b3"],[".github/workflows/rc1-m2-remediacion-r061.yml","57fb6f83dbd3d27b89530c0c36e0550b90a7fb3e"],["auditoria/m2/seguridad.spec.cjs","5a665d85939309b9b6961fecaa818a22141f30a2"]]),added=new Map([["auditoria/remediacion/arranque-r062.spec.cjs","094da2f698903d736f4777b9284b96a3d76fd174"],["auditoria/remediacion/compatibilidad-csp-r062.cjs","bbb190970276a2295858752e19bbf0293624d532"],["entrega/servidor-r062.cjs","eab191073398159ff52ceb2758e588204c4ac437"],["auditoria/remediacion/probar-laboratorios-r062.cjs","272276d4328745834b2d99382d59e3903e75a01f"],["auditoria/remediacion/probar-entrega-r062.cjs","9ffab83179c9050e0e7d678ae1b9bb1b2fc949ea"],[".github/workflows/rc1-m2-remediacion-r062.yml","b3916a44011a2baeff1b09904c4877db69183acb"],["auditoria/remediacion/R06-2-arranque-seguro.md","1736acdd709bfb53b664068f5d53637d720c03ef"],["auditoria/remediacion/verificar-r062.cjs",null]]);
for(const [p,m] of before){assert(after.has(p),p);assert.equal(after.get(p),changed.has(p)?m.replace(/[0-9a-f]{40}$/,changed.get(p)):m,p)}
for(const [p,m] of after){if(!before.has(p)){assert(added.has(p),p);if(added.get(p))assert.equal(m,'100644 blob '+added.get(p),p)}assert.equal(git(['hash-object','--no-filters','--',p]),m.split(' ').at(-1),p)}
for(const p of added.keys())assert(!before.has(p)&&after.has(p));assert.equal(after.size,before.size+added.size);
const read=(r,p)=>raw(['show',r+':'+p]).toString();
const delivery='auditoria/remediacion/entrega-r053.spec.cjs',security='auditoria/m2/seguridad.spec.cjs';
assert.equal(read('HEAD',delivery),read(parent,delivery).replaceAll('servidor-r053.cjs','servidor-r062.cjs').replaceAll('r053a','r062a').replaceAll('r053b','r062b'));
assert.equal(read('HEAD',security),read(parent,security).replace("+'::r053a'","+'::r062a'"));
assert.equal(read('HEAD','.github/workflows/rc1-m2-remediacion-r061.yml'),read(parent,'.github/workflows/rc1-m2-remediacion-r061.yml').replace('  push:\n    branches: [rc1-m2-remediacion]','  workflow_dispatch:'));
assert.equal(git(['rev-parse','HEAD:auditoria/m2/matriz-250.md']),'5f6769f06c6f4b946a8fe896a18888fd66a822d0');
assert.equal(git(['rev-parse','c22bebe5f57dd716e31cfc1e964ee11e71a47faf:index.html']),'9dcab42825ad59fa7fa519b482cb986fb1cffd48');
console.log('R062_SCOPE_OK '+(before.size-changed.size)+' prior paths exact; legacy history untouched; three new browser cases and rebind only');
