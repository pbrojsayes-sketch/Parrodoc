'use strict';
const {test,expect}=require('@playwright/test');
const path=require('node:path');
const url='http://127.0.0.1:8765/',password='R032 credencial exclusivamente ficticia 2026',legacyName='R032 LEGADO LOCAL FICTICIO',encryptedName='R032 INSTITUCIÓN CIFRADA FICTICIA';
const adapter=path.join(__dirname,'atomicidad-v2-r022c4a.js');
async function inventory(page){
 return page.evaluate(async()=>{
  const db=await photoDB(),entries=await new Promise((resolve,reject)=>{
   const tx=db.transaction('encrypted'),s=tx.objectStore('encrypted'),k=s.getAllKeys(),v=s.getAll();
   tx.oncomplete=()=>resolve(k.result.map((key,i)=>[key,v.result[i]]));tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error);
  });
  return {entries,local:Object.entries(localStorage).sort()};
 });
}
async function inject(page,key,value,remove=false){
 await page.evaluate(async({key,value,remove})=>{
  const db=await photoDB();await new Promise((resolve,reject)=>{
   const tx=db.transaction('encrypted','readwrite'),s=tx.objectStore('encrypted');
   if(remove)s.delete(key);else s.put(value,key);
   tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error);
  });
 },{key,value,remove});
}
async function seed(page,extra=[]){
 await page.goto(url);await expect(page.locator('#unlock')).toBeEnabled();
 await page.locator('#secret').fill(password);await page.locator('#repeatSecret').fill(password);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();await expect(page.locator('#atomicDeletionPanel')).toBeHidden();
 const source=await page.evaluate(async({legacyName,extra})=>{
  const rows=[{...Object.fromEntries(recordKeys.map(k=>[k,'R032 FICTICIO '+k])),id:'r032-fixture',sacrament:'baptism'},...extra];
  localStorage.setItem(configId,JSON.stringify({parish:legacyName,logo:'',letterhead:true}));
  await persistRows(rows);
  const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;const ctx=canvas.getContext('2d');ctx.fillStyle='#42618c';ctx.fillRect(0,0,2,2);
  await photoWrite(rows[0].id,{items:[{id:'r032-photo',kind:photoKinds[0],data:canvas.toDataURL('image/png')}],removed:[]},null);
  return {raw:await storageGet(),rows,photoRevision:await rcPhotoRevision(),photoKey:photoKey(photoSet(),rows[0].id)};
 },{legacyName,extra});
 await page.evaluate(()=>lockVault());await page.addScriptTag({path:adapter});
 const made=await page.evaluate(async({source,password,encryptedName})=>{
  const key=await derive(password,bytes(JSON.parse(source.raw).salt)),configRaw=JSON.stringify({parish:encryptedName,place:"Lugar ficticio",priest:"Sacerdote ficticio",locality:"Localidad ficticia",logo:"",letterhead:false});
  const plan=await R022C4Atomic.prepare({source:source.raw,rows:source.rows,configRaw,photoRevision:source.photoRevision},key,()=>true);
  await R022C4Atomic.commit(plan,key,()=>true);return {raw:plan.raw,configRaw};
 },{source,password,encryptedName});
 await page.reload();await page.bringToFront();await expect(page.locator('#unlock')).toBeEnabled();
 return {...source,...made};
}
async function attempt(page,secret=password){
 await page.locator('#secret').fill(secret);await page.locator('#unlock').click();await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
}
async function closed(page){
 await expect(page.locator('#atomicInspection')).toBeHidden();await expect(page.locator('#atomicParish')).toHaveText('');await expect(page.locator('#atomicRows')).toHaveText('');
 await expect(page.locator('#form')).toBeHidden();expect(await page.evaluate(()=>({key:!!vaultKey,raw:vaultRaw,rows:vaultRows.length,view:!!rcAtomicInspection}))).toEqual({key:false,raw:null,rows:0,view:false});
}
async function observed(page,name=encryptedName){
 await expect(page.locator('#atomicInspection')).toBeVisible();await expect(page.locator('#atomicParish')).toHaveText(name);await expect(page.locator('#atomicRows')).toHaveText('1');
 await expect(page.locator('#form')).toBeHidden();await expect(page.locator('#unlock')).toBeDisabled();
 expect(await page.evaluate(()=>({key:!!vaultKey,raw:vaultRaw,rows:vaultRows.length,view:!!rcAtomicInspection,retainsSecret:Object.keys(rcAtomicInspection).some(k=>['key','rows','config','data','configRaw'].includes(k))}))).toEqual({key:false,raw:null,rows:0,view:true,retainsSecret:false});
}

