'use strict';
const {test,expect}=require('@playwright/test');
const path=require('node:path');
const url='http://127.0.0.1:8765/',password='R041 credencial exclusivamente ficticia 2026',legacyName='R041 LEGADO LOCAL FICTICIO',encryptedName='R041 INSTITUCIÓN CIFRADA FICTICIA';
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
async function seed(page,extra=[],oldLogo=''){
 await page.goto(url);await expect(page.locator('#unlock')).toBeEnabled();
 await page.locator('#secret').fill(password);await page.locator('#repeatSecret').fill(password);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();await expect(page.locator('#atomicDeletionPanel')).toBeHidden();
 const source=await page.evaluate(async({legacyName,extra})=>{
  const rows=[{...Object.fromEntries(recordKeys.map(k=>[k,'R041 FICTICIO '+k])),id:'r041-fixture',sacrament:'baptism'},...extra];
  localStorage.setItem(configId,JSON.stringify({parish:legacyName,logo:'',letterhead:true}));
  await persistRows(rows);
  const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;const ctx=canvas.getContext('2d');ctx.fillStyle='#42618c';ctx.fillRect(0,0,2,2);
  await photoWrite(rows[0].id,{items:[{id:'r041-photo',kind:photoKinds[0],data:canvas.toDataURL('image/png')}],removed:[]},null);
  return {raw:await storageGet(),rows,photoRevision:await rcPhotoRevision(),photoKey:photoKey(photoSet(),rows[0].id)};
 },{legacyName,extra});
 await page.evaluate(()=>lockVault());await page.addScriptTag({path:adapter});
 const made=await page.evaluate(async({source,password,encryptedName,oldLogo})=>{
  const key=await derive(password,bytes(JSON.parse(source.raw).salt)),configRaw=JSON.stringify({parish:encryptedName,place:"Lugar ficticio",priest:"Sacerdote ficticio",locality:"Localidad ficticia",logo:oldLogo,letterhead:false});
  const plan=await R022C4Atomic.prepare({source:source.raw,rows:source.rows,configRaw,photoRevision:source.photoRevision},key,()=>true);
  await R022C4Atomic.commit(plan,key,()=>true);return {raw:plan.raw,configRaw};
 },{source,password,encryptedName,oldLogo});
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
function onlyKeys(before,after,keys){
 expect(after.local).toEqual(before.local);
 expect(after.entries.filter(([k])=>!keys.includes(k))).toEqual(before.entries.filter(([k])=>!keys.includes(k)));
}
async function configChange(page,name,secret=password){
 await nav(page,'settings');await fill(page,'parish',name);
 page.once('dialog',d=>d.type()==='prompt'?d.accept(secret):d.accept());await click(page,'saveInstitution');await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
}

const preventivePassword='R041 contraseña preventiva ficticia distinta',backupPassword='R041 respaldo independiente ficticio';
async function cleanSeed(page,extra=[],oldLogo=''){
 const source=await seed(page,extra,oldLogo);await page.evaluate(()=>localStorage.removeItem(configId));await enter(page);await editor(page);return source;
}
async function activeData(page){
 return page.evaluate(async()=>{const d=await rcAtomicBackupData(await rcAtomicBackupSnapshot());return {rows:d.rows,config:d.config,photos:d.photos}});
}
const bad='data:image/png;base64,AA==',good='data:image/png;base64,'+png.toString('base64');
function historical(){
 const row={id:'r041-hist',sacrament:'letter',letterType:'Carta oficial',person:'Destinatario ficticio',letterBody:'Contenido ficticio',letterPlace:'Lugar ficticio',issueDate:'2026-01-01',volume:'',folio:'',record:'',act:'',margin:'',created:'2026-01-01T12:00:00.000Z'};
 const issue={id:'r041-issue',recordId:row.id,model:'letter:Carta oficial',version:1,date:row.issueDate,at:'2026-01-01T12:00:00.000Z',status:'issued',data:{...row},institution:{parish:encryptedName,place:'Lugar ficticio',priest:'Sacerdote ficticio',logo:bad,letterhead:true},format:'letter-v1',tree:[{tag:'IMG',style:{},children:[],src:bad},{tag:'IMG',style:{},children:[],src:good},'Texto ficticio']};
 return {...row,expeditions:[issue]};
}
async function upload(page,buffer,mimeType='image/png'){await page.locator('#logoFile').setInputFiles({name:'ficticio.'+(mimeType==='image/jpeg'?'jpg':mimeType.split('/')[1]),mimeType,buffer})}
async function save(page){
 page.once('dialog',d=>d.type()==='prompt'?d.accept(password):d.accept());
 await click(page,'saveInstitution');await expect(page.locator('#configStatus')).toContainText('cifrada guardada y verificada');
}
async function verify(page,format,text){
 await nav(page,'settings');
 if(!await page.locator('#backupPanel').evaluate(el=>el.open))await page.locator('#backupPanel summary').click();
 await page.locator('#backupFile').setInputFiles({name:'ficticio.'+format,mimeType:'application/octet-stream',buffer:Buffer.from(text)});
 await fill(page,'restorePass',backupPassword);await click(page,'backupVerify');
 await expect(page.locator('#backupRestore')).toBeEnabled();
 await expect(page.locator('#backupStatus')).toContainText('Revisión gráfica: 1 logotipo(s) vigente(s) y 2 referencia(s) histórica(s)');
}

const resetPassword='R041 nueva contraseña ficticia independiente';
const recoveryFields=['rcRecoveryCurrent','rcRecoveryBackup','rcRecoveryBackupRepeat','rcRecoveryCode','rcRecoveryNew','rcRecoveryRepeat','rcRecoveryResetBackup','rcRecoveryResetBackupRepeat'];
async function recoveryUI(page,kind,{credential=password,cancel=false,custody=true}={}){
 const reset=kind==='reset',panel=reset?'rcRecoveryGatePanel':'rcRecoveryPanel',button=reset?'rcRecoveryReset':kind==='disable'?'rcRecoveryDisable':'rcRecoveryEnroll';
 if(!reset)await nav(page,'settings');
 await expect(page.locator('#'+panel)).toBeVisible();
 if(!await page.locator('#'+panel).evaluate(el=>el.open))await page.locator('#'+panel+' summary').click();
 const inputs=reset?{rcRecoveryCode:credential,rcRecoveryNew:resetPassword,rcRecoveryRepeat:resetPassword,rcRecoveryResetBackup:preventivePassword,rcRecoveryResetBackupRepeat:preventivePassword}:{rcRecoveryCurrent:credential,rcRecoveryBackup:preventivePassword,rcRecoveryBackupRepeat:preventivePassword};
 for(const [k,v] of Object.entries(inputs))await fill(page,k,v);
 await page.evaluate(id=>{const b=$(id),original=b.onclick;b.onclick=function(...args){const task=original.apply(this,args);if(!task||typeof task.then!=='function')throw Error('Recovery operation not observed');window.r041Task=task;return task}},button);
 const downloads=[],dialogs=[];let code='';
 const dl=d=>downloads.push(d),handler=async d=>{
  const m=d.message();dialogs.push(m);
  if(d.type()==='prompt'&&m.startsWith('Copia esta clave')){code=d.defaultValue();await d.accept(code)}
  else if(d.type()==='prompt'&&m.startsWith('Escribe la clave'))await d.accept(custody?code:'confirmacion-incorrecta');
  else if(d.type()==='confirm'&&m.includes('Comprueba que guardaste')&&cancel)await d.dismiss();
  else if(d.type()==='confirm')await d.accept();
  else await d.dismiss();
 };
 page.on('dialog',handler);page.on('download',dl);
 let status;
 try{
  await click(page,button);status=await page.evaluate(async reset=>{if(!window.r041Task)throw Error('Missing operation');await window.r041Task;return {gate:$('gateStatus').textContent,panel:$(reset?'rcRecoveryGateStatus':'rcRecoveryStatus').textContent,busy}},reset);
 }finally{page.off('dialog',handler);page.off('download',dl)}
 expect(status.busy).toBe(false);
 for(const id of recoveryFields)await expect(page.locator('#'+id)).toHaveValue('');
 const backups=[];for(const d of downloads){expect(d.suggestedFilename()).toMatch(/\.pdoc$/);const txt=await require('node:fs/promises').readFile(await d.path(),'utf8');backups.push(await page.evaluate(async({txt,p})=>{const data=await blockRead(new Blob([txt]),p);return {rows:data.rows,config:data.config,photos:data.photos}},{txt,p:preventivePassword}))}
 return {code,dialogs,status,backups};
}
async function noOldKey(page,oldRaw,oldCode,newRaw){
 return page.evaluate(async({oldRaw,oldCode,newRaw})=>{
  const deny=async fn=>{try{await fn();return false}catch{return true}};
  const old=await rcRecoveryUnwrap(rcAtomicEnvelope(oldRaw),oldCode,()=>{});
  return {oldKeyDenied:await deny(()=>rcAtomicDecode(newRaw,old,()=>true)),oldCodeDenied:await deny(()=>rcRecoveryUnwrap(rcAtomicEnvelope(newRaw),oldCode,()=>{}))};
 },{oldRaw,oldCode,newRaw});
}

async function waitIdle(page){await expect.poll(()=>page.evaluate(()=>busy)).toBe(false)}
async function annulOpen(page){
 await nav(page,'issues');
 await page.locator('#histList').getByRole('button',{name:'Anular expedición',exact:true}).click();
 await expect(page.locator('#anDialog')).toBeVisible();
 await page.locator('#anReason').selectOption({label:'Error en los datos documentales'});
 await fill(page,'anWhy','Razón exclusivamente ficticia');await fill(page,'anWho','Responsable ficticio');await page.locator('#anAccept').check();
}
async function annul(page,p=password){
 await fill(page,'anPass',p);let dialogs=[];const h=async d=>{dialogs.push(d.message());await d.accept()};
 page.on('dialog',h);try{await click(page,'anConfirm');await waitIdle(page)}finally{page.off('dialog',h)}
 await expect(page.locator('#anPass')).toHaveValue('');return dialogs;
}
async function action(page,id,{secret=password,cancel=false,download=false}={}){
 await page.evaluate(id=>{const el=$(id),original=el.onclick;el.onclick=function(...args){const p=original.apply(this,args);window.r042Task=p;return p}},id);
 const alerts=[],files=[];const dl=d=>files.push(d),dh=async d=>{
  if(d.type()==='prompt'){if(cancel)await d.dismiss();else await d.accept(secret)}
  else if(d.type()==='confirm')await d.accept();
  else {alerts.push(d.message());await d.accept()}
 };
 page.on('dialog',dh);page.on('download',dl);
 const pending=download?page.waitForEvent('download'):null;
 try{
  await click(page,id);await page.evaluate(async()=>{await window.r042Task});await waitIdle(page);
  if(pending)await pending;else await page.waitForTimeout(150);
 }finally{page.off('dialog',dh);page.off('download',dl)}
 const texts=[];for(const f of files){expect(f.suggestedFilename()).toMatch(/\.csv$/);texts.push(await require('node:fs/promises').readFile(await f.path(),'utf8'))}
 return {alerts,texts};
}
const fs=require('node:fs');
const fields=['atomicDeleteCurrent','atomicDeleteBackup','atomicDeleteRepeat','atomicDeletePhrase'];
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
async function rotate(page,{final=true,secret=password,revokes=false}={}){
 await rotateFill(page,{atomicRotateCurrent:secret});const seen=[],handler=async d=>{const m=d.message();seen.push(m);if(d.type()==='confirm'&&(!m.includes('Comprueba que guardaste')||final))await d.accept();else await d.dismiss()};
 page.on('dialog',handler);
 try{
  const event=page.waitForEvent('download');await click(page,'atomicRotateCommit');const dl=await event;
  await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);expect(seen.some(m=>m.includes('Comprueba que guardaste'))).toBe(true);
  if(revokes)expect(seen.some(m=>m.includes('La clave de recuperación anterior dejará de servir'))).toBe(true);
  expect(dl.suggestedFilename()).toMatch(/\.pdoc$/);await rotateSecretsCleared(page);
  return fs.readFileSync(await dl.path(),'utf8');
 }finally{page.off('dialog',handler)}
}

