'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),raw=args=>execFileSync('git',args,{cwd:root,maxBuffer:32*1024*1024}),git=args=>raw(args).toString('utf8').trim();
const parent='2de5862a52a92dfe73e854919bab081bd0607f1c';
assert.equal(git(['rev-parse',parent+'^{tree}']),'487bd5c08d477de0b149d79aedf425b7d72da87e');
assert.equal(git(['rev-parse','HEAD^']),parent,'Exact green R04.3 parent required');
const tree=rev=>new Map(git(['ls-tree','-r','--full-tree',rev]).split('\n').map(l=>{const [meta,p]=l.split('\t');return [p,meta]}));
const before=tree(parent),after=tree('HEAD');
const changed=new Map(Object.entries({
  "index.html": "0f5a447ba8c109d49230e08bfe9f5c6d8555b23d",
  "auditoria/m2/seguridad.spec.cjs": "894cc006ab6c94997120f91a502a972e515bfaba",
  ".github/workflows/rc1-m2-remediacion-r043.yml": "74114105585a0a191a9e7369a9445f7410ab41b0"
}));
const added=new Map(Object.entries({
  ".github/workflows/rc1-m2-remediacion-r051.yml": "98e0d505f16e6dd32f34684f9004c69697a77246",
  "auditoria/remediacion/impresion-r051.spec.cjs": "30f7df353bd69540255c540285ef320f076b53d0",
  "auditoria/remediacion/compatibilidad-csp-r051.cjs": "5c35dac4f2096fa3ea816a4a33f01c00e9b86b06",
  "auditoria/remediacion/diagnostico-sw-r051.cjs": "66682b70079f63e8f1a4fbfcaf5cf7828261ef59",
  "auditoria/remediacion/probar-laboratorios-r051.cjs": "b8390932ac24a487cec772939ac9ebd585320868",
  "auditoria/remediacion/R05-1-indices-impresion.md": "94a84c59e12f3e951221ffe0368fc9b066ed148e",
  "auditoria/remediacion/verificar-r051.cjs": null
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
const spec='auditoria/m2/seguridad.spec.cjs';
const old=raw(['show',parent+':'+spec]).toString(),next=raw(['show','HEAD:'+spec]).toString();
const needle="  // Known defect demonstrated by run #449: print CSS hides the ancestor #form.\n  // This is a characterization, NOT a successful print-visibility assertion.\n  // Require the computed cause, not merely the original false boolean.\n  expect(da).toMatchObject({rp:false,visible:false,classActive:true,pageStyle:true,\n   areaHidden:false,areaDisplay:'block',rects:0,parentId:'form',formContains:true,formHidden:false,formDisplay:'none'});\n  console.log('P112_DA_PRINT_LIMITATION '+JSON.stringify({ancestor:'form',ancestorDisplay:da.formDisplay,areaDisplay:da.areaDisplay,rects:da.rects,visible:da.visible,functionalDefect:true,realData:false}));",replacement="  // R05.1 repairs the historical R11-A defect: print the isolated direct child of main.\n  expect(da).toMatchObject({rp:false,visible:true,classActive:true,pageStyle:true,\n   areaHidden:false,areaDisplay:'block',parentId:'',formContains:false,formHidden:false,formDisplay:'none'});\n  expect(da.rects).toBeGreaterThan(0);\n  console.log('P112_DA_PRINT_REPAIRED '+JSON.stringify({ancestor:'main',formDisplay:da.formDisplay,areaDisplay:da.areaDisplay,rects:da.rects,visible:da.visible,functionalDefect:false,realData:false}));";
assert.equal(old.split(needle).length,2);
assert.equal(next,old.replaceAll('R04.2','R05.1').replaceAll('compatibilidad-csp-r042.cjs','compatibilidad-csp-r051.cjs').replaceAll('diagnostico-sw-r042.cjs','diagnostico-sw-r051.cjs').replace(needle,replacement).replace('documentIndexPrintable:false,documentIndexHiddenByForm:true','documentIndexPrintable:true,documentIndexHiddenByForm:false'),'Only exact CSP/SW binding and historical R11-A visibility characterization replaced by positive behavior');
const wf='.github/workflows/rc1-m2-remediacion-r043.yml';
assert.equal(raw(['show','HEAD:'+wf]).toString(),raw(['show',parent+':'+wf]).toString().replace('  push:\n    branches: [rc1-m2-remediacion]','  workflow_dispatch:'),'Historical workflow unchanged except trigger');
for(const [p,sha] of Object.entries({'index.html':'0f5a447ba8c109d49230e08bfe9f5c6d8555b23d','sw.js':'877d02af265a08be00c037a1c9096d33be94bc1b','manifest.webmanifest':'1ccd9a9e9ea138071c3aeda76606fd41a6438ff1','icon.svg':'dc2784a2c0d850f92d5bdd69b926d15ecceb70cc','auditoria/m2/matriz-250.md':'5f6769f06c6f4b946a8fe896a18888fd66a822d0','auditoria/m2/matriz-consolidada-001-250.md':'8168fb7d62707299a4c1b332352d16725d588545'}))assert.equal(after.get(p),'100644 blob '+sha);
assert.equal(git(['rev-parse','c22bebe5f57dd716e31cfc1e964ee11e71a47faf:index.html']),'9dcab42825ad59fa7fa519b482cb986fb1cffd48');
console.log('R051_SCOPE_OK '+exact+' previous paths byte-exact; narrow production print change, historical evidence and frozen candidate unchanged');
