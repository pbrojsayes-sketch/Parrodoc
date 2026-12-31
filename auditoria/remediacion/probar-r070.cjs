'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright'),{createDelivery}=require('../../entrega/servidor-1.0.cjs');
const password='R070 contraseña ficticia exclusiva',wrong='R070 contraseña incorrecta ficticia';
(async()=>{
 const lab=await createDelivery();let browser;
 try{
  browser=await chromium.launch();const ctx=await browser.newContext(),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const el=id=>page.locator('#'+id),click=id=>el(id).click(),fill=(id,v)=>el(id).fill(v),nav=view=>page.locator('#nav button[data-view="'+view+'"]').click(),wait=(pred,arg)=>page.waitForFunction(pred,arg,{timeout:20000}),idle=()=>wait(()=>!busy);
  const dialog=(value,accept=true)=>page.once('dialog',d=>accept?d.accept(value):d.dismiss());
  const authIssue=(secret)=>{const listener=async d=>{if(d.type()==='confirm')await d.accept();else if(d.type()==='prompt'){page.off('dialog',listener);await (secret===null?d.dismiss():d.accept(secret))}else await d.dismiss()};page.on('dialog',listener)};
  const editor=async()=>{await fill('secret',password);await click('unlock');await el('atomicInspection').waitFor({state:'visible'});await page.locator('#atomicEditorPanel summary').click();await fill('atomicEditorSecret',password);await click('atomicEditorOpen');await el('form').waitFor({state:'visible'});await idle()};
  const inventory=()=>page.evaluate(()=>rcAtomicDeletionRead());
  await page.goto(lab.base);await wait(()=>!!navigator.serviceWorker.controller);await wait(()=>rcShellAdmitted());await el('atomicFresh').waitFor({state:'visible'});assert.equal(await el('unlock').isVisible(),false);
  await fill('secret',password);await fill('repeatSecret',password);dialog();await click('atomicFresh');await wait(()=>$('gateStatus').textContent.includes('Archivo seguro nuevo verificado'));await editor();
  await nav('settings');await fill('parish','PARROQUIA FICTICIA R070');await fill('priest','FIRMANTE FICTICIO');await fill('locality','LOCALIDAD FICTICIA');await fill('diocese','DIÓCESIS FICTICIA');await fill('contact','0000-0000');await fill('email','r070@example.invalid');await el('letterhead').check();dialog(password);await click('saveInstitution');await idle();assert.match(await el('configStatus').textContent(),/guardada y verificada/);
  await nav('sac');await fill('person','PERSONA FICTICIA R070');await fill('volume','99');await fill('folio','99');await fill('record','99');await fill('act','ASIENTO FICTICIO DE ENSAYO');await click('issueToday');await click('archiveSave');await idle();await wait(()=>archiveRead().length===1);await click('preview');await el('issueCommit').waitFor({state:'visible'});
  const before=await inventory();authIssue(wrong);await click('issueCommit');await idle();assert.match(await el('issueStatus').textContent(),/Contraseña incorrecta/);assert.deepEqual(await inventory(),before);
  // The wrong credential may queue an event in memory but cannot write the expedition.
  authIssue(null);await click('issueCommit');await idle();assert.deepEqual(await inventory(),before);
  authIssue(password);await click('issueCommit');await idle();await wait(()=>archiveRead()[0].expeditions?.length===1);
  assert.match(await el('issueStatus').textContent(),/Documento expedido y guardado/);assert.equal(await el('issuePrint').isVisible(),true);
  const issued=await page.evaluate(()=>archiveRead()[0].expeditions[0]);assert.equal(issued.status,'issued');assert.equal(issued.institution.email,'r070@example.invalid');assert.equal(issued.version,1);assert.equal(Object.hasOwn(issued,'correlative'),false);
  // Strict deltas reject altering a record or historical entry.
  const checks=await page.evaluate(()=>{const after=archiveRead(),before=structuredClone(after);delete before[0].expeditions;const cfg=rcAtomicEditor.configRaw;rcAtomicIssueDelta(before,after,cfg);const modified=structuredClone(after);modified[0].person='ALTERACIÓN';let reject=false;try{rcAtomicIssueDelta(before,modified,cfg)}catch{reject=true}return reject});assert.ok(checks);
  console.log('PASS expedición cifrada con autenticación, rechazo/cancelación sin escritura e historiales intactos');
  await page.evaluate(()=>{window.print=()=>{window.r070Prints=(window.r070Prints||0)+1}});await click('issuePrint');await wait(()=>window.r070Prints===1);
  await click('histNav');await page.locator('#histList').getByRole('button',{name:'Reimprimir documento',exact:true}).click();await el('rpDialog').waitFor({state:'visible'});
  dialog(password);await click('rpConfirm');await idle();await wait(()=>archiveRead()[0].expeditions[0].reprints?.length===1);assert.equal(await page.evaluate(()=>window.r070Prints),2);
  const withReprint=await page.evaluate(()=>archiveRead()[0].expeditions[0]);assert.deepEqual({...withReprint,reprints:undefined},{...issued,reprints:undefined});
  console.log('PASS reimpresión autenticada; copia de expedición conservada');
  await click('lockNow');await el('form').waitFor({state:'hidden'});await ctx.setOffline(true);const response=await page.reload();assert.equal(response.fromServiceWorker(),true);await editor();
  assert.deepEqual(await page.evaluate(()=>archiveRead()[0].expeditions[0]),withReprint);await click('lockNow');assert.deepEqual(errors,[]);
  console.log('PASS reapertura offline conserva expediente, correo, copia y reimpresión; sin impresión física');
  await ctx.close();
 }finally{if(browser)await browser.close();await lab.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