const canonical=inv=>Object.fromEntries(inv.entries)['@vault-v2'];
const value=(inv,key)=>Object.fromEntries(inv.entries)[key];
const nav=(page,view)=>page.locator('#nav button[data-view="'+view+'"]').click();
const click=(page,id)=>page.locator('#'+id).click();
const fill=(page,id,v)=>page.locator('#'+id).fill(v);
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=','base64');
async function decoded(page,raw){
 return page.evaluate(async({raw,password})=>rcAtomicDecode(raw,await derive(password,bytes(JSON.parse(raw).salt)),()=>true),{raw,password});
}
async function enter(page,secret=password){
 await attempt(page,secret);await expect(page.locator('#atomicInspection')).toBeVisible();
 await page.locator('#atomicEditorPanel summary').click();await fill(page,'atomicEditorSecret',secret);await click(page,'atomicEditorOpen');
 await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
}
async function editor(page){
 await expect(page.locator('#form')).toBeVisible();await expect(page.locator('#atomicEditorNotice')).toBeVisible();
 expect(await page.evaluate(()=>({mode:rcAtomicMode,key:!!vaultKey,editor:!!rcAtomicEditor,view:!!rcAtomicInspection}))).toEqual({mode:true,key:true,editor:true,view:false});
}
async function locked(page){
 await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);await closed(page);await expect(page.locator('#atomicEditorNotice')).toBeHidden();await expect(page.locator('#atomicEditorSecret')).toHaveValue('');
 expect(await page.evaluate(()=>({editor:rcAtomicEditor,parish:$('parish').value,logo,history:vaultRows.length}))).toEqual({editor:null,parish:'',logo:'',history:0});
}
async function createRow(page,name='R032 BAUTISMO FICTICIO NUEVO'){
 await nav(page,'sac');await click(page,'archiveNew');
 for(const [k,v] of Object.entries({person:name,volume:'VII',folio:'023',record:'0042',act:'Partida ficticia',date:'2026-01-01'}))await fill(page,k,v);
 await click(page,'archiveSave');await expect.poll(()=>page.evaluate(()=>({busy,count:vaultRows.length}))).toEqual({busy:false,count:2});
 return page.evaluate(()=>vaultRows[1]);
}
async function digest(page,raw){return page.evaluate(async raw=>b64(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(raw)))),raw)}
function onlyKeys(before,after,keys){
 expect(after.local).toEqual(before.local);
 expect(after.entries.filter(([k])=>!keys.includes(k))).toEqual(before.entries.filter(([k])=>!keys.includes(k)));
}
async function configChange(page,name,secret=password){
 await nav(page,'settings');await fill(page,'parish',name);
 page.once('dialog',d=>d.type()==='prompt'?d.accept(secret):d.accept());await click(page,'saveInstitution');await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
}

