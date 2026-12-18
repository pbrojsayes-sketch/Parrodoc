// E06.2. Disposable Node/SQLite lab. No production or browser profile access.
'use strict';
const {DatabaseSync}=require('node:sqlite');
const {webcrypto:crypto}=require('node:crypto');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm');
const compatibility=require('./compatibilidad-e06.js');
const ctx=vm.createContext({crypto,TextEncoder,TextDecoder,btoa,atob});
vm.runInContext(fs.readFileSync(path.join(__dirname,'prototipo-browser.js'),'utf8'),ctx,{filename:'prototipo-browser.js'});
const v3=ctx.experimentalV3; // frozen four-domain prototype, NOT E05 UI/snapshot or production
const FORMAT='ParroDoc-E06-transaction:1',MAX=16*1024*1024,enc=new TextEncoder();
const fail=()=>{throw Error('E06: ensayo no autenticado o estado incompatible')};
const check=x=>{if(!x)fail()};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const b64=a=>Buffer.from(a).toString('base64');
const bytes=(str,n)=>{check(typeof str==='string'&&str.length<=MAX);const a=Buffer.from(str,'base64');check(b64(a)===str&&(n===undefined||a.length===n));return new Uint8Array(a)};
const rand=n=>b64(crypto.getRandomValues(new Uint8Array(n)));
const schema=(o,keys)=>check(o&&typeof o==='object'&&!Array.isArray(o)&&eq(Object.keys(o),keys));
function pw(p){check(typeof p==='string'&&Array.from(p).length>=12&&Array.from(p).length<=128)}
function credentials(c){schema(c,['source','capsule','candidate']);for(const p of Object.values(c))pw(p);check(new Set(Object.values(c)).size===3);return {...c}}
async function macKey(p,salt){
 const secret=enc.encode(p);try{const material=await crypto.subtle.importKey('raw',secret,'PBKDF2',false,['deriveKey']);return await crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes(salt,16),iterations:600000,hash:'SHA-256'},material,{name:'HMAC',hash:'SHA-256',length:256},false,['sign','verify'])}finally{secret.fill(0)}
}
const signedData=o=>enc.encode(JSON.stringify(o));
async function sign(o,p){const tag=b64(await crypto.subtle.sign('HMAC',await macKey(p,o.salt),signedData(o)));const raw=JSON.stringify({...o,tag});check(Buffer.byteLength(raw)<=MAX);return raw}
function project(l){
 // Missing means null, not an assertion that the original contained an empty domain.
 return {records:l.rows,photos:Object.hasOwn(l,'photos')?l.photos:null,institution:Object.hasOwn(l,'config')?l.config:null,'security-history':null};
}
async function verifyRaw(raw,c){
 c=credentials(c);check(typeof raw==='string'&&Buffer.byteLength(raw)<=MAX);
 const o=JSON.parse(raw);check(JSON.stringify(o)===raw);
 schema(o,['format','id','revision','parent','mode','source','provenance','candidate','salt','tag']);
 check(o.format===FORMAT);bytes(o.id,16);bytes(o.revision,32);bytes(o.salt,16);bytes(o.tag,32);
 check(['legacy','v3','legacy-restored'].includes(o.mode));
 if(o.mode==='legacy')check(o.parent===null&&o.candidate===null);
 else {bytes(o.parent,32);check(o.parent!==o.revision&&o.candidate!==null&&typeof o.candidate==='object')}
 const {tag,...body}=o;
 check(await crypto.subtle.verify('HMAC',await macKey(c.capsule,o.salt),bytes(tag,32),signedData(body)));
 const provenance=await compatibility.verifyCapsule(bytes(o.provenance),c.capsule,c.source);
 check(o.source===provenance.source.bytes);
 const data=project(provenance.logical);
 if(o.candidate!==null)check(eq(await v3.recover(o.candidate,c.candidate),data));
 return {o,provenance,data};
}
const references=new WeakMap();
function createLab(){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'parrodoc-e06-test-')),file=path.join(dir,'state.sqlite');
 const db=new DatabaseSync(file);try{db.exec('CREATE TABLE lab (slot INTEGER PRIMARY KEY CHECK(slot=1), raw TEXT); INSERT INTO lab VALUES (1, NULL)')}finally{db.close()}
 const ref=Object.freeze({});references.set(ref,file);return ref;
}
function openLab(ref){
 const file=references.get(ref);check(file);const db=new DatabaseSync(file);db.exec('PRAGMA busy_timeout=1000; PRAGMA synchronous=FULL');
 let closed=false,busy=false;const grants=new WeakMap();
 const live=()=>check(!closed);
 function read(){live();const result=db.prepare('SELECT raw FROM lab WHERE slot=1').get();check(result);return result.raw}
 // No await inside SQLite transaction: compare full authenticated bytes and atomically update.
 function cas(expected,next,abort=false){
  live();db.exec('BEGIN IMMEDIATE');
  try{
   if(read()!==expected){db.exec('ROLLBACK');return false}
   const result=db.prepare('UPDATE lab SET raw=? WHERE slot=1').run(next);check(result.changes===1);
   if(abort){db.exec('ROLLBACK');return false}
   db.exec('COMMIT');return true;
  }catch(e){try{db.exec('ROLLBACK')}catch{}throw e}
 }
 async function exclusive(fn){live();check(!busy);busy=true;try{return await fn()}finally{busy=false}}
 async function view(c){return exclusive(async()=>{const raw=read();if(raw===null)return null;const verified=await verifyRaw(raw,c);check(read()===raw);return structuredClone(verified)})}
 async function seed(format,input,c,confirm){
  return exclusive(async()=>{
   c=credentials(c);if(confirm!==true||read()!==null)return false;
   const provenance=await compatibility.createCapsule(format,input,c.source,c.capsule,c.capsule);
   const verified=await compatibility.verifyCapsule(provenance,c.capsule,c.source);
   const raw=await sign({format:FORMAT,id:rand(16),revision:rand(32),parent:null,mode:'legacy',source:verified.source.bytes,provenance:b64(provenance),candidate:null,salt:rand(16)},c.capsule);
   await verifyRaw(raw,c);return cas(null,raw);
  });
 }
 async function prepare(c){
  return exclusive(async()=>{
   c=credentials(c);const expected=read(),initial=await verifyRaw(expected,c);
   check(initial.o.mode==='legacy');
   const candidate=await v3.create(c.candidate,initial.data);
   check(eq(await v3.recover(candidate,c.candidate),initial.data));
   const {tag,...body}=initial.o;
   const next=await sign({...body,revision:rand(32),parent:body.revision,mode:'v3',candidate},c.capsule);
   await verifyRaw(next,c);check(read()===expected);
   const token=Object.freeze({});grants.set(token,{expected,next,expires:performance.now()+60000,wall:Date.now()+60000});return token;
  });
 }
 async function commit(token,c,confirm,abort=false){
  return exclusive(async()=>{
   const stage=grants.get(token);grants.delete(token);
   if(!stage||confirm!==true||performance.now()>=stage.expires||Date.now()>=stage.wall||read()!==stage.expected)return false;
   c=credentials(c);await verifyRaw(stage.expected,c);await verifyRaw(stage.next,c);
   if(performance.now()>=stage.expires||Date.now()>=stage.wall)return false;
   return cas(stage.expected,stage.next,abort);
  });
 }
 async function rollback(revision,c,confirm,abort=false){
  return exclusive(async()=>{
   if(confirm!==true)return false;
   c=credentials(c);const expected=read(),current=await verifyRaw(expected,c);
   if(current.o.mode!=='v3'||current.o.revision!==revision)return false;
   const {tag,...body}=current.o;
   const next=await sign({...body,revision:rand(32),parent:body.revision,mode:'legacy-restored'},c.capsule);
   const restored=await verifyRaw(next,c);
   check(restored.o.source===current.o.source&&restored.o.provenance===current.o.provenance&&eq(restored.o.candidate,current.o.candidate));
   return cas(expected,next,abort);
  });
 }
 function close(){check(!busy);if(!closed){closed=true;db.close()}}
 return Object.freeze({read,view,seed,prepare,commit,rollback,close});
}
module.exports={createLab,openLab,verifyRaw};
