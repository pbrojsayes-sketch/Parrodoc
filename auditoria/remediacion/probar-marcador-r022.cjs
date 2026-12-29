'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..');
if(process.argv.length!==2)throw Error('Argumento no permitido');
const e05=fs.readFileSync(path.join(root,'auditoria/m2/nucleo-e05.js'));
const marker=fs.readFileSync(path.join(__dirname,'marcador-r022.js'));
const html=Buffer.from('<!doctype html><meta charset="utf-8"><title>R02.2 ensayo aislado</title><script src="/e05.js"></script><script src="/marker.js"></script>');
const resources=new Map([['/r022/',['text/html',html]],['/e05.js',['text/javascript',e05]],['/marker.js',['text/javascript',marker]]]);
const pass='R022 credencial exclusivamente ficticia 123',wrong='R022 credencial ficticia incorrecta 456';
async function main(){
 let origin,browser,context;
 const server=http.createServer((req,res)=>{
  const item=resources.get(req.url);
  if(!origin||req.headers.host!==new URL(origin).host||req.method!=='GET'||!item)return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':item[0],'Content-Length':item[1].length,'Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; script-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'"});res.end(item[1]);
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 origin='http://127.0.0.1:'+server.address().port;
 try{
  browser=await chromium.launch();
  assert.equal(browser.version(),'161.0.8219.4');console.log('R02_2_BROWSER '+browser.version());
  context=await browser.newContext();
  async function page(){const p=await context.newPage();await p.goto(origin+'/r022/');return p}
  const p=await page();
  const newName=()=> 'parrodoc-r022-'+require('node:crypto').randomUUID();
  async function open(p,name){await p.evaluate(async name=>{globalThis.lab=await R022Lab.open(name);globalThis.dbName=name},name)}
  const call=(p,method,...args)=>p.evaluate(({method,args})=>lab[method](...args),{method,args});
  // Test-only direct IDB fixture observation/injection; not exposed by laboratory API.
  const entries=(p,mutation)=>p.evaluate(async mutation=>{
   const db=await new Promise((r,j)=>{const q=indexedDB.open(dbName,1);q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
   try{return await new Promise((r,j)=>{
    const tx=db.transaction('state',mutation?'readwrite':'readonly'),s=tx.objectStore('state');
    if(mutation){if(mutation.remove)s.delete(mutation.key);else s.put(mutation.value,mutation.key)}
    const k=s.getAllKeys(),v=s.getAll();tx.oncomplete=()=>r(k.result.map((x,i)=>[x,v.result[i]]));tx.onabort=()=>j(tx.error);
   })}finally{db.close()}
  },mutation??null);
  async function seed(p,name){await open(p,name);assert.equal(await call(p,'initialize',pass,true),'initialized');assert.equal(await call(p,'stage',pass,1,true),'staged');return entries(p)}
  const name=newName(),pending=await seed(p,name),base=Object.fromEntries(pending).active,raw=Object.fromEntries(pending).pending,m=JSON.parse(raw);
  assert.equal(await call(p,'inspect',pass),'authenticated-pending');
  assert.equal(await call(p,'recover',pass,false),'confirmation-required');assert.deepEqual(await entries(p),pending);
  assert.equal(await call(p,'recover',wrong,true),'blocked-preserved');assert.deepEqual(await entries(p),pending);
  const other=await page(),otherName=newName(),otherPending=await seed(other,otherName),foreign=Object.fromEntries(otherPending).pending;
  const alternate=await p.evaluate(async({base,pass})=>{const target=await E05Crypto.prepare(base,pass,1);const data=JSON.parse(target);const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(target));return {target,to:data.revision,targetDigest:btoa(String.fromCharCode(...new Uint8Array(hash)))}},{base,pass});
  const mutations=[false,0,'',null,true,[],{raw:base,config:'NOT JSON'},raw+' ',json({...m,config:'FICTICIO'}),json({...m,scope:otherName}),json({...m,from:m.to}),json({...m,target:m.target+' '}),json({...m,...alternate}),json({...m,tag:Buffer.alloc(32).toString('base64')}),foreign];
  function json(v){return JSON.stringify(v)}
  for(const value of mutations){
   const altered=await entries(p,{key:'pending',value});
   assert.equal(await call(p,'recover',pass,true),'blocked-preserved');
   assert.deepEqual(await entries(p),altered);
  }
  await entries(p,{key:'pending',value:raw});assert.deepEqual(await entries(p),pending);
  const unknown=await entries(p,{key:'unknown',value:'synthetic residue'});
  assert.equal(await call(p,'recover',pass,true),'blocked-preserved');assert.deepEqual(await entries(p),unknown);
  await entries(p,{key:'unknown',remove:true});assert.deepEqual(await entries(p),pending);
  console.log('R02_2_REJECT_OK '+mutations.length+' marker mutations, wrong credential, unknown key, exact persistence');
  // Failure both before and after requests were issued in one IDB transaction.
  for(const fault of ['before-write','after-write']){
   assert.equal(await call(p,'recover',pass,true,fault),'retry-required');assert.deepEqual(await entries(p),pending);
  }
  await call(p,'close');await p.reload();await open(p,name);
  assert.equal(await call(p,'inspect',pass),'authenticated-pending');assert.deepEqual(await entries(p),pending);
  assert.equal(await call(p,'recover',pass,true,'lost-response'),'outcome-unknown-reopen');
  await call(p,'close');await p.reload();await open(p,name);
  assert.equal(await call(p,'inspect',pass),'committed-fixture');
  const committed=await entries(p),state=Object.fromEntries(committed);
  assert.deepEqual(Object.keys(state),['active','previous','receipt']);
  assert.equal(state.previous,base);assert.equal(state.active,m.target);assert.equal(JSON.parse(state.receipt).marker,raw);assert.notEqual(state.receipt,raw);
  const data=await p.evaluate(async({base,target,pass})=>({old:await E05Crypto.verify(base,pass),next:await E05Crypto.verify(target,pass),storage:localStorage.length}),{base,target:m.target,pass});
  assert.equal(data.storage,0);assert.notDeepEqual(data.old.institution,data.next.institution);
  for(const k of Object.keys(data.old))if(k!=='institution')assert.deepEqual(data.old[k],data.next[k]);
  for(const change of [{key:'pending',value:raw},{key:'receipt',value:false},{key:'receipt',value:raw},{key:'receipt',value:json({...JSON.parse(state.receipt),tag:Buffer.alloc(32).toString('base64')})},{key:'previous',value:m.target}]){
   const bad=await entries(p,change);
   assert.equal(await call(p,'inspect',pass),'blocked-preserved');assert.equal(await call(p,'recover',pass,true),'blocked-preserved');assert.deepEqual(await entries(p),bad);
   if(change.key==='pending')await entries(p,{key:'pending',remove:true});else await entries(p,{key:change.key,value:state[change.key]});
   assert.deepEqual(await entries(p),committed);
  }
  console.log('R02_2_ATOMIC_OK aborted before/after writes, lost acknowledgement, reload, exact prior/target/receipt, replay and divergence rejected');
  // Race two independent connections: only one can commit the observed pending state.
  const peer=await page();await open(peer,otherName);
  const outcomes=await Promise.all([call(other,'recover',pass,true),call(peer,'recover',pass,true)]);
  assert.equal(outcomes.filter(x=>x==='committed').length,1);
  assert(outcomes.every(x=>['committed','retry-required','committed-fixture'].includes(x)));
  assert.equal(await call(peer,'inspect',pass),'committed-fixture');
  const race=Object.fromEntries(await entries(peer)),source=Object.fromEntries(otherPending);
  assert.equal(race.previous,source.active);assert.equal(race.active,JSON.parse(source.pending).target);assert.equal(JSON.parse(race.receipt).marker,source.pending);assert(!Object.hasOwn(race,'pending'));
  // Lock is explicit during async verification: generation guard must prevent write.
  const locked=await page(),lockName=newName(),lockBefore=await seed(locked,lockName);
  const result=await locked.evaluate(async pass=>{const result=lab.recover(pass,true);lab.lock();return result},pass);
  assert.equal(result,'retry-required');assert.deepEqual(await entries(locked),lockBefore);
  assert.equal(await call(locked,'inspect',pass),'authenticated-pending');
  console.log('R02_2_CONCURRENCY_OK one winner; lock during verification denies write; all source data preserved');
  console.log('R02_2_LAB_OK three groups, synthetic fixtures only, no V2 write, no real data');
 }finally{if(context)await context.close();if(browser)await browser.close();await new Promise(r=>{server.close(r);server.closeAllConnections()})}
}
main().catch(e=>{console.error(e);process.exitCode=1});
