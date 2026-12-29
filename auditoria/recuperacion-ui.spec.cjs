const {test,expect}=require('@playwright/test');
const pass='Clave ficticia de auditoría 2026',url='http://127.0.0.1:8765/';
async function unlock(page,create=false){await page.locator('#secret').fill(pass);if(create)await page.locator('#repeatSecret').fill(pass);await page.locator('#unlock').click();await expect(page.locator('#gate')).toBeHidden();}
async function add(page,name,record,institution='Parroquia ficticia'){await page.locator('#nav button[data-view="settings"]').click();for(const [k,v] of Object.entries({parish:institution,place:'Lugar ficticio',priest:'Sacerdote ficticio'}))await page.locator('#'+k).fill(v);await page.locator('#saveInstitution').click();await expect(page.locator('#configStatus')).toContainText('Configuración guardada');await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);await expect.poll(()=>page.evaluate(()=>backupConfig()?.parish)).toBe(institution);await page.locator('#nav button[data-view="sac"]').click();await expect(page.locator('#nav button[data-view="sac"]')).toHaveAttribute('aria-current','true');await expect(page.locator('#archiveNew')).toBeVisible();await page.locator('#archiveNew').click();for(const [k,v] of Object.entries({person:name,volume:'VII',folio:'023',record,act:'Partida ficticia '+name,date:'2026-01-01'}))await page.locator('#'+k).fill(v);await page.locator('#archiveSave').click();await expect.poll(()=>page.evaluate(n=>vaultRows.some(r=>r.person===n),name)).toBe(true);}
const rows=page=>page.evaluate(async()=>unseal(await storageGet(),vaultKey));
for(const format of ['json','pdoc'])test('Restaurar contenido diferente y cancelar antes de activar '+format,async({page})=>{
 test.setTimeout(120000);let cancel=true;
 page.on('dialog',async d=>{if(d.type()==='prompt')await d.accept(pass);else if(d.type()==='confirm'&&cancel&&d.message().includes('guardaste el respaldo preventivo'))await d.dismiss();else await d.accept()});
 await page.goto(url);await unlock(page,true);await add(page,'Archivo A','0042');
 const original=await rows(page);
 await page.locator('#nav button[data-view="settings"]').click();
 await page.locator('#backupPass').fill(pass);await page.locator('#backupRepeat').fill(pass);
 const download=page.waitForEvent('download');await page.locator(format==='json'?'#backupCreate':'#blockBackup').click();const file=await download;
 await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 await add(page,'Archivo B','0043');const changed=await rows(page);expect(changed).toHaveLength(2);
 await page.locator('#nav button[data-view="settings"]').click();
 async function verify(){await page.locator('#backupFile').setInputFiles(await file.path());await page.locator('#restorePass').fill(pass);await page.locator('#backupVerify').click();await expect(page.locator('#backupRestore')).toBeEnabled();await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);}
 await verify();let preventive=page.waitForEvent('download');await page.locator('#backupRestore').click();await preventive;await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);expect(await rows(page)).toEqual(changed);
 cancel=false;await verify();preventive=page.waitForEvent('download');await page.locator('#backupRestore').click();await preventive;await expect(page.locator('#gate')).toBeVisible();await unlock(page);expect(await rows(page)).toEqual(original);
});
test('Reapertura y escritura sin conexión con service worker',async({page,context})=>{
 page.on('dialog',d=>d.type()==='prompt'?d.accept(pass):d.accept());await page.goto(url);await unlock(page,true);await add(page,'Antes de desconectar','0042');
 await page.evaluate(()=>navigator.serviceWorker.ready);await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await context.setOffline(true);await page.reload();await unlock(page);expect(await rows(page)).toHaveLength(1);await add(page,'Sin conexión','0043');await page.reload();await unlock(page);expect((await rows(page)).map(r=>r.record).sort()).toEqual(['0042','0043']);await context.setOffline(false);
});

