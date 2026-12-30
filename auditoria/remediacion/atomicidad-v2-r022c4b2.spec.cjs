'use strict';
const {test,expect}=require('@playwright/test');
const path=require('node:path');
const url='http://127.0.0.1:8765/',password='R022C4B2 credencial exclusivamente ficticia 2026',legacyName='R022C4B2 LEGADO LOCAL FICTICIO',encryptedName='R022C4B2 INSTITUCIÓN CIFRADA FICTICIA';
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
  const rows=[{...Object.fromEntries(recordKeys.map(k=>[k,'R022C4B2 FICTICIO '+k])),id:'r022c4b2-fixture',sacrament:'baptism'}];
  localStorage.setItem(configId,JSON.stringify({parish:legacyName,logo:'',letterhead:true}));
  await persistRows(rows);
  const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;const ctx=canvas.getContext('2d');ctx.fillStyle='#42618c';ctx.fillRect(0,0,2,2);
  await photoWrite(rows[0].id,{items:[{id:'r022c4b2-photo',kind:photoKinds[0],data:canvas.toDataURL('image/png')}],removed:[]},null);
  return {raw:await storageGet(),rows,photoRevision:await rcPhotoRevision(),photoKey:photoKey(photoSet(),rows[0].id)};
 },legacyName);
 await page.evaluate(()=>lockVault());await page.addScriptTag({path:adapter});
 const made=await page.evaluate(async({source,password,encryptedName})=>{
  const key=await derive(password,bytes(JSON.parse(source.raw).salt)),configRaw=JSON.stringify({parish:encryptedName,priest:"Sacerdote ficticio",locality:"Localidad ficticia",logo:"data:image/png;base64,AA==",letterhead:false});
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

const changedName='R022C4B2 NUEVO NOMBRE FICTICIO';
const canonical=inv=>Object.fromEntries(inv.entries)['@vault-v2'];
function onlyVault(before,after){
 expect(after.entries.filter(([k])=>k!=='@vault-v2')).toEqual(before.entries.filter(([k])=>k!=='@vault-v2'));
 expect(after.local).toEqual(before.local);
}
async function save(page,{name=changedName,secret=password,approve=true}={}){
 await page.locator('#atomicConfigPanel summary').click();
 await page.locator('#atomicNewParish').fill(name);
 await page.locator('#atomicConfigSecret').fill(secret);
 page.once('dialog',d=>approve?d.accept():d.dismiss());
 await page.locator('#atomicConfigSave').click();
 await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
}
async function cleared(page){
 await closed(page);
 await expect(page.locator('#atomicConfigPanel')).not.toHaveAttribute('open','');
 await expect(page.locator('#atomicNewParish')).toHaveValue('');
 await expect(page.locator('#atomicConfigSecret')).toHaveValue('');
}
async function decoded(page,raw){
 return page.evaluate(async({raw,password})=>{
  const key=await derive(password,bytes(JSON.parse(raw).salt));
  return rcAtomicDecode(raw,key,()=>true);
 },{raw,password});
}

test('R02.2c4b2 edición institucional real: reautenticación, recibo y preservación exacta',async({page})=>{
 const source=await seed(page);await attempt(page);await observed(page);
 const before=await inventory(page),original=await decoded(page,canonical(before));
 await save(page);await cleared(page);await expect(page.locator('#gateStatus')).toContainText('guardado y verificado');
 const after=await inventory(page),raw=canonical(after);expect(raw).not.toBe(canonical(before));onlyVault(before,after);
 const result=await decoded(page,raw),expected={...JSON.parse(original.configRaw),parish:changedName};
 expect(JSON.parse(result.configRaw)).toEqual(expected);
 expect(result.rows).toEqual(original.rows);
 expect(result.receipt).toEqual({revision:JSON.parse(raw).revision,previousDigest:await page.evaluate(async raw=>b64(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(raw)))),source.raw),photoRevision:source.photoRevision,operation:'update'});
 expect(JSON.parse(raw).photoSet).toBe(JSON.parse(source.raw).photoSet);
 expect(raw).not.toContain(changedName);
 await page.reload();await expect(page.locator('#unlock')).toBeEnabled();await attempt(page);await observed(page,changedName);
 expect(await inventory(page)).toEqual(after);
 console.log('R022C4B2_WRITE_OK exact rows/config remainder, linked receipt, unchanged photos/local storage, fresh authentication after reopen');
});

test('R02.2c4b2 edición institucional real: cancelar, contraseña errónea, nombre idéntico y caducidad',async({page})=>{
 await seed(page);await attempt(page);await observed(page);const before=await inventory(page);
 await save(page,{approve:false});await observed(page);await expect(page.locator('#atomicConfigSecret')).toHaveValue('');expect(await inventory(page)).toEqual(before);
 await page.locator('#atomicConfigPanel summary').click();
 await save(page,{secret:'R022C4B2 contraseña ficticia errónea'});await cleared(page);expect(await inventory(page)).toEqual(before);
 await attempt(page);await observed(page);await save(page,{name:encryptedName});await cleared(page);expect(await inventory(page)).toEqual(before);
 await attempt(page);await observed(page);
 await page.locator('#atomicConfigPanel summary').click();await page.locator('#atomicNewParish').fill(changedName);await page.locator('#atomicConfigSecret').fill(password);
 await page.evaluate(()=>{rcAtomicInspection.expires=Date.now()-1;idleCheck()});await cleared(page);expect(await inventory(page)).toEqual(before);
 console.log('R022C4B2_DENY_OK cancelled confirmation, wrong credential, no-op, expiry, cleared field/state');
});

