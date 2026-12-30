'use strict';
const {test,expect}=require('@playwright/test');
const path=require('node:path');
const base='http://127.0.0.1:8765/',password='R022C4A credencial exclusivamente ficticia 2026';
const adapter=path.join(__dirname,'atomicidad-v2-r022c4a.js');
async function load(page,raw){
 await page.addScriptTag({path:adapter});
 await page.evaluate(async({raw,password})=>{
  window.__c4Key=await derive(password,bytes(JSON.parse(raw).salt));
  window.__c4Revoked=false;
 },{raw,password});
}
async function inventory(page){
 return page.evaluate(async()=>{
  const db=await photoDB();
  const entries=await new Promise((resolve,reject)=>{
   const tx=db.transaction('encrypted'),s=tx.objectStore('encrypted'),k=s.getAllKeys(),v=s.getAll();
   tx.oncomplete=()=>resolve(k.result.map((key,i)=>[key,v.result[i]]));
   tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error);
  });
  return {entries,local:Object.entries(localStorage).sort()};
 });
}
async function inject(page,key,value,remove=false){
 await page.evaluate(async({key,value,remove})=>{
  const db=await photoDB();await new Promise((resolve,reject)=>{
   const tx=db.transaction('encrypted','readwrite'),s=tx.objectStore('encrypted');
   if(remove)s.delete(key);else s.put(value,key);
   tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error);
  });
 },{key,value,remove});
}
async function seed(page){
 await page.goto(base);await expect(page.locator('#unlock')).toBeEnabled();
 await page.locator('#secret').fill(password);await page.locator('#repeatSecret').fill(password);
 await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const source=await page.evaluate(async()=>{
  const rows=[{...Object.fromEntries(recordKeys.map(k=>[k,'R022C4A FICTICIO '+k])),id:'c4a-fixture',sacrament:'baptism'}];
  const cfg={parish:'R022C4A INSTITUCIÓN ANTERIOR FICTICIA',logo:'',letterhead:true};
  localStorage.setItem(configId,JSON.stringify(cfg));localStorage.setItem('r022c4a-unrelated-fixture','keep');
  await persistRows(rows);
  const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;const ctx=canvas.getContext('2d');ctx.fillStyle='#123456';ctx.fillRect(0,0,2,2);
  await photoWrite(rows[0].id,{items:[{id:'c4a-photo',kind:photoKinds[0],data:canvas.toDataURL('image/png')}],removed:[]},null);
  const snap=await rcPendingRestore();
  return {raw:snap.raw,photoRevision:snap.revision,rows,configRaw:JSON.stringify(cfg),photoKey:photoKey(photoSet(),rows[0].id)};
 });
 await page.evaluate(()=>lockVault());await expect(page.locator('#gate')).toBeVisible();
 await load(page,source.raw);return source;
}
async function prepare(page,source,label,configRaw=JSON.stringify({parish:'R022C4A DESTINO FICTICIO '+label,logo:'',letterhead:true})){
 const rows=structuredClone(source.rows);rows[0].person='R022C4A REGISTRO FICTICIO '+label;
 const plan=await page.evaluate(({source,rows,configRaw})=>R022C4Atomic.prepare({source:source.raw,rows,configRaw,photoRevision:source.photoRevision},window.__c4Key,()=>!window.__c4Revoked),{source,rows,configRaw});
 return {plan,rows,configRaw};
}
const commit=(page,plan)=>page.evaluate(async plan=>{try{await R022C4Atomic.commit(plan,window.__c4Key,()=>!window.__c4Revoked);return 'committed'}catch(e){return e.message}},plan);
const read=page=>page.evaluate(()=>R022C4Atomic.read(window.__c4Key,()=>!window.__c4Revoked));
const readDenied=page=>page.evaluate(async()=>{try{await R022C4Atomic.read(window.__c4Key,()=>!window.__c4Revoked);return false}catch{return true}});
function exceptVault(snapshot){return {entries:snapshot.entries.filter(([k])=>k!=='@vault-v2'),local:snapshot.local}}

