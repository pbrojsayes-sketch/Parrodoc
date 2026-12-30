'use strict';
const {test,expect}=require('@playwright/test');
const path=require('node:path');
const url='http://127.0.0.1:8765/',password='R022C4B1 credencial exclusivamente ficticia 2026',legacyName='R022C4B1 LEGADO LOCAL FICTICIO',encryptedName='R022C4B1 INSTITUCIÓN CIFRADA FICTICIA';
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
  const rows=[{...Object.fromEntries(recordKeys.map(k=>[k,'R022C4B1 FICTICIO '+k])),id:'r022c4b1-fixture',sacrament:'baptism'}];
  localStorage.setItem(configId,JSON.stringify({parish:legacyName,logo:'',letterhead:true}));
  await persistRows(rows);
  const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;const ctx=canvas.getContext('2d');ctx.fillStyle='#42618c';ctx.fillRect(0,0,2,2);
  await photoWrite(rows[0].id,{items:[{id:'r022c4b1-photo',kind:photoKinds[0],data:canvas.toDataURL('image/png')}],removed:[]},null);
  return {raw:await storageGet(),rows,photoRevision:await rcPhotoRevision(),photoKey:photoKey(photoSet(),rows[0].id)};
 },legacyName);
 await page.evaluate(()=>lockVault());await page.addScriptTag({path:adapter});
 const made=await page.evaluate(async({source,password,encryptedName})=>{
  const key=await derive(password,bytes(JSON.parse(source.raw).salt)),configRaw=JSON.stringify({parish:encryptedName,logo:'',letterhead:true});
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

test('R02.2c4b1 acceso real: configuración autenticada prevalece sobre legado y no habilita escrituras',async({page})=>{
 const source=await seed(page),before=await inventory(page);
 expect(before.entries.some(([k])=>k===source.photoKey)).toBe(true);
 await expect(page.locator('#gateStatus')).toContainText('Formato atómico reconocido');
 await closed(page);
 await attempt(page,'R022C4B1 credencial ficticia incorrecta');await closed(page);expect(await inventory(page)).toEqual(before);
 await attempt(page);await observed(page);
 expect(await page.evaluate(()=>({hiddenLegacy:document.getElementById('parish').value,localLegacy:JSON.parse(localStorage.getItem(configId)).parish}))).toEqual({hiddenLegacy:'',localLegacy:legacyName});
 const denied=await page.evaluate(async source=>{
  const deny=async fn=>{try{await fn();return false}catch{return true}};
  const checks=[await deny(()=>storageGet()),await deny(()=>storagePut(source.raw,source.raw)),await deny(()=>persistRows([])),await deny(()=>backupConfig()),await deny(()=>photoRead('r022c4b1-fixture'))];
  await $('saveInstitution').onclick();await $('m2DeleteArchive').onclick();await $('m2ChangePassword').onclick();await $('backupRestore').onclick();
  return checks;
 },source);
 expect(denied).toEqual([true,true,true,true,true]);expect(await inventory(page)).toEqual(before);
 await page.locator('#atomicClose').click();await closed(page);await expect(page.locator('#unlock')).toBeEnabled();expect(await inventory(page)).toEqual(before);
 console.log('R022C4B1_AUTHORITY_OK actual gate, encrypted institution, legacy unchanged, no normal session or critical writes, exact storage');
});

test('R02.2c4b1 acceso real: revocación durante autenticación, caducidad y ocultación limpian la vista',async({page})=>{
 await seed(page);const before=await inventory(page);
 await page.evaluate(()=>{window.__c4bOriginal=m2DecryptJSON;m2DecryptJSON=async(...args)=>{const result=await window.__c4bOriginal(...args);if(dec.decode(args[0].additionalData).includes('parrodoc.vault.atomic-config.v1'))lockVault();return result}});
 await attempt(page);await closed(page);expect(await inventory(page)).toEqual(before);
 await page.evaluate(()=>{m2DecryptJSON=window.__c4bOriginal;delete window.__c4bOriginal});
 await attempt(page);await observed(page);
 await page.evaluate(()=>{rcAtomicInspection.expires=Date.now()-1;idleCheck()});await closed(page);expect(await inventory(page)).toEqual(before);
 await attempt(page);await observed(page);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
 await closed(page);expect(await inventory(page)).toEqual(before);
 console.log('R022C4B1_REVOKE_OK lock during decryption, expiry, visibility revocation, no retained key or DOM values');
});

test('R02.2c4b1 acceso real: formato ilegítimo, marcador, adulteración y revisión fotográfica deniegan acceso',async({page})=>{
 const source=await seed(page),exact=await inventory(page),o=JSON.parse(source.raw);
 await inject(page,'@restore-config',false);const marker=await inventory(page);await page.reload();await expect(page.locator('#unlock')).toBeDisabled();await closed(page);expect(await inventory(page)).toEqual(marker);
 await inject(page,'@restore-config',null,true);expect(await inventory(page)).toEqual(exact);
 await inject(page,'@vault-v2',JSON.stringify({...o,atomicConfig:2}));const invalid=await inventory(page);await page.reload();await expect(page.locator('#unlock')).toBeDisabled();await closed(page);expect(await inventory(page)).toEqual(invalid);
 const stripped={...o};delete stripped.atomicConfig;
 for(const altered of [stripped,{...o,revision:'01234567-89ab-4def-8abc-0123456789ab'},{...o,ciphertext:(o.ciphertext[0]==='A'?'B':'A')+o.ciphertext.slice(1)}]){
  await inject(page,'@vault-v2',JSON.stringify(altered));const modified=await inventory(page);
  await page.reload();await expect(page.locator('#unlock')).toBeEnabled();await attempt(page);await closed(page);expect(await inventory(page)).toEqual(modified);
 }
 await inject(page,'@vault-v2',source.raw);expect(await inventory(page)).toEqual(exact);
 await inject(page,'@photo-revision','01234567-89ab-4def-8abc-0123456789ab');const photo=await inventory(page);
 await page.reload();await expect(page.locator('#unlock')).toBeEnabled();await attempt(page);await closed(page);expect(await inventory(page)).toEqual(photo);
 await inject(page,'@photo-revision',source.photoRevision);expect(await inventory(page)).toEqual(exact);await page.reload();await expect(page.locator('#unlock')).toBeEnabled();await attempt(page);await observed(page);expect(await inventory(page)).toEqual(exact);
 console.log('R022C4B1_REJECT_OK unknown format, pending marker, stripped flag, changed revision, ciphertext and photo revision denied and preserved');
});

test('R02.2c4b1 acceso real: nuevo commit revoca consulta anterior y configuración nula no usa legado',async({page})=>{
 const source=await seed(page);await attempt(page);await observed(page);const before=await inventory(page);await page.addScriptTag({path:adapter});
 const newRaw=await page.evaluate(async({source,password})=>{
  const key=await derive(password,bytes(JSON.parse(source.raw).salt));
  const plan=await R022C4Atomic.prepare({source:source.raw,rows:source.rows,configRaw:null,photoRevision:source.photoRevision},key,()=>true);await R022C4Atomic.commit(plan,key,()=>true);return plan.raw;
 },{source,password});
 const after=await inventory(page);
 expect(after.entries.filter(([k])=>k!=='@vault-v2')).toEqual(before.entries.filter(([k])=>k!=='@vault-v2'));expect(after.local).toEqual(before.local);
 expect(Object.fromEntries(after.entries)['@vault-v2']).toBe(newRaw);
 await closed(page);await expect(page.locator('#unlock')).toBeEnabled();await attempt(page);await observed(page,'Sin configuración institucional');expect(await inventory(page)).toEqual(after);
 console.log('R022C4B1_FRESHNESS_OK exact changed canonical revokes old view, authenticated null does not fall back to legacy');
});
