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
test('R04.1 alta real, custodia y recuperación offline desde bloqueo: datos y fotografías exactos, contraseña anterior retirada',async({page,context})=>{
 test.setTimeout(120000);await cleanSeed(page,[historical()],bad);
 const before=await inventory(page),expected=await activeData(page),enroll=await recoveryUI(page,'enroll');
 expect(enroll.status.gate).toContain('Clave de recuperación generada y archivo verificado');expect(enroll.backups).toEqual([expected]);expect(enroll.code).toMatch(/^[A-Za-z0-9+/]{43}=$/);
 await locked(page);const enabled=await inventory(page),raw=canonical(enabled);expect(JSON.parse(raw).salt).not.toBe(JSON.parse(canonical(before)).salt);
 expect(JSON.stringify(enabled)).not.toContain(enroll.code);expect(enabled.local).toEqual(before.local);
 await enter(page);await editor(page);expect(await activeData(page)).toEqual(expected);
 await configChange(page,'NOMBRE FICTICIO ACTUALIZADO');await expect(page.locator('#configStatus')).toContainText('cifrada guardada y verificada');
 const edited=await inventory(page),saved=await activeData(page);
 expect(JSON.parse(canonical(edited)).recovery).toEqual(JSON.parse(raw).recovery);
 await page.evaluate(()=>lockVault());await locked(page);
 const wrong=await recoveryUI(page,'reset',{credential:'no-es-una-clave'});expect(wrong.status.panel).toContain('Clave de recuperación no válida');expect(wrong.backups).toHaveLength(0);expect(await inventory(page)).toEqual(edited);
 await context.setOffline(true);
 const reset=await recoveryUI(page,'reset',{credential:enroll.code});expect(reset.status.gate).toContain('Contraseña restablecida y archivo verificado');expect(reset.backups).toEqual([saved]);
 await locked(page);const after=await inventory(page),newRaw=canonical(after);expect(JSON.parse(newRaw).recovery).toBeUndefined();expect(after.local).toEqual(before.local);
 expect(await noOldKey(page,canonical(edited),enroll.code,newRaw)).toEqual({oldKeyDenied:true,oldCodeDenied:true});
 await attempt(page,password);await closed(page);await context.setOffline(false);await enter(page,resetPassword);await editor(page);expect(await activeData(page)).toEqual(saved);
});
test('R04.1 regeneración y desactivación recifran el estado, código anterior no abre y cabecera manipulada no autentica',async({page})=>{
 test.setTimeout(120000);await cleanSeed(page);const expected=await activeData(page);
 const first=await recoveryUI(page,'enroll');await locked(page);const a=canonical(await inventory(page));expect(first.status.gate).toContain('Clave de recuperación generada');
 await enter(page);await editor(page);const second=await recoveryUI(page,'enroll');await locked(page);const b=canonical(await inventory(page));expect(second.status.gate).toContain('Clave de recuperación generada');expect(second.code).not.toBe(first.code);
 expect(await noOldKey(page,a,first.code,b)).toEqual({oldKeyDenied:true,oldCodeDenied:true});
 const tamper=await page.evaluate(async({raw,p})=>{
  const original=JSON.parse(raw),key=await derive(p,bytes(original.salt)),missing={...original};delete missing.recovery;
  const substituted=structuredClone(original);substituted.recovery.id=crypto.randomUUID();
  const denied=[];for(const h of [missing,substituted])try{await rcAtomicDecode(JSON.stringify(h),key,()=>true);denied.push(false)}catch{denied.push(true)}
  return denied;
 },{raw:b,p:password});expect(tamper).toEqual([true,true]);
 await enter(page);await editor(page);expect(await activeData(page)).toEqual(expected);
 const disabled=await recoveryUI(page,'disable');expect(disabled.status.gate).toContain('Clave de recuperación desactivada');expect(disabled.backups).toEqual([expected]);await locked(page);
 const c=canonical(await inventory(page));expect(JSON.parse(c).recovery).toBeUndefined();expect(await noOldKey(page,b,second.code,c)).toEqual({oldKeyDenied:true,oldCodeDenied:true});
 await enter(page);await editor(page);expect(await activeData(page)).toEqual(expected);
});
test('R04.1 contraseña incorrecta, cancelación o custodia no confirmada y residuo desconocido no cambian el archivo',async({page})=>{
 test.setTimeout(120000);await cleanSeed(page);const before=await inventory(page),expected=await activeData(page);
 const short=await recoveryUI(page,'enroll',{credential:'incorrecta'});expect(short.status.panel).toContain('Confirma las contraseñas de 12 a 128 caracteres');expect(short.backups).toHaveLength(0);expect(await inventory(page)).toEqual(before);
 const wrong=await recoveryUI(page,'enroll',{credential:'R041 contraseña incorrecta ficticia 2026'});expect(wrong.status.panel).toContain('Contraseña maestra no válida');expect(wrong.backups).toHaveLength(0);expect(await inventory(page)).toEqual(before);
 const cancel=await recoveryUI(page,'enroll',{cancel:true});expect(cancel.status.panel).toContain('Operación cancelada');expect(cancel.backups).toEqual([expected]);expect(await inventory(page)).toEqual(before);
 const unconfirmed=await recoveryUI(page,'enroll',{custody:false});expect(unconfirmed.status.panel).toContain('No se confirmó la custodia');expect(unconfirmed.backups).toEqual([expected]);expect(await inventory(page)).toEqual(before);
 await page.evaluate(async()=>{const db=await photoDB();await new Promise((resolve,reject)=>{const tx=db.transaction('encrypted','readwrite');tx.objectStore('encrypted').put({fixture:true},'r041-unknown');tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)})});
 const residual=await inventory(page),denied=await recoveryUI(page,'enroll');expect(denied.status.panel).toContain('objetos residuales o desconocidos');expect(denied.backups).toHaveLength(0);expect(await inventory(page)).toEqual(residual);
});
test('R04.1 aborto real al recifrar fotografía en recuperación: inventario anterior íntegro y reintento válido',async({page})=>{
 test.setTimeout(120000);await cleanSeed(page);const expected=await activeData(page);
 const enabled=await recoveryUI(page,'enroll');expect(enabled.status.gate).toContain('Clave de recuperación generada');await locked(page);const before=await inventory(page);
 await page.evaluate(()=>{
  const original=IDBObjectStore.prototype.add;window.r041OriginalAdd=original;window.r041Aborted=false;
  IDBObjectStore.prototype.add=function(value,key){const q=original.apply(this,arguments);if(this.name==='encrypted'&&typeof key==='string'&&key.includes('|')&&!window.r041Aborted){
   const tx=this.transaction;q.addEventListener('success',()=>{window.r041Aborted=true;tx.abort()},{once:true})
  }return q}
 });
 const aborted=await recoveryUI(page,'reset',{credential:enabled.code});expect(aborted.status.gate).toContain('No se confirmó el recifrado');expect(aborted.backups).toEqual([expected]);
 expect(await page.evaluate(()=>window.r041Aborted)).toBe(true);expect(await inventory(page)).toEqual(before);
 await page.evaluate(()=>{IDBObjectStore.prototype.add=window.r041OriginalAdd});await locked(page);
 const retry=await recoveryUI(page,'reset',{credential:enabled.code});expect(retry.status.gate).toContain('Contraseña restablecida y archivo verificado');await locked(page);await enter(page,resetPassword);await editor(page);expect(await activeData(page)).toEqual(expected);
});