const restorePreventive="R022CI preventivo restauración independiente ficticio";
async function verifyR043(page,format,text,p=jsonPassword,good=true){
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

async function digest(page,raw){return page.evaluate(async raw=>b64(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(raw)))),raw)}

async function createForCorrection(page){
 const count=await page.evaluate(()=>vaultRows.length);
 await nav(page,'sac');await click(page,'archiveNew');
 for(const [k,v] of Object.entries({person:'R043 BAUTISMO FICTICIO',volume:'VII',folio:'023',record:'0042',act:'Partida ficticia',date:'2026-01-01'}))await fill(page,k,v);
 await click(page,'archiveSave');await expect.poll(()=>page.evaluate(()=>({busy,count:vaultRows.length}))).toEqual({busy:false,count:count+1});
 return page.evaluate(()=>vaultRows.at(-1));
}
async function correct(page,row,secret=password){
 await nav(page,'archive');await fill(page,'archiveQuery',row.person);await page.locator('#archiveList').getByRole('button',{name:'Corregir',exact:true}).click();
 await fill(page,'person',row.person+' CORREGIDO');await fill(page,'revReason','Razón ficticia R043');await click(page,'archiveSave');await expect(page.locator('#revDialog')).toBeVisible();
 await fill(page,'revPassword',secret);await click(page,'revConfirm');
 await expect.poll(()=>page.evaluate(id=>({busy,person:vaultRows.find(r=>r.id===id)?.person}),row.id)).toEqual({busy:false,person:row.person+' CORREGIDO'});
}
test('R04.3 ciclo único offline de las diez operaciones sensibles: custodia, restauración, revocación y recuperación exacta',async({page,context})=>{
 test.setTimeout(180000);
 await cleanSeed(page,[historical()]);await page.evaluate(()=>navigator.serviceWorker.ready);await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await page.evaluate(()=>lockVault());await locked(page);await context.setOffline(true);
 try{
  await page.reload();await page.bringToFront();await offline(page);await enter(page);await editor(page);
  const origin=await activeData(page);
  const first=await recoveryUI(page,'enroll');expect(first.status.gate).toContain('Clave de recuperación generada');expect(first.backups).toEqual([origin]);await locked(page);
  const firstInv=await inventory(page),firstRaw=canonical(firstInv),firstWrap=JSON.parse(firstRaw).recovery;
  await enter(page);await editor(page);expect(await activeData(page)).toEqual(origin);
  const row=await createForCorrection(page);await correct(page,row);
  const corrected=(await activeData(page)).rows.find(r=>r.id===row.id);
  expect(corrected.revisions).toHaveLength(1);expect(corrected.revisions[0].before).toEqual(row);
  expect(JSON.parse(canonical(await inventory(page))).recovery).toEqual(firstWrap);
  await annulOpen(page);expect((await annul(page)).join(' ')).toContain('Anulación registrada');
  const annulled=(await activeData(page)).rows.find(r=>r.id==='r041-hist').expeditions[0];expect(annulled.status).toBe('void');
  const expectedIssue=structuredClone(origin.rows.find(r=>r.id==='r041-hist').expeditions[0]);expectedIssue.status='void';expectedIssue.annulment=annulled.annulment;expect(annulled).toEqual(expectedIssue);
  await configChange(page,'R043 INSTITUCIÓN FICTICIA MODIFICADA');await expect(page.locator('#configStatus')).toContainText('cifrada guardada y verificada');
  await page.locator('#rcAtomicIdlePanel summary').click();await page.locator('#rcAtomicIdleMinutes').selectOption('5');await action(page,'rcAtomicIdleSave');await expect(page.locator('#rcAtomicIdleStatus')).toContainText('Tiempo de inactividad actualizado');
  const atExports=await inventory(page),complete=await activeData(page);expect(complete.photos).toEqual(origin.photos);
  await nav(page,'admin');await fill(page,'adminQuery','Destinatario');const admin=await action(page,'adminCSV',{download:true});expect(admin.texts[0]).toContain('Destinatario ficticio');
  await nav(page,'docarchive');await fill(page,'daQuery','Destinatario');await expect(page.locator('#daList')).toContainText('Destinatario ficticio');const docs=await action(page,'daCSV',{download:true});expect(docs.texts[0]).toContain('Anulado');
  expect(await inventory(page)).toEqual(atExports);
  const json=await actualBackup(page,'json',password,jsonPassword),pdoc=await actualBackup(page,'pdoc',password,preventivePassword);
  expect(await readPortable(page,json,'json',jsonPassword)).toEqual(complete);expect(await readPortable(page,pdoc,'pdoc',preventivePassword)).toEqual(complete);expect(await inventory(page)).toEqual(atExports);
  expect(json).not.toContain(first.code);expect(pdoc).not.toContain(first.code);
  await configChange(page,'R043 TRANSITORIA');await expect(page.locator('#configStatus')).toContainText('cifrada guardada y verificada');
  const divergent=await activeData(page);expect(divergent.config.parish).not.toBe(complete.config.parish);
  await verifyR043(page,'json',json,jsonPassword);const atRestore=await inventory(page);
  const prevent=await restore(page);await locked(page);expect(await readPortable(page,prevent,'pdoc',restorePreventive)).toEqual(divergent);
  const restored=await transition(page,atRestore,password);
  expect(restored.header.recovery).toEqual(firstWrap);expect(restored.header.salt).toBe(JSON.parse(firstRaw).salt);
  await enter(page);await editor(page);expect(await activeData(page)).toEqual(complete);
  // Regeneration invalidates the first code on the new authenticated state, not historical copies.
  const regenerated=await recoveryUI(page,'enroll');expect(regenerated.backups).toEqual([complete]);expect(regenerated.code).not.toBe(first.code);await locked(page);
  const regenRaw=canonical(await inventory(page));expect(await noOldKey(page,canonical(restored.after),first.code,regenRaw)).toEqual({oldKeyDenied:true,oldCodeDenied:true});
  const wrong=await recoveryUI(page,'reset',{credential:first.code});expect(wrong.status.panel).toContain('Clave de recuperación no válida');expect(wrong.backups).toHaveLength(0);expect(canonical(await inventory(page))).toBe(regenRaw);
  const reset=await recoveryUI(page,'reset',{credential:regenerated.code});expect(reset.status.gate).toContain('Contraseña restablecida y archivo verificado');expect(reset.backups).toEqual([complete]);await locked(page);
  const resetRaw=canonical(await inventory(page));expect(await noOldKey(page,regenRaw,regenerated.code,resetRaw)).toEqual({oldKeyDenied:true,oldCodeDenied:true});
  await attempt(page,password);await closed(page);await enter(page,resetPassword);await editor(page);expect(await activeData(page)).toEqual(complete);
  // An ordinary master change with active recovery must also revoke the recovery code.
  const third=await recoveryUI(page,'enroll',{credential:resetPassword});expect(third.backups).toEqual([complete]);await locked(page);const preRotate=await inventory(page);await enter(page,resetPassword);await editor(page);
  const rotation=await rotate(page,{secret:resetPassword,revokes:true});await locked(page);expect(await readPortable(page,rotation,'pdoc',rotationPreventive)).toEqual(complete);
  const rotated=await transition(page,preRotate,rotatedPassword);expect(rotated.header.recovery).toBeUndefined();expect(await noOldKey(page,canonical(preRotate),third.code,canonical(rotated.after))).toEqual({oldKeyDenied:true,oldCodeDenied:true});
  await attempt(page,resetPassword);await closed(page);await enter(page,rotatedPassword);await editor(page);expect(await activeData(page)).toEqual(complete);
  const beforeDelete=await inventory(page),delBackup=await performDelete(page,{secret:rotatedPassword});expect(await readPortable(page,delBackup,'pdoc',preventivePassword)).toEqual(complete);const tomb=await deleted(page,beforeDelete);
  await page.reload();await page.bringToFront();await offline(page);await expect(page.locator('#atomicReinitPanel')).toBeVisible();await expect(page.locator('#rcRecoveryGatePanel')).toBeHidden();
  await reinitFill(page,{mode:'backup',file:{name:'ficticio.pdoc',text:pdoc},backup:preventivePassword,secret:newPassword});await reinitClick(page);await locked(page);
  const recovered=await transition(page,tomb,newPassword,'bootstrap');expect(recovered.header.recovery).toBeUndefined();expect(recovered.after.local).toEqual(atExports.local);
  await attempt(page,rotatedPassword);await closed(page);await enter(page,newPassword);await editor(page);expect(await activeData(page)).toEqual(complete);expect(await inventory(page)).toEqual(recovered.after);
  await page.evaluate(()=>lockVault());await locked(page);expect(await inventory(page)).toEqual(recovered.after);
  console.log('R043_TEN_SENSITIVE_OK all ten categories, offline, exact records/history/config/photos, both CSV and backup formats, reset/rotation/deletion/reinit and final lock');
 }finally{await context.setOffline(false)}
});
test('R04.3 recuperación desde bloqueo denegada mientras otra pestaña posee el Web Lock, reintento íntegro',async({page,context})=>{
 test.setTimeout(120000);await cleanSeed(page);const initial=await activeData(page);
 const enabled=await recoveryUI(page,'enroll');expect(enabled.status.gate).toContain('Clave de recuperación generada');await locked(page);
 const before=await inventory(page),contender=await context.newPage();
 try{
  await contender.goto(url);await contender.evaluate(()=>new Promise((resolve,reject)=>{
   window.r043Task=navigator.locks.request('parrodoc-storage-critical',async lock=>{if(!lock){reject(Error('Missing lock'));return}
    await new Promise(release=>{window.r043Release=release;resolve(true)});
   }).catch(reject);
  }));
  await page.bringToFront();const denied=await recoveryUI(page,'reset',{credential:enabled.code});expect(denied.status.panel).toContain('Otra operación crítica está en curso');expect(denied.backups).toHaveLength(0);expect(await inventory(page)).toEqual(before);
 }finally{
  await contender.evaluate(async()=>{if(window.r043Release){window.r043Release();await window.r043Task}});await contender.close();await page.bringToFront();
 }
 const retry=await recoveryUI(page,'reset',{credential:enabled.code});expect(retry.status.gate).toContain('Contraseña restablecida y archivo verificado');expect(retry.backups).toEqual([initial]);await locked(page);
 expect(await noOldKey(page,canonical(before),enabled.code,canonical(await inventory(page)))).toEqual({oldKeyDenied:true,oldCodeDenied:true});
 await enter(page,resetPassword);await editor(page);expect(await activeData(page)).toEqual(initial);
 console.log('R043_LOCK_CONTENTION_OK actual shared browser Web Lock denied without writes or downloads, recovery retry exact');
});
