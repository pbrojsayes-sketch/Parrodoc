'use strict';
// P10.4: private loopback origin with a subdirectory scope. Initial resources are
// byte-exact frozen V2. All later revisions are in-memory inert test fixtures.
// No worker behavior is added or removed; only a comment forces an update.
const http=require('node:http');
const crypto=require('node:crypto');
const {verifyP95Resources}=require('./compatibilidad-csp-p95.cjs');
const PREFIX='/p104',CACHE='parrodoc-rc1-m2-v2';
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
async function createP104Lab(){
 const exact=verifyP95Resources(),base=exact.get('/index.html').data;
 const source=base.toString('utf8');
 if(!source.includes('</head>')||source.includes('p104-lab-revision'))throw Error('P104 fixture insertion guard');
 const later=Buffer.from(source.replace('</head>','<meta name="p104-lab-revision" content="B"></head>'),'utf8');
 const icon=Buffer.concat([exact.get('/icon.svg').data,Buffer.from('\n<!-- P104 disposable revision B -->\n')]);
 const oldWorker=exact.get('/sw.js').data;
 const worker=label=>Buffer.concat([oldWorker,Buffer.from('\n// P104 INERT LAB '+label+'\n')]);
 const resources=(revision,name)=>revision==='A'?exact.get(name).data:name==='/'||name==='/index.html'?later:name==='/icon.svg'?icon:exact.get(name).data;
 const inventory=revision=>['/','/icon.svg','/index.html','/manifest.webmanifest'].map(p=>({path:PREFIX+p,status:200,sha256:digest(resources(revision,p))})).sort((a,b)=>a.path.localeCompare(b.path));
 let stage='A',origin;
 const requests=[];
 const reply=(res,status,type,data)=>{const bytes=Buffer.isBuffer(data)?data:Buffer.from(data);res.writeHead(status,{'Content-Type':type,'Content-Length':bytes.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(bytes)};
 const server=http.createServer((req,res)=>{
  const p=req.url,method=req.method;
  if(!origin||req.headers.host!==new URL(origin).host)return reply(res,404,'text/plain','not found');
  requests.push({stage,method,path:p});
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
  close:()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections()})};
}
module.exports={createP104Lab};
