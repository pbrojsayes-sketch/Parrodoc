'use strict';
const {test,expect}=require('@playwright/test');
const path=require('node:path');
const url='http://127.0.0.1:8765/',password='R022CI credencial exclusivamente ficticia 2026',legacyName='R022CI LEGADO LOCAL FICTICIO',encryptedName='R022CI INSTITUCIÓN CIFRADA FICTICIA';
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
async function seed(page){
 await page.goto(url);await expect(page.locator('#unlock')).toBeEnabled();
 await page.locator('#secret').fill(password);await page.locator('#repeatSecret').fill(password);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();await expect(page.locator('#atomicDeletionPanel')).toBeHidden();
 const source=await page.evaluate(async legacyName=>{
  const rows=[{...Object.fromEntries(recordKeys.map(k=>[k,'R022CI FICTICIO '+k])),id:'r022ci-fixture',sacrament:'baptism'}];
  localStorage.setItem(configId,JSON.stringify({parish:legacyName,logo:'',letterhead:true}));
  await persistRows(rows);
  const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;const ctx=canvas.getContext('2d');ctx.fillStyle='#42618c';ctx.fillRect(0,0,2,2);
  await photoWrite(rows[0].id,{items:[{id:'r022ci-photo',kind:photoKinds[0],data:canvas.toDataURL('image/png')}],removed:[]},null);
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
const canonical=inv=>Object.fromEntries(inv.entries)['@vault-v2'];
const value=(inv,key)=>Object.fromEntries(inv.entries)[key];
const nav=(page,view)=>page.locator('#nav button[data-view="'+view+'"]').click();
const click=(page,id)=>page.locator('#'+id).click();
const fill=(page,id,v)=>page.locator('#'+id).fill(v);
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=','base64');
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
async function createRow(page,name='R022CI BAUTISMO FICTICIO NUEVO'){
 await nav(page,'sac');await click(page,'archiveNew');
 for(const [k,v] of Object.entries({person:name,volume:'VII',folio:'023',record:'0042',act:'Partida ficticia',date:'2026-01-01'}))await fill(page,k,v);
 await click(page,'archiveSave');await expect.poll(()=>page.evaluate(()=>({busy,count:vaultRows.length}))).toEqual({busy:false,count:2});
 return page.evaluate(()=>vaultRows[1]);
}
async function digest(page,raw){return page.evaluate(async raw=>b64(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(raw)))),raw)}
async function configChange(page,name,secret=password){
 await nav(page,'settings');await fill(page,'parish',name);
 page.once('dialog',d=>d.type()==='prompt'?d.accept(secret):d.accept());await click(page,'saveInstitution');await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
}

const fs=require('node:fs'),preventivePassword='R022CI contraseña preventiva ficticia distinta';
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
async function performDelete(page,{final=true,secret=password}={}){
 await deleteFill(page,{atomicDeleteCurrent:secret});const seen=[],handler=async d=>{const m=d.message();seen.push(m);if(d.type()==='confirm'&&(!m.includes('Comprueba que guardaste')||final))await d.accept();else await d.dismiss()};
 page.on('dialog',handler);
 try{
  const event=page.waitForEvent('download');await click(page,'atomicDeleteCommit');const dl=await event;
  await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);expect(seen.some(m=>m.includes('Comprueba que guardaste'))).toBe(true);
  expect(dl.suggestedFilename()).toMatch(/\.pdoc$/);await secretsCleared(page);
  return fs.readFileSync(await dl.path(),'utf8');
 }finally{page.off('dialog',handler)}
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
const newPassword='R022CI nueva credencial exclusivamente ficticia',jsonPassword='R022CI respaldo JSON independiente ficticio';
const reinitFields=['atomicReinitNew','atomicReinitRepeat','atomicReinitBackupSecret','atomicReinitFile'];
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

const rotatedPassword="R022CI nueva clave rotada exclusivamente ficticia",rotationPreventive="R022CI preventivo rotación independiente ficticio";
const rotateFields=["atomicRotateCurrent","atomicRotateNew","atomicRotateRepeat","atomicRotateBackup","atomicRotateBackupRepeat"];
async function rotateFill(page,override={}){
 await nav(page,'settings');await expect(page.locator('#atomicRotationPanel')).toBeVisible();
 if(!await page.locator('#atomicRotationPanel').evaluate(el=>el.open))await page.locator('#atomicRotationPanel summary').click();
 const secrets={atomicRotateCurrent:password,atomicRotateNew:rotatedPassword,atomicRotateRepeat:rotatedPassword,atomicRotateBackup:rotationPreventive,atomicRotateBackupRepeat:rotationPreventive,...override};
 for(const id of rotateFields)await fill(page,id,secrets[id]);
}
async function rotateSecretsCleared(page){for(const id of rotateFields)await expect(page.locator('#'+id)).toHaveValue('')}
async function rotate(page,{final=true}={}){
 await rotateFill(page);const seen=[],handler=async d=>{const m=d.message();seen.push(m);if(d.type()==='confirm'&&(!m.includes('Comprueba que guardaste')||final))await d.accept();else await d.dismiss()};
 page.on('dialog',handler);
 try{
  const event=page.waitForEvent('download');await click(page,'atomicRotateCommit');const dl=await event;
  await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);expect(seen.some(m=>m.includes('Comprueba que guardaste'))).toBe(true);
  expect(dl.suggestedFilename()).toMatch(/\.pdoc$/);await rotateSecretsCleared(page);
  return fs.readFileSync(await dl.path(),'utf8');
 }finally{page.off('dialog',handler)}
}

