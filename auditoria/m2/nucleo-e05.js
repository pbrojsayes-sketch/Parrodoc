(()=>{
'use strict';
// E05.1: isolated synthetic snapshot only. Not a V2/V3 production reader or writer.
const c=globalThis.crypto,s=c.subtle,enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const FORMAT='ParroDoc-E05-snapshot:1',MAX=1024*1024,ITER=600000;
const domains=['records','photos','thumbnail','institution','security-history','quarantine'];
const rand=n=>c.getRandomValues(new Uint8Array(n));
const b64=x=>{const a=new Uint8Array(x);let str='';for(let i=0;i<a.length;i+=8192)str+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(str)};
const id=n=>b64(rand(n));
function bytes(str,n,max=MAX){
 if(typeof str!=='string'||str.length>Math.ceil(max/3)*4)throw Error('Formato inválido');
 const a=Uint8Array.from(atob(str),ch=>ch.charCodeAt(0));
 if(b64(a)!==str||a.length>max||(n!==undefined&&a.length!==n))throw Error('Formato inválido');return a;
}
const json=x=>JSON.stringify(x),equal=(a,b)=>json(a)===json(b);
const fail=()=>{throw Error('Estado de ensayo inválido o no autenticado')};
function fields(o,keys){
 if(!o||typeof o!=='object'||Array.isArray(o)||Object.keys(o).length!==keys.length||keys.some(k=>!Object.hasOwn(o,k)))fail();
}
function password(p){if(typeof p!=='string'||Array.from(p).length<12||Array.from(p).length>128)throw Error('Credencial de prueba inválida')}
const aad=(...parts)=>enc.encode(json([FORMAT,...parts]));
async function hash(o){return b64(await s.digest('SHA-256',enc.encode(json(o))))}
const image='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=';
function fixture(choice=0){
 if(choice!==0&&choice!==1)fail();
 return {
 records:[{id:'E05-REG-FICTICIO',person:'PERSONA_FICTICIA_E05',act:'TRANSCRIPCION_FICTICIA_E05',margin:'MARGEN_FICTICIO_E05',revisions:[{reason:'CORRECCION_FICTICIA_E05'}],expeditions:[{text:'EXPEDICION_FICTICIA_E05',reprints:[{reason:'REIMPRESION_FICTICIA_E05'}],status:'void'}]},{id:'E05-ADM-FICTICIO',body:'DOCUMENTO_ADMINISTRATIVO_FICTICIO_E05'}],
 photos:[{recordId:'E05-REG-FICTICIO',items:[{id:'E05-FOTO',data:image}],removed:[{reason:'RETIRO_FICTICIO_E05'}]}],
 thumbnail:[{recordId:'E05-REG-FICTICIO',data:image}],
 institution:{parish:choice?'INSTITUCION_FICTICIA_E05_B':'INSTITUCION_FICTICIA_E05_A',contact:'CONTACTO_FICTICIO_E05',logo:image,letterhead:true},
 'security-history':[{event:'fixture'}],
 quarantine:[{kind:'opaque-fixture',source:'RESIDUO_HISTORICO_FICTICIO_E05',bytes:'AAECAwQ='}]
 };
}
function validateFixture(data){
 fields(data,domains);
 if(!equal(data,fixture(0))&&!equal(data,fixture(1)))fail();
}
async function kek(p,salt){
 password(p);
 const k=await s.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveKey']);
 return s.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:ITER},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function wrap(root,p,archive){
 const salt=id(16),iv=id(12),key=await kek(p,bytes(salt,16));
 return {kdf:'PBKDF2-SHA256',iterations:ITER,salt,iv,ct:b64(await s.encrypt({name:'AES-GCM',iv:bytes(iv,12),additionalData:aad(archive,'password',ITER,salt),tagLength:128},key,root))};
}
function envelopeShape(e){fields(e,['kdf','iterations','salt','iv','ct']);if(e.kdf!=='PBKDF2-SHA256'||e.iterations!==ITER)fail();bytes(e.salt,16);bytes(e.iv,12);bytes(e.ct,48)}
async function unwrap(e,p,archive){
 envelopeShape(e);
 const key=await kek(p,bytes(e.salt,16)),root=new Uint8Array(await s.decrypt({name:'AES-GCM',iv:bytes(e.iv,12),additionalData:aad(archive,'password',ITER,e.salt),tagLength:128},key,bytes(e.ct,48)));
 try{return await s.importKey('raw',root,'HKDF',false,['deriveKey'])}finally{root.fill(0)}
}
async function subkey(root,archive,purpose,object,version){
 return s.deriveKey({name:'HKDF',hash:'SHA-256',salt:bytes(archive,16),info:aad(archive,purpose,object,version)},root,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
function blockShape(b){
 fields(b,['object','version','iv','ct']);bytes(b.object,16);bytes(b.version,32);bytes(b.iv,12);if(bytes(b.ct).length<16)fail();
}
async function seal(root,archive,purpose,data){
 const object=id(16),version=id(32),iv=id(12),key=await subkey(root,archive,purpose,object,version);
 const plain=enc.encode(json(data));try{
 if(plain.length>MAX/2)fail();
 return {object,version,iv,ct:b64(await s.encrypt({name:'AES-GCM',iv:bytes(iv,12),additionalData:aad(archive,purpose,object,version),tagLength:128},key,plain))};
 }finally{plain.fill(0)}
}
async function open(root,archive,purpose,b){
 blockShape(b);
 const key=await subkey(root,archive,purpose,b.object,b.version);
 const clear=new Uint8Array(await s.decrypt({name:'AES-GCM',iv:bytes(b.iv,12),additionalData:aad(archive,purpose,b.object,b.version),tagLength:128},key,bytes(b.ct)));
 try{return JSON.parse(dec.decode(clear))}finally{clear.fill(0)}
}
function snapshot(raw){
 if(typeof raw!=='string'||raw.length>MAX)fail();
 const o=JSON.parse(raw);
 fields(o,['format','archive','revision','envelope','manifest','objects']);
 if(o.format!==FORMAT)fail();bytes(o.archive,16);bytes(o.revision,32);envelopeShape(o.envelope);blockShape(o.manifest);
 if(!Array.isArray(o.objects)||o.objects.length!==domains.length)fail();
 for(const b of o.objects)blockShape(b);
 if(new Set([o.manifest,...o.objects].map(x=>x.object)).size!==domains.length+1||new Set([o.manifest,...o.objects].map(x=>x.version)).size!==domains.length+1)fail();
 return o;
}
async function build(root,archive,envelope,data,parent){
 validateFixture(data);
 const revision=id(32),objects=[],refs=[];
 for(const purpose of domains){
 const block=await seal(root,archive,purpose,data[purpose]);objects.push(block);
 refs.push({purpose,object:block.object,version:block.version,digest:await hash(block)});
 }
 const manifest=await seal(root,archive,'manifest',{revision,parent,operation:parent===null?'seed-fixture':'institution-fixture',passwordEnvelope:await hash(envelope),recovery:false,refs});
 const raw=json({format:FORMAT,archive,revision,envelope,manifest,objects});
 snapshot(raw);return raw;
}
async function decode(raw,p){
 const o=snapshot(raw),root=await unwrap(o.envelope,p,o.archive);
 const m=await open(root,o.archive,'manifest',o.manifest);
 fields(m,['revision','parent','operation','passwordEnvelope','recovery','refs']);
 if(m.revision!==o.revision||m.passwordEnvelope!==await hash(o.envelope)||m.recovery!==false||!Array.isArray(m.refs)||m.refs.length!==domains.length)fail();
 if(m.parent===null?m.operation!=='seed-fixture':m.operation!=='institution-fixture')fail();
 if(m.parent!==null){bytes(m.parent,32);if(m.parent===m.revision)fail()}
 const data={};
 for(let i=0;i<domains.length;i++){
 const r=m.refs[i],b=o.objects[i],purpose=domains[i];
 fields(r,['purpose','object','version','digest']);
 if(r.purpose!==purpose||r.object!==b.object||r.version!==b.version||r.digest!==await hash(b))fail();
 data[purpose]=await open(root,o.archive,purpose,b);
 }
 validateFixture(data);
 return {root,o,data};
}
async function seed(p,confirmation){
 password(p);if(p!==confirmation)fail();const archive=id(16),rawRoot=rand(32);
 try{
 const envelope=await wrap(rawRoot,p,archive),root=await s.importKey('raw',rawRoot,'HKDF',false,['deriveKey']);
 const raw=await build(root,archive,envelope,fixture(0),null);
 if(!equal((await decode(raw,p)).data,fixture(0)))fail();return raw;
 }finally{rawRoot.fill(0)}
}
async function prepare(raw,p,choice){
 const {root,o,data}=await decode(raw,p);
 if(data.institution.parish===fixture(choice).institution.parish)fail();
 const next=await build(root,o.archive,o.envelope,fixture(choice),o.revision);
 if(!equal((await decode(next,p)).data,fixture(choice)))fail();
 return next;
}
// Pure crypto API is testable independently; only fixed synthetic fixture accepted.
globalThis.E05Crypto=Object.freeze({seed,prepare,verify:async(raw,p)=>(await decode(raw,p)).data,fixture});
function labContext(){
 if(location.protocol!=='http:'||location.hostname!=='127.0.0.1'||!location.port||location.port==='8765'||location.pathname!=='/e05/'||!isSecureContext)throw Error('Origen exclusivo de ensayo requerido');
}
async function openLab(name){
 labContext();
 if(typeof name!=='string'||!/^parrodoc-e05-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(name))fail();
 const db=await new Promise((resolve,reject)=>{
 const q=indexedDB.open(name,1);q.onupgradeneeded=e=>{if(e.oldVersion!==0)q.transaction.abort();else q.result.createObjectStore('snapshot')};q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);
 });
 if(db.objectStoreNames.length!==1||!db.objectStoreNames.contains('snapshot')){db.close();fail()}
 let closed=false,gen=0,session=null,grants=new WeakMap(),active=new Set(),busy=false,failures=0,waitUntil=0;
 const signal=new BroadcastChannel(name);
 function lock(){gen++;session=null;grants=new WeakMap();for(const tx of active){try{tx.abort()}catch{}}}
 const hide=()=>{if(document.hidden)lock()},pagehide=()=>lock();signal.onmessage=lock;
 document.addEventListener('visibilitychange',hide);window.addEventListener('pagehide',pagehide);
 const read=()=>new Promise((resolve,reject)=>{
 if(closed){reject(Error('Sesión cerrada'));return}
 const tx=db.transaction('snapshot','readonly'),st=tx.objectStore('snapshot'),q=st.get('active'),ks=st.getAllKeys();tx.oncomplete=()=>{if(ks.result.some(k=>k!=='active')||(ks.result.length===1&&typeof q.result!=='string'))reject(Error('Inventario desconocido; conservar para diagnóstico'));else resolve(ks.result.length===0?null:q.result)};tx.onabort=()=>reject(tx.error||Error('Lectura cancelada'));
 });
 function cas(expected,next,guard,abort=false){
 return new Promise((resolve,reject)=>{
 if(closed){resolve(false);return}
 let tx;try{tx=db.transaction('snapshot','readwrite',{durability:'strict'})}catch{tx=db.transaction('snapshot','readwrite')}
 active.add(tx);const st=tx.objectStore('snapshot'),q=st.get('active'),ks=st.getAllKeys();let changed=false;
 ks.onsuccess=()=>{try{if(ks.result.some(k=>k!=='active')||(ks.result.length===1&&typeof q.result!=='string')||!guard()||(ks.result.length===0?null:q.result)!==expected){tx.abort();return}st.put(next,'active');changed=true;if(abort)tx.abort()}catch{try{tx.abort()}catch{}}};
 tx.oncomplete=()=>{active.delete(tx);resolve(changed)};tx.onabort=()=>{active.delete(tx);resolve(false)};tx.onerror=()=>{};
 });
 }
 const live=g=>!closed&&gen===g&&!document.hidden;
 async function exclusive(fn){if(busy||closed)throw Error('Operación ocupada');busy=true;try{return await fn()}finally{busy=false}}
 async function authenticate(raw,p){
 if(Date.now()<waitUntil)throw Error('Espera antes de reintentar');
 try{const value=await decode(raw,p);failures=0;waitUntil=0;return value}
 catch{failures=Math.min(failures+1,6);waitUntil=Date.now()+Math.min(30000,250*2**failures);throw Error('No se pudo autenticar o verificar el ensayo')}
 }
 function notify(){lock();if(!closed)signal.postMessage('changed')}
 const initialize=(p,conf)=>exclusive(async()=>{
 const g=gen;if(!live(g)||await read()!==null)return false;
 const next=await seed(p,conf);p='';conf='';
 const ok=await cas(null,next,()=>live(g));if(ok)notify();return ok;
 });
 const unlock=p=>exclusive(async()=>{
 lock();const g=gen,raw=await read();if(!live(g)||raw===null)return false;
 const {data}=await authenticate(raw,p);p='';
 if(!live(g)||await read()!==raw||!live(g))return false;
 session={raw,data};return true;
 });
 async function view(){
 const prior=session,g=gen;
 if(!prior||!live(g))return null;
 if(await read()!==prior.raw||!live(g)||session!==prior){lock();return null}
 return structuredClone(prior.data);
 }
 const prepareInstitution=(p,choice)=>exclusive(async()=>{
 const prior=session,g=gen;if(!prior||!live(g)||await read()!==prior.raw)throw Error('Archivo bloqueado o cambiado');
 await authenticate(prior.raw,p);
 const candidate=await prepare(prior.raw,p,choice);p='';
 if(!live(g)||session!==prior||await read()!==prior.raw||!live(g))throw Error('Archivo cambiado');
 const token=Object.freeze({});grants.set(token,{prior,g,candidate,deadline:performance.now()+60000,wall:Date.now()+60000});return token;
 });
 const commit=(token,confirm,abort=false)=>exclusive(async()=>{
 const grant=grants.get(token);grants.delete(token);
 if(!grant||confirm!==true)return false;
 const fresh=()=>live(grant.g)&&session===grant.prior&&performance.now()<grant.deadline&&Date.now()<grant.wall;
 if(!fresh())return false;
 const ok=await cas(grant.prior.raw,grant.candidate,fresh,abort);
 if(ok)notify();return ok;
 });
 function close(){if(closed)return;lock();closed=true;signal.close();document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',pagehide);db.close()}
 return Object.freeze({status:async()=>({exists:await read()!==null,locked:session===null}),initialize,unlock,view,lock,prepareInstitution,commit,close});
}
globalThis.E05Lab=Object.freeze({openLab});
})();
