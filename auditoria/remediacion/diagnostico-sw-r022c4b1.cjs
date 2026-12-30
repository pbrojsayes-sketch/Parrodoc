'use strict';
// R02.2c4b1 P10.4: private loopback origin with a subdirectory scope. Initial resources
// are byte-exact reviewed R02.2c4b1. All later revisions are in-memory inert test fixtures.
// No worker behavior is added or removed; only a comment forces an update.
const http=require('node:http');
const crypto=require('node:crypto');
const {verifyP95Resources}=require('./compatibilidad-csp-r022c4b1.cjs');
const PREFIX='/p104',CACHE='parrodoc-rc1-m2-v2';
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
async function createP104Lab(){
 const exact=verifyP95Resources(),base=exact.get('/index.html').data;
 // Reviewed R02.2c4b1 uses implicit head/body tags. Insert one inert marker just after
 // the unique title closer, in the parser's head context, preserving all bytes.
 const anchor=Buffer.from('</title>'),marker=Buffer.from('<meta name="p104-lab-revision" content="B">');
 const at=base.indexOf(anchor);
 if(at<0||base.indexOf(anchor,at+anchor.length)!==-1||base.includes(Buffer.from('p104-lab-revision')))throw Error('P104 fixture insertion guard');
 const pos=at+anchor.length;
 const later=Buffer.concat([base.subarray(0,pos),marker,base.subarray(pos)]);
 if(later.length!==base.length+marker.length||!Buffer.concat([later.subarray(0,pos),later.subarray(pos+marker.length)]).equals(base))throw Error('P104 revision bytes mismatch');
 const icon=Buffer.concat([exact.get('/icon.svg').data,Buffer.from('\n<!-- P104 disposable revision B -->\n')]);
 const oldWorker=exact.get('/sw.js').data;
 const worker=label=>Buffer.concat([oldWorker,Buffer.from('\n// P104 INERT LAB '+label+'\n')]);
 const resources=(revision,name)=>revision==='A'?exact.get(name).data:name==='/'||name==='/index.html'?later:name==='/icon.svg'?icon:exact.get(name).data;
 const inventory=revision=>['/','/icon.svg','/index.html','/manifest.webmanifest'].map(p=>({path:PREFIX+p,status:200,sha256:digest(resources(revision,p))})).sort((a,b)=>a.path.localeCompare(b.path));
 let stage='A',origin,disconnected=false;
 const requests=[];
 const reply=(res,status,type,data)=>{const bytes=Buffer.isBuffer(data)?data:Buffer.from(data);res.writeHead(status,{'Content-Type':type,'Content-Length':bytes.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(bytes)};
 const server=http.createServer((req,res)=>{
  const p=req.url,method=req.method;
  if(!origin||req.headers.host!==new URL(origin).host)return reply(res,404,'text/plain','not found');
  requests.push({stage,method,path:p,disconnected});
  // CDP page offline mode may not interrupt a worker's own network fetch.
  // Force a transport failure before any HTTP response in this isolated origin.
  if(disconnected){req.socket.destroy();return}
  if(p===PREFIX+'/probe'&&(method==='GET'||method==='POST')){req.resume();return reply(res,200,'text/plain','P104 probe '+method)}
  if(p==='/outside/page'&&method==='GET')return reply(res,200,'text/html; charset=utf-8','<!doctype html><title>Outside scope</title><p>P104 outside</p>');
  if(p==='/outside/probe'&&method==='GET')return reply(res,200,'text/plain','P104 outside probe');
  if(method!=='GET'||!p.startsWith(PREFIX+'/'))return reply(res,404,'text/plain','not found');
  const name=p.slice(PREFIX.length);
  if(!exact.has(name))return reply(res,404,'text/plain','not found');
  if(stage==='bad'&&name==='/icon.svg')return reply(res,503,'text/plain','P104 intentionally unavailable');
  let data;
  if(name==='/sw.js')data=stage==='bad'?worker('failed-install'):stage==='B'?worker('complete-install'):oldWorker;
  else data=resources(stage==='A'?'A':'B',name);
  return reply(res,200,exact.get(name).type,data);
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',()=>{server.off('error',reject);resolve()})});
 origin='http://127.0.0.1:'+server.address().port;
 return {origin,base:origin+PREFIX+'/',cache:CACHE,requests,inventory,
  setStage(next){if(!['A','assets','bad','B'].includes(next))throw Error('P104 invalid stage');stage=next},
  setDisconnected(value){if(typeof value!=='boolean')throw Error('P104 invalid connectivity');disconnected=value;if(value)server.closeAllConnections()},
  async proveDisconnected(){
   if(!disconnected)throw Error('P104 transport cut not enabled');
   const start=requests.length;
   // No connection reuse: require a real request received by this server that fails before response.
   const failed=await new Promise((resolve,reject)=>{
    const req=http.get(origin+PREFIX+'/probe',{agent:false},res=>{res.resume();resolve(false)});
    req.once('error',()=>resolve(true));req.setTimeout(5000,()=>{reject(Error('P104 transport probe timeout'));req.destroy()});
   });
   return failed&&requests.slice(start).some(r=>r.method==='GET'&&r.path===PREFIX+'/probe'&&r.disconnected);
  },
  close:()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections()})};
}
module.exports={createP104Lab};
