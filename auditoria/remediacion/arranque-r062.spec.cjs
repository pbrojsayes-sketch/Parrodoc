'use strict';
const {test,expect}=require('@playwright/test');
const {createDelivery,DOC_POLICY}=require('../../entrega/servidor-r062.cjs');
const password='R062 contraseña solo de ensayo 123',wrong='R062 otra contraseña solo de ensayo 456';
async function ready(page,lab){
 const response=await page.goto(lab.base);expect(response.headers()['content-security-policy']).toBe(DOC_POLICY);
 await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await expect.poll(()=>page.evaluate(()=>rcShellAdmitted())).toBe(true);
 await expect(page.locator('#atomicFresh')).toBeVisible();await expect(page.locator('#atomicFresh')).toBeEnabled();
 await page.evaluate(()=>{const button=$('atomicFresh'),original=button.onclick;button.onclick=function(...args){globalThis.r062Task=original.apply(this,args);return r062Task}});
}
async function inventory(page){return page.evaluate(async()=>({idb:await rcAtomicDeletionRead(),local:Object.entries(localStorage).sort(),session:Object.entries(sessionStorage).sort()}))}
async function create(page,secret=password,repeat=secret,answer=true){
 await page.locator('#secret').fill(secret);await page.locator('#repeatSecret').fill(repeat);
 let confirmation=null;
 const listener=async d=>{confirmation=d.message();await (answer?d.accept():d.dismiss())};
 page.on('dialog',listener);
 try{await page.locator('#atomicFresh').click();await page.evaluate(async()=>{if(!globalThis.r062Task)throw Error('Falta tarea de creación');await r062Task});await expect.poll(()=>page.evaluate(()=>busy)).toBe(false)}
 finally{page.off('dialog',listener)}
 return confirmation;
}
async function editor(page,secret=password){
 await page.locator('#secret').fill(secret);await page.locator('#unlock').click();await expect(page.locator('#atomicInspection')).toBeVisible();
 await page.locator('#atomicEditorPanel summary').click();await page.locator('#atomicEditorSecret').fill(secret);await page.locator('#atomicEditorOpen').click();await expect(page.locator('#form')).toBeVisible();
}
test('R06.2 primera creación segura por interfaz, cancelación y reapertura offline',async({page,context})=>{
 test.setTimeout(90000);const lab=await createDelivery({prefix:'/fresh/'});
 try{
  await ready(page,lab);const before=await inventory(page);expect(before).toEqual({idb:[],local:[],session:[]});
  expect(await create(page,password,wrong)).toBeNull();await expect(page.locator('#gateStatus')).toContainText('confirma la contraseña');expect(await inventory(page)).toEqual(before);
  expect(await create(page,password,password,false)).toContain('archivo seguro nuevo y vacío');
  await expect(page.locator('#gateStatus')).toContainText('Creación cancelada');expect(await inventory(page)).toEqual(before);
  expect(await create(page)).toContain('archivo seguro nuevo y vacío');await expect(page.locator('#gateStatus')).toContainText('Archivo seguro nuevo verificado');
  await expect(page.locator('#atomicFresh')).toBeHidden();await expect(page.locator('#secret')).toHaveValue('');
  const after=await inventory(page);expect(after.local).toEqual([]);expect(after.session).toEqual([]);expect(after.idb.map(x=>x[0]).sort()).toEqual(['@photo-revision','@vault-v2']);
  const raw=after.idb.find(x=>x[0]==='@vault-v2')[1],envelope=JSON.parse(raw);expect(envelope.atomicConfig).toBe(1);expect(raw).not.toContain(password);
  await editor(page);expect(await page.evaluate(async()=>({rows:archiveRead(),config:(await rcAtomicDecode(vaultRaw,vaultKey,()=>true)).configRaw,receipt:(await rcAtomicDecode(vaultRaw,vaultKey,()=>true)).receipt.operation}))).toEqual({rows:[],config:null,receipt:'bootstrap'});
  await page.locator('#lockNow').click();await context.setOffline(true);const response=await page.reload();expect(response.fromServiceWorker()).toBe(true);
  await expect(page.locator('#unlock')).toBeEnabled();await expect(page.locator('#atomicFresh')).toBeHidden();await editor(page);
  expect(await inventory(page)).toEqual(after);await page.locator('#lockNow').click();
  console.log('R062_FRESH_OK UI-only atomic first start, exact empty origin, no secret plaintext, cancel, offline reopen');
 }finally{await context.setOffline(false);await lab.close()}
});
test('R06.2 no sobrescribir datos anteriores ni residuos desconocidos',async({page})=>{
 test.setTimeout(60000);const lab=await createDelivery({prefix:'/residue/'});
 try{
  await ready(page,lab);
  await page.evaluate(()=>localStorage.setItem('parrodoc.test.baptisms.v1','[{"synthetic":"R062"}]'));
  let before=await inventory(page);expect(await create(page)).toBeNull();await expect(page.locator('#gateStatus')).toContainText('No se creó el archivo seguro');expect(await inventory(page)).toEqual(before);
  await page.evaluate(async()=>{localStorage.removeItem('parrodoc.test.baptisms.v1');const db=await photoDB();await new Promise((resolve,reject)=>{const t=db.transaction('encrypted','readwrite');t.objectStore('encrypted').add('R062 RESIDUO FICTICIO','r062-unknown');t.oncomplete=resolve;t.onabort=reject})});
  before=await inventory(page);expect(await create(page)).toBeNull();await expect(page.locator('#gateStatus')).toContainText('No se creó el archivo seguro');expect(await inventory(page)).toEqual(before);
  console.log('R062_RESIDUE_OK exact legacy local and unknown IDB residue retained; no writes');
 }finally{await lab.close()}
});
test('R06.2 exclusión Web Lock y segunda pestaña con puerta antigua',async({page,context})=>{
 test.setTimeout(90000);const lab=await createDelivery({prefix:'/race/'});
 try{
  await ready(page,lab);
  await page.evaluate(()=>new Promise(resolve=>{navigator.locks.request('parrodoc-storage-critical',async()=>{resolve();await new Promise(r=>window.r062Release=r)})}));
  const before=await inventory(page);expect(await create(page)).toBeNull();await expect(page.locator('#gateStatus')).toContainText('Otra operación crítica');expect(await inventory(page)).toEqual(before);
  await page.evaluate(()=>window.r062Release());await expect.poll(()=>page.evaluate(async()=>!(await navigator.locks.query()).held.some(x=>x.name==='parrodoc-storage-critical'))).toBe(true);
  const other=await context.newPage();await ready(other,lab);await page.bringToFront();
  expect(await create(page)).toContain('archivo seguro nuevo y vacío');await expect(page.locator('#gateStatus')).toContainText('Archivo seguro nuevo verificado');const after=await inventory(page);
  await other.bringToFront();expect(await create(other,wrong)).toBeNull();await expect(other.locator('#gateStatus')).toContainText('No se creó el archivo seguro');expect(await inventory(other)).toEqual(after);
  await other.reload();await expect(other.locator('#unlock')).toBeEnabled();await editor(other);expect(await inventory(other)).toEqual(after);
  console.log('R062_RACE_OK lock contention and stale second tab cannot overwrite existing atomic vault');
 }finally{await lab.close()}
});
