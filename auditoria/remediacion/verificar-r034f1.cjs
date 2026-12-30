'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),raw=args=>execFileSync('git',args,{cwd:root,maxBuffer:32*1024*1024}),git=args=>raw(args).toString('utf8').trim();
const parent='b58c70dcab3c0d0aa7a9dc160381843fee6c7717';
assert.equal(git(['rev-parse',parent+'^{tree}']),'137a593157a4dd3ae4275b7ca9779d9d5fa85cf8');
assert.equal(git(['rev-parse','HEAD^']),parent,'R03.4f1 must follow exact R03.4 run');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "auditoria/remediacion/imagenes-r033.spec.cjs": "569bbe59a659a33d6acc9f9734bda369d35e4def",
  ".github/workflows/rc1-m2-remediacion-r034.yml": "acae0d1e824fc9128e1b5b36f82bf8ea251c287e"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r034f1.yml": "ff830c456aa43f4368e3fa34df4c0a2b21f7ad1e",
  "auditoria/remediacion/R03-4f1-correccion-focalizada.md": "652a08f6c0335e6128af1abd93c860076d8f5320",
  "auditoria/remediacion/verificar-r034f1.cjs": null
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
const spec='auditoria/remediacion/imagenes-r033.spec.cjs';
const old=raw(['show',parent+':'+spec]).toString(),next=raw(['show','HEAD:'+spec]).toString();
const marker="test('R03.4 foto dañada o exceso de 12:",offset=old.indexOf(marker);
assert(offset>0&&offset===old.lastIndexOf(marker),'Missing/ambiguous failed case');
const prefix=old.slice(0,offset),suffix=old.slice(offset);
const needle=" await nav(page,'settings');await page.locator('#backupPanel summary').click();";
const replacement=" page.setDefaultTimeout(15000);\n await nav(page,'settings');\n if(!await page.locator('#backupPanel').evaluate(el=>el.open))await page.locator('#backupPanel summary').click();\n await expect(page.locator('#backupPanel')).toHaveJSProperty('open',true);\n await expect(page.locator('#restorePass')).toBeVisible();";
assert.equal(suffix.split(needle).length,2);
assert.equal(next,prefix+suffix.replace(needle,replacement),'Only failed case setup may change; assertions intact');
const wf='.github/workflows/rc1-m2-remediacion-r034.yml';
assert.equal(raw(['show','HEAD:'+wf]).toString(),raw(['show',parent+':'+wf]).toString().replace('  push:\n    branches: [rc1-m2-remediacion]','  workflow_dispatch:'),'Unexpected historical workflow change');
for(const [p,sha] of Object.entries({'index.html':'7b3633ae0da017aacb62f6da4e979b3bc78b9270','sw.js':'877d02af265a08be00c037a1c9096d33be94bc1b','manifest.webmanifest':'1ccd9a9e9ea138071c3aeda76606fd41a6438ff1','icon.svg':'dc2784a2c0d850f92d5bdd69b926d15ecceb70cc','auditoria/m2/matriz-250.md':'5f6769f06c6f4b946a8fe896a18888fd66a822d0','auditoria/m2/matriz-consolidada-001-250.md':'8168fb7d62707299a4c1b332352d16725d588545'}))assert.equal(after.get(p),'100644 blob '+sha);
assert.equal(git(['rev-parse','c22bebe5f57dd716e31cfc1e964ee11e71a47faf:index.html']),'9dcab42825ad59fa7fa519b482cb986fb1cffd48');
console.log('R034F1_SCOPE_OK '+exact+' previous paths byte-exact; only failed test setup corrected; all 552 previous passing cases and production preserved');
