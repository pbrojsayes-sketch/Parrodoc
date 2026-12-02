const {test,expect}=require('@playwright/test');
const pass='Clave ficticia de auditoría 2026',url='http://127.0.0.1:8765/';
async function unlock(page,create=false){await page.locator('#secret').fill(pass);if(create)await page.locator('#repeatSecret').fill(pass);await page.locator('#unlock').click();await expect(page.locator('#gate')).toBeHidden();}
async function add(page,name,record,institution='Parroquia ficticia'){await page.locator('#nav button[data-view="settings"]').click();for(const [k,v] of Object.entries({parish:institution,place:'Lugar ficticio',priest:'Sacerdote ficticio'}))await page.locator('#'+k).fill(v);await page.locator('#saveInstitution').click();await page.locator('#nav button[data-view="sac"]').click();await page.locator('#archiveNew').click();for(const [k,v] of Object.entries({person:name,volume:'VII',folio:'023',record,act:'Partida ficticia '+name,date:'2026-01-01'}))await page.locator('#'+k).fill(v);await page.locator('#archiveSave').click();await expect.poll(()=>page.evaluate(n=>vaultRows.some(r=>r.person===n),name)).toBe(true);}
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
 page.on('dialog',d=>d.accept());await page.goto(url);await unlock(page,true);await add(page,'Antes de desconectar','0042');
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
