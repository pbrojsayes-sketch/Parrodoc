(()=>{
'use strict';
// R02.2a isolated synthetic E05 transition. Never reads V2, localStorage or real archives.
// One verified transition per disposable database; no deletion, migration or recovery key integration.
const FORMAT='ParroDoc-R022-marker:1',RECEIPT='ParroDoc-R022-receipt:1',MAX=2*1024*1024,ITER=600000;
const enc=new TextEncoder(),sub=crypto.subtle,KEYS=['active','pending','previous','receipt'];
const fail=()=>{throw Error('Estado de ensayo no verificable')},check=v=>{if(!v)fail()};
const json=JSON.stringify,b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
function bytes(s,n){
 check(typeof s==='string'&&s.length===Math.ceil(n/3)*4);
 const b=Uint8Array.from(atob(s),x=>x.charCodeAt(0));check(b.length===n&&b64(b)===s);return b;
}
const random=n=>b64(crypto.getRandomValues(new Uint8Array(n)));
const digest=async s=>b64(await sub.digest('SHA-256',enc.encode(s)));
const has=(o,k)=>Object.hasOwn(o,k);
function password(p){check(typeof p==='string'&&[...p].length>=12&&[...p].length<=128)}
function snapshot(raw){
 check(typeof raw==='string'&&raw.length>0&&raw.length<=MAX);
 const o=JSON.parse(raw);check(o&&o.format==='ParroDoc-E05-snapshot:1');
 bytes(o.archive,16);bytes(o.revision,32);return o;
}
const body=m=>[FORMAT,m.scope,m.archive,m.from,m.to,m.baseDigest,m.targetDigest,m.salt,m.target];
async function markerKey(p,salt,purpose='marker-HMAC'){
 password(p);const input=await sub.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveKey']);
 const domainSalt=enc.encode(json([FORMAT,purpose,salt]));bytes(salt,16);
 return sub.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:domainSalt,iterations:ITER},input,{name:'HMAC',hash:'SHA-256',length:256},false,['sign','verify']);
}
async function makeMarker(scope,base,target,p){
 const a=snapshot(base),b=snapshot(target);
 check(a.archive===b.archive&&a.revision!==b.revision);
 const m={format:FORMAT,scope,archive:a.archive,from:a.revision,to:b.revision,baseDigest:await digest(base),targetDigest:await digest(target),salt:random(16),target};
 const tag=b64(await sub.sign('HMAC',await markerKey(p,m.salt),enc.encode(json(body(m)))));
 return json({...m,tag});
}
async function verifyMarker(scope,base,raw,p,oldData){
 check(typeof raw==='string'&&raw.length>0&&raw.length<=MAX*2);
 const m=JSON.parse(raw),fields=['format','scope','archive','from','to','baseDigest','targetDigest','salt','target','tag'];
 check(m&&typeof m==='object'&&!Array.isArray(m)&&json(m)===raw&&Object.keys(m).length===fields.length&&fields.every(k=>has(m,k)));
 const a=snapshot(base),b=snapshot(m.target);
 check(m.format===FORMAT&&m.scope===scope&&m.archive===a.archive&&b.archive===a.archive&&m.from===a.revision&&m.to===b.revision&&m.to!==m.from);
 check(m.baseDigest===await digest(base)&&m.targetDigest===await digest(m.target));
 check(await sub.verify('HMAC',await markerKey(p,m.salt),bytes(m.tag,32),enc.encode(json(body(m)))));
 const nextData=await E05Crypto.verify(m.target,p);
 // Fixed E05 fixtures: configuration may change; the other five domains must remain identical.
 check(json(oldData.institution)!==json(nextData.institution));
 for(const k of Object.keys(oldData))if(k!=='institution')check(json(oldData[k])===json(nextData[k]));
 return m.target;
}
// A staged marker alone is NOT proof of a commit decision. Sign a distinct receipt
// only after confirmed recovery, then persist it atomically with the target.
const receiptBody=async(scope,r)=>enc.encode(json([RECEIPT,scope,r.salt,await digest(r.marker),'confirmed-commit']));
async function makeReceipt(scope,marker,p){
 const r={format:RECEIPT,salt:random(16),marker};
 return json({...r,tag:b64(await sub.sign('HMAC',await markerKey(p,r.salt,'receipt-HMAC'),await receiptBody(scope,r)))});
}
async function verifyReceipt(scope,base,raw,p,prev){
 check(typeof raw==='string'&&raw.length>0&&raw.length<=MAX*3);
 const r=JSON.parse(raw),keys=['format','salt','marker','tag'];
 check(r&&json(r)===raw&&Object.keys(r).length===keys.length&&keys.every(k=>has(r,k))&&r.format===RECEIPT&&typeof r.marker==='string');
 check(await sub.verify('HMAC',await markerKey(p,r.salt,'receipt-HMAC'),bytes(r.tag,32),await receiptBody(scope,r)));
 return verifyMarker(scope,base,r.marker,p,prev);
}
function origin(){
 check(isSecureContext&&location.protocol==='http:'&&location.hostname==='127.0.0.1'&&location.port&&location.port!=='8765'&&location.pathname==='/r022/');
}
async function open(name){
 origin();check(/^parrodoc-r022-[0-9a-f-]{36}$/.test(name));
 const db=await new Promise((resolve,reject)=>{
  const q=indexedDB.open(name,1);
  q.onupgradeneeded=e=>{if(e.oldVersion!==0)q.transaction.abort();else q.result.createObjectStore('state')};
  q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(Error('No se pudo abrir el ensayo'));
 });
 if(db.objectStoreNames.length!==1||!db.objectStoreNames.contains('state')){db.close();fail()}
 let closed=false,epoch=0,busy=false;const activeTransactions=new Set();
 const live=g=>!closed&&epoch===g;
 function lock(){epoch++;for(const tx of activeTransactions)try{tx.abort()}catch{}}
 const pagehide=()=>lock();window.addEventListener('pagehide',pagehide);
 function close(){if(closed)return;lock();closed=true;window.removeEventListener('pagehide',pagehide);db.close()}
 function read(){
  check(!closed);
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('state','readonly'),s=tx.objectStore('state'),k=s.getAllKeys(),v=s.getAll();
   tx.oncomplete=()=>resolve(k.result.map((x,i)=>[x,v.result[i]]));
   tx.onabort=()=>reject(Error('No se pudo leer el ensayo'));
  });
 }
 function object(entries){
  const out=Object.create(null);
  for(const [k,v] of entries){check(KEYS.includes(k)&&!has(out,k));out[k]=v}
  return out;
 }
 async function verified(entries,p){
  const state=object(entries);
  check(has(state,'active'));const data=await E05Crypto.verify(state.active,p);
  if(has(state,'previous')||has(state,'receipt')){
   check(has(state,'previous')&&has(state,'receipt')&&!has(state,'pending'));
   const a=snapshot(state.active),b=snapshot(state.previous);check(a.archive===b.archive&&a.revision!==b.revision);
   const prev=await E05Crypto.verify(state.previous,p);
   check(json(prev.institution)!==json(data.institution));
   for(const k of Object.keys(data))if(k!=='institution')check(json(prev[k])===json(data[k]));
   check(await verifyReceipt(name,state.previous,state.receipt,p,prev)===state.active);
   return {state,classification:'committed-fixture'};
  }
  if(!has(state,'pending'))return {state,classification:'active-only'};
  return {state,classification:'authenticated-pending',target:await verifyMarker(name,state.active,state.pending,p,data)};
 }
 // Compare exact keys and exact strings in the same transaction; malformed state cannot enter CAS.
 function cas(expected,write,g,fault='none'){
  return new Promise(resolve=>{
   if(!live(g)){resolve(false);return}
   let tx;try{tx=db.transaction('state','readwrite',{durability:'strict'})}catch{tx=db.transaction('state','readwrite')}
   activeTransactions.add(tx);const s=tx.objectStore('state'),k=s.getAllKeys(),v=s.getAll();
   v.onsuccess=()=>{
    try{
     const current=k.result.map((x,i)=>[x,v.result[i]]);
     check(live(g)&&current.length===expected.length&&current.every(([key,value],i)=>key===expected[i][0]&&value===expected[i][1]));
     if(fault==='before-write'){tx.abort();return}
     write(s);if(fault==='after-write')tx.abort();
    }catch{try{tx.abort()}catch{}}
   };
   tx.oncomplete=()=>{activeTransactions.delete(tx);resolve(true)};
   tx.onabort=()=>{activeTransactions.delete(tx);resolve(false)};tx.onerror=()=>{};
  });
 }
 async function exclusive(fn){
  if(closed||busy)return 'retry-required';
  busy=true;const g=epoch;
  try{return await fn(g)}catch{return 'blocked-preserved'}finally{busy=false}
 }
 const initialize=(p,confirm)=>exclusive(async g=>{
  if(confirm!==true||!live(g))return 'confirmation-required';
  const before=await read();check(before.length===0);
  const raw=await E05Crypto.seed(p,p);
  return await cas(before,s=>s.add(raw,'active'),g)?'initialized':'retry-required';
 });
 const stage=(p,choice,confirm)=>exclusive(async g=>{
  if(confirm!==true)return 'confirmation-required';
  password(p);const before=await read(),v=await verified(before,p);
  check(v.classification==='active-only');
  const target=await E05Crypto.prepare(v.state.active,p,choice);
  const pending=await makeMarker(name,v.state.active,target,p);
  // Re-read the cryptographically authenticated marker before it can be staged.
  await verifyMarker(name,v.state.active,pending,p,await E05Crypto.verify(v.state.active,p));
  return await cas(before,s=>s.add(pending,'pending'),g)?'staged':'retry-required';
 });
 const inspect=p=>exclusive(async g=>{
  password(p);const before=await read(),v=await verified(before,p);
  const after=await read();check(live(g)&&before.length===after.length&&before.every(([k,x],i)=>k===after[i][0]&&x===after[i][1]));
  return v.classification;
 });
 const recover=(p,confirm,fault='none')=>exclusive(async g=>{
  password(p);check(['none','before-write','after-write','lost-response'].includes(fault));
  const before=await read(),v=await verified(before,p);
  if(v.classification!=='authenticated-pending')return v.classification;
  if(confirm!==true)return 'confirmation-required';
  const receipt=await makeReceipt(name,v.state.pending,p);
  // One atomic commit: retain prior ciphertext and authenticated receipt, set target, remove only exact pending marker.
  const ok=await cas(before,s=>{s.add(v.state.active,'previous');s.add(receipt,'receipt');s.put(v.target,'active');s.delete('pending')},g,fault);
  if(!ok)return 'retry-required'; // No assertion about other writers; inspect again.
  return fault==='lost-response'?'outcome-unknown-reopen':'committed';
 });
 return Object.freeze({initialize,stage,inspect,recover,lock,close});
}
globalThis.R022Lab=Object.freeze({open});
})();