const fs=require('node:fs'),preventivePassword='R032 contraseña preventiva ficticia distinta';
const fields=['atomicDeleteCurrent','atomicDeleteBackup','atomicDeleteRepeat','atomicDeletePhrase'];
async function cleanSeed(page,extra=[]){
 const source=await seed(page,extra);await page.evaluate(()=>localStorage.removeItem(configId));await enter(page);await editor(page);return source;
}
async function activeData(page){
 return page.evaluate(async()=>{const d=await rcAtomicBackupData(await rcAtomicBackupSnapshot());return {rows:d.rows,config:d.config,photos:d.photos}});
}
async function readPreventive(page,text){
 return page.evaluate(async({text,preventivePassword})=>{const d=await blockRead(new Blob([text]),preventivePassword);return {rows:d.rows,config:d.config,photos:d.photos}},{text,preventivePassword});
}
async function deleteFill(page,override={}){
 await nav(page,'settings');await expect(page.locator('#atomicDeletionPanel')).toBeVisible();
 if(!await page.locator('#atomicDeletionPanel').evaluate(el=>el.open))await page.locator('#atomicDeletionPanel summary').click();
 const data={atomicDeleteCurrent:password,atomicDeleteBackup:preventivePassword,atomicDeleteRepeat:preventivePassword,atomicDeletePhrase:'ELIMINAR ARCHIVO',...override};
 for(const id of fields)await fill(page,id,data[id]);
}
async function secretsCleared(page){for(const id of fields)await expect(page.locator('#'+id)).toHaveValue('')}
async function performDelete(page,{final=true}={}){
 await deleteFill(page);const seen=[],handler=async d=>{const m=d.message();seen.push(m);if(d.type()==='confirm'&&(!m.includes('Comprueba que guardaste')||final))await d.accept();else await d.dismiss()};
 page.on('dialog',handler);
 try{
  const event=page.waitForEvent('download');await click(page,'atomicDeleteCommit');const dl=await event;
  await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);expect(seen.some(m=>m.includes('Comprueba que guardaste'))).toBe(true);
  expect(dl.suggestedFilename()).toMatch(/\.pdoc$/);await secretsCleared(page);
  return fs.readFileSync(await dl.path(),'utf8');
 }finally{page.off('dialog',handler)}
}
async function denied(page,override,msg){
 await deleteFill(page,override);let dialogs=0,downloads=0;const handle=async d=>{dialogs++;await d.dismiss()},dl=()=>downloads++;page.on('dialog',handle);page.on('download',dl);
 try{
  await click(page,'atomicDeleteCommit');await expect(page.locator('#atomicDeleteStatus')).toContainText(msg);await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
  expect(dialogs).toBe(0);expect(downloads).toBe(0);await secretsCleared(page);
 }finally{page.off('dialog',handle);page.off('download',dl)}
}
async function changedSource(page){
 const row=await createRow(page);
 await page.locator('#photoFiles').setInputFiles({name:'ficticio.png',mimeType:'image/png',buffer:png});await click(page,'photoAdd');await expect(page.locator('#photoList img')).toHaveCount(1);await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 await configChange(page,'INSTITUCIÓN FICTICIA MODIFICADA');
 return row;
}
async function deleted(page,before){
 await locked(page);await expect(page.locator('#unlock')).toBeDisabled();await expect(page.locator('#secret')).toBeDisabled();
 await expect(page.locator('#gateStatus')).toContainText('Archivo cifrado eliminado de IndexedDB');
 const after=await inventory(page),raw=canonical(after);expect(after.local).toEqual(before.local);
 expect(after.entries).toEqual([['@vault-v2',raw]]);expect(Object.keys(JSON.parse(raw)).sort()).toEqual(['atomicConfig','deleted','revision','version']);expect(JSON.parse(raw)).toMatchObject({version:2,atomicConfig:1,deleted:1});
 expect(raw).not.toContain(JSON.parse(canonical(before)).ciphertext);expect(raw).not.toContain(encryptedName);
 const deny=await page.evaluate(async({raw,old})=>{const fail=async fn=>{try{await fn();return false}catch{return true}};return [await fail(()=>storageGet()),await fail(()=>storagePut(old,raw)),(await rcGateRead()).deleted]},{raw,old:canonical(before)});
 expect(deny).toEqual([true,true,true]);expect(await inventory(page)).toEqual(after);
 return after;
}
const newPassword='R032 nueva credencial exclusivamente ficticia',jsonPassword='R032 respaldo JSON independiente ficticio';
const reinitFields=['atomicReinitNew','atomicReinitRepeat','atomicReinitBackupSecret','atomicReinitFile'];
async function erase(page,{changed=false,json=false}={}){
 const source=await cleanSeed(page);
 if(changed)await changedSource(page);
 const expected=await activeData(page);
 let jsonText;
 if(json){
  await nav(page,'settings');
  if(!await page.locator('#backupPanel').evaluate(el=>el.open))await page.locator('#backupPanel summary').click();
  await fill(page,'backupPass',jsonPassword);await fill(page,'backupRepeat',jsonPassword);
  const handle=async d=>d.type()==='prompt'?d.accept(password):d.accept();page.on('dialog',handle);
  try{
   const event=page.waitForEvent('download');await click(page,'backupCreate');const dl=await event;
   await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);expect(dl.suggestedFilename()).toMatch(/\.json$/);
   jsonText=fs.readFileSync(await dl.path(),'utf8');
  }finally{page.off('dialog',handle)}
 }
 const before=await inventory(page),pdoc=await performDelete(page),tomb=await deleted(page,before);
 expect(await readPreventive(page,pdoc)).toEqual(expected);
 await expect(page.locator('#atomicReinitPanel')).toBeVisible();
 return {source,expected,before,tomb,pdoc,jsonText};
}
async function reinitFill(page,{mode='empty',file=null,backup='',secret=newPassword,repeat=secret}={}){
 await expect(page.locator('#atomicReinitPanel')).toBeVisible();
 if(!await page.locator('#atomicReinitPanel').evaluate(el=>el.open))await page.locator('#atomicReinitPanel summary').click();
 await page.locator('#atomicReinitMode').selectOption(mode);
 await fill(page,'atomicReinitNew',secret);await fill(page,'atomicReinitRepeat',repeat);
 if(mode==='backup'){
  if(file)await page.locator('#atomicReinitFile').setInputFiles({name:file.name,mimeType:'application/octet-stream',buffer:Buffer.from(file.text)});
  await fill(page,'atomicReinitBackupSecret',backup);
 }
}
async function reinitClick(page,{accept=true,confirmations=1}={}){
 const dialogs=[],handler=async d=>{dialogs.push(d.message());if(accept)await d.accept();else await d.dismiss()};page.on('dialog',handler);
 try{
  await click(page,'atomicReinitCommit');await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
  expect(dialogs).toHaveLength(confirmations);
  for(const id of reinitFields)await expect(page.locator('#'+id)).toHaveValue('');
 }finally{page.off('dialog',handler)}
}
const marker='R032 PRIVADO FICTICIO';
function modelsFixture(){
 const base=(id,sacrament)=>({id,sacrament,person:marker+' '+id,volume:'',folio:'',record:'',act:'',margin:'',created:'2026-01-01T12:00:00.000Z'});
 const date='2026-01-01',rows=[];
 for(const t of ['baptism','confirmation','marriage'])rows.push({...base(t,t),volume:'I',folio:'2',record:'3',act:marker,spouse:t==='marriage'?marker:''});
 rows.push({...base('communion','communion'),evidence:'photo',communionYear:'2019',communionMonth:'2',communionDay:'28'});
 rows.push({...base('talk','prebaptism'),issueDate:date,talkIdType:'Sin identificación',talkId:'',talkRole:'madrina',talkChildren:'niñas',talkTeacher:marker,talkPlace:marker,talkDate:'2025-12-31'});
 rows.push({...base('delegate','delegation'),issueDate:date,spouse:marker,delegateType:'diácono',delegateName:marker,delegatePlace:marker,delegateDate:'2026-01-02',witnessOne:marker,witnessTwo:marker});
 for(const type of ['baptism','confirmation','marriage'])rows.push({...base('permit-'+type,'permission'),issueDate:date,permitType:type,permitParish:marker,permitDiocese:marker,permitPlace:marker,permitPrep:'no',permitParents:type==='baptism'?marker:'',spouse:type==='marriage'?marker:''});
 for(const [i,type] of ['Carta oficial','Carta de recomendación','Carta de solicitud','Carta de invitación','Carta de agradecimiento','Circular parroquial','Oficio administrativo','Redacción libre'].entries())rows.push({...base('letter-'+i,'letter'),issueDate:date,letterType:type,letterBody:marker,letterPlace:marker});
 const fields={sponsor:{certSacrament:'Confirmación',certVerified:'yes'},catechesis:{certDetail:marker,certPeriod:marker,certCompletion:'completed'},premarital:{spouse:marker,certCommunity:marker,certPeriod:marker},service:{certDetail:marker,certCommunity:marker,certPeriod:marker},membership:{certCommunity:marker,certDetail:marker},funeral:{certCommunity:marker,certFuneralDate:'2025-12-31'},free:{certTitle:marker,certBody:marker}};
 for(const [type,values] of Object.entries(fields))rows.push({...base('cert-'+type,'certificate'),issueDate:date,certType:type,certPlace:marker,...values});
 return rows;
}
function historicalFixture(){
 const row={...modelsFixture()[9],id:'r032-historical'},before={...row,person:marker+' histórico'},at='2026-01-02T12:00:00.000Z';
 const issue={id:'r032-historic-issue',recordId:row.id,model:'letter:Carta oficial',version:1,date:row.issueDate,at,status:'void',data:before,institution:{parish:marker,place:marker,priest:marker,logo:'',letterhead:true},format:'letter-v1',tree:[marker]};
 issue.annulment={id:'r032-annul',issueId:issue.id,recordId:row.id,at:'2025-12-31T12:00:00.000Z',reason:'Error en los datos documentales',why:marker,responsible:marker};
 issue.reprints=[{id:'r032-reprint',issueId:issue.id,recordId:row.id,at:'2026-01-04T12:00:00.000Z',mode:'pdf',reason:'Otro motivo',other:marker,notes:marker}];
 return {...row,revisions:[{kind:'Corrección de contenido',at,reason:marker,before:{...before,letterBody:''}}],expeditions:[issue]};
}
const problematic=()=>[{...modelsFixture()[9],id:'r032-current',letterBody:''},historicalFixture()];
async function scan(page){
 await nav(page,'settings');await expect(page.locator('#atomicDocReview')).toBeVisible();
 if(!await page.locator('#atomicDocReview').evaluate(el=>el.open))await page.locator('#atomicDocReview summary').click();
 await click(page,'atomicDocScan');await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 return page.locator('#atomicDocStatus');
}
async function encodeDocuments(page,format,extra){
 return page.evaluate(async({format,extra,p})=>{
  const d=await rcAtomicBackupData(await rcAtomicBackupSnapshot());d.rows.push(...extra);
  const e=await rcAtomicEncodePortable(d,p,format,()=>{});
  return {text:format==='json'?e:await e.text(),rows:d.rows};
 },{format,extra,p:jsonPassword});
}
async function verifyDoc(page,format,text){
 await nav(page,'settings');await page.locator('#backupFile').setInputFiles({name:'ficticio.'+format,mimeType:'application/octet-stream',buffer:Buffer.from(text)});
 await fill(page,'restorePass',jsonPassword);await click(page,'backupVerify');await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 await expect(page.locator('#backupRestore')).toBeEnabled();
 await expect(page.locator('#backupStatus')).toContainText('Revisión documental necesaria: 2 de 3');
}
test('R03.2 reglas de 24 modelos, anomalías actuales e históricas, límites de informe sin exclusión de filas',async({page})=>{
 await page.goto(url);const rows=modelsFixture(),bad=problematic();
 const outcome=await page.evaluate(({rows,bad,marker})=>{
  const before=JSON.stringify({rows,bad}),asOf='2026-12-30',ok=rcDocReview(rows,asOf);
  const malformed=[{...rows[0],person:''},{...rows[3],communionDay:'30'},{...rows[4],talkIdType:'DUI',talkId:'falso'},{...rows[5],delegateDate:'2025-12-31'},{...rows[6],permitParents:''},{...rows[17],certVerified:''},{...rows[22],certFuneralDate:'2026-02-01'},...bad];
  const review=rcDocReview(malformed,asOf),many=rcDocReview(Array.from({length:1001},(_,i)=>({...rows[0],id:'row-'+i,person:''})),asOf);
  const corrected=structuredClone(bad[1]);corrected.revisions[0].before.letterBody=marker;corrected.expeditions[0].annulment.at='2026-01-05T12:00:00.000Z';
  const history=rcDocReview([{...corrected,revisions:Array.from({length:101},()=>structuredClone(corrected.revisions[0]))}],asOf);
  return {ok,review,many:{total:many.total,review:many.review,details:many.details.length},history,unchanged:before===JSON.stringify({rows,bad}),safe:![marker,'r032-historical','letter-0','r032-current'].some(x=>JSON.stringify(review).includes(x)),models:rcDocAdmission.models.length};
 },{rows,bad,marker});
 expect(outcome.ok).toEqual({total:24,review:0,current:0,revisions:0,expeditions:0,details:[]});
 expect(outcome.review).toMatchObject({total:9,review:9,current:8,revisions:1,expeditions:1});
 expect(outcome.many).toEqual({total:1001,review:1001,details:20});expect(outcome.history.review).toBe(0);expect(outcome).toMatchObject({unchanged:true,safe:true,models:24});
});
test('R03.2 informe activo autentica archivo, no escribe y se limpia al salir y bloquear',async({page})=>{
 await cleanSeed(page,problematic());const before=await inventory(page),report=await scan(page);
 await expect(report).toContainText('Registros revisados: 3; con observaciones: 2 (datos vigentes: 1, correcciones: 1, expediciones: 1)');
 await expect(report).toContainText('Posición 2: datos vigentes');await expect(report).toContainText('Posición 3: correcciones, expediciones');await expect(report).not.toContainText(marker);expect(await inventory(page)).toEqual(before);
 await nav(page,'home');await expect(report).toHaveText('');await expect(page.locator('#atomicDocReview')).toBeHidden();
 await scan(page);await page.evaluate(()=>lockVault());await locked(page);await expect(report).toHaveText('');expect(await inventory(page)).toEqual(before);
});
test('R03.2 JSON y PDOC avisan antes de restaurar; cancelación exacta y recuperación explícita de históricos',async({page})=>{
 await cleanSeed(page);const before=await inventory(page),original=await activeData(page);let target;
 // Observe the actual Promise returned by the real click handler. The Web Locks
 // request is asynchronous: busy may still be false BEFORE the operation starts.
 // Do not replace confirmations or bypass storage/authentication/restore code.
 await page.evaluate(()=>{
  const button=$('backupRestore'),handler=button.onclick;let serial=0;
  window.r032RestoreObservation=null;
  button.onclick=function(...args){
   const id=++serial,task=handler.apply(this,args);
   if(!task||typeof task.then!=='function')throw Error('R032F1 missing real restore Promise');
   window.r032RestoreObservation={id,task};return task;
  };
 });
 let serial=0;
 const clickRestore=async()=>{
  await click(page,'backupRestore');
  const observed=await page.evaluate(async()=>{
   const observation=window.r032RestoreObservation;if(!observation)throw Error('R032F1 real restore click not observed');
   await observation.task;
   return {id:observation.id,busy,status:$('backupStatus').textContent,gate:$('gateStatus').textContent};
  });
  expect(observed.id).toBe(++serial);expect(observed.busy).toBe(false);return observed;
 };
 const cancelledDownloads=[],cancelDownload=d=>cancelledDownloads.push(d.suggestedFilename());page.on('download',cancelDownload);
 for(const format of ['json','pdoc']){
  target=await encodeDocuments(page,format,problematic());await verifyDoc(page,format,target.text);
  const warnings=[];const cancel=d=>{warnings.push(d.message());return d.dismiss()};page.on('dialog',cancel);
  let observed;
  try{observed=await clickRestore()}finally{page.off('dialog',cancel)}
  // A real refusal or skipped operation must fail here with its actual status,
  // rather than silently passing because the busy flag was false too early.
  expect(warnings,`R032F1 ${format} restore result: ${observed.status}`).toHaveLength(1);
  expect(warnings[0]).toContain('Revisión documental necesaria: 2 de 3');
  await expect(page.locator('#backupRestore')).toBeEnabled();
  expect(await inventory(page)).toEqual(before);
 }
 page.off('download',cancelDownload);expect(cancelledDownloads).toEqual([]);
 const warnings=[],handler=d=>{warnings.push(d.message());return d.type()==='prompt'?d.accept(d.message().includes('Confirma la contraseña de acceso')?password:preventivePassword):d.accept()};page.on('dialog',handler);
 try{
  const event=page.waitForEvent('download'),[observed,download]=await Promise.all([clickRestore(),event]);
  expect(observed.gate).toContain('Archivo restaurado y verificado');
  expect(await readPreventive(page,await require('node:fs/promises').readFile(await download.path(),'utf8'))).toEqual(original);
  await locked(page);
 }finally{page.off('dialog',handler)}
 expect(warnings.filter(m=>m.includes('Revisión documental necesaria: 2 de 3'))).toHaveLength(2);
 await enter(page);await editor(page);expect(await page.evaluate(()=>structuredClone(vaultRows))).toEqual(target.rows);await expect(await scan(page)).toContainText('con observaciones: 2');
});
test('R03.2 recuperación desde archivo eliminado avisa y deja intacto el estado al cancelar',async({page})=>{
 await cleanSeed(page);const target=await encodeDocuments(page,'json',problematic()),before=await inventory(page);
 await performDelete(page);const tomb=await deleted(page,before);
 const options={mode:'backup',file:{name:'ficticio.json',text:target.text},backup:jsonPassword};
 await reinitFill(page,options);let warnings=[];let handler=d=>{warnings.push(d.message());return d.dismiss()};page.on('dialog',handler);
 try{await click(page,'atomicReinitCommit');await expect.poll(()=>page.evaluate(()=>busy)).toBe(false)}finally{page.off('dialog',handler)}
 expect(warnings).toHaveLength(1);expect(warnings[0]).toContain('Revisión documental necesaria: 2 de 3');expect(await inventory(page)).toEqual(tomb);
 await reinitFill(page,options);warnings=[];handler=d=>{warnings.push(d.message());return d.accept()};page.on('dialog',handler);
 try{await click(page,'atomicReinitCommit');await expect.poll(()=>page.evaluate(()=>busy)).toBe(false)}finally{page.off('dialog',handler)}
 expect(warnings).toHaveLength(1);expect(warnings[0]).toContain('Revisión documental necesaria: 2 de 3');
 await enter(page,newPassword);await editor(page);expect(await page.evaluate(()=>structuredClone(vaultRows))).toEqual(target.rows);
});
test('R03.2 alta incoherente rechazada; altas válidas y corrección conservadora mantienen los históricos',async({page})=>{
 await cleanSeed(page);const before=await inventory(page);
 const result=await page.evaluate(async()=>{
  const old=structuredClone(vaultRows),bad={...old[0],id:'new-invalid',person:''};
  try{await rcAtomicPersistRows([...old,bad],'create');return 'accepted'}catch(e){return e.message}
 });
 expect(result).toBe('Datos documentales incoherentes. Revisa los campos y las fechas.');expect(await inventory(page)).toEqual(before);
 await createRow(page);expect(await page.evaluate(()=>vaultRows.length)).toBe(2);await expect(await scan(page)).toContainText('con observaciones: 0');
 const result2=await page.evaluate(()=>{
  const prior={...vaultRows[0],person:''},complete={...prior,person:'FICTICIO CORREGIDO'},wrong={...prior,folio:''};let accepted=false,rejected=false;
  try{rcDocCheckChange(prior,complete);accepted=true}catch{}
  try{rcDocCheckChange(prior,wrong)}catch(e){rejected=e.message===rcDocInvalid}return {accepted,rejected}
 });
 expect(result2).toEqual({accepted:true,rejected:true});
});
test('R03.2 bloqueo durante comprobación de inventario impide publicar un informe obsoleto',async({page})=>{
 await cleanSeed(page,problematic());await nav(page,'settings');await page.locator('#atomicDocReview summary').click();const before=await inventory(page);
 await page.evaluate(()=>{const original=rcAtomicBackupCheck;window.r032Paused=false;rcAtomicBackupCheck=async(...args)=>{await original(...args);window.r032Paused=true;await new Promise(resolve=>window.r032Release=resolve)}});
 await click(page,'atomicDocScan');await expect.poll(()=>page.evaluate(()=>window.r032Paused)).toBe(true);
 await page.evaluate(()=>{m2ManualLock();window.r032Release()});await locked(page);
 await expect(page.locator('#atomicDocStatus')).toHaveText('');expect(await inventory(page)).toEqual(before);
});
