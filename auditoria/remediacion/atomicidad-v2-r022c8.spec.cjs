'use strict';
const {test,expect}=require('@playwright/test');
const path=require('node:path');
const url='http://127.0.0.1:8765/',password='R022C8 credencial exclusivamente ficticia 2026',legacyName='R022C8 LEGADO LOCAL FICTICIO',encryptedName='R022C8 INSTITUCIÓN CIFRADA FICTICIA';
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
async function seed(page){
 await page.goto(url);await expect(page.locator('#unlock')).toBeEnabled();
 await page.locator('#secret').fill(password);await page.locator('#repeatSecret').fill(password);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();await expect(page.locator('#atomicDeletionPanel')).toBeHidden();
 const source=await page.evaluate(async legacyName=>{
  const rows=[{...Object.fromEntries(recordKeys.map(k=>[k,'R022C8 FICTICIO '+k])),id:'r022c8-fixture',sacrament:'baptism'}];
  localStorage.setItem(configId,JSON.stringify({parish:legacyName,logo:'',letterhead:true}));
  await persistRows(rows);
  const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;const ctx=canvas.getContext('2d');ctx.fillStyle='#42618c';ctx.fillRect(0,0,2,2);
  await photoWrite(rows[0].id,{items:[{id:'r022c8-photo',kind:photoKinds[0],data:canvas.toDataURL('image/png')}],removed:[]},null);
  return {raw:await storageGet(),rows,photoRevision:await rcPhotoRevision(),photoKey:photoKey(photoSet(),rows[0].id)};
 },legacyName);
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
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64');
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
async function createRow(page,name='R022C8 BAUTISMO FICTICIO NUEVO'){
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

const fs=require('node:fs'),preventivePassword='R022C8 contraseña preventiva ficticia distinta';
const fields=['atomicDeleteCurrent','atomicDeleteBackup','atomicDeleteRepeat','atomicDeletePhrase'];
async function cleanSeed(page){
 const source=await seed(page);await page.evaluate(()=>localStorage.removeItem(configId));await enter(page);await editor(page);return source;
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
const newPassword='R022C8 nueva credencial exclusivamente ficticia',jsonPassword='R022C8 respaldo JSON independiente ficticio';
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
async function verifyNew(page,fixture,expected){
 await locked(page);await expect(page.locator('#atomicReinitPanel')).toBeHidden();
 await expect(page.locator('#gateStatus')).toContainText('Nuevo archivo cifrado verificado');await expect(page.locator('#unlock')).toBeEnabled();await expect(page.locator('#secret')).toBeEnabled();
 const inv=await inventory(page),raw=canonical(inv),h=JSON.parse(raw),old=JSON.parse(canonical(fixture.before));
 expect(inv.local).toEqual(fixture.tomb.local);
 expect(h).toMatchObject({version:2,atomicConfig:1});expect(h.salt).not.toBe(old.salt);expect(h.photoSet).not.toBe(old.photoSet);expect(h.revision).not.toBe(old.revision);
 expect(inv.entries.map(([k])=>k).sort()).toEqual(['@vault-v2','@photo-revision',...expected.photos.map(p=>h.photoSet+'|'+p.recordId)].sort());
 expect(raw).not.toContain(fixture.expected.config.parish);
 const decoded=await page.evaluate(async({raw,newPassword,password,tomb})=>{
  const h=rcAtomicEnvelope(raw),key=await derive(newPassword,bytes(h.salt)),d=await rcAtomicDecode(raw,key,()=>true);
  const old=await derive(password,bytes(h.salt));let oldDenied=false;try{await rcAtomicDecode(raw,old,()=>true)}catch{oldDenied=true}
  const inv=new Map(await rcAtomicDeletionRead()),photos=[];
  for(const [k,v] of inv)if(k.startsWith(h.photoSet+'|')){
   const p=await m2DecryptJSON({name:'AES-GCM',iv:bytes(v.iv),additionalData:enc.encode(k)},key,v.ct);
   photos.push({recordId:k.slice(h.photoSet.length+1),...p});
  }
  return {rows:d.rows,config:JSON.parse(d.configRaw||'null'),photos,receipt:d.receipt,oldDenied,digest:b64(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(tomb))))};
 },{raw,newPassword,password,tomb:canonical(fixture.tomb)});
 expect(decoded.oldDenied).toBe(true);expect(decoded.receipt).toEqual({revision:h.revision,previousDigest:decoded.digest,photoRevision:value(inv,'@photo-revision'),operation:'bootstrap'});
 expect(decoded.rows).toEqual(expected.rows);expect(decoded.config).toEqual(expected.config);
 const sorted=x=>x.slice().sort((a,b)=>a.recordId.localeCompare(b.recordId));
 expect(sorted(decoded.photos)).toEqual(sorted(expected.photos));
 await page.reload();await expect(page.locator('#unlock')).toBeEnabled();await expect(page.locator('#atomicReinitPanel')).toBeHidden();
 await attempt(page,password);await closed(page);await enter(page,newPassword);await editor(page);
 const reopened=await activeData(page);expect(reopened.rows).toEqual(expected.rows);expect(reopened.config).toEqual(expected.config);expect(sorted(reopened.photos)).toEqual(sorted(expected.photos));
 expect(await inventory(page)).toEqual(inv);
}
test('R02.2c8 creación UI real: archivo eliminado, nuevo cifrado vacío, bloqueo y nueva autenticación',async({page})=>{
 const fixture=await erase(page);await page.reload();await page.bringToFront();await expect(page.locator('#atomicReinitPanel')).toBeVisible();
 await reinitFill(page);await reinitClick(page);await verifyNew(page,fixture,{rows:[],config:null,photos:[]});
 console.log('R022C8_EMPTY_OK exact tombstone, fresh salt and photo set, no old credential, empty archive, reauthentication');
});
for(const format of ['json','pdoc'])test('R02.2c8 recuperación UI real '+format+': respaldo autenticado, partidas, institución y fotografías exactas',async({page})=>{
 const fixture=await erase(page,{changed:true,json:format==='json'});
 expect(fixture.expected.rows).toHaveLength(2);expect(fixture.expected.photos).toHaveLength(2);
 const text=format==='json'?fixture.jsonText:fixture.pdoc,backup=format==='json'?jsonPassword:preventivePassword;
 await reinitFill(page,{mode:'backup',file:{name:'ficticio.'+format,text},backup});await reinitClick(page);
 await verifyNew(page,fixture,fixture.expected);
 console.log('R022C8_RESTORE_'+format.toUpperCase()+'_OK exact portable data, new salt/key/set, authenticated receipt, reauthentication');
});
test('R02.2c8 contraseñas, archivo corrupto o incompleto y cancelación: ninguna escritura',async({page})=>{
 const fixture=await erase(page),file={name:'preventivo.pdoc',text:fixture.pdoc};
 const denied=async(args,message)=>{
  await reinitFill(page,args);await reinitClick(page,{confirmations:0});
  await expect(page.locator('#atomicReinitStatus')).toContainText(message);expect(await inventory(page)).toEqual(fixture.tomb);await locked(page);
 };
 await denied({secret:'corta'},'confirma la contraseña nueva');
 await denied({repeat:'otra contraseña ficticia'},'confirma la contraseña nueva');
 await denied({mode:'backup',file,backup:preventivePassword,secret:preventivePassword},'distinta de la nueva contraseña maestra');
 await denied({mode:'backup',file,backup:'incorrecta ficticia'},'No se pudo autenticar o validar el respaldo');
 await denied({mode:'backup',file:{...file,text:fixture.pdoc.trimEnd().split('\n').slice(0,-1).join('\n')+'\n'},backup:preventivePassword},'No se pudo autenticar o validar el respaldo');
 await reinitFill(page,{mode:'backup',file,backup:preventivePassword});await reinitClick(page,{accept:false});
 await expect(page.locator('#atomicReinitStatus')).toContainText('Operación cancelada');expect(await inventory(page)).toEqual(fixture.tomb);await locked(page);
 console.log('R022C8_DENIAL_OK credential mismatch, malformed/truncated backup, cancel; exact sentinel preserved');
});
test('R02.2c8 origen legado y residual: recuperación oculta o denegada; archivo activo no elegible',async({page})=>{
 await seed(page);await expect(page.locator('#atomicReinitPanel')).toBeHidden();const initial=await inventory(page);
 await page.evaluate(()=>rcAtomicReinitUI());expect(await inventory(page)).toEqual(initial);
 await page.evaluate(()=>localStorage.removeItem(configId));await enter(page);await editor(page);await expect(page.locator('#atomicReinitPanel')).toBeHidden();
 const before=await inventory(page);await performDelete(page);const tomb=await deleted(page,before);
 await page.evaluate(()=>localStorage.setItem(configId,JSON.stringify({parish:'RESIDUO FICTICIO'})));const legacy=await inventory(page);
 await page.reload();await expect(page.locator('#gateStatus')).toContainText('Archivo cifrado eliminado');await expect(page.locator('#atomicReinitPanel')).toBeHidden();await expect(page.locator('#unlock')).toBeDisabled();
 await page.evaluate(()=>rcAtomicReinitUI());expect(await inventory(page)).toEqual(legacy);
 await page.evaluate(()=>localStorage.removeItem(configId));await inject(page,'unknown-residual',{fiction:true});const residual=await inventory(page);
 await page.reload();await expect(page.locator('#gateStatus')).toContainText('El acceso está detenido');await expect(page.locator('#atomicReinitPanel')).toBeHidden();await expect(page.locator('#unlock')).toBeDisabled();expect(await inventory(page)).toEqual(residual);
 expect(canonical(residual)).toBe(canonical(tomb));
 console.log('R022C8_RESIDUES_OK active and legacy denied, unknown IDB state denied, no mutation');
});
test('R02.2c8 conflicto de marcador durante transacción conserva exactamente el ganador',async({page})=>{
 const fixture=await erase(page);const replacement=await page.evaluate(()=>JSON.stringify({version:2,atomicConfig:1,deleted:1,revision:crypto.randomUUID()}));
 await page.evaluate(replacement=>{
  const original=IDBDatabase.prototype.transaction;window.r022c8Conflict=0;
  IDBDatabase.prototype.transaction=function(stores,mode,options){
   if(mode==='readwrite'&&rcAtomicReinitializing&&!window.r022c8Conflict){
    window.r022c8Conflict++;const competitor=original.call(this,stores,'readwrite');competitor.objectStore('encrypted').put(replacement,'@vault-v2');
   }
   return original.call(this,stores,mode,options);
  };
  window.r022c8Unhook=()=>{IDBDatabase.prototype.transaction=original};
 },replacement);
 await reinitFill(page);await reinitClick(page);await locked(page);
 expect(await page.evaluate(()=>window.r022c8Conflict)).toBe(1);expect(await inventory(page)).toEqual({entries:[['@vault-v2',replacement]],local:fixture.tomb.local});
 await expect(page.locator('#atomicReinitPanel')).toBeHidden();await expect(page.locator('#unlock')).toBeDisabled();
 await expect(page.locator('#gateStatus')).toContainText('No se confirmó');
 console.log('R022C8_CAS_OK concurrent exact marker replacement preserved; no partial writes');
});
test('R02.2c8 aborto real después de add fotográfico, marcador intacto y reintento UI completo',async({page})=>{
 const fixture=await erase(page);
 await page.evaluate(()=>{
  const original=IDBObjectStore.prototype.add;window.r022c8Adds=0;
  IDBObjectStore.prototype.add=function(value,key){
   const req=original.call(this,value,key);if(rcAtomicReinitializing&&typeof key==='string'&&key.includes('|'))req.addEventListener('success',()=>{window.r022c8Adds++;lockVault()},{once:true});return req;
  };
 });
 const input={mode:'backup',file:{name:'preventivo.pdoc',text:fixture.pdoc},backup:preventivePassword};
 await reinitFill(page,input);await reinitClick(page);await locked(page);
 expect(await page.evaluate(()=>window.r022c8Adds)).toBe(1);expect(await inventory(page)).toEqual(fixture.tomb);
 await expect(page.locator('#atomicReinitPanel')).toBeHidden();await expect(page.locator('#unlock')).toBeDisabled();
 await page.reload();await page.bringToFront();await expect(page.locator('#atomicReinitPanel')).toBeVisible();
 await reinitFill(page,input);await reinitClick(page);await verifyNew(page,fixture,fixture.expected);
 console.log('R022C8_ABORT_RETRY_OK actual photo add then lock, full rollback and fresh recovery');
});