async function attach(page,name){
 await page.locator('#photoFiles').setInputFiles({name,mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64')});
 await page.locator('#photoAdd').click();await expect(page.locator('#photoList img')).toHaveCount(1);
}
const snapshot=page=>page.evaluate(async()=>({rows:await unseal(await storageGet(),vaultKey),config:backupConfig(),photos:await photoExport()}));
for(const format of ['json','pdoc'])test('Restauración diferenciada de institución y fotos '+format,async({page})=>{
 test.setTimeout(120000);
 page.on('dialog',d=>d.type()==='prompt'?d.accept(pass):d.accept());
 await page.goto(url);await unlock(page,true);await add(page,'Archivo A','0042','Institución A');await attach(page,'a.png');
 const original=await snapshot(page);expect(original.photos).toHaveLength(1);
 await page.locator('#nav button[data-view="settings"]').click();
 await page.locator('#backupPass').fill(pass);await page.locator('#backupRepeat').fill(pass);
 const download=page.waitForEvent('download');await page.locator(format==='json'?'#backupCreate':'#blockBackup').click();const file=await download;
 await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 await add(page,'Archivo B','0043','Institución B');await attach(page,'b.png');
 const changed=await snapshot(page);expect(changed.rows).toHaveLength(2);expect(changed.photos).toHaveLength(2);expect(changed.config.parish).toBe('Institución B');
 await page.locator('#nav button[data-view="settings"]').click();
 await page.locator('#backupFile').setInputFiles(await file.path());await page.locator('#restorePass').fill(pass);await page.locator('#backupVerify').click();await expect(page.locator('#backupRestore')).toBeEnabled();
 const preventive=page.waitForEvent('download');await page.locator('#backupRestore').click();await preventive;await expect(page.locator('#gate')).toBeVisible();await unlock(page);expect(await snapshot(page)).toEqual(original);
});
test('Diagnóstico de interrupción antes de confirmar IndexedDB',async({page})=>{
 test.setTimeout(120000);page.on('dialog',d=>d.type()==='prompt'?d.accept(pass):d.accept());
 await page.goto(url);await unlock(page,true);await add(page,'Archivo A','0042','Institución A');
 await page.locator('#nav button[data-view="settings"]').click();await page.locator('#backupPass').fill(pass);await page.locator('#backupRepeat').fill(pass);
 const download=page.waitForEvent('download');await page.locator('#backupCreate').click();const file=await download;await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 await add(page,'Archivo B','0043','Institución B');const before=await snapshot(page);
 await page.locator('#nav button[data-view="settings"]').click();await page.locator('#backupFile').setInputFiles(await file.path());await page.locator('#restorePass').fill(pass);await page.locator('#backupVerify').click();await expect(page.locator('#backupRestore')).toBeEnabled();
 await page.evaluate(()=>{storagePut=async()=>{window.__restorePaused=true;await new Promise(()=>{})}});
 const preventive=page.waitForEvent('download');await page.locator('#backupRestore').click();await preventive;
 await expect.poll(()=>page.evaluate(()=>window.__restorePaused)).toBe(true);
 await page.reload();await unlock(page);const after=await snapshot(page);
 expect(after.rows).toEqual(before.rows);expect(after.photos).toEqual(before.photos);
 // Invariante de seguridad: debe conservarse también la configuración anterior.
 expect(after.config).toEqual(before.config);
});

for(const format of ['json','pdoc'])test('Interrupción después de confirmar IndexedDB '+format,async({page})=>{
 test.setTimeout(120000);page.on('dialog',d=>d.type()==='prompt'?d.accept(pass):d.accept());
 await page.goto(url);await unlock(page,true);await add(page,'Archivo A','0042','Institución A');await attach(page,'a.png');const original=await snapshot(page);
 await page.locator('#nav button[data-view="settings"]').click();await page.locator('#backupPass').fill(pass);await page.locator('#backupRepeat').fill(pass);
 const download=page.waitForEvent('download');await page.locator(format==='json'?'#backupCreate':'#blockBackup').click();const file=await download;await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 await add(page,'Archivo B','0043','Institución B');await attach(page,'b.png');
 await page.locator('#nav button[data-view="settings"]').click();await page.locator('#backupFile').setInputFiles(await file.path());await page.locator('#restorePass').fill(pass);await page.locator('#backupVerify').click();await expect(page.locator('#backupRestore')).toBeEnabled();
 await page.evaluate(()=>{const put=storagePut;storagePut=async(...args)=>{await put(...args);window.__restorePaused=true;await new Promise(()=>{})}});
 const preventive=page.waitForEvent('download');await page.locator('#backupRestore').click();await preventive;
 await expect.poll(()=>page.evaluate(()=>window.__restorePaused)).toBe(true);
 await page.reload();await unlock(page);const after=await snapshot(page);
 expect(after).toEqual(original);expect(await page.locator('#parish').inputValue()).toBe('Institución A');expect(await page.evaluate(async()=> (await storageKeys()).includes('@restore-config'))).toBe(false);
});

test('Recuperación repetida tras fallo de cuota local y rechazo de escritura concurrente',async({page,context})=>{
 page.on('dialog',d=>d.type()==='prompt'?d.accept(pass):d.accept());
 await page.goto(url);await unlock(page,true);await add(page,'Archivo B','0043','Institución B');
 await expect.poll(()=>page.evaluate(()=>backupConfig()?.parish)).toBe('Institución B');
 const other=await context.newPage();await other.goto(url);await unlock(other);
 const result=await page.evaluate(async()=>{
  const raw=await storageGet(),before=localStorage.getItem(configId),after=JSON.stringify({...JSON.parse(before),parish:'Institución A'});
  const env=JSON.parse(raw),next=await seal(archiveRead(),vaultKey,bytes(env.salt),env.photoSet);await storagePut(next,raw,await rcPhotoRevision(),{before,after});
  const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===configId)throw new DOMException('Cuota simulada','QuotaExceededError');return set.call(this,k,v)};
  let rejected=false;try{await rcRecoverRestore(await rcPendingRestore(),vaultKey,await unseal(next,vaultKey),()=>!!vaultKey&&!pendingLock)}catch{rejected=true}finally{Storage.prototype.setItem=set}
  const pending=(await storageKeys()).includes('@restore-config');
  let blocked=false;try{await storagePut(raw,raw)}catch{blocked=true}
  return {rejected,pending,blocked,unchanged:localStorage.getItem(configId)===before};
 });
 expect(result).toEqual({rejected:true,pending:true,blocked:true,unchanged:true});
 await page.reload();await other.reload();await expect(page.locator('#unlock')).toBeEnabled();await expect(other.locator('#unlock')).toBeEnabled();
 const attempt=async p=>{await p.locator('#secret').fill(pass);await p.locator('#unlock').click();await expect.poll(()=>p.evaluate(()=>busy)).toBe(false)};
 await Promise.all([attempt(page),attempt(other)]);
 expect(await page.evaluate(async()=> (await storageKeys()).includes('@restore-config'))).toBe(false);
 expect(await page.evaluate(async()=>({pending:(await storageKeys()).includes('@restore-config'),config:backupConfig().parish}))).toEqual({pending:false,config:'Institución A'});
 await page.reload();await unlock(page);expect(await page.locator('#parish').inputValue()).toBe('Institución A');
 expect((await rows(page))[0].record).toBe('0043');
});
test('Bloqueo de configuración institucional mientras otra pestaña mantiene operación crítica',async({page,context})=>{
 const authenticate=d=>d.type()==='prompt'?d.accept(pass):d.accept();
 page.on('dialog',authenticate);
 await page.goto(url);await unlock(page,true);await add(page,'Archivo B','0043','Institución B');
 await expect.poll(()=>page.evaluate(()=>backupConfig()?.parish)).toBe('Institución B');
 page.off('dialog',authenticate);
 const other=await context.newPage();await other.goto(url);await unlock(other);
 await page.evaluate(()=>{navigator.locks.request('parrodoc-storage-critical',async()=>{window.__held=true;await new Promise(r=>window.__release=r)})});
 await expect.poll(()=>page.evaluate(()=>window.__held)).toBe(true);
 other.on('dialog',authenticate);
 try{
 await other.locator('#nav button[data-view="settings"]').click();await other.locator('#parish').fill('No guardar');await other.locator('#saveInstitution').click();
 await expect(other.locator('#storageReport')).toContainText('Otra operación crítica');
 expect(await page.evaluate(()=>backupConfig().parish)).toBe('Institución B');
 }finally{other.off('dialog',authenticate);await page.evaluate(()=>window.__release());}
});

