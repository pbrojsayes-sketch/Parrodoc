'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),os=require('node:os'),{spawn,spawnSync}=require('node:child_process');
const root=path.resolve(process.argv[2]),script=path.join(root,'iniciar-f19.cjs');
const {EXPECTED,DOC_POLICY,CSP_BASE}=require(path.join(root,'entrega/servidor-r062.cjs'));
const spawned=root=>spawnSync(process.execPath,[path.join(root,'iniciar-f19.cjs'),'--verify'],{encoding:'utf8',timeout:12000});
(async()=>{
 const good=spawned(root);assert.equal(good.status,0,good.stderr);assert.match(good.stdout,/R063A_RESOURCES_OK r062a 4\/4/);
 const temp=await fs.mkdtemp(path.join(os.tmpdir(),'parrodoc-f19-node-'));
 try{await fs.cp(root,temp,{recursive:true});await fs.appendFile(path.join(temp,'icon.svg'),'alteration');const bad=spawned(temp);assert.notEqual(bad.status,0);assert.match(bad.stderr,/alterada/)}finally{await fs.rm(temp,{recursive:true,force:true})}
 const child=spawn(process.execPath,[script,'--serve-only'],{stdio:['ignore','pipe','pipe']});let output='',errors='';
 child.stdout.on('data',d=>output+=d);child.stderr.on('data',d=>errors+=d);
 const stopped=new Promise(resolve=>child.once('exit',resolve));
 try{
  const started=Date.now();while(!output.includes('R063A_READY')){
   if(child.exitCode!==null||Date.now()-started>12000)throw Error('Listener not ready '+output+errors);
   await new Promise(r=>setTimeout(r,100));
  }
  const base='http://127.0.0.1:18762/';
  const conflict=spawnSync(process.execPath,[script,'--serve-only'],{encoding:'utf8',timeout:12000});assert.notEqual(conflict.status,0);assert.match(conflict.stderr,/Puerto local ocupado/);
  for(const [name,[type]] of Object.entries(EXPECTED)){
   const r=await fetch(base+name),h=await fetch(base+name,{method:'HEAD'}),body=await fs.readFile(path.join(root,name));
   assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),type);assert.equal(r.headers.get('cache-control'),'no-store');assert.equal(r.headers.get('x-content-type-options'),'nosniff');
   assert(Buffer.from(await r.arrayBuffer()).equals(body));assert.equal(h.status,200);assert.equal((await h.arrayBuffer()).byteLength,0);assert.equal(h.headers.get('content-length'),String(body.length));
   if(name==='index.html')assert.equal(r.headers.get('content-security-policy'),DOC_POLICY);if(name==='sw.js')assert.equal(r.headers.get('content-security-policy'),CSP_BASE);
  }
  for(const name of ['iniciar-f19.cjs','FOTO_FICTICIA.png','LEEME_F19_NODE.txt','entrega/servidor-r062.cjs','perfil-exclusivo-F19-node-r062a/','index.html?q=1','INDEX.HTML'])assert.equal((await fetch(base+name)).status,404);
  assert.equal((await fetch(base,{method:'POST'})).status,404);
  await assert.rejects(()=>fs.access(path.join(root,'perfil-exclusivo-F19-node-r062a')));
  console.log('R063A_NODE_OK native runtime only, exact resources/CSP, tamper and port collision rejected, denied routes, no browser profile');
 }finally{child.kill();await stopped}
})().catch(e=>{console.error(e);process.exitCode=1});
