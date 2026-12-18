// P6.3: isolated photographic validation and provenance lab. Never imported by V2.
// No filesystem/profile access, persistence, general import UI, or production writes.
(()=>{
'use strict';
const c=globalThis.crypto,s=c.subtle,enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const MAX_BYTES=12*1024*1024,MAX_EDGE=8192,MAX_PIXELS=16000000,MAX_RAW=Math.ceil(MAX_BYTES/3)*4+128,MAX_TOTAL=24*1024*1024,MAX_CAPSULE=36*1024*1024;
const FMT='ParroDoc-P6-photo-provenance:1',TFMT='ParroDoc-P6-thumb:1';
const bad=code=>{throw Error(code)},ok=(x,code='structure')=>{if(!x)bad(code)};
const u16=(a,i)=>a[i]*256+a[i+1],u32=(a,i)=>(a[i]*0x1000000+a[i+1]*0x10000+a[i+2]*256+a[i+3]);
const le16=(a,i)=>a[i]+a[i+1]*256,le24=(a,i)=>a[i]+a[i+1]*256+a[i+2]*65536,le32=(a,i)=>le24(a,i)+a[i+3]*0x1000000;
const ascii=(a,i,n)=>String.fromCharCode(...a.subarray(i,i+n)),starts=(a,x)=>x.every((v,i)=>a[i]===v);
const b64=a=>{let t='';for(let i=0;i<a.length;i+=8192)t+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(t)};
function bytes(t,max,n){ok(typeof t==='string'&&t.length<=Math.ceil(max/3)*4,'size');let a;try{a=Uint8Array.from(atob(t),x=>x.charCodeAt(0))}catch{bad('base64')};ok(a.length<=max&&(n===undefined||a.length===n)&&b64(a)===t,'base64');return a}
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hash=async a=>b64(new Uint8Array(await s.digest('SHA-256',a)));
const rand=n=>c.getRandomValues(new Uint8Array(n));
function dims(w,h){ok(Number.isInteger(w)&&Number.isInteger(h)&&w>0&&h>0&&w<=MAX_EDGE&&h<=MAX_EDGE&&w*h<=MAX_PIXELS,'dimensions');return {width:w,height:h}}
function crc32(a,start,end){let x=0xffffffff;for(let i=start;i<end;i++){x^=a[i];for(let j=0;j<8;j++)x=(x>>>1)^((x&1)?0xedb88320:0)}return (x^0xffffffff)>>>0}
function png(a){
 const sig=[137,80,78,71,13,10,26,10];ok(starts(a,sig),'signature');let i=8,head=null,idat=false,ended=false;
 while(i<a.length){
  ok(i+12<=a.length);const n=u32(a,i),kind=ascii(a,i+4,4),end=i+12+n;
  ok(end<=a.length&&/^[A-Za-z]{4}$/.test(kind));ok(crc32(a,i+4,i+8+n)===u32(a,i+8+n),'crc');
  if(!head){ok(kind==='IHDR'&&n===13);head=dims(u32(a,i+8),u32(a,i+12))}
  else{ok(kind!=='IHDR');ok(!['acTL','fcTL','fdAT'].includes(kind),'animation');if(kind==='IDAT')idat=true;
   if(kind==='IEND'){ok(n===0&&idat&&end===a.length);ended=true;break}}
  i=end;
 }
 ok(head&&ended);return head;
}
function jpeg(a){
 ok(starts(a,[255,216]),'signature');let i=2,frame=null,scan=false,inScan=false,ended=false;
 while(i<a.length){
  let m;
  if(inScan){
   while(i<a.length&&a[i]!==255)i++;
   ok(i<a.length);while(i<a.length&&a[i]===255)i++;ok(i<a.length);m=a[i++];
   if(m===0||(m>=0xd0&&m<=0xd7))continue;inScan=false;
  }else{ok(a[i]===255);while(i<a.length&&a[i]===255)i++;ok(i<a.length);m=a[i++]}
  if(m===0xd9){ok(frame&&scan&&i===a.length);ended=true;break}
  ok(m!==0&&m!==0xd8&&m!==1&&!(m>=0xd0&&m<=0xd7)&&i+2<=a.length);
  const n=u16(a,i);ok(n>=2&&i+n<=a.length);
  if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(m)){
   ok(!frame&&[0xc0,0xc1,0xc2].includes(m)&&n>=8&&a[i+2]===8,'jpeg-mode');
   const components=a[i+7];ok([1,3].includes(components)&&n===8+3*components,'jpeg-mode');frame=dims(u16(a,i+5),u16(a,i+3));
  }
  if(m===0xda){ok(frame&&n>=6);scan=true;inScan=true}
  i+=n;
 }
 ok(ended&&frame);return frame;
}
function webp(a){
 ok(a.length>=20&&ascii(a,0,4)==='RIFF'&&ascii(a,8,4)==='WEBP','signature');
 ok(le32(a,4)+8===a.length);let i=12,canvas=null,frame=null,extended=false;
 while(i<a.length){
  ok(i+8<=a.length);const kind=ascii(a,i,4),n=le32(a,i+4),p=i+8,end=p+n,next=end+(n&1);ok(next<=a.length);if(n&1)ok(a[end]===0);
  if(kind==='VP8X'){ok(i===12&&!extended&&n===10&&(a[p]&0xc1)===0);ok(!(a[p]&2),'animation');extended=true;canvas=dims(le24(a,p+4)+1,le24(a,p+7)+1)}
  else if(kind==='VP8 '){
   ok(!frame&&n>=10&&(a[p]&1)===0&&starts(a.subarray(p+3),[0x9d,1,0x2a]));
   frame=dims(le16(a,p+6)&0x3fff,le16(a,p+8)&0x3fff);
  }else if(kind==='VP8L'){
   ok(!frame&&n>=5&&a[p]===0x2f&&(a[p+4]>>>5)===0);
   const bits=le32(a,p+1);frame=dims((bits&0x3fff)+1,((bits>>>14)&0x3fff)+1);
  }else if(['ANIM','ANMF'].includes(kind))bad('animation');
  else ok(extended&&['ICCP','ALPH','EXIF','XMP '].includes(kind),'webp-chunk');
  i=next;
 }
 ok(frame&&i===a.length&&(!canvas||eq(canvas,frame)));return frame;
}
function preflight(a,mime){
 ok(a instanceof Uint8Array&&a.length>0&&a.length<=MAX_BYTES,'size');
 if(mime==='image/png')return png(a);
 if(mime==='image/jpeg')return jpeg(a);
 if(mime==='image/webp')return webp(a);
 bad('mime');
}
function source(raw){
 ok(typeof raw==='string'&&raw.length>0&&raw.length<=MAX_RAW,'source-size');
 const m=/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(raw);
 ok(m,'data-url');const a=bytes(m[2],MAX_BYTES);return {mime:m[1],a};
}
async function inspect(raw){
 const {mime,a}=source(raw),d=preflight(a,mime);
 // A strict preflight is necessary but not a full graphic codec. Decode only
 // after size/dimension limits and require a usable image in this browser.
 ok(typeof Image==='function','decoder-unavailable');const im=new Image();
 try{
  im.src=raw;try{await im.decode()}catch{bad('decode')}
  const actual=dims(im.naturalWidth,im.naturalHeight);
  ok(eq(actual,d)||(mime==='image/jpeg'&&actual.width===d.height&&actual.height===d.width),'decoded-dimensions');
  return {mime,bytes:a.length,sha256:await hash(a),encoded:d,decoded:actual};
 }finally{im.removeAttribute('src')}
}
function schema(o,keys){ok(o&&typeof o==='object'&&!Array.isArray(o)&&eq(Object.keys(o),keys),'schema')}
function entryList(list){
 ok(Array.isArray(list)&&list.length>0&&list.length<=12,'count');let total=0;const seen=new Set();
 for(const item of list){schema(item,['id','raw']);ok(typeof item.id==='string'&&/^p63-[a-z0-9-]{1,60}$/.test(item.id)&&!seen.has(item.id),'id');seen.add(item.id);
  ok(typeof item.raw==='string'&&item.raw.length>0&&item.raw.length<=MAX_RAW,'source-size');total+=Math.max(enc.encode(item.raw).length,JSON.stringify(item.raw).length);ok(total<=MAX_TOTAL,'total-size')}
 return list.map(x=>({...x}));
}
const reasons=new Set(['size','base64','data-url','signature','structure','crc','dimensions','animation','jpeg-mode','webp-chunk','mime','decode','decoded-dimensions']);
async function classify(list){
 const safe=entryList(list),out=[];
 for(const item of safe){
  const sourceHash=await hash(enc.encode(item.raw));
  try{const image=await inspect(item.raw);out.push({...item,sourceHash,disposition:'eligible-fixture',image})}
  catch(e){ok(reasons.has(e.message),'validation-unavailable');out.push({...item,sourceHash,disposition:'quarantine',reason:e.message})}
 }
 return out;
}
function password(p){ok(typeof p==='string'&&Array.from(p).length>=12&&Array.from(p).length<=128,'credential')}
async function kek(p,salt){password(p);const secret=enc.encode(p);try{const key=await s.importKey('raw',secret,'PBKDF2',false,['deriveKey']);return await s.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},key,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}finally{secret.fill(0)}}
async function seal(key,iv,aad,payload){const serialized=JSON.stringify(payload);ok(serialized.length<=MAX_TOTAL+1024*1024,'payload-size');const clear=enc.encode(serialized);try{ok(clear.length<=MAX_TOTAL+1024*1024,'payload-size');return new Uint8Array(await s.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(aad)},key,clear))}finally{clear.fill(0)}}
async function open(key,iv,aad,ct){const a=new Uint8Array(await s.decrypt({name:'AES-GCM',iv,additionalData:enc.encode(aad)},key,ct));try{const t=dec.decode(a),o=JSON.parse(t);ok(JSON.stringify(o)===t,'canonical');return o}finally{a.fill(0)}}
const capsuleAAD=(id,salt)=>JSON.stringify([FMT,id,salt]);
async function makeCapsule(list,p,confirmation){
 password(p);ok(p===confirmation,'confirmation');const inventory=await classify(list),salt=b64(rand(16)),id=b64(rand(16)),iv=b64(rand(12));
 const ct=await seal(await kek(p,bytes(salt,16,16)),bytes(iv,12,12),capsuleAAD(id,salt),{inventory});
 const raw=JSON.stringify({format:FMT,id,salt,iv,ciphertext:b64(ct)});ok(raw.length<=MAX_CAPSULE,'capsule-size');return raw;
}
async function readCapsule(raw,p){
 ok(typeof raw==='string'&&raw.length<=MAX_CAPSULE,'capsule-size');const o=JSON.parse(raw);schema(o,['format','id','salt','iv','ciphertext']);
 ok(JSON.stringify(o)===raw&&o.format===FMT,'format');bytes(o.id,16,16);const d=await open(await kek(p,bytes(o.salt,16,16)),bytes(o.iv,12,12),capsuleAAD(o.id,o.salt),bytes(o.ciphertext,MAX_CAPSULE));
 schema(d,['inventory']);ok(Array.isArray(d.inventory)&&d.inventory.length<=12,'count');
 const rechecked=await classify(d.inventory.map(x=>({id:x.id,raw:x.raw})));ok(eq(d.inventory,rechecked),'inventory');return rechecked;
}
// Expected inventory must come from already authenticated current originals.
// Hash exact ordered ids and bytes, not a mutable header or mere record id.
async function binding(record,list){
 ok(typeof record==='string'&&/^p63-[a-z0-9-]{1,60}$/.test(record),'id');
 const valid=await classify(list);ok(valid.every(x=>x.disposition==='eligible-fixture'),'original');
 return JSON.stringify([TFMT,record,await hash(enc.encode(JSON.stringify(valid.map(x=>[x.id,x.sourceHash]))))]);
}
async function makeThumb(record,list,derivative,key){
 const aad=await binding(record,list),image=await inspect(derivative);
 ok(image.decoded.width<=320&&image.decoded.height<=320,'thumbnail-size');
 const iv=b64(rand(12));return {format:TFMT,iv,ciphertext:b64(await seal(key,bytes(iv,12,12),aad,{raw:derivative,sha256:image.sha256}))};
}
async function readThumb(record,list,packet,key){
 schema(packet,['format','iv','ciphertext']);ok(packet.format===TFMT,'format');
 const d=await open(key,bytes(packet.iv,12,12),await binding(record,list),bytes(packet.ciphertext,MAX_BYTES));
 schema(d,['raw','sha256']);const image=await inspect(d.raw);ok(image.sha256===d.sha256&&image.decoded.width<=320&&image.decoded.height<=320,'thumbnail');return d.raw;
}
globalThis.P63PhotoLab=Object.freeze({preflight,inspect,classify,makeCapsule,readCapsule,makeThumb,readThumb,limits:Object.freeze({maxBytes:MAX_BYTES,maxEdge:MAX_EDGE,maxPixels:MAX_PIXELS,maxRaw:MAX_RAW,maxTotal:MAX_TOTAL,maxCapsule:MAX_CAPSULE})});
})();
