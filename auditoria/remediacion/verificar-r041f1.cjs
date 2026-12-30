'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),raw=args=>execFileSync('git',args,{cwd:root,maxBuffer:32*1024*1024}),git=args=>raw(args).toString('utf8').trim();
const parent='f07ecf0c9152265ab172c537aa039e96b8d782c3';
assert.equal(git(['rev-parse',parent+'^{tree}']),'b51fc4d6d2891e2ea6341cfcde8194a2c3f35479');
assert.equal(git(['rev-parse','HEAD^']),parent,'Exact R04.1 parent required');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "auditoria/remediacion/recuperacion-r041.spec.cjs": "c11a40a7cd835b04935a2b72c0d04f78e7f6fffe",
  ".github/workflows/rc1-m2-remediacion-r041.yml": "4a524111ed4ac04a4c3bbdfe74dfe2cbd3bb5a3d"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r041f1.yml": "56748ea16f7afb4e928fc2acc5061f32d247dc92",
  "auditoria/remediacion/R04-1f1-correccion-credencial.md": "7f6c8f07ba8a955f4b1621ff631d88a8610cc154",
  "auditoria/remediacion/verificar-r041f1.cjs": null
}));
let exact=0;
for(const [p,meta] of before){
 assert(after.has(p),'Deleted prior path: '+p);
 if(changed.has(p))assert.equal(after.get(p),meta.replace(/[0-9a-f]{40}$/,changed.get(p)),'Unexpected reviewed change: '+p);
 else{assert.equal(after.get(p),meta,'Unexpected change: '+p);exact++}
}
for(const [p,meta] of after){
 if(!before.has(p)){assert(added.has(p),'Unexpected path: '+p);if(added.get(p))assert.equal(meta,'100644 blob '+added.get(p),'Unexpected blob: '+p)}
 assert.equal(git(['hash-object','--no-filters','--',p]),meta.split(' ').at(-1),'Different checkout: '+p);
}
for(const p of added.keys())assert(!before.has(p)&&after.has(p),'Missing added path: '+p);
assert.equal(after.size,before.size+added.size);
const spec='auditoria/remediacion/recuperacion-r041.spec.cjs';
const old=raw(['show',parent+':'+spec]).toString(),next=raw(['show','HEAD:'+spec]).toString();
const needle=" const wrong=await recoveryUI(page,'enroll',{credential:'incorrecta'});",replacement=" const short=await recoveryUI(page,'enroll',{credential:'incorrecta'});expect(short.status.panel).toContain('Confirma las contraseñas de 12 a 128 caracteres');expect(short.backups).toHaveLength(0);expect(await inventory(page)).toEqual(before);\n const wrong=await recoveryUI(page,'enroll',{credential:'R041 contraseña incorrecta ficticia 2026'});";
assert.equal(old.split(needle).length,2);assert.equal(next,old.replace(needle,replacement),'Only wrong credential fixture and extra short rejection may change');
const wf='.github/workflows/rc1-m2-remediacion-r041.yml';
assert.equal(raw(['show','HEAD:'+wf]).toString(),raw(['show',parent+':'+wf]).toString().replace('  push:\n    branches: [rc1-m2-remediacion]','  workflow_dispatch:'),'Historical workflow unchanged except trigger');
for(const [p,sha] of Object.entries({'index.html':'69f0a3b0963176c294bccfbdf4e83b91216681d1','sw.js':'877d02af265a08be00c037a1c9096d33be94bc1b','manifest.webmanifest':'1ccd9a9e9ea138071c3aeda76606fd41a6438ff1','icon.svg':'dc2784a2c0d850f92d5bdd69b926d15ecceb70cc','auditoria/m2/matriz-250.md':'5f6769f06c6f4b946a8fe896a18888fd66a822d0','auditoria/m2/matriz-consolidada-001-250.md':'8168fb7d62707299a4c1b332352d16725d588545'}))assert.equal(after.get(p),'100644 blob '+sha);
assert.equal(git(['rev-parse','c22bebe5f57dd716e31cfc1e964ee11e71a47faf:index.html']),'9dcab42825ad59fa7fa519b482cb986fb1cffd48');
console.log('R041F1_SCOPE_OK '+exact+' previous paths byte-exact, all production unchanged; rejected short credential and valid-length wrong credential both tested');
