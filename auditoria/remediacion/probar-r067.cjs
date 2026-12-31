'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {createDelivery}=require('../../entrega/servidor-r067.cjs');
const password='R067 credencial exclusivamente ficticia';
const email='parroquia-r067@example.invalid',phone='Teléfono: 0000-0000';
(async()=>{
 const lab=await createDelivery();let browser;
 try{
  browser=await chromium.launch();
  const context=await browser.newContext(),page=await context.newPage(),failures=[];
  page.on('pageerror',e=>failures.push(e.message));
  const el=id=>page.locator('#'+id),click=id=>el(id).click(),fill=(id,v)=>el(id).fill(v),nav=view=>page.locator('#nav button[data-view="'+view+'"]').click();
  const wait=async(pred,arg)=>page.waitForFunction(pred,arg,{timeout:20000});
  const idle=()=>wait(()=>!busy),dialog=value=>page.once('dialog',d=>d.accept(value));
  const editor=async()=>{await fill('secret',password);await click('unlock');await el('atomicInspection').waitFor({state:'visible'});await page.locator('#atomicEditorPanel summary').click();await fill('atomicEditorSecret',password);await click('atomicEditorOpen');await el('form').waitFor({state:'visible'});await idle()};
  const save=async()=>{dialog(password);await click('saveInstitution');await idle();assert.match(await el('configStatus').textContent(),/Configuración cifrada guardada y verificada/)};
  await page.goto(lab.base);await wait(()=>!!navigator.serviceWorker.controller);await wait(()=>rcShellAdmitted());
  await fill('secret',password);await fill('repeatSecret',password);dialog();await click('atomicFresh');await wait(()=>$('gateStatus').textContent.includes('Archivo seguro nuevo verificado'));await editor();
  await nav('settings');await fill('parish','PARROQUIA FICTICIA R067');await fill('priest','FIRMANTE FICTICIO');await fill('diocese','DIÓCESIS FICTICIA');await fill('locality','LOCALIDAD FICTICIA');await fill('contact',phone);await el('letterhead').check();
  assert.equal(await el('email').inputValue(),'');await save();const old=await page.evaluate(()=>backupConfig());assert.equal(Object.hasOwn(old,'email'),false);
  await fill('email',email);await save();const updated=await page.evaluate(()=>backupConfig());assert.deepEqual(updated,{...old,email});
  const entries=await page.evaluate(async()=>JSON.stringify(await rcAtomicDeletionRead()));assert.ok(!entries.includes(email));assert.ok(!await page.evaluate(e=>Object.values(localStorage).some(s=>String(s).includes(e))||Object.values(sessionStorage).some(s=>String(s).includes(e)),email));
  await click('lockNow');await el('form').waitFor({state:'hidden'});assert.equal(await el('email').inputValue(),'');
  await editor();await nav('settings');assert.equal(await el('email').inputValue(),email);assert.equal(await el('contact').inputValue(),phone);assert.deepEqual(await page.evaluate(()=>backupConfig()),updated);
  console.log('PASS correo opcional, persistencia cifrada, borrado de la vista al bloquear, reapertura');
  await nav('sac');await fill('person','PERSONA FICTICIA');await fill('volume','99');await fill('folio','99');await fill('record','99');await fill('act','ASIENTO FICTICIO EN PRUEBA');await click('issueToday');await click('preview');await el('paper').waitFor({state:'visible'});
  const heading=await page.evaluate(()=>{const h=$('paper').firstElementChild,tx=h.children[1];return {lines:[...tx.children].map(n=>n.textContent),align:getComputedStyle(tx).textAlign,slot:h.firstElementChild.style.width}});
  assert.deepEqual(heading.lines,['Parroquia PARROQUIA FICTICIA R067, DIÓCESIS FICTICIA','LOCALIDAD FICTICIA.',phone+' · Correo: '+email]);assert.equal(heading.align,'center');assert.equal(heading.slot,'85px');
  console.log('PASS correo y teléfono en el mismo elemento del membrete, orden y geometría existentes');
  // No se expide ni archiva el borrador; se descarta para revisar la eliminación opcional.
  await nav('settings');await fill('email','');await save();assert.deepEqual(await page.evaluate(()=>backupConfig()),old);
  dialog();await click('lockNow');await el('form').waitFor({state:'hidden'});assert.deepEqual(failures,[]);
  console.log('PASS retirar el correo conserva configuración y compatibilidad previa');
  await context.close();
 }finally{if(browser)await browser.close();await lab.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