test('R02.2c4a V2 real: configuración, filas y recibo cifrados en el mismo commit',async({page})=>{
 const source=await seed(page),before=await inventory(page),p=await prepare(page,source,'A');
 expect(before.entries.some(([k])=>k===source.photoKey)).toBe(true);
 expect(await inventory(page)).toEqual(before);expect(p.plan.raw).not.toContain('R022C4A');
 expect(await commit(page,p.plan)).toBe('committed');
 const after=await inventory(page),state=await read(page);
 expect(exceptVault(after)).toEqual(exceptVault(before));expect(state.raw).toBe(p.plan.raw);
 expect(state.rows).toEqual(p.rows);expect(state.configRaw).toBe(p.configRaw);
 expect(state.receipt).toEqual({revision:JSON.parse(p.plan.raw).revision,previousDigest:await page.evaluate(async raw=>b64(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(raw)))),source.raw),photoRevision:source.photoRevision,operation:'bootstrap'});
 // The existing V2 reader MUST NOT mistake the experiment for an ordinary vault.
 const denied=await page.evaluate(async raw=>{try{await unseal(raw,window.__c4Key);return false}catch{return true}},p.plan.raw);expect(denied).toBe(true);
 await page.reload();await expect(page.locator('#unlock')).toBeEnabled();await page.locator('#secret').fill(password);await page.locator('#unlock').click();
 await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);await expect(page.locator('#gate')).toBeVisible();expect(await inventory(page)).toEqual(after);
 await load(page,p.plan.raw);expect(await read(page)).toEqual(state);
 // Explicit update including a null configuration: the receipt refers to the exact previous envelope.
 const next=await prepare(page,{raw:state.raw,rows:state.rows,photoRevision:source.photoRevision},'B',null);
 expect(await commit(page,next.plan)).toBe('committed');const updated=await read(page);
 expect(updated.rows).toEqual(next.rows);expect(updated.configRaw).toBeNull();expect(updated.receipt.operation).toBe('update');
 expect(updated.receipt.previousDigest).toBe(await page.evaluate(async raw=>b64(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(raw)))),state.raw));
 expect(exceptVault(await inventory(page))).toEqual(exceptVault(before));
 console.log('R022C4A_ATOMIC_STATE_OK exact rows, nullable config, receipt, prior digest, original photo bytes, local state untouched');
});

test('R02.2c4a V2 real: revocación previa y aborto después de put conservan el estado exacto',async({page})=>{
 const source=await seed(page),before=await inventory(page),p=await prepare(page,source,'ABORT');
 const revoked=await page.evaluate(async plan=>{
  const old=IDBObjectStore.prototype.getKey;let intercepted=0;
  IDBObjectStore.prototype.getKey=function(...args){const req=old.apply(this,args);if(this.name==='encrypted'&&args[0]==='@restore-config'){req.addEventListener('success',()=>{intercepted++;window.__c4Revoked=true},{once:true})}return req};
  try{let denied=false;try{await R022C4Atomic.commit(plan,window.__c4Key,()=>!window.__c4Revoked)}catch{denied=true}return {denied,intercepted}}finally{IDBObjectStore.prototype.getKey=old;window.__c4Revoked=false}
 },p.plan);
 expect(revoked).toEqual({denied:true,intercepted:1});expect(await inventory(page)).toEqual(before);
 const aborted=await page.evaluate(async plan=>{
  const old=IDBObjectStore.prototype.put;let intercepted=0;
  IDBObjectStore.prototype.put=function(...args){const req=old.apply(this,args);if(this.name==='encrypted'&&args[1]===storageKey){const tx=this.transaction;req.addEventListener('success',()=>{intercepted++;tx.abort()},{once:true})}return req};
  try{let denied=false;try{await R022C4Atomic.commit(plan,window.__c4Key,()=>!window.__c4Revoked)}catch{denied=true}return {denied,intercepted}}finally{IDBObjectStore.prototype.put=old}
 },p.plan);
 expect(aborted).toEqual({denied:true,intercepted:1});expect(await inventory(page)).toEqual(before);
 await page.reload();await expect(page.locator('#unlock')).toBeEnabled();await load(page,source.raw);
 expect(await commit(page,p.plan)).toBe('committed');expect((await read(page)).raw).toBe(p.plan.raw);expect(exceptVault(await inventory(page))).toEqual(exceptVault(before));
 console.log('R022C4A_ABORT_OK before write revocation, after real put success transaction abort, exact old state and authenticated retry');
});