test('Archivo cifrado legado v1 y rechazo de marcador inconsistente',async({page})=>{
 page.on('dialog',d=>d.type()==='prompt'?d.accept(pass):d.accept());await page.goto(url);await unlock(page,true);await add(page,'Archivo legado','0042');
 const result=await page.evaluate(async()=>{
  const raw=await storageGet(),original=await unseal(raw,vaultKey),o=JSON.parse(raw),iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(vaultId)},vaultKey,enc.encode(JSON.stringify(original)));
  const legacy=JSON.stringify({version:1,salt:o.salt,iv:Array.from(iv),ciphertext:Array.from(new Uint8Array(ct))});
  // Use the application's own encoding representation for legacy binary fields.
  const encodeLike=(arr,example)=>typeof example==='string'?btoa(String.fromCharCode(...arr)):Array.from(arr);
  const v1=JSON.stringify({version:1,salt:o.salt,iv:encodeLike(iv,o.iv),ciphertext:encodeLike(new Uint8Array(ct),o.ciphertext)});
  const compatible=JSON.stringify(await unseal(v1,vaultKey))===JSON.stringify(original);
  const db=await photoDB(),before=localStorage.getItem(configId);
  await new Promise((resolve,reject)=>{let tx=db.transaction('encrypted','readwrite');tx.objectStore('encrypted').put({raw:'incorrecto',config:null},'@restore-config');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});
  let rejected=false;try{await storageGet()}catch{rejected=true}
  return {compatible,rejected,unchanged:before===localStorage.getItem(configId)};
 });
 expect(result).toEqual({compatible:true,rejected:true,unchanged:true});
});
