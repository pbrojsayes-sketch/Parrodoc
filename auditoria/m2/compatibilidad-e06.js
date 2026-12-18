// E06.1: laboratorio de compatibilidad; sin almacenamiento ni acceso a perfiles.
// Acepta exclusivamente tres conjuntos ficticios predeterminados. No es un importador general.
'use strict';
const {webcrypto:crypto}=require('node:crypto');
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
const JSONFMT='ParroDocBackup:1',BLOCKFMT='ParroDoc-blocks-v1',V1AAD='parrodoc.vault.v1';
const CAPSULE='ParroDoc-E06-provenance:1',LIMIT=2*1024*1024,CAPLIMIT=8*1024*1024;
const fail=()=>{throw Error('E06: formato, autenticación o fixture no admitido')};
const assert=ok=>{if(!ok)fail()};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const keys=(o,k)=>assert(o&&typeof o==='object'&&!Array.isArray(o)&&eq(Object.keys(o),k));
const parse=raw=>{const o=JSON.parse(raw);assert(JSON.stringify(o)===raw);return o};
const b64=a=>Buffer.from(a).toString('base64');
const bytes=(s,n)=>{assert(typeof s==='string'&&s.length<=CAPLIMIT);const a=Buffer.from(s,'base64');assert(b64(a)===s&&(n===undefined||a.length===n));return new Uint8Array(a)};
const asBytes=(a,max)=>{assert(a instanceof Uint8Array&&a.length>0&&a.length<=max);return new Uint8Array(a)};
const hex=async a=>Buffer.from(await crypto.subtle.digest('SHA-256',a)).toString('hex');
const rand=n=>crypto.getRandomValues(new Uint8Array(n));
const password=p=>assert(typeof p==='string'&&Array.from(p).length>=12&&Array.from(p).length<=128);
async function key(p,salt){password(p);const a=enc.encode(p);try{const k=await crypto.subtle.importKey('raw',a,'PBKDF2',false,['deriveKey']);return await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}finally{a.fill(0)}}
async function decrypt(k,iv,ct,aad){assert(ct.length>=16);const a=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:enc.encode(aad)},k,ct));try{return parse(dec.decode(a))}finally{a.fill(0)}}
async function encrypt(k,iv,value,aad){const a=enc.encode(JSON.stringify(value));try{return new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(aad)},k,a))}finally{a.fill(0)}}
function fixture(){
 const base=Object.fromEntries(['person','volume','folio','record','act','margin'].map(k=>[k,'E06 FICTICIO '+k]));
 const config={parish:'INSTITUCION FICTICIA E06',logo:'',letterhead:true};
 const sac={...base,id:'e06-sac',sacrament:'baptism'},admin={...base,id:'e06-admin',sacrament:'prebaptism'},at='2026-01-01T12:00:00.000Z';
 const v1Rows=[{...sac},{...admin}];
 for(const r of [sac,admin]){const prior={...r};r.revisions=[{kind:r===sac?'Digitación':'Error de digitación',reason:'Prueba E06',at,before:prior}];r.expeditions=[{id:r.id+'-issue',recordId:r.id,model:r.sacrament,version:1,date:'2026-01-01',at,status:'issued',data:prior,institution:config,format:'letter-v1',tree:['Documento ficticio E06']}]}
 const photos=[{recordId:sac.id,items:[{id:'e06-p1',kind:'Partida original',data:'data:image/png;base64,AA=='},{id:'e06-p2',kind:'Anotación marginal',data:'data:image/png;base64,AQ=='}],removed:[{reason:'Prueba E06'}]}];
 return {rows:[sac,admin],config,photos,v1Rows};
}
// E06.3: two predetermined synthetic workloads; deterministic PNG bytes with
// a tEXt chunk to exercise payload size, not representative parish photographs.
function crc32(a){let c=0xffffffff;for(const b of a){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0}
function pngChunk(name,data){
 const type=Buffer.from(name,'ascii'),length=Buffer.alloc(4),crc=Buffer.alloc(4);
 length.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(Buffer.concat([type,data])));
 return Buffer.concat([length,type,data,crc]);
}
function capacityImage(n,i){
 const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(1,0);ihdr.writeUInt32BE(1,4);ihdr[8]=8;ihdr[9]=2;
 const pixels=require('node:zlib').deflateSync(Buffer.from([0,100,160,220]),{level:0});
 const marker=Buffer.from('Comment\0E06 FICTICIO '+n+' '+i+' '+'.'.repeat(8192),'ascii');
 const png=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),pngChunk('IHDR',ihdr),pngChunk('IDAT',pixels),pngChunk('tEXt',marker),pngChunk('IEND',Buffer.alloc(0))]);
 return 'data:image/png;base64,'+b64(png);
}
function capacityFixture(n){
 assert(n===50||n===100);
 const config={parish:'INSTITUCION FICTICIA E06 CAPACIDAD '+n,logo:'',letterhead:true},rows=[],photos=[],at='2026-01-01T12:00:00.000Z';
 for(let i=1;i<=n;i++){
  const suffix=String(i).padStart(3,'0'),id='e06-cap-'+n+'-'+suffix;
  const r={...Object.fromEntries(['person','volume','folio','record','act','margin'].map(k=>[k,'E06 FICTICIO '+n+' '+suffix+' '+k])),id,sacrament:'baptism'};
  if(i%5===0){const prior={...r};r.revisions=[{kind:'Digitación',reason:'Prueba E06 capacidad',at,before:prior}];r.expeditions=[{id:id+'-issue',recordId:id,model:r.sacrament,version:1,date:'2026-01-01',at,status:'issued',data:prior,institution:config,format:'letter-v1',tree:['Documento ficticio E06 capacidad']}]}
  rows.push(r);photos.push({recordId:id,items:[{id:id+'-photo',kind:'Partida original',data:capacityImage(n,i)}],removed:i%5===0?[{reason:'Prueba E06 capacidad'}]:[]});
 }
 return {rows,config,photos};
}
const dateValid=s=>typeof s==='string'&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s;
function logical(format,value){
 if(format==='v1'){assert(eq(value,fixture().v1Rows));return {rows:value,missing:['backup-created','config','photos','revisions','expeditions','security-history','credentials']}}
 assert(format==='json'||format==='pdoc');keys(value,['version','created','rows','config','photos']);
 assert(Array.isArray(value.rows));const f=value.rows.length===2?fixture():capacityFixture(value.rows.length);
 assert(value.version===1&&dateValid(value.created)&&eq(value.rows,f.rows)&&eq(value.config,f.config)&&eq(value.photos,f.photos));
 return {created:value.created,rows:value.rows,config:value.config,photos:value.photos,missing:['security-history','credentials']};
}
async function decodeSource(format,input,p){
 const original=asBytes(input,LIMIT),raw=dec.decode(original);let value;
 if(format==='v1'||format==='json'){
  const o=parse(raw);
  if(format==='v1'){keys(o,['version','salt','iv','ciphertext']);assert(o.version===1)}
  else {keys(o,['format','salt','iv','ciphertext']);assert(o.format===JSONFMT)}
  value=await decrypt(await key(p,bytes(o.salt,16)),bytes(o.iv,12),bytes(o.ciphertext),format==='v1'?V1AAD:JSONFMT);
 } else if(format==='pdoc'){
  assert(raw.endsWith('\n'));const lines=raw.slice(0,-1).split('\n');assert([6,103,203].includes(lines.length));
  const h=parse(lines[0]);keys(h,['format','salt','id']);assert(h.format===BLOCKFMT&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(h.id));
  const k=await key(p,bytes(h.salt,16)),blocks=[],seen=new Set();
  for(let n=0;n<lines.length-1;n++){const o=parse(lines[n+1]);keys(o,['iv','ct']);assert(!seen.has(o.iv));seen.add(o.iv);const b=await decrypt(k,bytes(o.iv,12),bytes(o.ct),h.id+':'+n);keys(b,['type','data']);blocks.push(b)}
  const last=blocks.length-1;assert(blocks[0].type==='meta'&&blocks[last].type==='end'&&blocks[last].data===last);
  const m=blocks[0].data;keys(m,['version','created','config']);
  const rows=[],photos=[];
  for(let n=1;n<last;n++){
   const block=blocks[n];assert(block.type==='row'&&block.data&&typeof block.data.id==='string');rows.push(block.data);
   if(n+1<last&&blocks[n+1].type==='photo'){const photo=blocks[++n].data;assert(photo&&photo.recordId===block.data.id);photos.push(photo)}
  }
  value={version:m.version,created:m.created,rows,config:m.config,photos};
 }else fail();
 return {source:{format,bytes:b64(original),sha256:await hex(original),length:original.length},logical:logical(format,value)};
}
const residueFixtures=()=>[{id:'e06-opaque',classification:'unknown',bytes:'AAH//g=='},{id:'e06-conflict',classification:'conflict',bytes:b64(enc.encode('E06 FICTICIO: copia discrepante no incorporada'))}];
async function residues(){return Promise.all(residueFixtures().map(async r=>({...r,sha256:await hex(bytes(r.bytes)),length:bytes(r.bytes).length})))}
const aad=(format,id,salt)=>JSON.stringify({format,id,salt});
async function createCapsule(format,input,sourcePassword,capsulePassword,confirmation){
 password(capsulePassword);assert(capsulePassword===confirmation&&sourcePassword!==capsulePassword);
 const decoded=await decodeSource(format,input,sourcePassword);
 const payload={...decoded,residues:await residues()};
 const salt=rand(16),iv=rand(12),id=b64(rand(16)),s=b64(salt);
 const ct=await encrypt(await key(capsulePassword,salt),iv,payload,aad(CAPSULE,id,s));
 const raw=enc.encode(JSON.stringify({format:CAPSULE,id,salt:s,iv:b64(iv),ciphertext:b64(ct)}));
 assert(raw.length<=CAPLIMIT);return raw;
}
async function openCapsule(input,p){
 const o=parse(dec.decode(asBytes(input,CAPLIMIT)));keys(o,['format','id','salt','iv','ciphertext']);assert(o.format===CAPSULE);bytes(o.id,16);
 const decoded=await decrypt(await key(p,bytes(o.salt,16)),bytes(o.iv,12),bytes(o.ciphertext),aad(CAPSULE,o.id,o.salt));
 keys(decoded,['source','logical','residues']);const s=decoded.source;keys(s,['format','bytes','sha256','length']);
 const source=asBytes(bytes(s.bytes),LIMIT);assert(s.length===source.length&&s.sha256===await hex(source));
 const l=decoded.logical;const expected=s.format==='v1'?logical(s.format,l.rows):logical(s.format,{version:1,created:l.created,rows:l.rows,config:l.config,photos:l.photos});
 assert(eq(l,expected)&&eq(decoded.residues,await residues()));
 return decoded;
}
async function verifyCapsule(input,p,sourcePassword){
 const result=await openCapsule(input,p);
 const independentlyDecoded=await decodeSource(result.source.format,bytes(result.source.bytes),sourcePassword);
 assert(eq(independentlyDecoded,{source:result.source,logical:result.logical}));return result;
}
module.exports={fixture,capacityFixture,decodeSource,createCapsule,openCapsule,verifyCapsule,LIMIT,CAPLIMIT};
