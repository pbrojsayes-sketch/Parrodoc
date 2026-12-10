(()=>{
'use strict';
// D03 laboratory only. Never loaded by index.html or the service worker.
// Imports a verified encrypted V2 backup, not the live archive. One trial per lab DB.
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const revision=()=>crypto.randomUUID();
const checkName=name=>{if(typeof name!=='string'||!/^parrodoc-d0[37]-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(name))throw Error('laboratory database required')};
// D07 fixed synthetic dataset; no user imports into the physical test page.
const fixtureD07=()=>({records:[{id:'D07-SAC',sacrament:'baptism',person:'Persona ficticia D07',volume:'FICTICIO',folio:'1',record:'1',act:'Texto de ensayo',margin:'Sin valor documental',revisions:[{reason:'Corrección ficticia'}],expeditions:[{status:'issued',text:'Documento ficticio'}]},{id:'D07-ADM',sacrament:'prebaptism',person:'Documento administrativo ficticio'}],photos:[{recordId:'D07-SAC',items:[{id:'D07-PHOTO',kind:'Partida original',data:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='}],removed:[{reason:'Retirada ficticia'}]}],institution:{parish:'Institución ficticia D07',logo:'',letterhead:true},'security-history':[]});
const validPassword=p=>typeof p==='string'&&Array.from(p).length>=12&&Array.from(p).length<=128;
// D06: independent in-memory, one-use authorizations. Not a boundary against
// hostile same-origin JS. No credentials or plaintext records in grants.
function createAuthorizationScope(){
 let generation=0,grants=new WeakMap();
 const fresh=g=>g&&g.generation===generation&&performance.now()<g.until&&Date.now()<g.wall;
 function issue(action,expected,candidate){
 const token=Object.freeze({});grants.set(token,{action,expected,candidate,generation,until:performance.now()+60000,wall:Date.now()+60000});return token;
 }
 function consume(token,action,expected,candidate){
 const g=grants.get(token);grants.delete(token);
 return !!fresh(g)&&g.action===action&&g.expected===expected&&g.candidate===candidate;
 }
 function revoke(){generation++;grants=new WeakMap()}
 return {issue,consume,revoke,discard:token=>grants.delete(token),generation:()=>generation};
}
async function openLab(name){
 checkName(name);
 const db=await new Promise((resolve,reject)=>{const q=indexedDB.open(name,1);q.onupgradeneeded=()=>q.result.createObjectStore('trial');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
 const scope=createAuthorizationScope();let closed=false;const synthetic=name.startsWith('parrodoc-d07-');
 const revoke=()=>scope.revoke(),visibility=()=>{if(document.hidden)revoke()};
 window.addEventListener('pagehide',revoke);document.addEventListener('visibilitychange',visibility);
 const begin=guard=>{const generation=scope.generation();return ()=>!closed&&scope.generation()===generation&&guard()};
 async function authorizedReplace(action,state,candidate,token,guard){
 return replace(state,{...state,revision:revision(),candidate},false,()=>scope.consume(token,action,state,candidate)&&guard());
 }
 const read=()=>new Promise((resolve,reject)=>{const t=db.transaction('trial','readonly'),q=t.objectStore('trial').get('state');t.oncomplete=()=>resolve(q.result??null);t.onabort=()=>reject(t.error||Error('read aborted'));t.onerror=()=>{}});
 function replace(expected,next,abort=false,guard=()=>true){
 return new Promise((resolve,reject)=>{
 const tx=db.transaction('trial','readwrite'),s=tx.objectStore('trial'),q=s.get('state');let changed=false;
 q.onsuccess=()=>{try{if(!guard()||!equal(q.result??null,expected))return;s.put(next,'state');changed=true;if(abort)tx.abort()}catch(e){tx.abort()}};
 tx.oncomplete=()=>resolve(changed);tx.onabort=()=>resolve(false);tx.onerror=()=>{};
 });
 }
 async function decode(source,password){
 const blob=new Blob([source.encrypted]),data=await readBackupFile(blob,password);
 validateBackup(data);
 return {records:data.rows,photos:data.photos??[],institution:data.config,'security-history':[]};
 }
 async function seed(format,blob,password){
 if(synthetic)throw Error('legacy import disabled in D07');
 if(!['json','pdoc'].includes(format)||!(blob instanceof Blob))throw Error('backup required');
 const encrypted=await blob.text(),first=JSON.parse(encrypted.split('\n')[0]);
 if(first.format!==(format==='pdoc'?blockFormat:backupFormat))throw Error('format mismatch');
 const source={format,encrypted};
 await decode(source,password);
 const initial={revision:revision(),mode:'legacy',source,candidate:null};
 if(!await replace(null,initial))throw Error('trial already exists');
 return initial;
 }
 async function prepare(sourcePassword,newPassword,confirmation){
 if(synthetic)throw Error('legacy import disabled in D07');
 if(!validPassword(newPassword)||newPassword!==confirmation||sourcePassword===newPassword)throw Error('credentials');
 const state=await read();if(!state||state.mode!=='legacy'||state.candidate!==null)throw Error('trial state');
 const data=await decode(state.source,sourcePassword),candidate=await experimentalV3.create(newPassword,data);
 if(!equal(await experimentalV3.recover(candidate,newPassword),data))throw Error('verification');
 return {expected:state,candidate};
 }
 async function commit(prepared,sourcePassword,newPassword,confirmed,abort=false){
 if(synthetic)throw Error('legacy import disabled in D07');
 if(confirmed!==true||!prepared||!validPassword(newPassword)||sourcePassword===newPassword)throw Error('confirmation required');
 const state=await read();
 if(!state||state.mode!=='legacy'||state.candidate!==null||!equal(state,prepared.expected))return false;
 const data=await decode(state.source,sourcePassword);
 if(prepared.candidate?.recovery!==undefined||!equal(await experimentalV3.recover(prepared.candidate,newPassword),data))throw Error('verification');
 return replace(state,{...state,revision:revision(),mode:'v3',candidate:prepared.candidate},abort);
 }
 async function rollback(expectedRevision,sourcePassword,newPassword,confirmed,abort=false){
 if(synthetic)throw Error('legacy rollback disabled in D07');
 if(confirmed!==true)throw Error('confirmation required');
 const state=await read();
 if(!state||state.mode!=='v3'||state.revision!==expectedRevision)return false;
 const data=await decode(state.source,sourcePassword);
 if(!equal(await experimentalV3.recover(state.candidate,newPassword),data))throw Error('divergent data');
 // Retain both encrypted copies. No editing APIs and no second trial after reversal.
 return replace(state,{...state,revision:revision(),mode:'legacy-restored'},abort);
 }
 // D04/D05 enrollment and renewal share the same confirmation and CAS.
 async function changeRecovery(password,present,guard,renew,expectedRevision){
 if(typeof present!=='function'||typeof guard!=='function'||!guard()||closed)return false;
 guard=begin(guard);const action=renew?'renew':'enroll';let token=null;
 const state=await read();
 if(!state||state.mode!=='v3'||!state.candidate||((state.candidate.recovery!==undefined)!==renew)||(expectedRevision!==undefined&&state.revision!==expectedRevision))return false;
 let generated=null;
 try{
 const data=await experimentalV3.recover(state.candidate,password);
 if(!guard())return false;
 generated=await experimentalV3.regenerateRecovery(state.candidate,password);
 if(!equal(await experimentalV3.recoverWithSecret(generated.candidate,generated.secret),data))throw Error('verification');
 if(!guard())return false;
 token=scope.issue(action,state,generated.candidate);
 const confirmed=await present(generated.secret);
 generated.secret='';
 if(confirmed!==true||!guard())return false;
 return await authorizedReplace(action,state,generated.candidate,token,guard);
 }finally{if(token)scope.discard(token);password='';if(generated)generated.secret='';generated=null}
 }
 const enrollRecovery=(password,present,guard,expectedRevision)=>changeRecovery(password,present,guard,false,expectedRevision);
 const renewRecovery=(password,present,guard,expectedRevision)=>changeRecovery(password,present,guard,true,expectedRevision);
 async function resetWithRecovery(secret,next,confirmation,confirm,guard,expectedRevision){
 if(typeof confirm!=='function'||typeof guard!=='function'||!guard()||closed)return false;
 guard=begin(guard);let token=null;
 const state=await read();
 if(!state||state.mode!=='v3'||!state.candidate?.recovery||(expectedRevision!==undefined&&state.revision!==expectedRevision))return false;
 try{
 if(!validPassword(next)||next!==confirmation)throw Error('credentials');
 const data=await experimentalV3.recoverWithSecret(state.candidate,secret);
 if(!guard())return false;
 const candidate=await experimentalV3.resetPasswordWithRecovery(state.candidate,secret,next,confirmation);
 if(!equal(await experimentalV3.recover(candidate,next),data)||!equal(await experimentalV3.recoverWithSecret(candidate,secret),data))throw Error('verification');
 secret='';next='';confirmation='';
 if(!guard())return false;token=scope.issue('reset',state,candidate);
 if(await confirm()!==true||!guard())return false;
 return await authorizedReplace('reset',state,candidate,token,guard);
 }finally{if(token)scope.discard(token);secret='';next='';confirmation=''}
 }
 async function removeRecovery(password,confirm,guard,expectedRevision){
 if(typeof confirm!=='function'||typeof guard!=='function'||!guard()||closed)return false;
 guard=begin(guard);let token=null;
 const state=await read();
 if(!state||state.mode!=='v3'||!state.candidate?.recovery||(expectedRevision!==undefined&&state.revision!==expectedRevision))return false;
 try{
 const data=await experimentalV3.recover(state.candidate,password);
 if(!guard())return false;
 const candidate=await experimentalV3.disableRecovery(state.candidate,password);
 if(candidate.recovery!==undefined||!equal(await experimentalV3.recover(candidate,password),data))throw Error('verification');
 password='';
 if(!guard())return false;token=scope.issue('disable',state,candidate);
 if(await confirm()!==true||!guard())return false;
 return await authorizedReplace('disable',state,candidate,token,guard);
 }finally{if(token)scope.discard(token);password=''}
 }
 async function seedD07(password,confirmation,restoreData=null,guard=()=>true){
 if(!synthetic||closed||!validPassword(password)||password!==confirmation)throw Error('synthetic fixture only');
 guard=begin(guard);if(!guard())return false;
 const data=fixtureD07();
 if(restoreData!==null&&!equal(restoreData,data))throw Error('synthetic fixture only');
 if(await read()!==null)return false;
 const candidate=await experimentalV3.create(password,data);
 if(!equal(await experimentalV3.recover(candidate,password),data))throw Error('verification');
 return replace(null,{revision:revision(),mode:'v3',source:{format:'fixture-d07'},candidate},false,guard);
 }
 async function changePasswordD07(current,next,confirmation,backup,backupConfirmation,confirm,guard,expectedRevision){
 if(!synthetic||typeof confirm!=='function'||typeof guard!=='function'||!guard()||closed)return false;
 guard=begin(guard);let token=null;
 const state=await read();
 if(!state||state.mode!=='v3'||!state.candidate||state.revision!==expectedRevision)return false;
 try{
 const data=await experimentalV3.recover(state.candidate,current);
 if(!guard())return false;
 const candidate=await experimentalV3.preparePasswordChange(state.candidate,current,next,confirmation,backup,backupConfirmation);
 if(!equal(await experimentalV3.recover(candidate,next),data))throw Error('verification');
 current='';next='';confirmation='';backup='';backupConfirmation='';
 if(!guard())return false;token=scope.issue('change-password',state,candidate);
 if(await confirm()!==true||!guard())return false;
 return await authorizedReplace('change-password',state,candidate,token,guard);
 }finally{if(token)scope.discard(token);current='';next='';confirmation='';backup='';backupConfirmation=''}
 }
 return {seed,prepare,commit,rollback,seedD07,changePasswordD07,enrollRecovery,renewRecovery,resetWithRecovery,removeRecovery,read,revoke,close:()=>{closed=true;revoke();window.removeEventListener('pagehide',revoke);document.removeEventListener('visibilitychange',visibility);db.close()}};
}
globalThis.experimentalMigrationD03={openLab,createAuthorizationScope,fixtureD07};
})();
