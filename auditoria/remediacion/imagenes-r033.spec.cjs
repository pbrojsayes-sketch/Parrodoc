'use strict';
const {test,expect}=require('@playwright/test');
const path=require('node:path');
const url='http://127.0.0.1:8765/',password='R033 credencial exclusivamente ficticia 2026',legacyName='R033 LEGADO LOCAL FICTICIO',encryptedName='R033 INSTITUCIÓN CIFRADA FICTICIA';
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
  const rows=[{...Object.fromEntries(recordKeys.map(k=>[k,'R033 FICTICIO '+k])),id:'r033-fixture',sacrament:'baptism'},...extra];
  localStorage.setItem(configId,JSON.stringify({parish:legacyName,logo:'',letterhead:true}));
  await persistRows(rows);
  const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;const ctx=canvas.getContext('2d');ctx.fillStyle='#42618c';ctx.fillRect(0,0,2,2);
  await photoWrite(rows[0].id,{items:[{id:'r033-photo',kind:photoKinds[0],data:canvas.toDataURL('image/png')}],removed:[]},null);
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

const preventivePassword='R033 contraseña preventiva ficticia distinta',backupPassword='R033 respaldo independiente ficticio';
async function cleanSeed(page,extra=[],oldLogo=''){
 const source=await seed(page,extra,oldLogo);await page.evaluate(()=>localStorage.removeItem(configId));await enter(page);await editor(page);return source;
}
async function activeData(page){
 return page.evaluate(async()=>{const d=await rcAtomicBackupData(await rcAtomicBackupSnapshot());return {rows:d.rows,config:d.config,photos:d.photos}});
}
const bad='data:image/png;base64,AA==',good='data:image/png;base64,'+png.toString('base64');
function historical(){
 const row={id:'r033-hist',sacrament:'letter',letterType:'Carta oficial',person:'Destinatario ficticio',letterBody:'Contenido ficticio',letterPlace:'Lugar ficticio',issueDate:'2026-01-01',volume:'',folio:'',record:'',act:'',margin:'',created:'2026-01-01T12:00:00.000Z'};
 const issue={id:'r033-issue',recordId:row.id,model:'letter:Carta oficial',version:1,date:row.issueDate,at:'2026-01-01T12:00:00.000Z',status:'issued',data:{...row},institution:{parish:encryptedName,place:'Lugar ficticio',priest:'Sacerdote ficticio',logo:bad,letterhead:true},format:'letter-v1',tree:[{tag:'IMG',style:{},children:[],src:bad},{tag:'IMG',style:{},children:[],src:good},'Texto ficticio']};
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
test('R03.3 logotipo nuevo real PNG JPEG WebP: bytes exactos, reautenticación y reapertura',async({page})=>{
 await cleanSeed(page);await nav(page,'settings');const before=await inventory(page);
 for(const mime of ['image/png','image/jpeg','image/webp']){
  const raw=await page.evaluate(mime=>{const c=document.createElement('canvas');c.width=9;c.height=7;const x=c.getContext('2d');x.fillStyle='#28496a';x.fillRect(0,0,9,7);return c.toDataURL(mime)},mime);
  expect(raw.startsWith('data:'+mime+';base64,')).toBe(true);await upload(page,Buffer.from(raw.split(',')[1],'base64'),mime);
  await expect(page.locator('#logoPreview')).toHaveAttribute('src',raw);await save(page);
  const after=await inventory(page),data=await decoded(page,canonical(after));expect(JSON.parse(data.configRaw).logo).toBe(raw);onlyKeys(before,after,['@vault-v2']);
  await page.evaluate(()=>lockVault());await locked(page);await enter(page);await editor(page);await nav(page,'settings');await expect(page.locator('#logoPreview')).toHaveAttribute('src',raw);
 }
});
test('R03.3 archivo dañado o MIME falso: rechazo sin cambiar logotipo ni inventario; validación en commit',async({page})=>{
 await cleanSeed(page,[],good);await nav(page,'settings');const before=await inventory(page);
 for(const [buffer,mime] of [[Buffer.from([0]),'image/png'],[png,'image/jpeg']]){
  await upload(page,buffer,mime);await expect(page.locator('#configStatus')).toContainText('Logotipo inválido');await expect(page.locator('#logoPreview')).toHaveAttribute('src',good);expect(await inventory(page)).toEqual(before);
 }
 const denied=await page.evaluate(async bad=>{try{const cfg=JSON.parse(rcAtomicEditor.configRaw);cfg.logo=bad;await rcAtomicEditCommit({rows:structuredClone(vaultRows),configRaw:JSON.stringify(cfg),purpose:'institution'});return false}catch{return true}},bad);
 expect(denied).toBe(true);await locked(page);expect(await inventory(page)).toEqual(before);
});
test('R03.3 original gráfico no compatible: se conserva en cambio de nombre y se corrige únicamente por acción explícita',async({page})=>{
 await cleanSeed(page,[historical()],bad);await nav(page,'settings');const before=await inventory(page);
 await expect(page.locator('#logoPreview')).toBeHidden();await expect(page.locator('#logoPreview')).not.toHaveAttribute('src',bad);
 await expect(page.locator('#configStatus')).toContainText('original cifrado');
 const reviewed=await page.evaluate(()=>{const data=vaultRows.find(r=>r.id==='r033-hist').expeditions[0];return {hidden:issueNode(data.tree[0]).textContent,valid:issueNode(data.tree[1]).getAttribute('src'),raw:data.tree[0].src}});
 expect(reviewed).toEqual({hidden:'[Logotipo no compatible: original conservado]',valid:good,raw:bad});
 await fill(page,'parish','NOMBRE FICTICIO EDITADO');await save(page);
 const changed=await inventory(page),d=await decoded(page,canonical(changed));expect(JSON.parse(d.configRaw).logo).toBe(bad);expect(d.rows).toEqual((await decoded(page,canonical(before))).rows);onlyKeys(before,changed,['@vault-v2']);
 await upload(page,png);await expect(page.locator('#logoPreview')).toHaveAttribute('src',good);await save(page);
 const after=await inventory(page);expect(JSON.parse((await decoded(page,canonical(after))).configRaw).logo).toBe(good);onlyKeys(before,after,['@vault-v2']);
 await click(page,'removeLogo');await save(page);expect(JSON.parse((await decoded(page,canonical(await inventory(page)))).configRaw).logo).toBe('');
});
test('R03.3 JSON y PDOC auténticos: aviso gráfico, cancelación exacta y recuperación con originales',async({page})=>{
 await cleanSeed(page);const before=await inventory(page);let target;
 await page.evaluate(()=>{const b=$('backupRestore'),original=b.onclick;b.onclick=function(...args){window.r033Restore=original.apply(this,args);return window.r033Restore}});
 const restore=async()=>{await click(page,'backupRestore');return page.evaluate(async()=>{await window.r033Restore;return $('gateStatus').textContent})};
 for(const format of ['json','pdoc']){
  target=await page.evaluate(async({format,h,bad,p})=>{const d=await rcAtomicBackupData(await rcAtomicBackupSnapshot());d.config.logo=bad;d.rows.push(h);const result=await rcAtomicEncodePortable(d,p,format,()=>{});return {text:format==='json'?result:await result.text(),rows:d.rows,config:d.config,photos:d.photos}},{format,h:historical(),bad,p:backupPassword});
  await verify(page,format,target.text);const dialogs=[],cancel=d=>{dialogs.push(d.message());return d.dismiss()};page.on('dialog',cancel);
  try{await restore()}finally{page.off('dialog',cancel)}
  expect(dialogs).toHaveLength(1);expect(dialogs[0]).toContain('¿Aceptas conservar estas referencias originales?');expect(await inventory(page)).toEqual(before);
 }
 const dialogs=[],accept=d=>{dialogs.push(d.message());return d.type()==='prompt'?d.accept(d.message().includes('Confirma la contraseña de acceso')?password:preventivePassword):d.accept()};page.on('dialog',accept);
 try{const event=page.waitForEvent('download');const [status]=await Promise.all([restore(),event]);expect(status).toContain('Archivo restaurado y verificado');await locked(page)}finally{page.off('dialog',accept)}
 expect(dialogs.filter(m=>m.includes('¿Aceptas conservar estas referencias originales?'))).toHaveLength(2);
 await enter(page);await editor(page);await nav(page,'settings');await expect(page.locator('#logoPreview')).toBeHidden();expect(await activeData(page)).toEqual({rows:target.rows,config:target.config,photos:target.photos});
});
test('R03.3 bloqueo durante decodificación del logotipo: no publica resultado tardío ni escribe',async({page})=>{
 await cleanSeed(page);await nav(page,'settings');const before=await inventory(page);
 await page.evaluate(()=>{const orig=HTMLImageElement.prototype.decode;window.r033Paused=false;HTMLImageElement.prototype.decode=async function(){window.r033Paused=true;await new Promise(r=>window.r033Resume=r);return orig.call(this)}});
 await upload(page,png);await expect.poll(()=>page.evaluate(()=>window.r033Paused)).toBe(true);
 await page.evaluate(()=>lockVault());await locked(page);await page.evaluate(()=>window.r033Resume());await expect(page.locator('#logoPreview')).not.toHaveAttribute('src',good);expect(await inventory(page)).toEqual(before);
});


// R03.4 — Combined controls; all previous R03.3 assertions remain unchanged.
async function mixedPortable(page,format,variant='valid'){
 return page.evaluate(async({format,variant,h,bad,p})=>{
  const d=await rcAtomicBackupData(await rcAtomicBackupSnapshot());
  // Preserve a document with a current semantic observation, plus the
  // authentic historical snapshots and their original graphic references.
  d.rows.push({...h,person:''});
  d.config.logo=bad;
  const ph=d.photos[0],original=ph.items[0];
  ph.items=Array.from({length:variant==='overflow'?13:12},(_,i)=>{
   const c=document.createElement('canvas');c.width=5+i;c.height=4;
   const ctx=c.getContext('2d');ctx.fillStyle='rgb('+i+',65,140)';ctx.fillRect(0,0,c.width,c.height);
   return {...original,id:'r034-photo-'+i,data:c.toDataURL(['image/png','image/jpeg','image/webp'][i%3])};
  });
  if(variant==='invalid')ph.items[11].data=bad;
  const encoded=await rcAtomicEncodePortable(d,p,format,()=>{});
  return {text:format==='json'?encoded:await encoded.text(),rows:d.rows,config:d.config,photos:d.photos};
 },{format,variant,h:historical(),bad,p:backupPassword});
}
async function observeR034Restore(page){
 await page.evaluate(()=>{
  const b=$('backupRestore'),h=b.onclick;let seq=0;
  b.onclick=function(...args){const task=h.apply(this,args);if(!task||typeof task.then!=='function')throw Error('Real restore task missing');
   window.r034RestoreObservation={id:++seq,task};return task};
 });
 let seq=0;
 return async()=>{
  await click(page,'backupRestore');
  const result=await page.evaluate(async()=>{const o=window.r034RestoreObservation;if(!o)throw Error('Restore not observed');await o.task;
   return {id:o.id,busy,status:$('backupStatus').textContent,gate:$('gateStatus').textContent}});
  expect(result.id).toBe(++seq);expect(result.busy).toBe(false);return result;
 };
}
test('R03.4 conjunto documental, gráfico y fotográfico: 12 originales, avisos acumulados y recuperación exacta',async({page})=>{
 test.setTimeout(120000);
 await cleanSeed(page);const before=await inventory(page),original=await activeData(page),restore=await observeR034Restore(page);
 const accepts=[],cancelledDownload=[],track=d=>cancelledDownload.push(d.suggestedFilename());page.on('download',track);
 let target;
 for(const format of ['json','pdoc']){
  target=await mixedPortable(page,format);
  expect(target.photos[0].items).toHaveLength(12);
  expect(target.photos[0].items.slice(0,3).map(x=>x.data.split(';')[0])).toEqual(['data:image/png','data:image/jpeg','data:image/webp']);
  await verify(page,format,target.text);
  await expect(page.locator('#backupStatus')).toContainText('Revisión documental necesaria:');
  const warnings=[],cancel=d=>{warnings.push(d.message());return d.dismiss()};page.on('dialog',cancel);
  try{await restore()}finally{page.off('dialog',cancel)}
  expect(warnings).toHaveLength(1);
  expect(warnings[0]).toContain('¿Aceptas conservarlos tal como están?');
  expect(warnings[0]).toContain('¿Aceptas conservar estas referencias originales?');
  await expect(page.locator('#backupRestore')).toBeEnabled();expect(await inventory(page)).toEqual(before);
 }
 page.off('download',track);expect(cancelledDownload).toEqual([]);
 const handler=d=>{accepts.push(d.message());return d.type()==='prompt'?d.accept(d.message().includes('Confirma la contraseña de acceso')?password:preventivePassword):d.accept()};page.on('dialog',handler);
 try{
  const event=page.waitForEvent('download'),[out,dl]=await Promise.all([restore(),event]);
  expect(out.gate).toContain('Archivo restaurado y verificado');await locked(page);
  const txt=await require('node:fs/promises').readFile(await dl.path(),'utf8');
  const preventive=await page.evaluate(async({txt,p})=>{const d=await blockRead(new Blob([txt]),p);return {rows:d.rows,config:d.config,photos:d.photos}},{txt,p:preventivePassword});
  expect(preventive).toEqual(original);
 }finally{page.off('dialog',handler)}
 expect(accepts.filter(x=>x.includes('¿Aceptas conservarlos tal como están?')&&x.includes('¿Aceptas conservar estas referencias originales?'))).toHaveLength(2);
 await enter(page);await editor(page);expect(await activeData(page)).toEqual({rows:target.rows,config:target.config,photos:target.photos});
 const id=target.photos[0].recordId,mini=await page.evaluate(id=>miniRead(id),id);
 expect(mini.count).toBe(12);expect(mini.items[0].data).toBe(target.photos[0].items[0].data);
 await nav(page,'settings');await expect(page.locator('#logoPreview')).toBeHidden();
 const report=await page.evaluate(()=>{const r=vaultRows.find(x=>x.id==='r033-hist'),i=r.expeditions[0];return {document:rcDocReview(vaultRows).review,invalid:issueNode(i.tree[0]).textContent,valid:issueNode(i.tree[1]).getAttribute('src')}});
 expect(report.document).toBeGreaterThan(0);expect(report.invalid).toBe('[Logotipo no compatible: original conservado]');expect(report.valid).toBe(good);
 await page.evaluate(()=>lockVault());await locked(page);
});
test('R03.4 foto dañada o exceso de 12: JSON y PDOC no restaurables aunque los avisos documentales sean aceptables',async({page})=>{
 test.setTimeout(120000);
 await cleanSeed(page);const before=await inventory(page);
 page.setDefaultTimeout(15000);
 await nav(page,'settings');
 if(!await page.locator('#backupPanel').evaluate(el=>el.open))await page.locator('#backupPanel summary').click();
 await expect(page.locator('#backupPanel')).toHaveJSProperty('open',true);
 await expect(page.locator('#restorePass')).toBeVisible();
 await page.evaluate(()=>{const b=$('backupVerify'),h=b.onclick;let serial=0;b.onclick=function(...args){
  const task=h.apply(this,args);if(!task||typeof task.then!=='function')throw Error('Real verification task missing');
  window.r034VerifyObservation={id:++serial,task};return task}});
 let serial=0;
 const verifyTarget=async(format,target)=>{
  await page.locator('#backupFile').setInputFiles({name:'r034-ficticio.'+format,mimeType:'application/octet-stream',buffer:Buffer.from(target.text)});
  await fill(page,'restorePass',backupPassword);await click(page,'backupVerify');
  const out=await page.evaluate(async()=>{const o=window.r034VerifyObservation;if(!o)throw Error('Verification not observed');await o.task;return {id:o.id,busy,valid:!!verified,status:$('backupStatus').textContent}});
  expect(out.id).toBe(++serial);expect(out.busy).toBe(false);return out;
 };
 for(const format of ['json','pdoc']){
  const ok=await verifyTarget(format,await mixedPortable(page,format));
  expect(ok.valid).toBe(true);await expect(page.locator('#backupRestore')).toBeEnabled();expect(await inventory(page)).toEqual(before);
  for(const variant of ['invalid','overflow']){
   const result=await verifyTarget(format,await mixedPortable(page,format,variant));
   expect(result.valid).toBe(false);expect(result.status).not.toContain('Respaldo válido criptográficamente');
   if(variant==='invalid')expect(result.status).toContain('Fotografía inválida o no compatible');
   await expect(page.locator('#backupRestore')).toBeDisabled();expect(await inventory(page)).toEqual(before);
  }
 }
});
