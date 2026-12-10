(()=>{
'use strict';
const $=id=>document.getElementById(id),restore=new URLSearchParams(location.search).get('restore')==='1';
const name='parrodoc-d07-00000000-0000-4000-8000-00000000000'+(restore?'2':'1');
let lab=null,session=null,generation=0,busy=false,copy=null,settle=null,sessionTimer=null,operationTimer=null,url=null;
const message=t=>{$('status').textContent=t};
function clearInputs(){for(const el of document.querySelectorAll('input'))el.value=''}
function clearCopy(){if(url){URL.revokeObjectURL(url);url=null}copy=null;$('verifyFile').value='';$('backupStage').hidden=true;$('download').disabled=true}
function revoke(){generation++;session=null;clearTimeout(sessionTimer);clearTimeout(operationTimer);if(lab)lab.revoke();const resolve=settle;settle=null;clearCopy();clearInputs();$('summary').textContent='';$('summary').hidden=true;if(resolve)resolve(null)}
function selectAction(){
 const a=$('action').value;
 $('credentialLabel').firstChild.textContent=a==='reset'?'Clave de recuperación ficticia':'Contraseña maestra vigente ficticia';
 $('newFields').hidden=!['reset','change'].includes(a);
 $('next').required=$('nextRepeat').required=!$('newFields').hidden;
}
async function refresh(){
 const state=await lab.read(),available=!!state;
 if(session&&(!state||session.revision!==state.revision)){session=null;$('summary').textContent='';$('summary').hidden=true}
 $('initial').hidden=available;$('access').hidden=!available;$('operations').hidden=!available;
 for(const o of $('action').options)o.disabled=!session?o.value!=='reset':o.value==='reset'||(o.value==='enroll'?!!state?.candidate.recovery:['renew','disable'].includes(o.value)&&!state?.candidate.recovery);
 if($('action').selectedOptions[0]?.disabled)$('action').value=session?(state?.candidate.recovery?'renew':'enroll'):'reset';
 selectAction();
 $('operation').querySelector('button').disabled=busy||(!session&&!state?.candidate.recovery);
}
function lock(t='Archivo bloqueado.'){revoke();message(t);if(lab)void refresh().catch(()=>message('No se pudo leer el entorno.'))}
function enter(){if(busy||document.hidden||!lab)return null;busy=true;const g=generation;return ()=>g===generation&&!document.hidden}
function finish(){busy=false;clearInputs();void refresh().catch(()=>message('No se pudo leer el entorno.'))}
function selectCopy(blob){
 copy=blob;$('backupStage').hidden=false;$('download').disabled=false;
 message('Descarga el respaldo y vuelve a seleccionarlo para comprobarlo.');
 return new Promise(resolve=>{settle=resolve});
}
$('download').onclick=()=>{
 if(!copy)return;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(copy);
 const a=document.createElement('a');a.href=url;a.download='ParroDoc-D07-ficticio-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';a.click();
};
$('verify').onclick=()=>{if(!settle)return;const file=$('verifyFile').files[0];if(!file){message('Selecciona el archivo descargado.');return}const resolve=settle;settle=null;clearCopy();resolve(file)};
$('cancelBackup').onclick=()=>lock('Operación cancelada; archivo bloqueado.');
$('lock').onclick=()=>lock();
$('action').onchange=()=>{clearInputs();selectAction()};
$('restoreFields').hidden=!restore;$('restoreFile').required=$('restorePass').required=restore;
$('create').onsubmit=async e=>{
 e.preventDefault();const guard=enter();if(!guard)return;let password=$('createPass').value,confirmation=$('createRepeat').value,backup=$('restorePass').value,file=$('restoreFile').files[0];clearInputs();
 try{
 if(restore&&(!file||password===backup))throw Error('restore');
 const data=restore?await experimentalBackupD07.readBackup(file,backup):null;
 if(!guard()||!await lab.seedD07(password,confirmation,data,guard))throw Error('create');
 message(restore?'Restauración ficticia verificada; inicia sesión.':'Archivo ficticio creado; inicia sesión.');
 }catch{message('No se completó la creación o restauración. Comprueba las credenciales, el formato y el estado del entorno.')}
 finally{password='';confirmation='';backup='';file=null;finish()}
};
$('login').onsubmit=async e=>{
 e.preventDefault();const guard=enter();if(!guard)return;let password=$('loginPass').value;clearInputs();
 try{
 const state=await lab.read(),data=await experimentalV3.recover(state.candidate,password);
 if(!guard()||state.revision!==(await lab.read()).revision||JSON.stringify(data)!==JSON.stringify(experimentalMigrationD03.fixtureD07()))throw Error('access');
 session={revision:state.revision};clearTimeout(sessionTimer);sessionTimer=setTimeout(()=>lock(),300000);
 $('summary').textContent='Archivo ficticio verificado: '+data.records.length+' registros; '+data.photos.reduce((n,x)=>n+x.items.length,0)+' fotografía; historial y configuración conservados.';
 $('summary').hidden=false;message('Acceso autorizado.');$('action').value=state.candidate.recovery?'renew':'enroll';
 }catch{revoke();message('Acceso rechazado o interrumpido.')}
 finally{password='';finish()}
};
$('operation').onsubmit=async e=>{
 e.preventDefault();const guard0=enter();if(!guard0)return;
 const action=$('action').value;let args={credential:$('credential').value,next:$('next').value,confirmation:$('nextRepeat').value,backup:$('backupPass').value,backupConfirmation:$('backupRepeat').value};clearInputs();
 const deadline=Date.now()+180000,guard=()=>guard0()&&Date.now()<deadline;
 operationTimer=setTimeout(()=>lock('Operación caducada; archivo bloqueado.'),180000);
 try{
 const state=await lab.read();
 if(action==='reset'?!!session:(!session||session.revision!==state.revision))throw Error('session');
 const ok=await experimentalBackupD07.execute(lab,action,args,selectCopy,()=>guard()&&confirm('¿Confirmas el cambio de contraseña en el archivo ficticio?'),guard);
 revoke();message(ok?'Operación confirmada. Archivo bloqueado; vuelve a iniciar sesión.':'Operación no completada. Archivo bloqueado; comprueba el estado.');
 }catch{revoke();message('Operación rechazada. Comprueba credenciales, confirmación y respaldo independiente.')}
 finally{for(const k of Object.keys(args))args[k]='';args=null;finish()}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)lock('Archivo bloqueado al ocultar la página.')});
window.addEventListener('pagehide',()=>{revoke();if(lab)lab.close()});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
(async()=>{try{lab=await experimentalMigrationD03.openLab(name);await refresh();message('Entorno ficticio listo.')}catch{message('No se pudo abrir el entorno de ensayo.')}})();
})();
