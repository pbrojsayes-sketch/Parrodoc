'use strict';
// R02.2c3f1: four exact reviewed remediation blobs, read only, private disposable HTTP origin.
// Historical P95 helper is unchanged; no hash computed from untrusted input is accepted.
// No production storage, profiles, network destinations, or deployment modifications.
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {POLICY:P94}=require('../m2/politica-csp-p94.cjs');
const FILES=Object.freeze({
 'index.html':['text/html; charset=utf-8','59fbecef6fb0abefd06e4bbb4a2fefe8c9a326b4'],
 'sw.js':['text/javascript; charset=utf-8','877d02af265a08be00c037a1c9096d33be94bc1b'],
 'manifest.webmanifest':['application/manifest+json','1ccd9a9e9ea138071c3aeda76606fd41a6438ff1'],
 'icon.svg':['image/svg+xml','dc2784a2c0d850f92d5bdd69b926d15ecceb70cc']
});
const gitBlob=b=>crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const cspHash=s=>"'sha256-"+crypto.createHash('sha256').update(s,'utf8').digest('base64')+"'";
const PAGE_STYLES=Object.freeze(['@page{size:letter landscape;margin:12mm}','@page{size:letter portrait;margin:12mm}']);
const SCRIPT_HASH="'sha256-Ts4Rfc+MHjpvOTswyEzJXOppxz8GJJWbAjL8kOgYrJ4='";
const STYLE_HASH="'sha256-+WFphBhz2HORM1A7YWkMHn4MV8uyETSILWhb3Ar+vOg='";
function verifyP95Resources(root=path.resolve(__dirname,'../..')){
 const resources=new Map();
 for(const [name,[type,expected]] of Object.entries(FILES)){
  const data=fs.readFileSync(path.join(root,name));
  if(gitBlob(data)!==expected)throw Error('R02.2c3f1 P95 reviewed blob mismatch: '+name);
  resources.set('/'+name,{type,data});
 }
 const html=resources.get('/index.html').data.toString('utf8');
 const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)],styles=[...html.matchAll(/<style>([\s\S]*?)<\/style>/g)];
 if(scripts.length!==1||styles.length!==1||cspHash(scripts[0][1])!==SCRIPT_HASH||cspHash(styles[0][1])!==STYLE_HASH)throw Error('R02.2c3f1 P95 inline block mismatch');
 resources.set('/',resources.get('/index.html'));
 return resources;
}
function documentPolicy(mode){
 if(!['static-hashes','page-hashes'].includes(mode))throw Error('P95 unknown policy mode');
 const style=mode==='page-hashes'?[STYLE_HASH,...PAGE_STYLES.map(cspHash)]:[STYLE_HASH];
 return P94.replace("script-src 'self'","script-src "+SCRIPT_HASH).replace("style-src 'self'","style-src "+style.join(' '));
}
async function createP95Lab(mode='static-hashes',root){
 const resources=verifyP95Resources(root),policy=documentPolicy(mode),requests=[];
 let origin;
 const server=http.createServer((req,res)=>{
  if(!origin||req.headers.host!==new URL(origin).host||req.method!=='GET'||!resources.has(req.url)){
   res.writeHead(404).end();return
  }
  requests.push(req.url);
  const {type,data}=resources.get(req.url);
  const headers={'Content-Type':type,'Content-Length':data.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
  if(type.startsWith('text/html'))headers['Content-Security-Policy']=policy;
  // Worker receives its own self-only policy; connect-src self permits the immutable cache resources.
  if(req.url==='/sw.js')headers['Content-Security-Policy']=P94;
  res.writeHead(200,headers);res.end(data);
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',()=>{server.off('error',reject);resolve()})});
 origin='http://127.0.0.1:'+server.address().port;
 return {origin,policy,requests,close:()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections()})};
}
module.exports={createP95Lab,verifyP95Resources,documentPolicy,PAGE_STYLES,FILES};
