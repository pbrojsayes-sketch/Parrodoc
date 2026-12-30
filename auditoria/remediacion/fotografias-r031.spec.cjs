'use strict';
const {test,expect}=require('@playwright/test');
const path=require('node:path');
const url='http://127.0.0.1:8765/',password='R031 credencial exclusivamente ficticia 2026',legacyName='R031 LEGADO LOCAL FICTICIO',encryptedName='R031 INSTITUCIÓN CIFRADA FICTICIA';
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
  const rows=[{...Object.fromEntries(recordKeys.map(k=>[k,'R031 FICTICIO '+k])),id:'r031-fixture',sacrament:'baptism'}];
  localStorage.setItem(configId,JSON.stringify({parish:legacyName,logo:'',letterhead:true}));
  await persistRows(rows);
  const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;const ctx=canvas.getContext('2d');ctx.fillStyle='#42618c';ctx.fillRect(0,0,2,2);
  await photoWrite(rows[0].id,{items:[{id:'r031-photo',kind:photoKinds[0],data:canvas.toDataURL('image/png')}],removed:[]},null);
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
async function createRow(page,name='R031 BAUTISMO FICTICIO NUEVO'){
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

const fs=require('node:fs'),preventivePassword='R031 contraseña preventiva ficticia distinta';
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
const newPassword='R031 nueva credencial exclusivamente ficticia',jsonPassword='R031 respaldo JSON independiente ficticio';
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
const badPng='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=';
const safeMessage='Fotografía inválida o no compatible. Conserva el original.';
async function generated(page){
 return page.evaluate(()=>{const c=document.createElement('canvas');c.width=4;c.height=3;const ctx=c.getContext('2d');ctx.fillStyle='#25618c';ctx.fillRect(0,0,4,3);return ['png','jpeg','webp'].map(m=>c.toDataURL('image/'+m))});
}
function fileOf(raw,index=0){const [head,data]=raw.split(',');return {name:'ficticio-'+index+'.'+head.split('/')[1].split(';')[0],mimeType:head.slice(5).split(';')[0],buffer:Buffer.from(data,'base64')}}
async function upload(page,raws){
 await page.locator('#photoFiles').setInputFiles(raws.map(fileOf));await click(page,'photoAdd');await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
}
async function encoded(page,format,invalid=false){
 return page.evaluate(async({format,invalid,badPng,p})=>{
  const d=await rcAtomicBackupData(await rcAtomicBackupSnapshot());
  if(invalid)d.photos[0].items[0].data=badPng;
  const e=await rcAtomicEncodePortable(d,p,format,()=>{});
  return format==='json'?e:e.text();
 },{format,invalid,badPng,p:jsonPassword});
}
async function verifyFile(page,format,text,good){
 await nav(page,'settings');
 if(!await page.locator('#backupPanel').evaluate(el=>el.open))await page.locator('#backupPanel summary').click();
 await page.locator('#backupFile').setInputFiles({name:'ficticio.'+format,mimeType:'application/octet-stream',buffer:Buffer.from(text)});
 await fill(page,'restorePass',jsonPassword);await click(page,'backupVerify');await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 if(good){await expect(page.locator('#backupRestore')).toBeEnabled();await expect(page.locator('#backupStatus')).toContainText('Respaldo válido')}
 else{await expect(page.locator('#backupRestore')).toBeDisabled();await expect(page.locator('#backupStatus')).toContainText(safeMessage);expect(await page.evaluate(()=>verified)).toBeNull()}
}
test('R03.1 originales PNG JPEG WebP admitidos sin transformación y miniatura actual',async({page})=>{
 await cleanSeed(page);const row=await createRow(page),raws=await generated(page);
 expect(raws.map(x=>x.split(';')[0])).toEqual(['data:image/png','data:image/jpeg','data:image/webp']);
 await expect(page.locator('#photoStatus')).toContainText('0 fotografías');
 await upload(page,raws);await expect(page.locator('#photoList img')).toHaveCount(3);
 const result=await page.evaluate(async id=>{const d=await photoRead(id);return d.items.map(p=>p.data)},row.id);expect(result).toEqual(raws);
 const before=await inventory(page);
 const mini=await page.evaluate(id=>miniRead(id),row.id);expect(mini.items[0].data).toBe(raws[0]);expect(mini.count).toBe(3);expect(await inventory(page)).toEqual(before);
});
test('R03.1 lote rechazado íntegramente por CRC, tipo falso y bytes sobrantes; reintento válido',async({page})=>{
 await cleanSeed(page);const row=await createRow(page),[valid]=await generated(page);await expect(page.locator('#photoStatus')).toContainText('0 fotografías');
 const before=await inventory(page),extra='data:image/png;base64,'+Buffer.concat([fileOf(valid).buffer,Buffer.from([0])]).toString('base64');
 for(const invalid of [badPng,valid.replace('image/png','image/jpeg'),extra]){
  await upload(page,[valid,invalid]);await expect(page.locator('#photoStatus')).toContainText(safeMessage);
  expect(await inventory(page)).toEqual(before);await expect(page.locator('#photoList img')).toHaveCount(0);
 }
 await upload(page,[valid]);await expect(page.locator('#photoList img')).toHaveCount(1);expect(await page.evaluate(async id=>(await photoRead(id)).items[0].data,row.id)).toBe(valid);
});
test('R03.1 autenticación JSON y PDOC no basta: restauración de fotografía dañada inhabilitada',async({page})=>{
 await cleanSeed(page);const before=await inventory(page);
 for(const format of ['json','pdoc']){
  await verifyFile(page,format,await encoded(page,format,true),false);expect(await inventory(page)).toEqual(before);
  await verifyFile(page,format,await encoded(page,format,false),true);expect(await inventory(page)).toEqual(before);
 }
});
test('R03.1 recuperación tras eliminación rechaza ambos formatos dañados antes de confirmación',async({page})=>{
 await cleanSeed(page);
 const texts={json:await encoded(page,'json',true),pdoc:await encoded(page,'pdoc',true)},good=await encoded(page,'pdoc');
 const before=await inventory(page);await performDelete(page);const tomb=await deleted(page,before);
 for(const format of ['json','pdoc']){
  await reinitFill(page,{mode:'backup',file:{name:'ficticio.'+format,text:texts[format]},backup:jsonPassword});await reinitClick(page,{confirmations:0});
  await expect(page.locator('#atomicReinitStatus')).toContainText(safeMessage);expect(await inventory(page)).toEqual(tomb);
 }
 await reinitFill(page,{mode:'backup',file:{name:'ficticio.pdoc',text:good},backup:jsonPassword});await reinitClick(page);
 await expect(page.locator('#gateStatus')).toContainText('Nuevo archivo cifrado verificado');
});
test('R03.1 anomalía histórica autenticada no se muestra, se conserva cifrada y bloquea eliminación',async({page})=>{
 const source=await cleanSeed(page);
 await page.evaluate(async({id,badPng})=>{
  const old=await photoRead(id),pk=photoKey(photoSet(),id),iv=crypto.getRandomValues(new Uint8Array(12)),data={items:old.items.map(p=>({...p,data:badPng})),removed:old.removed};
  const ct=new Uint8Array(await m2EncryptJSON({name:'AES-GCM',iv,additionalData:enc.encode(pk)},vaultKey,data)),db=await photoDB();
  await new Promise((resolve,reject)=>{const tx=db.transaction('encrypted','readwrite');tx.objectStore('encrypted').put({iv:b64(iv),ct},pk);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)});
 },{id:source.rows[0].id,badPng});
 const before=await inventory(page),id=source.rows[0].id;
 const failed=await page.evaluate(async id=>{const result=[];for(const fn of [photoRead,miniRead])try{await fn(id);result.push('accepted')}catch(e){result.push(e.message)}return result},id);
 expect(failed).toEqual([safeMessage,safeMessage]);
 for(const [format,button] of [['json','backupCreate'],['pdoc','blockBackup']]){
  await nav(page,'settings');if(!await page.locator('#backupPanel').evaluate(el=>el.open))await page.locator('#backupPanel summary').click();
  await fill(page,'backupPass',jsonPassword);await fill(page,'backupRepeat',jsonPassword);
  const handle=d=>d.type()==='prompt'?d.accept(password):d.accept();page.on('dialog',handle);
  let text;try{const event=page.waitForEvent('download');await click(page,button);const dl=await event;text=fs.readFileSync(await dl.path(),'utf8');await expect.poll(()=>page.evaluate(()=>busy)).toBe(false)}finally{page.off('dialog',handle)}
  await expect(page.locator('#backupStatus')).toContainText('Copia cifrada de conservación');
  const read=await page.evaluate(async({text,format,p})=>format==='json'?readBackup(text,p):blockRead(new Blob([text]),p),{text,format,p:jsonPassword});
  expect(read.photos[0].items[0].data).toBe(badPng);expect(await inventory(page)).toEqual(before);
  await verifyFile(page,format,text,false);
 }
 await denied(page,{},safeMessage);expect(await inventory(page)).toEqual(before);
});
test('R03.1 cancelación durante decodificación no confirma ni repuebla el archivo',async({page})=>{
 await cleanSeed(page);await createRow(page);const [valid]=await generated(page);
 await expect(page.locator('#photoStatus')).toContainText('0 fotografías');const before=await inventory(page);
 await page.evaluate(()=>{const decode=Image.prototype.decode;window.r031Paused=false;Image.prototype.decode=async function(){await decode.call(this);window.r031Paused=true;await new Promise(resolve=>window.r031Release=resolve)}});
 await page.locator('#photoFiles').setInputFiles(fileOf(valid));await click(page,'photoAdd');
 await expect.poll(()=>page.evaluate(()=>window.r031Paused)).toBe(true);
 await page.evaluate(()=>{m2ManualLock();window.r031Release()});await locked(page);expect(await inventory(page)).toEqual(before);
});
