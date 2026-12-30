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

const {spawnSync}=require('node:child_process');
async function pdfFixture(page,id,heading,expected,forbidden,size){
 const prep=await action(page,id);expect(prep.alerts).toHaveLength(0);
 await expect(page.locator('#daDialog')).toBeVisible();await expect(page.locator('#daPreview')).toContainText(heading);
 const previous=await inventory(page);
 // Observe the real authorized print sink; defer only its final cleanup for CDP PDF capture.
 // Other tests separately exercise ordinary cleanup and error cleanup without this instrument.
 await page.evaluate(()=>{
  const clear=daPrintClear,print=window.print;
  const observation={calls:0,hold:false,restore:()=>{daPrintClear=clear;window.print=print;clear()}};
  window.r051Observation=observation;
  daPrintClear=function(){if(observation.hold){observation.hold=false;return}clear()};
  window.print=()=>{const area=$('daPrintArea');observation.calls++;observation.hold=true;observation.layout={parent:area.parentElement.tagName,rects:area.getClientRects().length,active:document.body.classList.contains('daPrinting'),form:$('form').getClientRects().length,paper:$('paper').getClientRects().length,gate:$('gate').getClientRects().length,rp:$('rpPrint').getClientRects().length,style:$('daPageStyle').textContent,text:area.textContent}};
 });
 try{
  await page.emulateMedia({media:'print'});await page.evaluate(()=>$('daPrint').onclick());
  const o=await page.evaluate(()=>({calls:window.r051Observation.calls,layout:window.r051Observation.layout}));
  expect(o.calls).toBe(1);expect(o.layout).toMatchObject({parent:'MAIN',active:true,form:0,paper:0,gate:0,rp:0});expect(o.layout.rects).toBeGreaterThan(0);
  expect(o.layout.style).toContain(size[0]>size[1]?'landscape':'portrait');expect(o.layout.text).toContain(heading);
  const pdf=await page.pdf({preferCSSPageSize:true,displayHeaderFooter:false,printBackground:true});expect(pdf.subarray(0,5).toString()).toBe('%PDF-');
  const extract=spawnSync('pdftotext',['-enc','UTF-8','-','-'],{input:pdf,encoding:'utf8',timeout:15000,maxBuffer:2*1024*1024});
  expect(extract.error).toBeUndefined();expect(extract.status).toBe(0);
  const t=extract.stdout.replace(/\s+/gu,' ').trim();expect(t).toContain(heading);
  for(const x of expected)expect(t).toContain(x);
  for(const x of forbidden)expect(t).not.toContain(x);
  expect(t).not.toMatch(/correlativo|código QR|código de barras/i);
  const info=spawnSync('pdfinfo',['-'],{input:pdf,encoding:'utf8',timeout:15000,maxBuffer:1024*1024});
  expect(info.error).toBeUndefined();expect(info.status).toBe(0);const m=info.stdout.match(/Page size:\s+([\d.]+)\s+x\s+([\d.]+)\s+pts/);expect(m).not.toBeNull();
  expect(Math.abs(Number(m[1])-size[0])).toBeLessThan(1);expect(Math.abs(Number(m[2])-size[1])).toBeLessThan(1);
  console.log('R051_PDF_TEXT_OK '+heading+' '+size.join('x')+' actual PDF text and isolation verified; synthetic only');
 }finally{await page.evaluate(()=>{window.r051Observation.restore();delete window.r051Observation});await page.emulateMedia({media:'screen'})}
 expect(await page.evaluate(()=>!busy&&!daAuthorizedPreview&&$('daPrintArea').hidden&&!$('daPrintArea').textContent&&!$('daPreview').textContent&&!$('daPageStyle')&&!document.body.classList.contains('daPrinting'))).toBe(true);
 expect(await inventory(page)).toEqual(previous);
}
test('R05.1 índices administrativo/documental e informe offline: PDF con texto, orientación, selección y área aislada',async({page,context})=>{
 test.setTimeout(120000);
 const first=historical(),second=structuredClone(first);second.id='r051-excluded';second.person='EXCLUIDO FICTICIO';second.expeditions[0].id='r051-excluded-issue';second.expeditions[0].recordId=second.id;second.expeditions[0].data.id=second.id;second.expeditions[0].data.person=second.person;
 await cleanSeed(page,[first,second]);const before=await inventory(page);await context.setOffline(true);
 try{
  const exclude=['EXCLUIDO FICTICIO','r041-hist','r041-issue','r051-excluded','r051-excluded-issue'];
  await nav(page,'admin');await fill(page,'adminQuery','Destinatario');
  await pdfFixture(page,'adminPDF','ÍNDICE ADMINISTRATIVO',['Destinatario ficticio','1 documentos'],exclude,[792,612]);
  await nav(page,'docarchive');await fill(page,'daQuery','Destinatario');await expect(page.locator('#daList')).toContainText('Destinatario ficticio');
  await pdfFixture(page,'daIndex','Índice de documentos expedidos',['Destinatario ficticio','Total documental'],exclude,[792,612]);
  await pdfFixture(page,'daReport','Informe de actividad documental',['Expediciones confirmadas','Total documental'],[...exclude,'Destinatario ficticio'],[612,792]);
  expect(await inventory(page)).toEqual(before);
 }finally{await context.setOffline(false)}
});
test('R05.1 PDF requiere reautorización, selección vigente y sesión válida; fallo de impresión limpia sin escribir',async({page})=>{
 test.setTimeout(120000);await cleanSeed(page,[historical()]);const before=await inventory(page);await nav(page,'admin');await fill(page,'adminQuery','Destinatario');
 const cancel=await action(page,'adminPDF',{cancel:true});expect(cancel.alerts.join(' ')).toContain('Operación cancelada');await expect(page.locator('#daDialog')).toBeHidden();
 const wrong=await action(page,'adminPDF',{secret:'R051 credencial negativa ficticia'});expect(wrong.alerts.join(' ')).toContain('Contraseña incorrecta');await expect(page.locator('#daDialog')).toBeHidden();
 await action(page,'adminPDF');await expect(page.locator('#daDialog')).toBeVisible();
 await page.evaluate(()=>{window.r051Calls=0;window.r051OriginalPrint=window.print;window.print=()=>{window.r051Calls++;throw Error('R051 fallo ficticio de impresión')};$('adminQuery').value='distinto'});
 const alerted=[];const handler=async d=>{alerted.push(d.message());await d.accept()};page.on('dialog',handler);
 try{await page.evaluate(()=>$('daPrint').onclick())}finally{page.off('dialog',handler)}
 expect(alerted.join(' ')).toContain('Los datos cambiaron');expect(await page.evaluate(()=>window.r051Calls)).toBe(0);await expect(page.locator('#daDialog')).toBeHidden();
 await nav(page,'docarchive');await fill(page,'daQuery','Destinatario');await expect(page.locator('#daList')).toContainText('Destinatario ficticio');await action(page,'daIndex');await expect(page.locator('#daDialog')).toBeVisible();
 await page.emulateMedia({media:'print'});await page.evaluate(()=>$('daPrint').onclick());await page.emulateMedia({media:'screen'});
 expect(await page.evaluate(()=>({calls:window.r051Calls,clean:!busy&&!daAuthorizedPreview&&$('daPrintArea').hidden&&!$('daPrintArea').textContent&&!$('daPreview').textContent&&!$('daPageStyle')&&!document.body.classList.contains('daPrinting')}))).toEqual({calls:1,clean:true});
 await action(page,'daReport');await expect(page.locator('#daDialog')).toBeVisible();await page.evaluate(()=>lockVault());await locked(page);
 await page.evaluate(()=>$('daPrint').onclick());expect(await page.evaluate(()=>({calls:window.r051Calls,clean:$('daPrintArea').hidden&&!$('daPrintArea').textContent&&!$('daPreview').textContent&&!$('daPageStyle')&&!document.body.classList.contains('daPrinting')}))).toEqual({calls:1,clean:true});
 await page.evaluate(()=>{window.print=window.r051OriginalPrint});expect(await inventory(page)).toEqual(before);
});
