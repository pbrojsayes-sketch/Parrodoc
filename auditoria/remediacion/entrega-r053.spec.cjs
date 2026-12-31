'use strict';
const {test,expect}=require('@playwright/test');
const {execFileSync}=require('node:child_process');
const path=require('node:path'),http=require('node:http');
const {createDelivery,verifiedResources,policy,headers,sha256,DOC_POLICY}=require('../../entrega/servidor-r062.cjs');
const root=path.resolve(__dirname,'../..'),old='c4308b735bfe2df819e5ca04d5c1c67eaff5600c';
const password='R053 credencial exclusivamente ficticia 123',person='R053 REGISTRO SINTÉTICO';
const name=(base,release)=>'parrodoc-shell-v3::'+encodeURIComponent(base)+'::'+release;
async function ready(page,release){
 await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller),{timeout:20000}).toBe(true);
 if(release)await expect.poll(()=>page.evaluate(async()=>await rcShellAdmitted()),{timeout:15000}).toBe(true);
 if(release)await expect(page.locator('#offlineStatus')).toContainText(release);
}
async function open(page,create=false){
 await expect(page.locator('#unlock')).toBeEnabled();await page.locator('#secret').fill(password);
 if(create)await page.locator('#repeatSecret').fill(password);
 await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
}
async function seed(page){
 await open(page,true);
 return page.evaluate(async person=>{
  const row={...Object.fromEntries(recordKeys.map(k=>[k,'R053 FICTICIO '+k])),id:'r053-fixture',sacrament:'baptism',person};
  const canvas=document.createElement('canvas');canvas.width=3;canvas.height=2;canvas.getContext('2d').fillRect(0,0,3,2);
  const image=canvas.toDataURL('image/png'),cfg={parish:'R053 PARROQUIA FICTICIA',priest:'R053 MINISTRO FICTICIO',place:'R053 LUGAR FICTICIO',logo:image,letterhead:true};
  localStorage.setItem(configId,JSON.stringify(cfg));reloadInstitution();await persistRows([row]);await photoWrite(row.id,{items:[{id:'r053-photo',kind:photoKinds[0],data:image}],removed:[]},null);
  return {row,image,cfg};
 },person);
}
async function inventory(page){
 return page.evaluate(async()=>{
  const db=await photoDB();const entries=await new Promise((resolve,reject)=>{
   const t=db.transaction('encrypted'),s=t.objectStore('encrypted'),keys=s.getAllKeys(),values=s.getAll();t.oncomplete=()=>resolve(keys.result.map((k,i)=>[k,values.result[i]]));t.onabort=()=>reject(t.error);t.onerror=()=>reject(t.error)
  });return {entries,local:Object.entries(localStorage).sort()};
 });
}
async function sameData(page,fixture){
 const d=await page.evaluate(async id=>({rows:archiveRead(),photo:(await photoRead(id)).items[0].data,config:JSON.parse(localStorage.getItem(configId))}),fixture.row.id);
 expect(d).toEqual({rows:[fixture.row],photo:fixture.image,config:fixture.cfg});
}
async function cacheBytes(page,cache){
 return page.evaluate(async cache=>{
  if(!await caches.has(cache))return null;
  const c=await caches.open(cache),result=[];for(const r of await c.keys()){
   const response=await c.match(r),bytes=await response.arrayBuffer();
   result.push([new URL(r.url).pathname,[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(i=>i.toString(16).padStart(2,'0')).join(''),response.headers.get('content-security-policy')]);
  }return result.sort((a,b)=>a[0].localeCompare(b[0]));
 },cache);
}
async function updateTo(page,state){
 return page.evaluate(async state=>{
  const r=await navigator.serviceWorker.getRegistration();return new Promise((resolve,reject)=>{
   let watched=null;const timer=setTimeout(()=>done(Error('update timeout '+state)),25000);
   function done(error){clearTimeout(timer);r.removeEventListener('updatefound',watch);if(watched)watched.removeEventListener('statechange',check);error?reject(error):resolve(state)}
   function check(){if(watched?.state===state)done();else if(state==='installed'&&watched?.state==='redundant')done(Error('install unexpectedly rejected'))}
   function watch(){if(r.installing){if(watched)watched.removeEventListener('statechange',check);watched=r.installing;watched.addEventListener('statechange',check);check()}}
   r.addEventListener('updatefound',watch);watch();r.update().catch(done);
  });
 },state);
}
async function staged({initial='A'}={}){
 const current=verifiedResources(),oldFiles=new Map([...current].map(([key,{type}])=>[key,{type,bytes:execFileSync('git',['show',old+':'+key],{cwd:root,maxBuffer:8*1024*1024})}]));
 const html=current.get('index.html').bytes.toString('utf8'),htmlB=html.replace("const rcShellRelease='r062a';","const rcShellRelease='r062b';").replace('<title>ParroDoc</title>','<title>ParroDoc · actualización de ensayo B</title>');
 expect(htmlB).not.toBe(html);
 const digestA=sha256(Buffer.from(html)),digestB=sha256(Buffer.from(htmlB)),b=new Map(current);
 b.set('index.html',{type:current.get('index.html').type,bytes:Buffer.from(htmlB)});
 const workerB=current.get('sw.js').bytes.toString('utf8').replace("const RELEASE='r062a';","const RELEASE='r062b';").replaceAll(digestA,digestB);
 expect(workerB).not.toEqual(current.get('sw.js').bytes.toString('utf8'));
 b.set('sw.js',{type:current.get('sw.js').type,bytes:Buffer.from(workerB)});
 let stage=initial,origin,disconnected=false;
 const requests=[],prefix='/app/';
 const server=http.createServer((req,res)=>{
  requests.push({stage,method:req.method,path:req.url,disconnected});
  if(disconnected){req.socket.destroy();return}
  if(req.url==='/outside'&&req.method==='GET'){res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});res.end('<!doctype html><title>fuera del ámbito</title>');return}
  if(req.method!=='GET'||!req.url.startsWith(prefix)){res.writeHead(404).end();return}
  const key=req.url===prefix?'index.html':req.url.slice(prefix.length),files=stage==='legacy'?oldFiles:stage==='A'?current:b,item=files.get(key);
  if(!item){res.writeHead(404).end();return}
  const bytes=stage==='bad'&&key==='icon.svg'?Buffer.concat([item.bytes,Buffer.from('<!-- altered synthetic -->')]):item.bytes;
  res.writeHead(200,{...headers(item.type,policy(files.get('index.html').bytes.toString('utf8'))),'Content-Length':bytes.length});res.end(bytes);
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 origin='http://127.0.0.1:'+server.address().port;
 return {origin,base:origin+prefix,requests,setStage:v=>stage=v,cut:v=>{disconnected=v;if(v)server.closeAllConnections()},current,b,close:()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections()})};
}
test('R05.3 entrega verificada real: cabeceras restrictivas, contenido literal y reapertura offline',async({page,context})=>{
 test.setTimeout(90000);const lab=await createDelivery({prefix:'/secure/'});
 try{
  await page.addInitScript(()=>{globalThis.r053Violations=[];document.addEventListener('securitypolicyviolation',e=>r053Violations.push(e.effectiveDirective))});
  const response=await page.goto(lab.base);expect(response.headers()['content-security-policy']).toBe(DOC_POLICY);expect(response.headers()['x-frame-options']).toBe('DENY');
  await ready(page,'r062a');const fixture=await seed(page);
  // This test prints the literal transcription, not a generated name field.
  fixture.row.act='R053 TRANSCRIPCIÓN FICTICIA: '+person+'.';
  Object.assign(fixture.cfg,{diocese:'R053 DIÓCESIS FICTICIA',locality:'R053 LOCALIDAD FICTICIA',contact:'R053 CONTACTO FICTICIO'});
  await page.evaluate(async ({row,cfg})=>{localStorage.setItem(configId,JSON.stringify(cfg));reloadInstitution();await persistRows([row])},fixture);
  expect(await page.evaluate(()=>({handler:$('issuePrint').getAttribute('onclick'),css:document.getElementById('letterhead').getAttribute('style'),sheet:!!document.querySelector('style').sheet}))).toEqual({handler:null,css:null,sheet:true});
  await page.locator('#nav button[data-view="archive"]').click();
  let confirmation=null;
  page.once('dialog',async d=>{confirmation={type:d.type(),message:d.message()};await d.accept()});
  await page.locator('#archiveList').getByRole('button',{name:'Recuperar partida',exact:true}).click();
  expect(confirmation).toEqual({type:'confirm',message:'¿Cargar esta partida? Se reemplazarán los campos actuales.'});
  await expect(page.locator('#person')).toHaveValue(person);
  await expect(page.locator('#photoList img')).toHaveCount(1);
  await page.locator('#date').fill('2026-01-01');await page.locator('#preview').click();await expect(page.locator('#paper')).toContainText(person);await expect(page.locator('#paper')).toContainText(fixture.row.act);await expect(page.locator('#paper img')).toHaveCount(1);
  await expect.poll(()=>page.locator('#paper img').evaluate(x=>x.naturalWidth)).toBe(3);
  // Calibrated inert injection probes only, after ordinary operation was checked.
  const before=await page.evaluate(()=>r053Violations.slice());expect(before).not.toContain('script-src-elem');expect(before).not.toContain('style-src-attr');
  const probes=await page.evaluate(async()=>{
   const script=document.createElement('script');script.textContent='globalThis.r053Injected=true';document.body.append(script);
   const css=document.createElement('style');css.textContent='body{outline:50px solid red}';document.head.append(css);
   let denied=false;try{await fetch('http://127.0.0.1:1/never')}catch{denied=true}
   return {injected:!!globalThis.r053Injected,denied,css:!!css.sheet&&css.sheet.cssRules.length>0};
  });
  expect(probes).toEqual({injected:false,denied:true,css:false});
  await expect.poll(()=>page.evaluate(()=>r053Violations)).toEqual(expect.arrayContaining(['script-src-elem','style-src-elem','connect-src']));
  const prior=await inventory(page),cached=await cacheBytes(page,name(lab.base,'r062a'));expect(cached).toHaveLength(4);
  await page.evaluate(()=>lockVault());await context.setOffline(true);const res=await page.reload();expect(res.fromServiceWorker()).toBe(true);expect(res.headers()['content-security-policy']).toBe(DOC_POLICY);
  await ready(page,'r062a');await open(page);await sameData(page,fixture);expect(await inventory(page)).toEqual(prior);expect(await cacheBytes(page,name(lab.base,'r062a'))).toEqual(cached);
  console.log('R053_DELIVERY_CSP_OK release headers, 4 pinned cached resources, actual CSP controls and offline data/photo');
 }finally{await context.setOffline(false);await lab.close()}
});
test('R05.3 actualización A/B: rechazo por huella, espera de dos ventanas, caché por ámbito e integridad de datos',async({page,context})=>{
 test.setTimeout(120000);const lab=await staged(),a=name(lab.base,'r062a'),b=name(lab.base,'r062b');
 try{
  await page.goto(lab.base);await ready(page,'r062a');const fixture=await seed(page),prior=await inventory(page),cacheA=await cacheBytes(page,a);await page.evaluate(()=>lockVault());
  const other=await context.newPage();await other.goto(lab.base);await ready(other,'r062a');
  const outside=await context.newPage();await outside.goto(lab.origin+'/outside');
  const alien=name(lab.origin+'/irrelevante/','r062a'),obsolete=name(lab.base,'r052-unused');
  await outside.evaluate(async names=>{for(const n of names)await (await caches.open(n)).put('/sentinel',new Response('R053 sentinel'))},[alien,obsolete,'parrodoc-rc1-m2-v2']);
  lab.setStage('bad');await updateTo(other,'redundant');expect(await cacheBytes(other,a)).toEqual(cacheA);expect(await cacheBytes(other,b)).toBeNull();
  lab.setStage('B');await updateTo(other,'installed');
  await expect.poll(()=>other.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting)).toBe(true);
  await expect(other.locator('#offlineStatus')).toContainText('cierra todas las ventanas');
  // Even when network serves B, old controlled navigation remains A.
  await page.bringToFront();const res=await page.reload();expect(res.fromServiceWorker()).toBe(true);
  await expect(page).toHaveTitle('ParroDoc');expect(await cacheBytes(page,a)).toEqual(cacheA);
  await page.close();
  expect(await other.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting)).toBe(true);
  await other.close();
  await expect.poll(()=>outside.evaluate(async ({base,a,b})=>{let r=await navigator.serviceWorker.getRegistration(base);return !!r?.active&&r.active.state==='activated'&&!r.waiting&&!await caches.has(a)&&await caches.has(b)},{base:lab.base,a,b}),{timeout:25000}).toBe(true);
  expect(await outside.evaluate(async keys=>Promise.all(keys.map(k=>caches.has(k))),[alien,'parrodoc-rc1-m2-v2',obsolete])).toEqual([true,true,false]);
  const fresh=await context.newPage();await fresh.goto(lab.base);await expect(fresh).toHaveTitle('ParroDoc · actualización de ensayo B');await ready(fresh,'r062b');
  await open(fresh);await sameData(fresh,fixture);expect(await inventory(fresh)).toEqual(prior);expect(await cacheBytes(fresh,b)).toHaveLength(4);
  await fresh.evaluate(()=>lockVault());lab.cut(true);await context.setOffline(true);await fresh.reload();await expect(fresh).toHaveTitle('ParroDoc · actualización de ensayo B');await open(fresh);await sameData(fresh,fixture);expect(await inventory(fresh)).toEqual(prior);
  console.log('R053_UPDATE_OK failed hash leaves A, B waits both clients, scope cleanup confined, offline B and exact data');
 }finally{lab.cut(false);await context.setOffline(false);await lab.close()}
});
test('R05.3 transición desde worker anterior: documento nuevo con controlador antiguo no permite desbloquear',async({page,context})=>{
 test.setTimeout(90000);const lab=await staged({initial:'legacy'}),a=name(lab.base,'r062a');
 try{
  await page.goto(lab.base);await ready(page,null);const fixture=await seed(page),prior=await inventory(page);await page.evaluate(()=>lockVault());
  const outside=await context.newPage();await outside.goto(lab.origin+'/outside');
  lab.setStage('A');const mixed=await context.newPage();await mixed.goto(lab.base);
  await expect.poll(()=>mixed.evaluate(()=>typeof rcShellAdmitted==='function')).toBe(true);
  await mixed.locator('#secret').fill(password);await mixed.locator('#unlock').click();
  await expect(mixed.locator('#gateStatus')).toContainText('Cierra todas las ventanas');await expect(mixed.locator('#form')).toBeHidden();
  expect(await inventory(mixed)).toEqual(prior);
  await expect.poll(()=>mixed.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting),{timeout:25000}).toBe(true);
  await mixed.close();await page.close();
  await expect.poll(()=>outside.evaluate(async ({base,a})=>{const r=await navigator.serviceWorker.getRegistration(base);return !!r?.active&&r.active.state==='activated'&&!r.waiting&&await caches.has(a)},{base:lab.base,a}),{timeout:25000}).toBe(true);
  const fresh=await context.newPage();await fresh.goto(lab.base);await ready(fresh,'r062a');await open(fresh);await sameData(fresh,fixture);expect(await inventory(fresh)).toEqual(prior);
  expect(await outside.evaluate(()=>caches.has('parrodoc-rc1-m2-v2'))).toBe(true);
  console.log('R053_LEGACY_TRANSITION_OK mixed document denied, new controller after closing clients, storage untouched; ambiguous legacy cache preserved');
 }finally{await lab.close()}
});
