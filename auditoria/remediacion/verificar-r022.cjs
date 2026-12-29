'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');
const git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const parent='71f863a53fb1ec7b8f72232c4d02f403547ed087';
assert.equal(git(['rev-parse',parent+'^{tree}']),'a984641fb6ea671a3bb2ddf9b596ed57e38885ee');
assert.equal(git(['rev-parse','HEAD^']),parent,'R02.2a must directly follow successful R02.1');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [m,p]=l.split('\t');return [p,m]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
 '.github/workflows/rc1-m2-remediacion-r021.yml':'0852b5b168f9f7ea0a7caca823b1c301a5bb3795',
 'auditoria/remediacion/R02-sesion-integridad.md':'691e05588f5c08156964a814e67af90a2e796de7'
}));
const added=new Map(Object.entries({
 '.github/workflows/rc1-m2-remediacion-r022.yml':'b1a5d04b28328d2ac95ac487c9dcd3c50372d767',
 'auditoria/remediacion/marcador-r022.js':'ee7644a4fe2c4d1b8353793d841551bf27d2fd54',
 'auditoria/remediacion/probar-marcador-r022.cjs':'576b11a7509f747214e07198011d39652f48f0eb',
 'auditoria/remediacion/verificar-r022.cjs':null
}));
let preserved=0;
for(const [p,meta] of before){
 assert(after.has(p),'Deleted prior path: '+p);
 if(changed.has(p))assert.equal(after.get(p),meta.replace(/[0-9a-f]{40}$/,changed.get(p)),'Unexpected approved change: '+p);
 else{assert.equal(after.get(p),meta,'Unexpected prior path change: '+p);preserved++}
}
for(const [p,meta] of after){
 if(!before.has(p)){
  assert(added.has(p),'Unexpected new path: '+p);
  if(added.get(p))assert.equal(meta,'100644 blob '+added.get(p),'Unexpected new blob: '+p);
 }
 assert.equal(git(['hash-object','--no-filters','--',p]),meta.split(' ').at(-1),'Different checkout bytes: '+p);
}
for(const p of added.keys())assert(!before.has(p)&&after.has(p),'Missing added path: '+p);
assert.equal(after.size,before.size+added.size);
console.log('R02_2_SCOPE_OK '+preserved+' exact R02.1 paths; 2 documentary/trigger changes; 4 lab/workflow additions; all application bytes unchanged');
