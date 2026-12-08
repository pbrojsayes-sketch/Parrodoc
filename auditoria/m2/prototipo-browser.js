(()=>{
// Experimental only. Never imported by production.
const c=globalThis.crypto;
const s=c.subtle, enc=new TextEncoder(), rand=n=>c.getRandomValues(new Uint8Array(n));
const purposes=['records','photos','institution','security-history'];
const aad=(...x)=>enc.encode(JSON.stringify(['ParroDoc',3,...x]));
const b=x=>btoa(Array.from(new Uint8Array(x),v=>String.fromCharCode(v)).join(''));
function read(x,n){if(typeof x!=='string'||x.length>10000000)throw Error('encoding');const a=Uint8Array.from(atob(x),v=>v.charCodeAt(0));if(b(a)!==x||(n!==undefined&&a.length!==n))throw Error('size');return a}
async function kek(p,salt){const k=await s.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveKey']);return s.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function wrap(root,p,id){read(id,16);const salt=rand(16),iv=rand(12),k=await kek(p,salt);return {v:3,id,kdf:'PBKDF2-SHA256',iterations:600000,salt:b(salt),iv:b(iv),ct:b(await s.encrypt({name:'AES-GCM',iv,additionalData:aad(id,'password',600000,b(salt)),tagLength:128},k,root))}}
async function unwrap(o,p,id){if(o.v!==3||o.id!==id||o.kdf!=='PBKDF2-SHA256'||o.iterations!==600000)throw Error('header');read(id,16);const salt=read(o.salt,16),iv=read(o.iv,12),ct=read(o.ct,48);return new Uint8Array(await s.decrypt({name:'AES-GCM',iv,additionalData:aad(id,'password',600000,o.salt),tagLength:128},await kek(p,salt),ct))}
async function subkey(root,id,purpose){if(!purposes.includes(purpose))throw Error('purpose');const k=await s.importKey('raw',root,'HKDF',false,['deriveKey']);return s.deriveKey({name:'HKDF',hash:'SHA-256',salt:read(id,16),info:aad(id,purpose)},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function seal(root,id,purpose,value){const iv=rand(12);return {iv:b(iv),ct:b(await s.encrypt({name:'AES-GCM',iv,additionalData:aad(id,purpose),tagLength:128},await subkey(root,id,purpose),enc.encode(JSON.stringify(value))))}}
async function open(root,id,purpose,o){return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await s.decrypt({name:'AES-GCM',iv:read(o.iv,12),additionalData:aad(id,purpose),tagLength:128},await subkey(root,id,purpose),read(o.ct))))}
async function create(p,data){const root=rand(32),id=b(rand(16));try{const envelope=await wrap(root,p,id),blocks={};for(const purpose of purposes)blocks[purpose]=await seal(root,id,purpose,data[purpose]);return {envelope,blocks}}finally{root.fill(0)}}
async function recover(v,p){const id=v.envelope.id,root=await unwrap(v.envelope,p,id);try{const data={};for(const purpose of purposes)data[purpose]=await open(root,id,purpose,v.blocks[purpose]);return data}finally{root.fill(0)}}
async function rewrap(v,old,next){const id=v.envelope.id,root=await unwrap(v.envelope,old,id);try{return {...v,envelope:await wrap(root,next,id)}}finally{root.fill(0)}}
// Recovery is isolated from production V2 and password envelope AAD.
async function recoveryKey(secret,id){const raw=read(secret,32);try{const material=await s.importKey('raw',raw,'HKDF',false,['deriveKey']);return await s.deriveKey({name:'HKDF',hash:'SHA-256',salt:read(id,16),info:aad(id,'recovery-kek')},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}finally{raw.fill(0)}}
async function wrapRecovery(root,secret,id){const iv=rand(12);return {v:3,id,type:'recovery',iv:b(iv),ct:b(await s.encrypt({name:'AES-GCM',iv,additionalData:aad(id,'recovery-envelope'),tagLength:128},await recoveryKey(secret,id),root))}}
async function unwrapRecovery(o,secret,id){if(!o||o.v!==3||o.id!==id||o.type!=='recovery')throw Error('header');return new Uint8Array(await s.decrypt({name:'AES-GCM',iv:read(o.iv,12),additionalData:aad(id,'recovery-envelope'),tagLength:128},await recoveryKey(secret,id),read(o.ct,48)))}
async function regenerateRecovery(v,password){const id=v.envelope.id,root=await unwrap(v.envelope,password,id),random=rand(32);let secret;try{secret=b(random);const recovery=await wrapRecovery(root,secret,id),check=await unwrapRecovery(recovery,secret,id);try{if(check.length!==root.length||!check.every((x,i)=>x===root[i]))throw Error('verification')}finally{check.fill(0)}return {candidate:{...v,recovery},secret}}finally{root.fill(0);random.fill(0)}}
async function recoverWithSecret(v,secret){const id=v.envelope.id,root=await unwrapRecovery(v.recovery,secret,id);try{const data={};for(const purpose of purposes)data[purpose]=await open(root,id,purpose,v.blocks[purpose]);return data}finally{root.fill(0)}}
// D01: pure experimental transformations, no storage/UI or migration.
// Authenticate all blocks before returning a candidate. Do not mutate the input.
function validateNewPassword(next,confirmation){if(typeof next!=='string'||Array.from(next).length<12||Array.from(next).length>128||next!==confirmation)throw Error('new password')}
async function verifyBlocks(v,root,id){for(const purpose of purposes)await open(root,id,purpose,v.blocks[purpose])}
async function resetPasswordWithRecovery(v,secret,next,confirmation){
 validateNewPassword(next,confirmation);
 const id=v.envelope.id,root=await unwrapRecovery(v.recovery,secret,id);
 try{
  await verifyBlocks(v,root,id);
  let same=null;
  try{same=await unwrap(v.envelope,next,id)}catch{}
  if(same){same.fill(0);throw Error('new password must differ')}
  const envelope=await wrap(root,next,id),check=await unwrap(envelope,next,id);
  try{if(!check.every((x,i)=>x===root[i]))throw Error('verification')}finally{check.fill(0)}
  return {...v,envelope};
 }finally{root.fill(0)}
}
async function disableRecovery(v,password){
 const id=v.envelope.id,root=await unwrap(v.envelope,password,id);
 try{await verifyBlocks(v,root,id);const {recovery,...candidate}=v;return candidate}
 finally{root.fill(0)}
}
// D02: prepare a candidate only; caller must create, verify and confirm external backup
// before a future transactional commit. This function does not write or authorize a commit.
async function preparePasswordChange(v,current,next,confirmation,backup,backupConfirmation){
 validateNewPassword(next,confirmation);validateNewPassword(backup,backupConfirmation);
 if(next===current||backup===current||backup===next)throw Error('credentials must differ');
 const id=v.envelope.id,root=await unwrap(v.envelope,current,id);
 try{
  await verifyBlocks(v,root,id);
  const envelope=await wrap(root,next,id),check=await unwrap(envelope,next,id);
  try{if(check.length!==root.length||!check.every((x,i)=>x===root[i]))throw Error('verification')}finally{check.fill(0)}
  return {...v,envelope};
 }finally{root.fill(0)}
}
globalThis.experimentalV3={create,recover,rewrap,wrap,unwrap,subkey,seal,open,rand,b,regenerateRecovery,recoverWithSecret,resetPasswordWithRecovery,disableRecovery,preparePasswordChange};

})();
