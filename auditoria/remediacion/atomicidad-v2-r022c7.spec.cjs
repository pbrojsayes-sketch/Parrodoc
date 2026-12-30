'use strict';
const {test,expect}=require('@playwright/test');
const path=require('node:path');
const url='http://127.0.0.1:8765/',password='R022C7 credencial exclusivamente ficticia 2026',legacyName='R022C7 LEGADO LOCAL FICTICIO',encryptedName='R022C7 INSTITUCIÓN CIFRADA FICTICIA';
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
  const rows=[{...Object.fromEntries(recordKeys.map(k=>[k,'R022C7 FICTICIO '+k])),id:'r022c7-fixture',sacrament:'baptism'}];
  localStorage.setItem(configId,JSON.stringify({parish:legacyName,logo:'',letterhead:true}));
  await persistRows(rows);
  const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;const ctx=canvas.getContext('2d');ctx.fillStyle='#42618c';ctx.fillRect(0,0,2,2);
  await photoWrite(rows[0].id,{items:[{id:'r022c7-photo',kind:photoKinds[0],data:canvas.toDataURL('image/png')}],removed:[]},null);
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
async function createRow(page,name='R022C7 BAUTISMO FICTICIO NUEVO'){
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

const fs=require('node:fs'),preventivePassword='R022C7 contraseña preventiva ficticia distinta';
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
test('R02.2c7 eliminación UI real: preventivo exacto, fotos y configuración borradas en IDB, tombstone sin datos y reapertura bloqueada',async({page})=>{
 const source=await cleanSeed(page);await changedSource(page);const expected=await activeData(page);
 // Insert a real authenticated derived thumbnail, not a fake unknown value.
 await page.evaluate(async pk=>{
  const k='thumb:'+pk,iv=crypto.getRandomValues(new Uint8Array(12)),ct=await m2EncryptJSON({name:'AES-GCM',iv,additionalData:enc.encode(k)},vaultKey,{items:[],count:0});
  const db=await photoDB();await new Promise((resolve,reject)=>{const tx=db.transaction('encrypted','readwrite');tx.objectStore('encrypted').put({iv:b64(iv),ct:new Uint8Array(ct)},k);tx.oncomplete=resolve;tx.onabort=reject;tx.onerror=reject});
 },source.photoKey);
 const before=await inventory(page);expect(expected.rows).toHaveLength(2);expect(expected.photos).toHaveLength(2);
 const preventive=await performDelete(page);await locked(page);expect(await readPreventive(page,preventive)).toEqual(expected);expect(preventive).not.toContain(expected.config.parish);
 const after=await deleted(page,before);await page.reload();await expect(page.locator('#gateStatus')).toContainText('Archivo cifrado eliminado de IndexedDB');await expect(page.locator('#unlock')).toBeDisabled();await expect(page.locator('#form')).toBeHidden();expect(await inventory(page)).toEqual(after);
 console.log('R022C7_DELETE_OK authenticated UI, preventive exact, one-store logical deletion, no local changes, sentinel only, restart denied');
});
test('R02.2c7 deniega credencial errónea, frase errónea y respaldo no independiente',async({page})=>{
 await cleanSeed(page);const before=await inventory(page);
 await denied(page,{atomicDeletePhrase:'NO ELIMINAR'},'Escribe ELIMINAR ARCHIVO');
 await denied(page,{atomicDeleteBackup:password,atomicDeleteRepeat:password},'El respaldo preventivo requiere una contraseña distinta');
 await denied(page,{atomicDeleteRepeat:'diferente ficticia'},'El respaldo preventivo requiere una contraseña distinta');
 await denied(page,{atomicDeleteCurrent:'incorrecta ficticia'},'Contraseña incorrecta');
 expect(await inventory(page)).toEqual(before);await editor(page);
 console.log('R022C7_DENIAL_OK confirmation, distinct password, wrong master; no download or writes');
});
test('R02.2c7 cancelación final tras preventivo conserva archivo y credencial',async({page})=>{
 await cleanSeed(page);const before=await inventory(page),expected=await activeData(page);
 const preventive=await performDelete(page,{final:false});await expect(page.locator('#atomicDeleteStatus')).toContainText('Eliminación cancelada');expect(await readPreventive(page,preventive)).toEqual(expected);expect(await inventory(page)).toEqual(before);
 await page.evaluate(()=>lockVault());await locked(page);await enter(page);await editor(page);expect(await inventory(page)).toEqual(before);
 console.log('R022C7_CANCEL_OK verified preventive download without deletion');
});
test('R02.2c7 rechaza legado institucional y documental, objeto desconocido y fotografía huérfana',async({page})=>{
 await seed(page);await enter(page);const legacy=await inventory(page);await denied(page,{},'Hay datos antiguos de archivo o institución');expect(await inventory(page)).toEqual(legacy);
 await page.evaluate(()=>{localStorage.removeItem(configId);localStorage.setItem(archiveKey,'residuo ficticio')});const legacyDoc=await inventory(page);await denied(page,{},'Hay datos antiguos de archivo o institución');expect(await inventory(page)).toEqual(legacyDoc);
 await page.evaluate(()=>localStorage.removeItem(archiveKey));const pristine=await inventory(page);
 for(const k of ['unknown-metadata','otro-conjunto|huerfana']){
  await inject(page,k,{fiction:true});const withResidual=await inventory(page);await denied(page,{},'Hay objetos residuales o desconocidos');expect(await inventory(page)).toEqual(withResidual);
  await inject(page,k,null,true);expect(await inventory(page)).toEqual(pristine);
 }
 console.log('R022C7_RESIDUES_OK no silent erasure of legacy or unknown IDB objects');
});
test('R02.2c7 conflicto durante transacción: conserva cambio externo y canónico anterior',async({page})=>{
 await cleanSeed(page);const before=await inventory(page);
 await page.evaluate(()=>{
  const original=IDBDatabase.prototype.transaction;window.r022c7Conflict=0;
  IDBDatabase.prototype.transaction=function(stores,mode,options){
   if(mode==='readwrite'&&rcAtomicEditor?.writing&&!window.r022c7Conflict){
    window.r022c7Conflict++;const competing=original.call(this,stores,'readwrite');competing.objectStore('encrypted').put({fiction:true},'unknown-competitor');
   }
   return original.call(this,stores,mode,options);
  };
  window.r022c7Unhook=()=>{IDBDatabase.prototype.transaction=original};
 });
 await performDelete(page);await locked(page);expect(await page.evaluate(()=>window.r022c7Conflict)).toBe(1);
 const after=await inventory(page);onlyKeys(before,after,['unknown-competitor']);expect(value(after,'unknown-competitor')).toEqual({fiction:true});expect(canonical(after)).toBe(canonical(before));
 await page.evaluate(()=>window.r022c7Unhook());await inject(page,'unknown-competitor',null,true);expect(await inventory(page)).toEqual(before);await enter(page);await editor(page);
 console.log('R022C7_CAS_OK competing transaction retained, deletion aborted, old vault reopens');
});
test('R02.2c7 aborto real tras delete fotográfico y reintento conserva íntegramente el origen',async({page})=>{
 const source=await cleanSeed(page);const before=await inventory(page);
 await page.evaluate(pk=>{
  const original=IDBObjectStore.prototype.delete;window.r022c7Deletes=0;
  IDBObjectStore.prototype.delete=function(k){const r=original.call(this,k);if(k===pk)r.addEventListener('success',()=>{window.r022c7Deletes++;lockVault()},{once:true});return r};
  window.r022c7Unhook=()=>{IDBObjectStore.prototype.delete=original};
 },source.photoKey);
 await performDelete(page);await locked(page);expect(await page.evaluate(()=>window.r022c7Deletes)).toBe(1);expect(await inventory(page)).toEqual(before);
 await page.evaluate(()=>window.r022c7Unhook());await enter(page);await editor(page);await performDelete(page);await deleted(page,before);
 console.log('R022C7_ABORT_RETRY_OK real IDB delete success then lock, exact rollback, complete retry');
});
test('R02.2c7 tombstone bloquea legado reintroducido y estado eliminado divergente sin sobrescribir',async({page})=>{
 await cleanSeed(page);const before=await inventory(page);
 await performDelete(page);const after=await deleted(page,before);
 await page.evaluate(()=>{localStorage.setItem(archiveKey,'[]');localStorage.setItem(configId,JSON.stringify({parish:'LEGADO FICTICIO POSTERIOR'}))});const legacy=await inventory(page);
 await page.reload();await expect(page.locator('#gateStatus')).toContainText('Archivo cifrado eliminado de IndexedDB');await expect(page.locator('#unlock')).toBeDisabled();await expect(page.locator('#form')).toBeHidden();expect(await page.evaluate(()=>$('parish').value)).toBe('');expect(await inventory(page)).toEqual(legacy);
 await inject(page,'@photo-revision','revision-ficticia-reintroducida');const divergent=await inventory(page);
 await page.reload();await expect(page.locator('#gateStatus')).toContainText('El acceso está detenido');await expect(page.locator('#unlock')).toBeDisabled();await expect(page.locator('#form')).toBeHidden();expect(await inventory(page)).toEqual(divergent);expect(canonical(divergent)).toBe(canonical(after));
 console.log('R022C7_TOMBSTONE_OK no legacy fallback or creation, divergent state denied without mutation');
});
