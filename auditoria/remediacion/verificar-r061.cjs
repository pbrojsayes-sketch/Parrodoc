'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),raw=args=>execFileSync('git',args,{cwd:root,maxBuffer:32*1024*1024}),git=args=>raw(args).toString('utf8').trim();
const parent='e8cd73091eaf8fe028e2c2239740e88355a16bf9';assert.equal(git(['rev-parse','HEAD^']),parent);assert.equal(git(['rev-parse',parent+'^{tree}']),'09a7ec2310a361240f692a6a13a202721823338d');
const tree=ref=>new Map(git(['ls-tree','-r','--full-tree',ref]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD'),changed=new Map([[".github/workflows/rc1-m2-remediacion-r053f3.yml","6db48df361ae56b93f13accd2cb89978f6a8b63e"]]),added=new Map([[".github/workflows/rc1-m2-remediacion-r061.yml","b8cfa9304350bfd3992c428a902c354eeee82bb6"],["auditoria/remediacion/R06-1-dictamen-preliminar.md","88ce453fb802a4ad18fa87ad17c4a957b25cc4e7"],["auditoria/remediacion/verificar-r061.cjs",null]]);
for(const [p,m] of before){assert(after.has(p),p);assert.equal(after.get(p),changed.has(p)?m.replace(/[0-9a-f]{40}$/,changed.get(p)):m,p)}
for(const [p,m] of after){if(!before.has(p)){assert(added.has(p),p);if(added.get(p))assert.equal(m,'100644 blob '+added.get(p),p)}assert.equal(git(['hash-object','--no-filters','--',p]),m.split(' ').at(-1),p)}
for(const p of added.keys())assert(!before.has(p)&&after.has(p));assert.equal(after.size,before.size+added.size);
const read=(ref,p)=>raw(['show',ref+':'+p]).toString();
assert.equal(read('HEAD','.github/workflows/rc1-m2-remediacion-r053f3.yml'),read(parent,'.github/workflows/rc1-m2-remediacion-r053f3.yml').replace('  push:\n    branches: [rc1-m2-remediacion]','  workflow_dispatch:'));
assert.equal(git(['rev-parse','HEAD:auditoria/m2/matriz-250.md']),'5f6769f06c6f4b946a8fe896a18888fd66a822d0');
const rows=read('HEAD','auditoria/m2/matriz-consolidada-001-250.md').split('\n').filter(s=>/^\| \d{3} \|/.test(s)).map(s=>{const a=s.split('|').map(x=>x.trim());return [a[1],a[4]]});
assert.equal(rows.length,250);assert.equal(new Set(rows.map(x=>x[0])).size,250);assert.equal(rows.filter(x=>x[1]==='V').length,148);assert.equal(rows.filter(x=>x[1]==='P').length,87);assert.equal(rows.filter(x=>x[1]==='B').length,15);
const report=read('HEAD','auditoria/remediacion/R06-1-dictamen-preliminar.md').split('\n').filter(s=>/^\| \d{3} \| [PB] \|/.test(s)).map(s=>{const a=s.split('|').map(x=>x.trim());return [a[1],a[2]]});assert.deepEqual(report,rows.filter(x=>x[1]!=='V'));
for(const [p,sha] of Object.entries({'index.html':'7b4c70ae369bf37b1c1b5d530d0b5676a9671513','sw.js':'4693cf71078e1c6d2b3c891619f34c2aaa5316f0','manifest.webmanifest':'1ccd9a9e9ea138071c3aeda76606fd41a6438ff1','icon.svg':'dc2784a2c0d850f92d5bdd69b926d15ecceb70cc'}))assert.equal(git(['rev-parse','HEAD:'+p]),sha);
assert.equal(git(['rev-parse','c22bebe5f57dd716e31cfc1e964ee11e71a47faf:index.html']),'9dcab42825ad59fa7fa519b482cb986fb1cffd48');
console.log('R061_SCOPE_OK '+(before.size-1)+' prior paths unchanged; 102/102 pending rows referenced; 148 V / 87 P / 15 B historical unchanged; no promotion');
