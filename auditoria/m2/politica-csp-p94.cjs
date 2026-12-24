'use strict';
// P9.4: isolated HTTP laboratory; never serves V2, files, or an existing profile.
const http=require('node:http');
const POLICY=[
 "default-src 'none'","script-src 'self'","script-src-attr 'none'",
 "style-src 'self'","style-src-attr 'none'","img-src 'self' data:",
 "font-src 'self'","connect-src 'self'","worker-src 'self'","manifest-src 'self'",
 "media-src 'none'","object-src 'none'","frame-src 'none'","base-uri 'none'",
 "form-action 'none'","frame-ancestors 'none'"
].join('; ');
const SCRIPT=[
 "globalThis.p94Local=true;",
 "document.querySelector('#ok').addEventListener('click',()=>{globalThis.p94Click=true});",
 "document.querySelector('#property').style.color='rgb(10, 20, 30)';",
 "document.querySelector('#cssText').style.cssText='color:rgb(20, 30, 40)';",
 "try{globalThis.p94Eval=Function('return 17')()}catch(e){globalThis.p94Eval=e.name}",
 "globalThis.p94Connect=async()=>{const out={};",
 "for(const [key,url] of [['local',location.origin+'/ping'],['peer',document.querySelector('#peer').textContent+'/ping']]){",
 "try{out[key]=await (await fetch(url,{cache:'no-store'})).text()}catch(e){out[key]=e.name}}",
 "return out};",
 "globalThis.p94Embed=()=>{for(const kind of ['iframe','object'])for(const origin of [location.origin,document.querySelector('#peer').textContent]){",
 "const el=document.createElement(kind);if(kind==='iframe')el.src=origin+'/nested';else{el.type='text/html';el.data=origin+'/object'};document.body.append(el)}};"
].join('\n');
const STYLE='#externalStyle{color:rgb(2,34,56)}';
const PARENT="globalThis.p94Messages=[];addEventListener('message',e=>{if(e.data==='p94-fictitious-child')globalThis.p94Messages.push(e.data)})";
const CHILD="document.querySelector('#child').textContent='P94 child ready';if(parent!==window)parent.postMessage('p94-fictitious-child','*')";
function html(main,peer){
 return '<!doctype html><html><head><meta charset="utf-8"><title>P94 fictional laboratory</title>'+
 '<base href="'+peer+'/"><link rel="stylesheet" href="'+main+'/probe.css">'+
 '<style>#inlineBlock{color:rgb(3,45,67)}</style>'+
 '<script>globalThis.p94Inline=true</script>'+
 '<script src="'+main+'/probe.js" defer></script><script src="'+peer+'/foreign.js" defer></script></head>'+
 '<body><div id="peer" hidden>'+peer+'</div>'+
 '<button id="ok" type="button">Local callback</button><button id="bad" type="button" onclick="globalThis.p94Handler=true">Inline callback</button>'+
 '<p id="externalStyle">External stylesheet</p><p id="inlineBlock">Inline stylesheet</p>'+
 '<p id="inlineAttr" style="color:rgb(4,56,78)">Inline attribute</p><p id="property">Property</p><p id="cssText">CSS text</p>'+
 '<form method="post" action="'+peer+'/submit"><button id="peerForm">Fictional peer form</button></form>'+
 '<form method="post" action="'+main+'/submit"><button id="localForm">Fictional local form</button></form></body></html>';
}
async function createP94Lab(){
 const requests=[];let main,peer;
 const serve=(label)=>http.createServer((req,res)=>{
  // Only constant, synthetic endpoints; no filesystem, requests to remote servers, or request body inspection.
  const origin=label==='main'?main:peer;
  if(req.headers.host!==new URL(origin).host){res.writeHead(404).end();return}
  const path=req.url,method=req.method;requests.push({label,method,path});
  const send=(type,body,strict=false)=>{
   res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
    'Access-Control-Allow-Origin':'*',...(strict?{'Content-Security-Policy':POLICY}:{})});res.end(body)
  };
  if(method==='POST'&&path==='/submit'){req.resume();send('text/plain','synthetic');return}
  if(method!=='GET'){res.writeHead(404).end();return}
  if(path==='/fixture'||path==='/control'){send('text/html; charset=utf-8',html(main,peer),path==='/fixture');return}
  if(path==='/probe.js'){send('text/javascript',SCRIPT);return}
  if(path==='/probe.css'){send('text/css',STYLE);return}
  if(path==='/foreign.js'){send('text/javascript','globalThis.p94Foreign=true');return}
  if(path==='/ping'){send('text/plain','fixture-'+label);return}
  if(path==='/nested'||path==='/object'){send('text/html','<!doctype html><title>Fictional nested resource</title>');return}
  if(path==='/child.js'){send('text/javascript',CHILD);return}
  if(path==='/parent.js'){send('text/javascript',PARENT);return}
  if(path==='/child-protected'||path==='/child-control'){
   send('text/html','<!doctype html><meta charset="utf-8"><title>Fictional child</title><p id="child"></p><script src="'+main+'/child.js"></script>',path==='/child-protected');return
  }
  if(path==='/parent-protected'||path==='/parent-control'){
   const child=path==='/parent-protected'?'/child-protected':'/child-control';
   send('text/html','<!doctype html><meta charset="utf-8"><title>Fictional parent</title><script src="'+origin+'/parent.js"></script><iframe src="'+main+child+'"></iframe>');return
  }
  res.writeHead(404).end();
 });
 const a=serve('main'),b=serve('peer'),servers=[a,b];
 function listen(server){return new Promise((resolve,reject)=>{
  server.once('error',reject);server.listen(0,'127.0.0.1',()=>{server.off('error',reject);resolve('http://127.0.0.1:'+server.address().port)})
 })}
 async function close(){await Promise.all(servers.filter(s=>s.listening).map(s=>new Promise(resolve=>{s.close(resolve);s.closeAllConnections()})))}
 try{main=await listen(a);peer=await listen(b);return {main,peer,requests,close}}
 catch(e){await close();throw e}
}
module.exports={POLICY,createP94Lab};
