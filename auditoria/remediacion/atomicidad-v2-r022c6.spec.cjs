'use strict';
const {test,expect}=require('@playwright/test');
const path=require('node:path');
const url='http://127.0.0.1:8765/',password='R022C6 credencial exclusivamente ficticia 2026',legacyName='R022C6 LEGADO LOCAL FICTICIO',encryptedName='R022C6 INSTITUCIÓN CIFRADA FICTICIA';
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
 await page.locator('#secret').fill(password);await page.locator('#repeatSecret').fill(password);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();await expect(page.locator('#atomicRotationPanel')).toBeHidden();
 const source=await page.evaluate(async legacyName=>{
  const rows=[{...Object.fromEntries(recordKeys.map(k=>[k,'R022C6 FICTICIO '+k])),id:'r022c6-fixture',sacrament:'baptism'}];
  localStorage.setItem(configId,JSON.stringify({parish:legacyName,logo:'',letterhead:true}));
  await persistRows(rows);
  const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;const ctx=canvas.getContext('2d');ctx.fillStyle='#42618c';ctx.fillRect(0,0,2,2);
  await photoWrite(rows[0].id,{items:[{id:'r022c6-photo',kind:photoKinds[0],data:canvas.toDataURL('image/png')}],removed:[]},null);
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
async function createRow(page,name='R022C6 BAUTISMO FICTICIO NUEVO'){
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

const fs=require('node:fs'),newPassword='R022C6 clave nueva exclusivamente ficticia',preventivePassword='R022C6 clave preventiva distinta ficticia';
const fields=['atomicRotateCurrent','atomicRotateNew','atomicRotateRepeat','atomicRotateBackup','atomicRotateBackupRepeat'];
async function activeData(page){
 return page.evaluate(async()=>{const s=await rcAtomicBackupSnapshot(),d=await rcAtomicBackupData(s);return {rows:d.rows,config:d.config,photos:d.photos,configRaw:s.configRaw}});
}
async function readPreventive(page,text){
 return page.evaluate(async({text,preventivePassword})=>{const d=await blockRead(new Blob([text]),preventivePassword);return {rows:d.rows,config:d.config,photos:d.photos}},{text,preventivePassword});
}
const portableData=({rows,config,photos})=>({rows,config,photos});
async function rotateFill(page,override={}){
 await nav(page,'settings');await expect(page.locator('#atomicRotationPanel')).toBeVisible();
 if(!await page.locator('#atomicRotationPanel').evaluate(el=>el.open))await page.locator('#atomicRotationPanel summary').click();
 const secrets={atomicRotateCurrent:password,atomicRotateNew:newPassword,atomicRotateRepeat:newPassword,atomicRotateBackup:preventivePassword,atomicRotateBackupRepeat:preventivePassword,...override};
 for(const id of fields)await fill(page,id,secrets[id]);
}
async function secretsCleared(page){for(const id of fields)await expect(page.locator('#'+id)).toHaveValue('')}
async function rotate(page,{final=true}={}){
 await rotateFill(page);const seen=[],handler=async d=>{const m=d.message();seen.push(m);if(d.type()==='confirm'&&(!m.includes('Comprueba que guardaste')||final))await d.accept();else await d.dismiss()};
 page.on('dialog',handler);
 try{
  const event=page.waitForEvent('download');await click(page,'atomicRotateCommit');const dl=await event;
  await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);expect(seen.some(m=>m.includes('Comprueba que guardaste'))).toBe(true);
  expect(dl.suggestedFilename()).toMatch(/\.pdoc$/);await secretsCleared(page);
  return fs.readFileSync(await dl.path(),'utf8');
 }finally{page.off('dialog',handler)}
}
async function denied(page,override,msg){
 await rotateFill(page,override);let dialogs=0,downloads=0;const handle=async d=>{dialogs++;await d.dismiss()},dl=()=>downloads++;page.on('dialog',handle);page.on('download',dl);
 try{
  await click(page,'atomicRotateCommit');await expect(page.locator('#atomicRotateStatus')).toContainText(msg);await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
  expect(dialogs).toBe(0);expect(downloads).toBe(0);await secretsCleared(page);
 }finally{page.off('dialog',handle);page.off('download',dl)}
}
async function changedSource(page){
 const row=await createRow(page);
 await page.locator('#photoFiles').setInputFiles({name:'ficticio.png',mimeType:'image/png',buffer:png});await click(page,'photoAdd');await expect(page.locator('#photoList img')).toHaveCount(1);await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 const auth=d=>d.type()==='prompt'?d.accept('Retiro ficticio'):d.accept();page.on('dialog',auth);
 try{await page.locator('#photoList').getByRole('button',{name:'Retirar'}).click();await expect(page.locator('#photoList img')).toHaveCount(0);await expect.poll(()=>page.evaluate(()=>busy)).toBe(false)}finally{page.off('dialog',auth)}
 await configChange(page,'INSTITUCIÓN FICTICIA MODIFICADA');
 return row;
}
async function assertNew(page,before,expected,oldKeys){
 await locked(page);await expect(page.locator('#atomicRotationPanel')).toBeHidden();
 const after=await inventory(page),oldRaw=canonical(before),newRaw=canonical(after),oldHeader=JSON.parse(oldRaw),newHeader=JSON.parse(newRaw);
 expect(newHeader.salt).not.toBe(oldHeader.salt);expect(newHeader.iv).not.toBe(oldHeader.iv);expect(newHeader.photoSet).not.toBe(oldHeader.photoSet);
 const data=await page.evaluate(async({oldRaw,newRaw,password,newPassword,keys})=>{
  const oldKey=await derive(password,bytes(JSON.parse(oldRaw).salt)),newKey=await derive(newPassword,bytes(JSON.parse(newRaw).salt));
  const fail=async fn=>{try{await fn();return false}catch{return true}};
  const oldDenied=await fail(()=>rcAtomicDecode(newRaw,oldKey,()=>true));
  const newDeniedOld=await fail(()=>rcAtomicDecode(oldRaw,newKey,()=>true));
  const newWithOldSalt=await fail(async()=>rcAtomicDecode(newRaw,await derive(password,bytes(JSON.parse(newRaw).salt)),()=>true));
  const photos=[];const db=await photoDB();
  for(const pk of keys){
   const stored=await new Promise((resolve,reject)=>{const q=db.transaction('encrypted').objectStore('encrypted').get(pk);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
   if(!stored)throw Error('Missing rotated image');
   const a={name:'AES-GCM',iv:bytes(stored.iv),additionalData:enc.encode(pk)},ct=typeof stored.ct==='string'?bytes(stored.ct):stored.ct;
   photos.push({oldDenied:await fail(()=>m2DecryptJSON(a,oldKey,ct)),data:await m2DecryptJSON(a,newKey,ct)});
  }
  return {oldDenied,newDeniedOld,newWithOldSalt,decoded:await rcAtomicDecode(newRaw,newKey,()=>true),photos};
 },{oldRaw,newRaw,password,newPassword,keys:expected.photos.map(x=>newHeader.photoSet+'|'+x.recordId)});
 expect(data.oldDenied&&data.newDeniedOld&&data.newWithOldSalt).toBe(true);expect(data.decoded.rows).toEqual(expected.rows);expect(data.decoded.configRaw).toBe(expected.configRaw);
 expect(data.decoded.receipt.previousDigest).toBe(await digest(page,oldRaw));expect(data.decoded.receipt.photoRevision).toBe(value(after,'@photo-revision'));expect(data.decoded.receipt.photoRevision).not.toBe(value(before,'@photo-revision'));
 for(let i=0;i<data.photos.length;i++){expect(data.photos[i].oldDenied).toBe(true);expect(data.photos[i].data).toEqual({items:expected.photos[i].items,removed:expected.photos[i].removed})}
 for(const k of oldKeys)expect(value(after,k)).toBeUndefined();
 onlyKeys(before,after,['@vault-v2','@photo-revision',...oldKeys,...expected.photos.map(x=>newHeader.photoSet+'|'+x.recordId)]);
 expect(value(after,'@restore-config')).toBeUndefined();
 await attempt(page,password);await closed(page);
 await expect.poll(()=>page.evaluate(()=>Date.now()>=waitUntil)).toBe(true);
 await enter(page,newPassword);await editor(page);expect(await activeData(page)).toEqual(expected);
 return after;
}
test('R02.2c6 rotación UI real: clave y salt nuevos, configuración exacta, imagen e historial de retiro, preventivo, reapertura',async({page})=>{
 const source=await seed(page);await enter(page);await editor(page);const added=await changedSource(page);
 const oldSet=JSON.parse(canonical(await inventory(page))).photoSet,second=oldSet+'|'+added.id;
 await inject(page,'thumb:'+source.photoKey,{fixture:'derived cache'});await inject(page,'fixture-unrelated-metadata',{untouched:true});
 const expected=await activeData(page),before=await inventory(page);
 expect(expected.photos).toHaveLength(2);expect(expected.photos[0].items).toHaveLength(1);expect(expected.photos[1].removed).toHaveLength(1);
 const preventive=await rotate(page);await locked(page);expect(await readPreventive(page,preventive)).toEqual(portableData(expected));expect(preventive).not.toContain(expected.config.parish);
 await assertNew(page,before,expected,[source.photoKey,second,'thumb:'+source.photoKey,'thumb:'+second]);
 console.log('R022C6_ROTATE_OK actual masked UI, verified PDOC, exact rows/config/photos/retire history, old credential and ciphertext denied, independent new auth, no local changes');
});
test('R02.2c6 deniega clave actual incorrecta, reutilización y confirmación discordante sin descarga ni mutación',async({page})=>{
 await seed(page);await enter(page);const before=await inventory(page);
 await denied(page,{atomicRotateCurrent:'ficticia incorrecta'},'Contraseña incorrecta');
 await denied(page,{atomicRotateNew:password,atomicRotateRepeat:password},'La nueva contraseña debe ser diferente.');
 await denied(page,{atomicRotateRepeat:'distinta ficticia'},'Usa entre 12 y 128 caracteres');
 await denied(page,{atomicRotateBackup:newPassword,atomicRotateBackupRepeat:newPassword},'El respaldo preventivo requiere una contraseña distinta');
 await denied(page,{atomicRotateBackup:password,atomicRotateBackupRepeat:password},'El respaldo preventivo requiere una contraseña distinta');
 expect(await inventory(page)).toEqual(before);await editor(page);
 await page.evaluate(()=>lockVault());await locked(page);await enter(page);await editor(page);expect(await inventory(page)).toEqual(before);
 console.log('R022C6_CREDENTIAL_DENIAL_OK wrong current, repeated master, wrong confirmation, independent backup password, exact bytes');
});
test('R02.2c6 cancelación final tras respaldo preventivo conserva credencial y almacenamiento',async({page})=>{
 await seed(page);await enter(page);const expected=await activeData(page),before=await inventory(page);
 const preventive=await rotate(page,{final:false});await expect(page.locator('#atomicRotateStatus')).toContainText('Cambio cancelado');expect(await readPreventive(page,preventive)).toEqual(portableData(expected));expect(await inventory(page)).toEqual(before);
 await page.evaluate(()=>lockVault());await locked(page);await enter(page);await editor(page);
 console.log('R022C6_CANCEL_OK verified download, no rotation before final confirmation');
});
test('R02.2c6 rechaza residuo documental legado y fotografía huérfana sin borrar nada',async({page})=>{
 await seed(page);await enter(page);const pristine=await inventory(page);
 await page.evaluate(()=>localStorage.setItem(archiveKey,'residuo exclusivamente ficticio'));const legacy=await inventory(page);
 await denied(page,{},'Hay residuos del archivo anterior');expect(await inventory(page)).toEqual(legacy);
 await page.evaluate(()=>localStorage.removeItem(archiveKey));expect(await inventory(page)).toEqual(pristine);
 await inject(page,'other-test-set|orphan',{fixture:'residuo cifrado ficticio'});const orphan=await inventory(page);
 await denied(page,{},'Hay fotografías residuales');expect(await inventory(page)).toEqual(orphan);
 await inject(page,'other-test-set|orphan',null,true);expect(await inventory(page)).toEqual(pristine);
 console.log('R022C6_RESIDUE_DENIAL_OK legacy and orphan photo explicitly blocked, no cleanup or mutation');
});
test('R02.2c6 rechaza fotografía no autenticable antes de descarga o recifrado',async({page})=>{
 const source=await seed(page);await enter(page);const original=await inventory(page),stored=value(original,source.photoKey);
 await inject(page,source.photoKey,{...stored,iv:'INVALID'});const damaged=await inventory(page);
 await denied(page,{},'No se pudo completar');expect(await inventory(page)).toEqual(damaged);
 await inject(page,source.photoKey,stored);expect(await inventory(page)).toEqual(original);
 console.log('R022C6_BAD_PHOTO_OK invalid active AEAD denied before preventive, bytes exact');
});
test('R02.2c6 conflicto fotográfico durante preparación: el CAS no sobrescribe la escritura externa',async({page})=>{
 const source=await seed(page);await enter(page);const before=await inventory(page),stored=value(before,source.photoKey),changed={...stored,iv:'ficticio-divergente'};
 await page.evaluate(({pk,changed})=>{
  const original=m2EncryptJSON;window.r022c6Conflict=0;
  m2EncryptJSON=async function(a,k,data,guard){const ct=await original(a,k,data,guard);if(k!==vaultKey&&new TextDecoder().decode(a.additionalData).includes(rcAtomicPurpose)&&!window.r022c6Conflict){
   const db=await photoDB();await new Promise((resolve,reject)=>{const tx=db.transaction('encrypted','readwrite');tx.objectStore('encrypted').put(changed,pk);tx.oncomplete=resolve;tx.onabort=reject;tx.onerror=reject});window.r022c6Conflict++;
  }return ct};
 },{pk:source.photoKey,changed});
 await rotate(page);await locked(page);expect(await page.evaluate(()=>window.r022c6Conflict)).toBe(1);
 const after=await inventory(page);onlyKeys(before,after,[source.photoKey]);expect(value(after,source.photoKey)).toEqual(changed);
 await inject(page,source.photoKey,stored);expect(await inventory(page)).toEqual(before);await page.reload();await enter(page);await editor(page);
 console.log('R022C6_CAS_OK competing photo update survives, canonical and revision unchanged, prior credential still opens');
});
test('R02.2c6 aborto real tras add fotográfico y reintento completo conserva todos los bytes anteriores',async({page})=>{
 const source=await seed(page);await enter(page);const before=await inventory(page),expected=await activeData(page);
 await page.evaluate(()=>{
  const original=IDBObjectStore.prototype.add;window.r022c6Adds=0;
  IDBObjectStore.prototype.add=function(v,k){const q=original.call(this,v,k);if(typeof k==='string'&&k.includes('|'))q.addEventListener('success',()=>{window.r022c6Adds++;lockVault()},{once:true});return q};
  window.r022c6Unhook=()=>{IDBObjectStore.prototype.add=original};
 });
 await rotate(page);await locked(page);expect(await page.evaluate(()=>window.r022c6Adds)).toBe(1);expect(await inventory(page)).toEqual(before);
 await page.evaluate(()=>window.r022c6Unhook());await enter(page);await editor(page);await rotate(page);await assertNew(page,before,expected,[source.photoKey,'thumb:'+source.photoKey]);
 console.log('R022C6_ABORT_RETRY_OK actual add success then lock, rollback exact, old key reopens and successful complete retry');
});