test('R02.2c4b2 edición institucional real: revocación tras cifrado y tras put real, rollback y reintento',async({page})=>{
 await seed(page);await attempt(page);await observed(page);const before=await inventory(page);
 await page.evaluate(()=>{
  window.__originalEncrypt=m2EncryptJSON;
  m2EncryptJSON=async(...args)=>{const out=await window.__originalEncrypt(...args);lockVault();return out};
 });
 await save(page);await cleared(page);expect(await inventory(page)).toEqual(before);
 await page.evaluate(()=>{m2EncryptJSON=window.__originalEncrypt;delete window.__originalEncrypt});
 await attempt(page);await observed(page);
 await page.evaluate(()=>{
  const original=IDBObjectStore.prototype.put;
  window.__putSeen=0;
  IDBObjectStore.prototype.put=function(value,key){
   const request=original.call(this,value,key);
   if(key==='@vault-v2'){
    request.addEventListener('success',()=>{window.__putSeen++;lockVault()},{once:true});
   }
   return request;
  };
  window.__restorePut=()=>{IDBObjectStore.prototype.put=original};
 });
 await save(page);await cleared(page);expect(await page.evaluate(()=>window.__putSeen)).toBe(1);expect(await inventory(page)).toEqual(before);
 await page.evaluate(()=>{window.__restorePut();delete window.__restorePut});
 await attempt(page);await observed(page);await save(page);await cleared(page);await expect(page.locator('#gateStatus')).toContainText('guardado y verificado');onlyVault(before,await inventory(page));
 console.log('R022C4B2_ABORT_OK revoked after encryption and actual put success, transaction abort, exact prior state, authenticated retry');
});

test('R02.2c4b2 edición institucional real: competidor gana CAS y no se sobrescribe su commit',async({page})=>{
 const source=await seed(page);await attempt(page);await observed(page);const before=await inventory(page);await page.addScriptTag({path:adapter});
 await page.evaluate(({source,password})=>{
  const original=m2EncryptJSON;
  m2EncryptJSON=async(...args)=>{
   const out=await original(...args);m2EncryptJSON=original;
   const key=await derive(password,bytes(JSON.parse(source.raw).salt));
   const plan=await R022C4Atomic.prepare({source:source.raw,rows:source.rows,configRaw:null,photoRevision:source.photoRevision},key,()=>true);
   await R022C4Atomic.commit(plan,key,()=>true);window.__winner=plan.raw;
   return out;
  };
 },{source,password});
 await save(page);await cleared(page);const after=await inventory(page);onlyVault(before,after);
 expect(canonical(after)).toBe(await page.evaluate(()=>window.__winner));
 expect((await decoded(page,canonical(after))).configRaw).toBeNull();
 await attempt(page);await observed(page,'Sin configuración institucional');
 await save(page);await cleared(page);const final=await inventory(page);onlyVault(after,final);
 expect(JSON.parse((await decoded(page,canonical(final))).configRaw)).toEqual({logo:'',letterhead:true,parish:changedName});
 console.log('R022C4B2_CAS_OK competing commit preserved, stale write denied, explicit new name from authenticated null');
});

test('R02.2c4b2 edición institucional real: marcador o revisión fotográfica divergente deniegan commit',async({page})=>{
 const source=await seed(page);const before=await inventory(page);
 for(const [key,value] of [['@restore-config',false],['@photo-revision','01234567-89ab-4def-8abc-0123456789ab']]){
  await attempt(page);await observed(page);
  await page.evaluate(({key,value})=>{
   const original=m2EncryptJSON;
   m2EncryptJSON=async(...args)=>{
    const result=await original(...args);m2EncryptJSON=original;
    const db=await photoDB();
    await new Promise((resolve,reject)=>{const tx=db.transaction('encrypted','readwrite');tx.objectStore('encrypted').put(value,key);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)});
    return result;
   };
  },{key,value});
  await save(page);await cleared(page);const after=await inventory(page);
  expect(canonical(after)).toBe(canonical(before));
  expect(Object.fromEntries(after.entries)[key]).toBe(value);expect(after.local).toEqual(before.local);
  await inject(page,key,key==='@photo-revision'?source.photoRevision:null,key==='@restore-config');
  expect(await inventory(page)).toEqual(before);
 }
 await attempt(page);await observed(page);expect(await inventory(page)).toEqual(before);
 console.log('R022C4B2_GUARD_OK marker presence and divergent photo revision prevent update, exact source preserved');
});
