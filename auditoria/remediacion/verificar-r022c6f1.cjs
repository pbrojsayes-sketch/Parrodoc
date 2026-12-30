'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='b1356042d45c02d1b79f78ea0aa24879682b6b3e';
assert.equal(git(['rev-parse',parent+'^{tree}']),'419d291344301003c51a82b56976f02abc26c11d');
assert.equal(git(['rev-parse','HEAD^']),parent,'R02.2c6f1 must directly follow R02.2c6');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "auditoria/remediacion/atomicidad-v2-r022c6.spec.cjs": "994d140a1742445160d1d6e1e97a34b20fcfbafb",
  ".github/workflows/rc1-m2-remediacion-r022c6.yml": "7870c53cf74a4b7af7c618edfe6772a4bcc558b8",
  "auditoria/remediacion/R02-sesion-integridad.md": "599a1770b14ab4347f6653185b95efc9801ef0c9"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r022c6f1.yml": "9c2c66613bfb5fe9b43e4018dcff87e5cb7c0a82",
  "auditoria/remediacion/verificar-r022c6f1.cjs": null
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
const spec='auditoria/remediacion/atomicidad-v2-r022c6.spec.cjs',old=git(['show',parent+':'+spec]),next=git(['show','HEAD:'+spec]);
const faulty=" await attempt(page);await expect(page.locator('#atomicInspection')).toBeVisible();";
assert.equal(old.split(faulty).length,2);
assert.equal(next,old.replace(faulty," await attempt(page,secret);await expect(page.locator('#atomicInspection')).toBeVisible();"));
console.log('R022C6F1_SCOPE_OK '+preserved+' exact prior paths; one test helper argument corrected; unchanged application and security controls');
