/* R02.2c4a: candidate storage adapter, exercised ONLY in synthetic disposable
 * browser profiles; not loaded by index.html. Uses real V2 crypto and IDB store.
 * No localStorage write, automatic upgrade, or legacy migration entry point. */
'use strict';
globalThis.R022C4Atomic=(()=>{
 const purpose='parrodoc.vault.atomic-config.v1';
 const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
 const has=(o,keys)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
 const check=guard=>{if(typeof guard!=='function'||guard()!==true)throw Error('R022C4 sesión revocada')};
 const revOk=r=>r===null||typeof r==='string'&&uuid.test(r);
 const b64Ok=(s,n)=>{try{return typeof s==='string'&&bytes(s).length===n&&b64(bytes(s))===s}catch{return false}};
 const digest=async raw=>b64(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(raw))));
 function rowsOk(rows){
  if(!Array.isArray(rows)||rows.some(r=>!r||typeof r.id!=='string'||!r.id||recordKeys.some(k=>typeof r[k]!=='string'))||new Set(rows.map(r=>r.id)).size!==rows.length)throw Error('R022C4 filas inválidas');
  issueCheckRows(rows);
 }
 function envelope(raw){
  const o=JSON.parse(raw);
  if(!has(o,['version','atomicConfig','salt','photoSet','iv','revision','ciphertext'])||o.version!==2||o.atomicConfig!==1||typeof o.photoSet!=='string'||!o.photoSet||typeof o.revision!=='string'||!uuid.test(o.revision)||!b64Ok(o.salt,16)||!b64Ok(o.iv,12)||typeof o.ciphertext!=='string')throw Error('R022C4 sobre inválido');
  return o;
 }
 const aad=o=>enc.encode(JSON.stringify([purpose,o.version,o.atomicConfig,o.photoSet,o.salt,o.revision]));
 async function decode(raw,key,guard){
  check(guard);
  const o=envelope(raw),data=await m2DecryptJSON({name:'AES-GCM',iv:bytes(o.iv),additionalData:aad(o)},key,bytes(o.ciphertext),()=>check(guard));
  if(!has(data,['rows','configRaw','receipt'])||!rcLegacyConfigShape(data.configRaw)||!has(data.receipt,['revision','previousDigest','photoRevision','operation'])||data.receipt.revision!==o.revision||!b64Ok(data.receipt.previousDigest,32)||!revOk(data.receipt.photoRevision)||!['bootstrap','update'].includes(data.receipt.operation))throw Error('R022C4 estado inválido');
  rowsOk(data.rows);check(guard);return data;
 }
 async function authenticateSource(raw,key,photoRevision,guard){
  check(guard);const o=JSON.parse(raw);
  if(o.version!==2||!b64Ok(o.salt,16)||typeof o.photoSet!=='string'||!o.photoSet)throw Error('R022C4 requiere origen V2');
  if(Object.hasOwn(o,'atomicConfig')){
   const data=await decode(raw,key,guard);
   if(data.receipt.photoRevision!==photoRevision)throw Error('R022C4 revisión fotográfica divergente');
   return {header:o,operation:'update'};
  }
  if(rcPendingKind(raw)!==null)throw Error('R022C4 origen pendiente');
  rowsOk(await unseal(raw,key));check(guard);
  return {header:o,operation:'bootstrap'};
 }
 async function prepare({source,rows,configRaw,photoRevision},key,guard){
  check(guard);
  if(typeof source!=='string'||!revOk(photoRevision)||!rcLegacyConfigShape(configRaw))throw Error('R022C4 solicitud inválida');
  // Snapshot caller-owned data before asynchronous work.
  rows=structuredClone(rows);rowsOk(rows);
  const {header,operation}=await authenticateSource(source,key,photoRevision,guard);
  const o={version:2,atomicConfig:1,salt:header.salt,photoSet:header.photoSet,iv:b64(crypto.getRandomValues(new Uint8Array(12))),revision:crypto.randomUUID()};
  const data={rows,configRaw,receipt:{revision:o.revision,previousDigest:await digest(source),photoRevision,operation}};
  check(guard);
  const ciphertext=b64(new Uint8Array(await m2EncryptJSON({name:'AES-GCM',iv:bytes(o.iv),additionalData:aad(o)},key,data,()=>check(guard))));
  const raw=JSON.stringify({...o,ciphertext});
  if(JSON.stringify(await decode(raw,key,guard))!==JSON.stringify(data))throw Error('R022C4 verificación fallida');
  return Object.freeze({source,raw,photoRevision});
 }
 async function commit(plan,key,guard){
  check(guard);
  if(!has(plan,['source','raw','photoRevision'])||typeof plan.source!=='string'||typeof plan.raw!=='string'||!revOk(plan.photoRevision))throw Error('R022C4 plan inválido');
  const {source,raw,photoRevision}=plan;
  const {header,operation}=await authenticateSource(source,key,photoRevision,guard),data=await decode(raw,key,guard),target=envelope(raw);
  if(raw===source||header.salt!==target.salt||header.photoSet!==target.photoSet||data.receipt.operation!==operation||data.receipt.previousDigest!==await digest(source)||data.receipt.photoRevision!==photoRevision)throw Error('R022C4 plan divergente');
  check(guard);
  // No awaits inside the transaction: compare source/configured photo revision/
  // marker presence, then atomically write the *one* authenticated envelope.
  const db=await photoDB();
  await new Promise((resolve,reject)=>{
   const tx=db.transaction('encrypted','readwrite'),s=tx.objectStore('encrypted');
   const q=s.get(storageKey),r=s.get('@photo-revision'),m=s.getKey('@restore-config');let count=0;
   const abort=()=>{try{tx.abort()}catch{}};
   const ready=()=>{
    if(++count!==3)return;
    try{
     check(guard);
     if((q.result??null)!==source||(r.result??null)!==photoRevision||m.result!==undefined)throw Error('R022C4 conflicto');
     const write=s.put(raw,storageKey);
     write.onsuccess=()=>{try{check(guard)}catch{abort()}};
    }catch{abort()}
   };
   q.onsuccess=r.onsuccess=m.onsuccess=ready;
   tx.oncomplete=resolve;tx.onabort=()=>reject(Error('R022C4 commit no confirmado'));tx.onerror=()=>reject(tx.error||Error('R022C4 commit no confirmado'));
  });
  return {raw,revision:target.revision};
 }
 async function read(key,guard){
  check(guard);
  const s=await rcPendingRestore();
  if(s.present||typeof s.raw!=='string')throw Error('R022C4 estado no disponible');
  const data=await decode(s.raw,key,guard),current=await rcPendingRestore();
  check(guard);
  if(current.present||current.raw!==s.raw||current.revision!==s.revision||data.receipt.photoRevision!==s.revision)throw Error('R022C4 estado divergente');
  return {raw:s.raw,...data};
 }
 return Object.freeze({prepare,commit,read,decode});
})();
