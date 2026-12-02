const {test,expect}=require('@playwright/test');
for(const format of ['json','pdoc'])test('Restauración por funciones internas '+format,async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 const result=await page.evaluate(async format=>{
 const pass='Clave ficticia de respaldo 2026',salt=crypto.getRandomValues(new Uint8Array(16));
 vaultKey=await derive(pass,salt);
 const row={...Object.fromEntries(recordKeys.map(k=>[k,'Ficticio '+k])),id:'test-row',sacrament:'baptism'};
 vaultRows=[row];vaultRaw=await seal(vaultRows,vaultKey,salt);await storagePut(vaultRaw,await storageGet());
 const photo={items:[{id:'test-photo',kind:'Partida original',data:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='}],removed:[]};
 await photoWrite(row.id,photo,null);
 const config={logo:'',parish:'Institución ficticia'};
 localStorage.setItem(configId,JSON.stringify(config));
 const preventive=await makeBackup(pass);
 const preventiveData=await readBackup(preventive,pass);
 const backup=format==='json'?new Blob([await makeBackup(pass)]):await blockEncode(pass);
 const d=await readBackupFile(backup,pass);
 const original=await storageGet();
 const interrupted=crypto.randomUUID();
 await photoStageRestore(d.photos,interrupted);
 const interruptionSafe=await storageGet()===original&&photoSet()!==interrupted;
 const snap=await rcSnapshot(),staged=crypto.randomUUID(),raw=await seal(d.rows,vaultKey,salt,staged);
 await photoStageRestore(d.photos,staged);await rcSnapshotCheck(snap);await storagePut(raw,snap.raw,snap.photo);
 vaultRaw=raw;vaultRows=await unseal(await storageGet(),vaultKey);
 const restored=await photoRead(row.id);
 let wrong=false;try{await readBackupFile(backup,'Incorrecta ficticia')}catch{wrong=true}
 return {interruptionSafe,preventive:JSON.stringify(preventiveData.rows)===JSON.stringify([row])&&JSON.stringify(preventiveData.photos)===JSON.stringify(d.photos),config:JSON.stringify(d.config)===JSON.stringify(config),rows:JSON.stringify(vaultRows)===JSON.stringify([row]),photos:JSON.stringify(restored.items)===JSON.stringify(photo.items),wrong,staged:photoSet()===staged};
 },format);
 for(const [k,v] of Object.entries(result))expect(v,k).toBe(true);
});
