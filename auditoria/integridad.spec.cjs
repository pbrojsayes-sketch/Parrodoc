const {test,expect}=require('@playwright/test');
test('IndexedDB, cifrado y consistencia histórica',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 const result=await page.evaluate(async()=>{
  const checks={};const reject=async f=>{try{await f();return false}catch{return true}};
  const salt=crypto.getRandomValues(new Uint8Array(16)),key=await derive('Prueba ficticia 2026!',salt);
  const row={...Object.fromEntries(recordKeys.map(k=>[k,'Ficticio '+k])),id:'test-row',sacrament:'baptism'};
  const e={id:'test-issue',recordId:row.id,model:'baptism',version:1,date:'2026-01-01',at:'2026-01-01T12:00:00Z',status:'issued',tree:['Texto ficticio'],data:{id:row.id},institution:{},format:'letter-v1'};
  row.expeditions=[e];issueCheckRows([row]);checks.issue=true;
  e.reprints=[{id:'test-print',issueId:e.id,recordId:row.id,at:e.at,mode:'pdf',reason:rpReasons.find(x=>x!=='Otro motivo'),other:'',notes:''}];issueCheckRows([row]);checks.reprint=rpAllowed(e);
  e.status='void';e.annulment={id:'test-void',issueId:e.id,recordId:row.id,at:e.at,reason:anReasons[0],why:'Prueba',responsible:'Persona ficticia'};issueCheckRows([row]);checks.void=!rpAllowed(e);
  const raw=await seal([row],key,salt);checks.roundtrip=JSON.stringify(await unseal(raw,key))===JSON.stringify([row]);
  const bad=JSON.parse(raw);bad.photoSet+='x';checks.tamper=await reject(()=>unseal(JSON.stringify(bad),key));
  const wrong=await derive('Otra clave ficticia',salt);checks.wrongKey=await reject(()=>unseal(raw,wrong));
  const initial=await storageGet();await storagePut(raw,initial);checks.persist=await storageGet()===raw;
  checks.conflict=await reject(()=>storagePut(raw,'valor obsoleto'));
  const restored=await unseal(await storageGet(),key);issueCheckRows(restored);checks.history=restored[0].expeditions[0].status==='void';
  const backup={version:1,created:e.at,rows:restored,config:null,photos:[]};checks.backupValidation=!!validateBackup(backup);
  return checks;
 });
 for(const [name,ok] of Object.entries(result))expect(ok,name).toBe(true);
 expect(Object.keys(result)).toHaveLength(10);
});