const restorePreventive="R022CI preventivo restauración independiente ficticio";
async function verify(page,format,text,p=jsonPassword,good=true){
 await nav(page,'settings');await page.locator('#backupFile').setInputFiles({name:'ficticio.'+format,mimeType:'application/octet-stream',buffer:Buffer.from(text)});
 await fill(page,'restorePass',p);await click(page,'backupVerify');await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 if(good){await expect(page.locator('#backupRestore')).toBeEnabled();await expect(page.locator('#backupStatus')).toContainText('Respaldo válido')}
 else{await expect(page.locator('#backupRestore')).toBeDisabled();expect(await page.evaluate(()=>verified)).toBeNull()}
}
async function downloadText(download){return fs.readFileSync(await download.path(),'utf8')}
async function restore(page,{secret=password,confirmFinal=true,download=true}={}){
 const seen=[];
 const handler=async d=>{
  const m=d.message();seen.push(m);
  if(d.type()==='prompt'){
   if(m.includes('Confirma la contraseña de acceso'))await d.accept(secret);
   else if(m.includes('Crea una contraseña')||m.includes('Repite la contraseña preventiva'))await d.accept(restorePreventive);
   else await d.dismiss();
  }else if(d.type()==='confirm'){
   if(m.includes('Comprueba que guardaste')){if(confirmFinal)await d.accept();else await d.dismiss()}
   else await d.accept();
  }else await d.dismiss();
 };
 page.on('dialog',handler);
 const event=download?page.waitForEvent('download'):null;
 try{
  await click(page,'backupRestore');
  const d=event?await event:null;
  await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
  expect(seen.some(m=>m.includes('Se reemplazarán'))).toBe(true);
  expect(seen.some(m=>m.includes('Confirma la contraseña de acceso'))).toBe(true);
  if(download){expect(seen.some(m=>m.includes('Comprueba que guardaste'))).toBe(true);expect(d.suggestedFilename()).toMatch(/\.pdoc$/);return await downloadText(d)}
 }finally{page.off('dialog',handler)}
}
async function readPortable(page,text,format,secret){
 return page.evaluate(async({text,format,secret})=>{
  const d=rcAtomicPortableData(format==='json'?await readBackup(text,secret):await blockRead(new Blob([text]),secret));
  return {rows:d.rows,config:d.config,photos:d.photos}
 },{text,format,secret});
}
async function actualBackup(page,format,secret,backupSecret){
 await nav(page,'settings');await expect(page.locator('#backupPanel')).toBeVisible();
 if(!await page.locator('#backupPanel').evaluate(el=>el.open))await page.locator('#backupPanel summary').click();
 await fill(page,'backupPass',backupSecret);await fill(page,'backupRepeat',backupSecret);
 page.once('dialog',d=>d.accept(secret));const event=page.waitForEvent('download');
 await click(page,format==='json'?'backupCreate':'blockBackup');const dl=await event;
 expect(dl.suggestedFilename()).toMatch(new RegExp('\\.'+format+'$'));await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 return fs.readFileSync(await dl.path(),'utf8');
}
async function transition(page,before,secret,operation='update'){
 const after=await inventory(page),raw=canonical(after),h=JSON.parse(raw);
 expect(raw).not.toBe(canonical(before));expect(after.local).toEqual(before.local);
 const data=await page.evaluate(async({raw,secret})=>rcAtomicDecode(raw,await derive(secret,bytes(JSON.parse(raw).salt)),()=>true),{raw,secret});
 expect(data.receipt).toEqual({revision:h.revision,previousDigest:await digest(page,canonical(before)),photoRevision:value(after,'@photo-revision'),operation});
 expect(value(after,'@restore-config')).toBeUndefined();
 return {after,header:h,data};
}
async function offline(page){
 await expect.poll(()=>page.evaluate(()=>navigator.onLine)).toBe(false);
 await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
}
test('R02.2 cierre integrado: ciclo completo en un mismo archivo cifrado sin conexión, preservación, rotación, restauración, eliminación y recuperación',async({page,context})=>{
 // New comprehensive scenario only; prior test timeouts and assertions are untouched.
 test.setTimeout(120000);
 // seed() installs an already-atomic, entirely synthetic fixture through the reviewed adapter.
 // cleanSeed() removes only the synthetic local institutional fixture, not actual user residue.
 await cleanSeed(page);await page.evaluate(()=>navigator.serviceWorker.ready);
 await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await page.evaluate(()=>lockVault());await locked(page);
 await context.setOffline(true);
 try{
  await page.reload();await page.bringToFront();await offline(page);await expect(page.locator('#unlock')).toBeEnabled();
  await enter(page);await editor(page);
  const cleanLocal=(await inventory(page)).local;
  await changedSource(page);
  const original=await activeData(page),atBackup=await inventory(page);
  expect(original.rows).toHaveLength(2);expect(original.photos).toHaveLength(2);
  const json=await actualBackup(page,'json',password,jsonPassword),pdoc=await actualBackup(page,'pdoc',password,preventivePassword);
  expect(await readPortable(page,json,'json',jsonPassword)).toEqual(original);
  expect(await readPortable(page,pdoc,'pdoc',preventivePassword)).toEqual(original);
  expect(await inventory(page)).toEqual(atBackup);expect(atBackup.local).toEqual(cleanLocal);
  console.log('R022CI_BACKUPS_OK same offline archive, two real downloads, byte-exact inventory unchanged');

  await configChange(page,'R022CI INSTITUCIÓN FICTICIA TRANSITORIA');
  const changed=await activeData(page),atRotate=await inventory(page);
  expect(changed.config.parish).not.toBe(original.config.parish);expect(changed.rows).toEqual(original.rows);expect(changed.photos).toEqual(original.photos);
  const checkedChange=await transition(page,atBackup,password);
  expect(checkedChange.after).toEqual(atRotate);
  const preventRotate=await rotate(page);await locked(page);
  expect(await readPortable(page,preventRotate,'pdoc',rotationPreventive)).toEqual(changed);
  const rotated=await transition(page,atRotate,rotatedPassword);
  expect(rotated.header.salt).not.toBe(checkedChange.header.salt);expect(rotated.header.photoSet).not.toBe(checkedChange.header.photoSet);
  await attempt(page,password);await closed(page);await enter(page,rotatedPassword);await editor(page);expect(await activeData(page)).toEqual(changed);
  console.log('R022CI_ROTATION_OK current file intact, old master denied, new master accepted, authenticated receipt');

  await nav(page,'settings');
  if(!await page.locator('#backupPanel').evaluate(el=>el.open))await page.locator('#backupPanel summary').click();
  await verify(page,'json',json,jsonPassword);const atRestore=await inventory(page);
  const preventRestore=await restore(page,{secret:rotatedPassword});await locked(page);
  expect(await readPortable(page,preventRestore,'pdoc',restorePreventive)).toEqual(changed);
  const restored=await transition(page,atRestore,rotatedPassword);
  expect(restored.header.salt).toBe(rotated.header.salt);expect(restored.header.photoSet).not.toBe(rotated.header.photoSet);
  await enter(page,rotatedPassword);await editor(page);expect(await activeData(page)).toEqual(original);
  console.log('R022CI_RESTORE_OK prior JSON, preventive exact, linked commit and new photo set, same master');

  const atDelete=await inventory(page);const preventDelete=await performDelete(page,{secret:rotatedPassword});
  expect(await readPortable(page,preventDelete,'pdoc',preventivePassword)).toEqual(original);
  const tomb=await deleted(page,atDelete);
  await page.reload();await page.bringToFront();await offline(page);await expect(page.locator('#atomicReinitPanel')).toBeVisible();
  expect(await inventory(page)).toEqual(tomb);
  await reinitFill(page,{mode:'backup',file:{name:'copia-ficticia.pdoc',text:pdoc},backup:preventivePassword,secret:newPassword});
  await reinitClick(page);await locked(page);
  const reopened=await transition(page,tomb,newPassword,'bootstrap');
  expect(reopened.header.salt).not.toBe(restored.header.salt);expect(reopened.header.photoSet).not.toBe(restored.header.photoSet);
  expect(reopened.after.entries.map(([k])=>k).sort()).toEqual(['@vault-v2','@photo-revision',...original.photos.map(p=>reopened.header.photoSet+'|'+p.recordId)].sort());
  expect(reopened.after.local).toEqual(cleanLocal);
  await page.reload();await page.bringToFront();await offline(page);await expect(page.locator('#unlock')).toBeEnabled();
  await attempt(page,rotatedPassword);await closed(page);await enter(page,newPassword);await editor(page);
  expect(await activeData(page)).toEqual(original);expect(await inventory(page)).toEqual(reopened.after);
  await page.evaluate(()=>lockVault());await locked(page);expect(await inventory(page)).toEqual(reopened.after);
  console.log('R022CI_LIFECYCLE_OK offline reload after deletion and recovery, PDOC exact, old credential denied, latest authentic receipt, no local or residual changes, final lock');
 }finally{await context.setOffline(false)}
});
