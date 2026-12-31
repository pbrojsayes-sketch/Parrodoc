'use strict';
// Lanzador de desarrollo para F19, ejecutado por Node.js oficial.
// No cambia políticas de Windows ni ejecuta los scripts CMD o PowerShell bloqueados.
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const {createDelivery,verifiedResources}=require('./entrega/servidor-r062.cjs');
const root=__dirname,port=18762,origin='http://127.0.0.1:'+port,build='r062a';
const profile=path.join(root,'perfil-exclusivo-F19-node-r062a'),marker=path.join(profile,'PARRODOC-F19-PROFILE.txt');
const markerText='F19 NODE '+build+' '+origin;
const mode=process.argv[2]||'--online';
function plain(p){if(fs.lstatSync(p).isSymbolicLink())throw Error('No se admiten enlaces o accesos redirigidos: '+p)}
function chromePath(){
 if(process.platform!=='win32')throw Error('La apertura de Chrome en este kit es exclusivamente Windows.');
 const locations=[process.env.ProgramFiles,process.env['ProgramFiles(x86)'],process.env.LOCALAPPDATA].filter(Boolean);
 for(const installed of locations){const p=path.join(installed,'Google','Chrome','Application','chrome.exe');if(fs.existsSync(p)&&fs.statSync(p).isFile())return p}
 throw Error('Google Chrome no encontrado. No se abrirá otro navegador ni perfil.');
}
async function openChrome(existingOnly){
 const executable=chromePath();
 if(fs.existsSync(profile)){
  plain(profile);
  if(!fs.statSync(profile).isDirectory()||!fs.existsSync(marker))throw Error('Perfil sin identificación de ensayo: no se utilizará.');
  plain(marker);if(fs.readFileSync(marker,'utf8')!==markerText)throw Error('Identificación del perfil no coincide.');
 }else{
  if(existingOnly)throw Error('Primero inicie el modo normal y cree el perfil.');
  fs.mkdirSync(profile);fs.writeFileSync(marker,markerText,{flag:'wx'});
 }
 const child=spawn(executable,['--user-data-dir='+profile,'--no-first-run','--no-default-browser-check','--disable-sync','--disable-extensions','--new-window',origin+'/'],{shell:false,detached:true,stdio:'ignore'});
 await new Promise((resolve,reject)=>{child.once('spawn',resolve);child.once('error',reject)});child.unref();
 console.log('Chrome de ensayo abierto. No inicie sesión ni sincronice con el perfil habitual.');
}
async function main(){
 if(process.argv.length>3||!['--online','--offline','--verify','--serve-only'].includes(mode))throw Error('Modo desconocido.');
 if(Number(process.versions.node.split('.')[0])<22)throw Error('Use una versión LTS vigente de Node.js, como mínimo la rama 22.');
 plain(root);for(const name of ['index.html','sw.js','manifest.webmanifest','icon.svg'])plain(path.join(root,name));
 verifiedResources(root);
 if(mode==='--verify'){console.log('R063A_RESOURCES_OK '+build+' 4/4');return}
 const lab=await createDelivery({root,port});
 if(mode==='--offline'){
  await lab.close();await openChrome(true);console.log('Chrome abierto sin servidor; sólo caché del perfil F19.');return;
 }
 try{if(mode==='--online')await openChrome(false)}
 catch(e){await lab.close();throw e}
 console.log('R063A_READY '+build+' '+lab.base+' (solo loopback; 4 recursos exactos)');
 console.log('Mantenga esta terminal abierta. Ctrl+C detiene el servidor local.');
 let stopping=false;
 async function stop(){if(stopping)return;stopping=true;await lab.close();process.exitCode=0}
 process.on('SIGINT',stop);process.on('SIGTERM',stop);
}
main().catch(e=>{console.error('No se inicia el ensayo F19: '+(e.code==='EADDRINUSE'?'Puerto local ocupado; no se abrirá otro servidor.':e.message));process.exitCode=1});
