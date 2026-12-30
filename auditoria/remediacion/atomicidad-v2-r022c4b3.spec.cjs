'use strict';
const {test,expect}=require('@playwright/test');
const path=require('node:path');
const url='http://127.0.0.1:8765/',password='R022C4B3 credencial exclusivamente ficticia 2026',legacyName='R022C4B3 LEGADO LOCAL FICTICIO',encryptedName='R022C4B3 INSTITUCIÓN CIFRADA FICTICIA';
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
 await page.locator('#secret').fill(password);await page.locator('#repeatSecret').fill(password);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const source=await page.evaluate(async legacyName=>{
  const rows=[{...Object.fromEntries(recordKeys.map(k=>[k,'R022C4B3 FICTICIO '+k])),id:'r022c4b3-fixture',sacrament:'baptism'}];
  localStorage.setItem(configId,JSON.stringify({parish:legacyName,logo:'',letterhead:true}));
  await persistRows(rows);
  const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;const ctx=canvas.getContext('2d');ctx.fillStyle='#42618c';ctx.fillRect(0,0,2,2);
  await photoWrite(rows[0].id,{items:[{id:'r022c4b3-photo',kind:photoKinds[0],data:canvas.toDataURL('image/png')}],removed:[]},null);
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
 await attempt(page);await expect(page.locator('#atomicInspection')).toBeVisible();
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
async function createRow(page,name='R022C4B3 BAUTISMO FICTICIO NUEVO'){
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

test('R02.2c4b3 editor real: segunda autenticación, autoridad cifrada, revocación y rutas críticas restringidas',async({page})=>{
 await seed(page);const before=await inventory(page);
 await enter(page,'contraseña ficticia incorrecta');await locked(page);expect(await inventory(page)).toEqual(before);
 await enter(page);await editor(page);
 await nav(page,'settings');await expect(page.locator('#parish')).toHaveValue(encryptedName);await expect(page.locator('#place')).toHaveValue('Lugar ficticio');
 await expect(page.locator('#backupPanel')).toBeVisible();await expect(page.locator('#storagePanel')).toBeHidden();await expect(page.locator('#m2SecurityPanel')).toBeHidden();
 const denied=await page.evaluate(async()=>{
  const fail=async fn=>{try{await fn();return false}catch{return true}};
  const result=[await fail(()=>rcSnapshot()),await fail(()=>storageAuth('backup',{})),await fail(()=>storagePut(vaultRaw,vaultRaw)),await fail(()=>persistRows(vaultRows.slice(0,0),'create')),await fail(()=>persistRows(vaultRows,'issue')),await fail(()=>photoWrite(vaultRows[0].id,{items:[],removed:[]},null,'foreign'))];
  return result;
 });
 expect(denied).toEqual([true,true,true,true,true,true]);expect(await inventory(page)).toEqual(before);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;});
 await locked(page);expect(await inventory(page)).toEqual(before);
 console.log('R022C4B3_EDITOR_OK authenticated authority, no legacy fallback, legacy critical writes denied, visibility revocation');
});

test('R02.2c4b3 editor real: configuración institucional completa, logo, membrete y reautenticación',async({page})=>{
 await seed(page);await enter(page);await editor(page);const before=await inventory(page);
 await configChange(page,'NOMBRE FICTICIO NUEVO','wrong');expect(await inventory(page)).toEqual(before);
 await expect(page.locator('#form')).toBeVisible();
 await fill(page,'place','LUGAR FICTICIO NUEVO');await fill(page,'priest','PÁRROCO FICTICIO NUEVO');await fill(page,'diocese','DIÓCESIS FICTICIA');await fill(page,'contact','CONTACTO FICTICIO');await fill(page,'locality','LOCALIDAD FICTICIA NUEVA');await page.locator('#letterhead').check();
 await page.locator('#logoFile').setInputFiles({name:'ficticio.png',mimeType:'image/png',buffer:png});await expect(page.locator('#logoPreview')).toBeVisible();
 page.once('dialog',d=>d.type()==='prompt'?d.accept(password):d.accept());await click(page,'saveInstitution');await expect(page.locator('#configStatus')).toContainText('cifrada guardada y verificada');
 const after=await inventory(page),data=await decoded(page,canonical(after)),cfg=JSON.parse(data.configRaw);
 onlyKeys(before,after,['@vault-v2']);expect(data.rows).toEqual((await decoded(page,canonical(before))).rows);
 expect(cfg).toMatchObject({parish:'NOMBRE FICTICIO NUEVO',place:'LUGAR FICTICIO NUEVO',priest:'PÁRROCO FICTICIO NUEVO',diocese:'DIÓCESIS FICTICIA',contact:'CONTACTO FICTICIO',locality:'LOCALIDAD FICTICIA NUEVA',letterhead:true});
 expect(cfg.logo).toMatch(/^data:image\/png;base64,/);expect(data.receipt.previousDigest).toBe(await digest(page,canonical(before)));
 await page.evaluate(()=>lockVault());await locked(page);await enter(page);await editor(page);await nav(page,'settings');await expect(page.locator('#parish')).toHaveValue(cfg.parish);await expect(page.locator('#logoPreview')).toHaveAttribute('src',cfg.logo);expect(await inventory(page)).toEqual(after);
 console.log('R022C4B3_CONFIG_OK six institution fields, logo and letterhead encrypted, wrong credential denied, exact rows/photos/local storage');
});

test('R02.2c4b3 editor real: alta y corrección sacramental con historial, sin modificar fotografías',async({page})=>{
 const source=await seed(page);await enter(page);await editor(page);
 const before=await inventory(page),row=await createRow(page),created=await inventory(page);
 onlyKeys(before,created,['@vault-v2']);expect((await decoded(page,canonical(created))).rows).toEqual([...source.rows,row]);
 await nav(page,'archive');await fill(page,'archiveQuery',row.person);await page.locator('#archiveList').getByRole('button',{name:'Corregir',exact:true}).click();
 await fill(page,'person',row.person+' CORREGIDO');await fill(page,'revReason','Motivo ficticio de corrección');await click(page,'archiveSave');await expect(page.locator('#revDialog')).toBeVisible();
 await fill(page,'revPassword','incorrecta');await click(page,'revConfirm');await expect(page.locator('#revMessage')).toContainText('Contraseña incorrecta');expect(await inventory(page)).toEqual(created);
 await fill(page,'revPassword',password);await click(page,'revConfirm');await expect.poll(()=>page.evaluate(()=>({busy,person:vaultRows[1]?.person}))).toEqual({busy:false,person:row.person+' CORREGIDO'});
 const after=await inventory(page),data=await decoded(page,canonical(after));onlyKeys(created,after,['@vault-v2']);
 expect(data.rows[0]).toEqual(source.rows[0]);expect(data.rows[1].revisions).toHaveLength(1);expect(data.rows[1].revisions[0].before).toEqual(row);expect(data.receipt.previousDigest).toBe(await digest(page,canonical(created)));expect(data.configRaw).toBe(source.configRaw);
 await page.reload();await expect(page.locator('#unlock')).toBeEnabled();await enter(page);await editor(page);await nav(page,'archive');await expect(page.locator('#archiveList')).toContainText('CORREGIDO');
 console.log('R022C4B3_ROWS_OK actual form creation and reauthenticated correction with exact before/history, unchanged original photo/config');
});

test('R02.2c4b3 editor real: alta y retiro fotográfico vinculado, recibo y nuevos bytes en una transacción',async({page})=>{
 const source=await seed(page);await enter(page);await editor(page);const row=await createRow(page);
 const before=await inventory(page),pk=await page.evaluate(id=>photoKey(photoSet(),id),row.id);
 await page.locator('#photoFiles').setInputFiles({name:'ficticio.png',mimeType:'image/png',buffer:png});await click(page,'photoAdd');await expect(page.locator('#photoList img')).toHaveCount(1);await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 const added=await inventory(page),a=await decoded(page,canonical(added));onlyKeys(before,added,['@vault-v2','@photo-revision',pk,'thumb:'+pk]);
 expect(value(added,source.photoKey)).toEqual(value(before,source.photoKey));expect(a.receipt.photoRevision).toBe(value(added,'@photo-revision'));expect(a.receipt.photoRevision).not.toBe(value(before,'@photo-revision'));expect(a.receipt.previousDigest).toBe(await digest(page,canonical(before)));expect(a.rows).toEqual((await decoded(page,canonical(before))).rows);
 const d=await page.evaluate(id=>photoRead(id),row.id);expect(d.items[0].data).toBe('data:image/png;base64,'+png.toString('base64'));
 const auth=d=>d.type()==='prompt'?d.accept('Retiro ficticio'):d.accept();page.on('dialog',auth);
 try{await page.locator('#photoList').getByRole('button',{name:'Retirar'}).click();await expect(page.locator('#photoList img')).toHaveCount(0);await expect.poll(()=>page.evaluate(()=>busy)).toBe(false)}finally{page.off('dialog',auth)}
 const after=await inventory(page),r=await decoded(page,canonical(after));onlyKeys(added,after,['@vault-v2','@photo-revision',pk,'thumb:'+pk]);
 expect(r.receipt.photoRevision).toBe(value(after,'@photo-revision'));expect(r.receipt.photoRevision).not.toBe(a.receipt.photoRevision);expect(r.receipt.previousDigest).toBe(await digest(page,canonical(added)));
 expect(await page.evaluate(async id=>{const {items,removed}=await photoRead(id);return {items,removed}},row.id)).toMatchObject({items:[],removed:[{id:d.items[0].id,reason:'Retiro ficticio'}]});
 await page.reload();await expect(page.locator('#unlock')).toBeEnabled();await enter(page);await editor(page);expect(await page.evaluate(async id=>(await photoRead(id)).removed.length,row.id)).toBe(1);
 console.log('R022C4B3_PHOTO_OK actual photo add/retire, receipt and photo revision committed together, other original bytes exact');
});

test('R02.2c4b3 editor real: aborto de transacción fotográfica tras put exitoso y reintento íntegro',async({page})=>{
 page.setDefaultTimeout(8000);
 await seed(page);await enter(page);await editor(page);const row=await createRow(page),before=await inventory(page),pk=await page.evaluate(id=>photoKey(photoSet(),id),row.id);
 await test.step('Revocar durante el éxito de put real y confirmar aborto íntegro',async()=>{
  await page.evaluate(pk=>{
   const original=IDBObjectStore.prototype.put;window.__success=0;
   IDBObjectStore.prototype.put=function(v,k){const q=original.call(this,v,k);if(k===pk)q.addEventListener('success',()=>{window.__success++;lockVault()},{once:true});return q};
   window.__restore=()=>{IDBObjectStore.prototype.put=original};
  },pk);
  try{
   await page.locator('#photoFiles').setInputFiles({name:'ficticio.png',mimeType:'image/png',buffer:png});await click(page,'photoAdd');await locked(page);await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
   expect(await page.evaluate(()=>window.__success)).toBe(1);expect(await inventory(page)).toEqual(before);
   console.log('R022C4B3F1_ROLLBACK_OK actual photo put success observed, locked state, exact pre-transaction inventory');
  }finally{await page.evaluate(()=>{window.__restore();delete window.__restore})}
 });
 await test.step('Reautenticar y recuperar explícitamente la misma partida',async()=>{
  await enter(page);await editor(page);await nav(page,'archive');await fill(page,'archiveQuery',row.person);
  let accepted=0;
  const confirmLoad=async d=>{if(d.type()==='confirm'&&d.message().includes('¿Cargar esta partida?')){accepted++;await d.accept()}else await d.dismiss()};
  page.on('dialog',confirmLoad);
  try{await page.locator('#archiveList').getByRole('button',{name:'Recuperar partida',exact:true}).click()}finally{page.off('dialog',confirmLoad)}
  expect(accepted).toBe(1);
  await expect.poll(()=>page.evaluate(()=>({id:currentRecord,view:activeView,busy}))).toEqual({id:row.id,view:'sac',busy:false});
  await expect(page.locator('#person')).toHaveValue(row.person);
  await expect(page.locator('#photoAdd')).toBeEnabled();await expect(page.locator('#photoAdd')).toBeVisible();
  expect(await inventory(page)).toEqual(before);
  console.log('R022C4B3F1_RECOVER_OK confirmed actual recovery dialog, same row selected and photo action ready');
 });
 await test.step('Reintentar fotografía y verificar recibo y preservación del inventario',async()=>{
  await page.locator('#photoFiles').setInputFiles({name:'ficticio.png',mimeType:'image/png',buffer:png});await click(page,'photoAdd');await expect(page.locator('#photoList img')).toHaveCount(1);await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
  const after=await inventory(page);onlyKeys(before,after,['@vault-v2','@photo-revision',pk,'thumb:'+pk]);expect((await decoded(page,canonical(after))).receipt.photoRevision).toBe(value(after,'@photo-revision'));
  expect(value(after,'@photo-revision')).not.toBe(value(before,'@photo-revision'));
  const read=await page.evaluate(id=>photoRead(id),row.id);expect(read.items).toHaveLength(1);expect(read.items[0].data).toBe('data:image/png;base64,'+png.toString('base64'));
  console.log('R022C4B3_ABORT_OK real photo put success revoked, envelope/revision/photo all unchanged, successful retry');
 });
});

test('R02.2c4b3 editor real: competidor de configuración gana y el guardado obsoleto no lo sobrescribe',async({page})=>{
 const source=await seed(page);await enter(page);await editor(page);const before=await inventory(page);await page.addScriptTag({path:adapter});
 await page.evaluate(({source,password})=>{
  const original=m2EncryptJSON;
  m2EncryptJSON=async(...args)=>{const out=await original(...args);m2EncryptJSON=original;
   const key=await derive(password,bytes(JSON.parse(source.raw).salt)),plan=await R022C4Atomic.prepare({source:source.raw,rows:source.rows,configRaw:null,photoRevision:source.photoRevision},key,()=>true);
   await R022C4Atomic.commit(plan,key,()=>true);window.__winner=plan.raw;return out};
 },{source,password});
 await configChange(page,'FICTICIO PERDEDOR');await locked(page);const after=await inventory(page);onlyKeys(before,after,['@vault-v2']);
 expect(canonical(after)).toBe(await page.evaluate(()=>window.__winner));expect((await decoded(page,canonical(after))).configRaw).toBeNull();
 await enter(page);await editor(page);await nav(page,'settings');await expect(page.locator('#parish')).toHaveValue('');expect(await inventory(page)).toEqual(after);
 console.log('R022C4B3_RACE_OK actual competing commit preserved, stale editor revoked, authenticated null never loads legacy');
});

test('R02.2c4b3 editor real: cambio externo de marcador o revisión fotográfica revoca sesión',async({page})=>{
 const source=await seed(page),before=await inventory(page);
 await enter(page);await editor(page);
 await inject(page,'@restore-config',false);await locked(page);expect(canonical(await inventory(page))).toBe(canonical(before));
 await inject(page,'@restore-config',null,true);await enter(page);await editor(page);
 await inject(page,'@photo-revision','01234567-89ab-4def-8abc-0123456789ab');await locked(page);expect(canonical(await inventory(page))).toBe(canonical(before));
 await inject(page,'@photo-revision',source.photoRevision);expect(await inventory(page)).toEqual(before);
 await enter(page);await editor(page);expect(await inventory(page)).toEqual(before);
 console.log('R022C4B3_FRESH_OK stale photo revision and marker presence revoke editor, exact canonical retained');
});

test('R02.2c4b3 editor real: alta y corrección administrativa offline con historial',async({page,context})=>{
 const source=await seed(page);await enter(page);await editor(page);const before=await inventory(page);
 await page.evaluate(()=>navigator.serviceWorker.ready);await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await context.setOffline(true);
 try{
  await nav(page,'adm');await page.locator('#sacrament').selectOption('prebaptism');
  await fill(page,'person','PERSONA ADMINISTRATIVA FICTICIA');await page.locator('#talkIdType').selectOption('Sin identificación');
  await fill(page,'talkTeacher','CATEQUISTA FICTICIO');await fill(page,'talkPlace','LUGAR FICTICIO');await fill(page,'date','2026-01-01');
  await click(page,'archiveSave');await expect.poll(()=>page.evaluate(()=>({busy,count:vaultRows.length}))).toEqual({busy:false,count:2});
  const initial=await inventory(page),row=(await decoded(page,canonical(initial))).rows[1];expect(row.sacrament).toBe('prebaptism');onlyKeys(before,initial,['@vault-v2']);
  await nav(page,'admin');await page.locator('#adminList').getByRole('button',{name:'Corregir',exact:true}).click();await fill(page,'person',row.person+' CORREGIDA');await fill(page,'revReason','Motivo administrativo ficticio');await page.locator('#revKind').selectOption('Corrección de contenido');await click(page,'archiveSave');await expect(page.locator('#revDialog')).toBeVisible();
  await fill(page,'revPassword',password);await click(page,'revConfirm');await expect.poll(()=>page.evaluate(()=>({busy,person:vaultRows[1]?.person}))).toEqual({busy:false,person:row.person+' CORREGIDA'});
  const after=await inventory(page),data=await decoded(page,canonical(after));onlyKeys(initial,after,['@vault-v2']);expect(data.rows[0]).toEqual(source.rows[0]);expect(data.rows[1].revisions[0].before).toEqual(row);
 }finally{await context.setOffline(false)}
 console.log('R022C4B3_ADMIN_OFFLINE_OK actual administrative form and correction while offline, prior state and history exact');
});