test('R02.2c4a V2 real: dos conexiones, recibo tras perder acuse y replay rechazado',async({page,context})=>{
 const source=await seed(page),before=await inventory(page),a=await prepare(page,source,'RACE-A'),other=await context.newPage();
 try{
  await other.goto(base);await expect(other.locator('#unlock')).toBeEnabled();await load(other,source.raw);
  const b=await prepare(other,source,'RACE-B');
  const results=await Promise.all([commit(page,a.plan),commit(other,b.plan)]);
  expect(results.filter(x=>x==='committed')).toHaveLength(1);
  expect(results.filter(x=>x==='R022C4 commit no confirmado')).toHaveLength(1);
  const winner=results[0]==='committed'?a:b;
  // Discard the operation acknowledgements and reopen from persisted bytes only.
  await page.reload();await load(page,winner.plan.raw);
  const state=await read(page);expect(state.raw).toBe(winner.plan.raw);expect(state.rows).toEqual(winner.rows);expect(state.configRaw).toBe(winner.configRaw);
  expect(state.receipt.revision).toBe(JSON.parse(winner.plan.raw).revision);
  const exact=await inventory(page);expect(exceptVault(exact)).toEqual(exceptVault(before));
  expect(await commit(page,winner.plan)).toBe('R022C4 commit no confirmado');expect(await inventory(page)).toEqual(exact);
  expect((await read(other)).raw).toBe(winner.plan.raw);
  console.log('R022C4A_RACE_OK one winner, durable authenticated receipt after reopen, stale replay rejected');
 }finally{await other.close()}
});

test('R02.2c4a V2 real: marcador y fotos divergentes, alteración criptográfica y credencial errónea no escriben',async({page})=>{
 const source=await seed(page),before=await inventory(page),p=await prepare(page,source,'TAMPER');
 await inject(page,'@restore-config',false);const marker=await inventory(page);
 expect(await commit(page,p.plan)).toBe('R022C4 commit no confirmado');expect(await inventory(page)).toEqual(marker);
 await inject(page,'@restore-config',null,true);expect(await inventory(page)).toEqual(before);
 await inject(page,'@photo-revision','01234567-89ab-4def-8abc-0123456789ab');const photo=await inventory(page);
 expect(await commit(page,p.plan)).toBe('R022C4 commit no confirmado');expect(await inventory(page)).toEqual(photo);
 await inject(page,'@photo-revision',source.photoRevision);expect(await inventory(page)).toEqual(before);
 const wrong=await page.evaluate(async plan=>{const key=await derive('R022C4A credencial incorrecta ficticia',bytes(JSON.parse(plan.raw).salt));try{await R022C4Atomic.commit(plan,key,()=>true);return false}catch{return true}},p.plan);
 expect(wrong).toBe(true);expect(await inventory(page)).toEqual(before);
 expect(await commit(page,p.plan)).toBe('committed');const exact=await inventory(page);
 const o=JSON.parse(p.plan.raw),stripped={...o};delete stripped.atomicConfig;
 for(const altered of [stripped,{...o,revision:'01234567-89ab-4def-8abc-0123456789ab'},{...o,ciphertext:(o.ciphertext[0]==='A'?'B':'A')+o.ciphertext.slice(1)}]){
  await inject(page,'@vault-v2',JSON.stringify(altered));const manipulated=await inventory(page);
  expect(await readDenied(page)).toBe(true);expect(await inventory(page)).toEqual(manipulated);
 }
 await inject(page,'@vault-v2',p.plan.raw);expect(await inventory(page)).toEqual(exact);
 const state=await read(page);expect(state.rows).toEqual(p.rows);expect(state.configRaw).toBe(p.configRaw);
 console.log('R022C4A_REJECT_OK marker presence, photo CAS, wrong credential, stripped flag, altered revision/ciphertext preserved');
});
