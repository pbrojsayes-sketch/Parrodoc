'use strict';
const {test,expect}=require('@playwright/test');
const path=require('node:path');
const url='http://127.0.0.1:8765/',password='R022C5 credencial exclusivamente ficticia 2026',legacyName='R022C5 LEGADO LOCAL FICTICIO',encryptedName='R022C5 INSTITUCIÓN CIFRADA FICTICIA';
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
  const rows=[{...Object.fromEntries(recordKeys.map(k=>[k,'R022C5 FICTICIO '+k])),id:'r022c5-fixture',sacrament:'baptism'}];
  localStorage.setItem(configId,JSON.stringify({parish:legacyName,logo:'',letterhead:true}));
  await persistRows(rows);
  const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;const ctx=canvas.getContext('2d');ctx.fillStyle='#42618c';ctx.fillRect(0,0,2,2);
  await photoWrite(rows[0].id,{items:[{id:'r022c5-photo',kind:photoKinds[0],data:canvas.toDataURL('image/png')}],removed:[]},null);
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
async function createRow(page,name='R022C5 BAUTISMO FICTICIO NUEVO'){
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

const fs=require('node:fs');
const backupPassword='R022C5 respaldo ficticio 2026',preventivePassword='R022C5 preventivo ficticio 2026';
async function portable(page,format){
 return page.evaluate(async({format,backupPassword})=>{
  const snap=await rcAtomicBackupSnapshot(),encoded=await rcAtomicMakePortable(snap,backupPassword,format);
  return format==='json'?encoded:encoded.text();
 },{format,backupPassword});
}
async function readPortable(page,text,format,p=backupPassword){
 return page.evaluate(async({text,format,p})=>rcAtomicPortableData(format==='json'?await readBackup(text,p):await blockRead(new Blob([text]),p)),{text,format,p});
}
async function activeData(page){
 return page.evaluate(async()=>{const d=await rcAtomicBackupData(await rcAtomicBackupSnapshot());return {rows:d.rows,config:d.config,photos:d.photos}});
}
const content=d=>({rows:d.rows,config:d.config,photos:d.photos});
async function verify(page,format,text,p=backupPassword,good=true){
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
   else if(m.includes('Crea una contraseña')||m.includes('Repite la contraseña preventiva'))await d.accept(preventivePassword);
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
async function changedSource(page){
 const row=await createRow(page);
 await page.locator('#photoFiles').setInputFiles({name:'ficticio.png',mimeType:'image/png',buffer:png});await click(page,'photoAdd');await expect(page.locator('#photoList img')).toHaveCount(1);await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 await configChange(page,'INSTITUCIÓN FICTICIA MODIFICADA');
 return row;
}
test('R02.2c5 descarga real JSON y PDOC verificados sin alterar bytes persistidos',async({page})=>{
 await seed(page);await enter(page);await editor(page);const expected=await activeData(page),before=await inventory(page);
 await nav(page,'settings');await expect(page.locator('#backupPanel')).toBeVisible();
 for(const [format,id] of [['json','backupCreate'],['pdoc','blockBackup']]){
  await fill(page,'backupPass',backupPassword);await fill(page,'backupRepeat',backupPassword);
  page.once('dialog',d=>d.accept(password));const event=page.waitForEvent('download');await click(page,id);const dl=await event;
  const text=await downloadText(dl);expect(dl.suggestedFilename()).toMatch(new RegExp('\\.'+format+'$'));
  expect(text).not.toContain(encryptedName);expect(text).not.toContain(expected.photos[0].items[0].data);
  expect(content(await readPortable(page,text,format))).toEqual(expected);
  await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);expect(await inventory(page)).toEqual(before);
 }
 console.log('R022C5_EXPORT_OK actual downloads, legacy readers, exact encrypted rows/config/photos; no persistence changes');
});
test('R02.2c5 denegación de contraseña de acceso y respaldo corrupto, incompleto o contraseña incorrecta',async({page})=>{
 await seed(page);await enter(page);const json=await portable(page,'json'),pdoc=await portable(page,'pdoc'),before=await inventory(page);await nav(page,'settings');
 let downloads=0;page.on('download',()=>downloads++);
 await fill(page,'backupPass',backupPassword);await fill(page,'backupRepeat',backupPassword);page.once('dialog',d=>d.accept('incorrecta'));await click(page,'backupCreate');await expect(page.locator('#backupStatus')).toContainText('Operación no completada');await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 expect(downloads).toBe(0);expect(await inventory(page)).toEqual(before);
 await verify(page,'json',json,'incorrecta',false);
 const o=JSON.parse(json);o.ciphertext=(o.ciphertext[0]==='A'?'B':'A')+o.ciphertext.slice(1);
 await verify(page,'json',JSON.stringify(o),backupPassword,false);
 await verify(page,'pdoc',pdoc.trimEnd().split('\n').slice(0,-1).join('\n')+'\n',backupPassword,false);
 expect(await inventory(page)).toEqual(before);
 await verify(page,'json',json);
 await fill(page,'restorePass','otra');await expect(page.locator('#backupRestore')).toBeDisabled();expect(await inventory(page)).toEqual(before);
 console.log('R022C5_DENIAL_OK wrong master, wrong backup secret, modified JSON, truncated PDOC, verification invalidation');
});
for(const format of ['json','pdoc'])test('R02.2c5 restauración real '+format.toUpperCase()+' con preventivo, nueva autenticación e inventario exacto',async({page})=>{
 const source=await seed(page);await enter(page);await editor(page);const text=await portable(page,format),expected=content(await readPortable(page,text,format));
 const added=await changedSource(page);const changed=await activeData(page);
 await inject(page,'residual-ficticio',{untouched:true});const before=await inventory(page);
 await verify(page,format,text);
 const preventive=await restore(page);await locked(page);
 expect(content(await readPortable(page,preventive,'pdoc',preventivePassword))).toEqual(changed);
 const after=await inventory(page),data=await decoded(page,canonical(after)),nextSet=JSON.parse(canonical(after)).photoSet;
 expect(data.rows).toEqual(expected.rows);expect(JSON.parse(data.configRaw)).toEqual(expected.config);
 expect(nextSet).not.toBe(JSON.parse(canonical(before)).photoSet);
 expect(data.receipt.previousDigest).toBe(await digest(page,canonical(before)));expect(data.receipt.photoRevision).toBe(value(after,'@photo-revision'));expect(data.receipt.photoRevision).not.toBe(value(before,'@photo-revision'));
 const oldSet=JSON.parse(canonical(before)).photoSet,oldKeys=[source.photoKey,oldSet+'|'+added.id],newKey=nextSet+'|'+source.rows[0].id;
 for(const k of oldKeys)expect(value(after,k)).toBeUndefined();
 expect(value(after,newKey)).toBeTruthy();expect(value(after,'@restore-config')).toBeUndefined();
 onlyKeys(before,after,['@vault-v2','@photo-revision',...oldKeys,...oldKeys.map(k=>'thumb:'+k),newKey]);
 await enter(page);await editor(page);expect(await activeData(page)).toEqual(expected);
 console.log('R022C5_RESTORE_'+format.toUpperCase()+'_OK verified preventive, exact rows/config/photo, old active objects removed, unrelated bytes preserved, reauth');
});
test('R02.2c5 cancelación final tras descargar preventivo conserva todos los bytes',async({page})=>{
 await seed(page);await enter(page);const text=await portable(page,'pdoc');await changedSource(page);const expected=await activeData(page),before=await inventory(page);
 await verify(page,'pdoc',text);const preventive=await restore(page,{confirmFinal:false});expect(content(await readPortable(page,preventive,'pdoc',preventivePassword))).toEqual(expected);
 await editor(page);expect(await inventory(page)).toEqual(before);console.log('R022C5_CANCEL_OK confirmed download without archive mutation');
});
test('R02.2c5 rechaza verificación obsoleta por cambio externo del inventario fotográfico',async({page})=>{
 const source=await seed(page);await enter(page);const text=await portable(page,'json');await verify(page,'json',text);
 const pristine=await inventory(page),original=value(pristine,source.photoKey);await inject(page,source.photoKey,{...original,iv:'invalid-fictitious'});
 const external=await inventory(page);
 let dialogs=0,downloads=0;page.on('dialog',async d=>{dialogs++;await d.dismiss()});page.on('download',()=>downloads++);
 await click(page,'backupRestore');await expect(page.locator('#backupStatus')).toContainText('Operación no completada');await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);expect(dialogs).toBe(0);expect(downloads).toBe(0);expect(await inventory(page)).toEqual(external);
 await inject(page,source.photoKey,original);expect(await inventory(page)).toEqual(pristine);
 console.log('R022C5_STALE_OK exact photo CAS detects independently changed ciphertext');
});
test('R02.2c5 aborto real tras add fotográfico, reversión exacta y reintento',async({page})=>{
 await seed(page);await enter(page);const text=await portable(page,'pdoc'),expected=content(await readPortable(page,text,'pdoc'));await changedSource(page);
 const before=await inventory(page);await verify(page,'pdoc',text);
 await page.evaluate(()=>{
  window.r022c5Adds=0;const original=IDBObjectStore.prototype.add;
  IDBObjectStore.prototype.add=function(v,k){const q=original.call(this,v,k);if(typeof k==='string'&&k.includes('|'))q.addEventListener('success',()=>{window.r022c5Adds++;lockVault()},{once:true});return q};
  window.r022c5Unhook=()=>{IDBObjectStore.prototype.add=original};
 });
 await restore(page);await locked(page);expect(await page.evaluate(()=>window.r022c5Adds)).toBe(1);expect(await inventory(page)).toEqual(before);
 await page.evaluate(()=>window.r022c5Unhook());await enter(page);await editor(page);await verify(page,'pdoc',text);await restore(page);await locked(page);await enter(page);await editor(page);expect(await activeData(page)).toEqual(expected);
 console.log('R022C5_ABORT_RETRY_OK actual IDB add success then lock, complete rollback, same file restores on retry');
});
