'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {createDelivery}=require('../../entrega/servidor-r065.cjs');
const password='R065 credencial exclusivamente ficticia';
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=','base64');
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
  await page.goto(lab.base);await wait(()=>!!navigator.serviceWorker.controller);await wait(()=>rcShellAdmitted());
  await fill('secret',password);await fill('repeatSecret',password);dialog();await click('atomicFresh');await wait(()=>$('gateStatus').textContent.includes('Archivo seguro nuevo verificado'));await editor();
  await nav('settings');assert.equal(await el('place').isVisible(),false);
  assert.equal(await page.locator('#institutionPanel label').filter({hasText:/^Ubicación$/}).count(),0);
  await fill('parish','PARROQUIA FICTICIA R065');await fill('priest','FIRMANTE FICTICIO');await fill('locality','LOCALIDAD Membrete FICTICIA');await fill('diocese','DIÓCESIS FICTICIA');await fill('contact','CONTACTO FICTICIO');await el('letterhead').check();
  await el('logoFile').setInputFiles({name:'logo-ficticio.png',mimeType:'image/png',buffer:png});
  await wait(()=>$('configStatus').textContent.includes('Logotipo listo'));
  assert.equal(await el('place').inputValue(),'');
  dialog(password);await click('saveInstitution');await idle();
  assert.match(await el('configStatus').textContent(),/Configuración cifrada guardada y verificada/);
  console.log('PASS configuración sin Ubicación visible ni obligatoria, logo guardado');
  await nav('sac');await fill('person','PERSONA FICTICIA R065');await fill('volume','99');await fill('folio','99');await fill('record','99');await fill('act','ASIENTO FICTICIO DE ENSAYO');await click('issueToday');await click('archiveSave');await idle();await wait(()=>archiveRead().length===1);
  const before=await page.evaluate(()=>rcAtomicDeletionRead());
  // Simula el valor legado todavía presente en una configuración anterior, sin persistirlo.
  await page.evaluate(()=>$('place').value='DIRECCION LEGADA FICTICIA NO IMPRIMIR');
  await click('preview');await el('paper').waitFor({state:'visible'});
  const print=await page.evaluate(()=>{
   const paper=$('paper'),h=paper.firstElementChild,slot=h.firstElementChild,tx=h.children[1],img=slot.querySelector('img');
   return {body:paper.textContent,text:tx.textContent,alignment:getComputedStyle(tx).textAlign,display:getComputedStyle(h).display,columns:h.style.gridTemplateColumns,slotWidth:slot.style.width,logo:!!img,logoWidth:img?.style.maxWidth,logoHeight:img?.style.maxHeight,tree:issueTree(h)};
  });
  assert.equal(print.alignment,'center');assert.equal(print.display,'grid');assert.match(print.columns,/^85px minmax\(0(?:px)?, 1fr\)$/);assert.equal(print.slotWidth,'85px');assert.ok(print.logo);assert.equal(print.logoWidth,'85px');assert.equal(print.logoHeight,'85px');
  assert.equal((print.body.match(/LOCALIDAD Membrete FICTICIA/g)||[]).length,1);assert.match(print.text,/LOCALIDAD Membrete FICTICIA/);assert.ok(!print.body.includes('DIRECCION LEGADA'));assert.match(print.body,/», hace constar que:/);
  assert.equal(print.tree.children[1].style['text-align'],'center');
  const oldTree={tag:'DIV',style:{'text-align':'justify'},children:['MEMBRETE HISTÓRICO FICTICIO']};
  assert.equal(await page.evaluate(o=>issueNode(o).style.textAlign,oldTree),'justify');
  const report=await page.evaluate(()=>{let div=document.createElement('div');daHeading(div,'INFORME FICTICIO');return{content:div.textContent,align:div.firstElementChild.style.textAlign,logo:!!div.querySelector('img')}});
  assert.ok(!report.content.includes('DIRECCION LEGADA'));assert.match(report.content,/LOCALIDAD Membrete FICTICIA/);assert.equal(report.align,'center');assert.ok(report.logo);
  assert.deepEqual(await page.evaluate(()=>rcAtomicDeletionRead()),before);
  console.log('PASS membrete centrado, logo en su columna de 85px, ubicación una sola vez y sin alterar almacenamiento o estilo histórico');
  await page.evaluate(()=>$('place').value='');await click('lockNow');assert.deepEqual(failures,[]);
  await context.close();
 }finally{if(browser)await browser.close();await lab.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
