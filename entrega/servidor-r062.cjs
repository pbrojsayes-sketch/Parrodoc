'use strict';
// Servidor de entrega verificada para validación aislada. No sirve datos ni otros archivos.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const ROOT=path.resolve(__dirname,'..');
const sha256=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const CSP_BASE=["default-src 'none'","script-src 'self'","script-src-attr 'none'","style-src 'self'","style-src-attr 'none'","img-src 'self' data:","font-src 'self'","connect-src 'self'","worker-src 'self'","manifest-src 'self'","media-src 'none'","object-src 'none'","frame-src 'none'","base-uri 'none'","form-action 'none'","frame-ancestors 'none'"].join('; ');
const PAGE_STYLES=['@page{size:letter landscape;margin:12mm}','@page{size:letter portrait;margin:12mm}'];
const cspHash=bytes=>"'sha256-"+crypto.createHash('sha256').update(bytes).digest('base64')+"'";
const EXPECTED=Object.freeze({
 'index.html':['text/html; charset=utf-8','b3b7d69a07a29b83e14a2bb58acb271995db68658a1e12a16bcd70defe67bd94'],
 'sw.js':['text/javascript; charset=utf-8','6c964c5350bbd52bda14624819f7745cf54bd389e51231c6171eb96b571a30bd'],
 'manifest.webmanifest':['application/manifest+json','8e98e04a56bd5842837f172fd6997ed25e6a5be4ecdbd9bd9e7ca4551ab30564'],
 'icon.svg':['image/svg+xml','490322634ebe60fbd0c20fa60124e5b339551de9920bf145321a5249eed38699']
});
function policy(html){
 const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)],styles=[...html.matchAll(/<style>([\s\S]*?)<\/style>/g)];
 assert.equal(scripts.length,1);assert.equal(styles.length,1);
 return CSP_BASE.replace("script-src 'self'","script-src "+cspHash(scripts[0][1])).replace("style-src 'self'","style-src "+[cspHash(styles[0][1]),...PAGE_STYLES.map(cspHash)].join(' '));
}
const DOC_POLICY=""+CSP_BASE.replace("script-src 'self'","script-src 'sha256-2r9BWIUj/xA0Mo5v6Z0mcx/h9Zwg06UapUFBxNHyWIg='").replace("style-src 'self'","style-src "+["'sha256-eD3wyPKFIcbPjRnXrQ/oFBe22mMTzUqX0m0cM6K6Xgc='",...PAGE_STYLES.map(cspHash)].join(' '));
function verifiedResources(root=ROOT){
 const out=new Map;
 for(const [name,[type,hash]] of Object.entries(EXPECTED)){
  const bytes=fs.readFileSync(path.join(root,name));assert.equal(sha256(bytes),hash,'Entrega alterada: '+name);out.set(name,{type,bytes});
 }
 assert.equal(policy(out.get('index.html').bytes.toString('utf8')),DOC_POLICY);
 return out;
}
function headers(type,docPolicy=DOC_POLICY){
 const h={'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
 if(type.startsWith('text/html'))h['Content-Security-Policy']=docPolicy;
 if(type.startsWith('text/javascript'))h['Content-Security-Policy']=CSP_BASE;
 return h;
}
async function createDelivery({root=ROOT,port=0,prefix='/'}={}){
 assert(/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(prefix));
 const resources=verifiedResources(root),requests=[];let origin;
 const server=http.createServer((req,res)=>{
  const name=req.url===prefix?'index.html':req.url.startsWith(prefix)?req.url.slice(prefix.length):'';
  if(!origin||req.headers.host!==new URL(origin).host||!['GET','HEAD'].includes(req.method)||!resources.has(name)){res.writeHead(404,{'Cache-Control':'no-store'}).end();return}
  const {type,bytes}=resources.get(name);requests.push({method:req.method,path:req.url});
  res.writeHead(200,{...headers(type),'Content-Length':bytes.length});res.end(req.method==='HEAD'?undefined:bytes);
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',()=>{server.off('error',reject);resolve()})});
 origin='http://127.0.0.1:'+server.address().port;
 return {origin,base:origin+prefix,requests,policy:DOC_POLICY,close:()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections()})};
}
module.exports={EXPECTED,CSP_BASE,DOC_POLICY,PAGE_STYLES,sha256,policy,headers,verifiedResources,createDelivery};
if(require.main===module){createDelivery({port:8766}).then(x=>console.log('ParroDoc candidato verificado · '+x.base)).catch(e=>{console.error(e.message);process.exitCode=1})}
