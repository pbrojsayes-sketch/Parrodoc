// E07 physical Windows helper for the frozen E06 lab. Synthetic data only.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{webcrypto:crypto,createHash}=require('node:crypto'),assert=require('node:assert/strict');
const EXPECTED={
 'compatibilidad-e06.js':'a84d40ea2df869d83426c242f47914d11949c57ffd789d5a4edcde528ff69bd2',
 'transaccion-e06.js':'8485640d468a50048bb8656b0dc404760a1f45c36f8ab568cea417c2dfdf18b8',
 'prototipo-browser.js':'56034bf59f21ad3370482f8bc33796490c275271366ac6968189a83549a090f0'
};
const sha=x=>createHash('sha256').update(x).digest('hex');
function verify(){
 for(const [name,wanted] of Object.entries(EXPECTED)){
  const data=fs.readFileSync(path.join(__dirname,name));assert.equal(sha(data),wanted,'Recurso distinto: '+name);
 }
}
const C={source:'respaldo ficticio E07 separado',capsule:'capsula ficticia E07 independiente',candidate:'candidato V3 ficticio E07 independiente'};
const enc=new TextEncoder(),b=x=>Buffer.from(x).toString('base64');
async function generate(f,format){
 const salt=crypto.getRandomValues(new Uint8Array(16));
 const material=await crypto.subtle.importKey('raw',enc.encode(C.source),'PBKDF2',false,['deriveKey']);
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt']);
 const created=new Date().toISOString();
 async function seal(o,aad){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(aad)},key,enc.encode(JSON.stringify(o)));
  return {iv:b(iv),ciphertext:b(ct)};
 }
 if(format==='json'){
  const fmt='ParroDocBackup:1';return Buffer.from(JSON.stringify({format:fmt,salt:b(salt),...await seal({version:1,created,rows:f.rows,config:f.config,photos:f.photos},fmt)}));
 }
 assert.equal(format,'pdoc');
 const id=crypto.randomUUID(),lines=[JSON.stringify({format:'ParroDoc-blocks-v1',salt:b(salt),id})];let n=0;
 async function add(type,data){const x=await seal({type,data},id+':'+n++);lines.push(JSON.stringify({iv:x.iv,ct:x.ciphertext}))}
 await add('meta',{version:1,created,config:f.config});
 for(let i=0;i<f.rows.length;i++){await add('row',f.rows[i]);if(f.photos[i])await add('photo',f.photos[i])}
 await add('end',n);return Buffer.from(lines.join('\n')+'\n');
}
function photoHashes(p){return p.flatMap(r=>r.items.map(i=>[r.recordId,i.id,sha(Buffer.from(i.data.split(',')[1],'base64'))]))}
async function execute(){
 const a=require('./compatibilidad-e06.js'),lab=require('./transaccion-e06.js');
 let passed=0;
 for(const count of [50,100])for(const format of ['json','pdoc']){
  const f=a.capacityFixture(count),start=performance.now(),raw=await generate(f,format);
  const capsule=await a.createCapsule(format,raw,C.source,C.capsule,C.capsule),read=await a.verifyCapsule(capsule,C.capsule,C.source);
  assert.equal(read.source.sha256,sha(raw));assert.equal(read.source.bytes,b(raw));
  assert.deepEqual(read.logical.rows,f.rows);assert.deepEqual(read.logical.photos,f.photos);assert.deepEqual(read.logical.config,f.config);
  assert.deepEqual(photoHashes(read.logical.photos),photoHashes(f.photos));
  let stateBytes=null;
  if(count===100){
   const ref=lab.createLab(),x=lab.openLab(ref);let active;
   try{
    assert.equal(await x.seed(format,raw,C,true),true);const before=x.read(),aborted=await x.prepare(C);
    assert.equal(await x.commit(aborted,C,true,true),false);assert.equal(x.read(),before);
    const token=await x.prepare(C);assert.equal(await x.commit(token,C,true),true);
    active=await x.view(C);assert.equal(active.o.mode,'v3');assert.deepEqual(active.data.records,f.rows);assert.deepEqual(active.data.photos,f.photos);
    stateBytes=Buffer.byteLength(x.read());
   }finally{x.close()}
   const y=lab.openLab(ref);
   try{
    assert.deepEqual(await y.view(C),active);assert.equal(await y.rollback(active.o.revision,C,true),true);
    const back=await y.view(C);assert.equal(back.o.mode,'legacy-restored');assert.equal(back.o.source,b(raw));assert.deepEqual(back.o.candidate,active.o.candidate);
   }finally{y.close()}
  }
  passed++;console.log('E07-CAP OK '+JSON.stringify({count,format,sourceBytes:raw.length,capsuleBytes:capsule.length,stateBytes,ms:Math.round(performance.now()-start)}));
 }
 const huge=a.capacityFixture(100);huge.rows[0].margin+='X'.repeat(600000);const oversized=await generate(huge,'json');
 assert(oversized.length>a.LIMIT);const ref=lab.createLab(),x=lab.openLab(ref);
 try{await assert.rejects(x.seed('json',oversized,C,true));assert.equal(x.read(),null)}finally{x.close()}
 passed++;console.log('E07-CAP OK rechazo limite '+oversized.length);
 const changed=a.capacityFixture(50);changed.photos[0].items[0].data=changed.photos[1].items[0].data;
 await assert.rejects(a.decodeSource('json',await generate(changed,'json'),C.source));
 passed++;console.log('E07-CAP OK inventario discrepante');
 const partial=a.capacityFixture(50);partial.photos.pop();
 await assert.rejects(a.decodeSource('pdoc',await generate(partial,'pdoc'),C.source));
 passed++;console.log('E07-CAP OK inventario incompleto');
 assert.equal(passed,7);console.log('E07-CAP RESULTADO: 7/7 satisfactorias. '+process.platform+' Node '+process.version);
}
(async()=>{
 const arg=process.argv.slice(2);
 if(arg.length!==1||!['--verify','--ficticio','--self-test'].includes(arg[0]))throw Error('Uso: node verificar-e07-capacidad.cjs --verify | --ficticio');
 verify();console.log('E07-CAP: tres recursos congelados verificados.');
 if(arg[0]==='--verify')return;
 if(arg[0]==='--ficticio'&&process.platform!=='win32')throw Error('Modo físico reservado para Windows. No se inició.');
 if(arg[0]==='--self-test')console.log('Modo técnico local; no acredita Windows ni prueba del titular.');
 const [major,minor]=process.versions.node.split('.').map(Number);
 if(major<22||(major===22&&minor<13))throw Error('Se requiere Node 22.13+ con node:sqlite. No se inició.');
 console.log('Solo fixtures propios; no lee perfiles, archivos de origen del usuario ni Internet.');
 await execute();
})().catch(e=>{console.error('E07-CAP NO ACREDITADA: '+(e.code==='ERR_ASSERTION'?'comprobación no superada':String(e.message).slice(0,180)));process.exitCode=1});
