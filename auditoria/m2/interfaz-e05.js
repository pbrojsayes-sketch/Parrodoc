(()=>{
'use strict';
// E05 UI: only the fixed synthetic store exposed by E05Lab, never real file import.
const $=id=>document.getElementById(id),name='parrodoc-e05-0e050000-0000-4000-8000-000000000053';
const sections=['create','access','summary','sensitive','copy-step','confirm-step'];
const operationNames={enroll:'Generar clave de recuperación',renew:'Regenerar clave de recuperación',disable:'Desactivar recuperación',reset:'Recuperar acceso desde bloqueo',change:'Cambiar contraseña maestra'};
const secretInputs=['create-pass','create-repeat','unlock-pass','credential','next','repeat','backup','backup-repeat'];
let lab=null,epoch=0,stage='idle',pending=null,url=null,grant=null,confirmTimer=null,busy=false,unsubscribe=null;
const message=text=>{$('message').textContent=text};
const show=(id,visible)=>{$(id).hidden=!visible};
function hideAll(){for(const id of sections)show(id,false);$('institution').textContent='';$('components').textContent='';$('recovery-state').textContent=''}
function wipeFields(){for(const id of secretInputs)$(id).value=''}
function dropCopy(){if(url!==null)URL.revokeObjectURL(url);url=null;$('copy-file').value='';$('copy-file').disabled=true;$('download').disabled=true;$('copy-status').textContent='';show('copy-step',false)}
function dropGrant(){if(confirmTimer!==null)clearTimeout(confirmTimer);confirmTimer=null;grant=null;$('secret').textContent='';show('custody',false);$('custody-check').checked=false;$('confirm').disabled=true;$('operation-status').textContent='';show('confirm-step',false)}
function clearPending(){
 const resolver=pending;pending=null;
 dropCopy();dropGrant();wipeFields();if(resolver)resolver(null);
}
function invalidate(text){
 epoch++;stage='idle';busy=false;clearPending();hideAll();$('state').textContent='Bloqueado';message(text);
 if(lab)void refresh(epoch);
}
function cancel(text='Operación cancelada. No se autorizaron nuevos cambios.'){
 if(lab)lab.lock('manual');else invalidate(text);
 message(text);
}
function operationFields(){
 const action=$('action').value,needs=action==='reset'||action==='change';show('new-fields',needs);
 $('next').required=needs;$('repeat').required=needs;
 if(!needs){$('next').value='';$('repeat').value=''}
 $('credential-label').textContent=action==='reset'?'Clave de recuperación ficticia':'Contraseña maestra vigente';
}
function options(ops){
 const select=$('action');select.replaceChildren();
 for(const op of ops){const opt=document.createElement('option');opt.value=op;opt.textContent=operationNames[op];select.append(opt)}
 operationFields();
}
async function refresh(g){
 if(!lab||g!==epoch||stage!=='idle'||busy)return;
 try{
 const state=await lab.status();if(g!==epoch||stage!=='idle'||busy)return;
 hideAll();$('start').hidden=true;$('lock').disabled=false;
 $('institution').textContent='';$('components').textContent='';$('recovery-state').textContent='';
 if(!state.exists){$('state').textContent='Sin archivo ficticio';show('create',true);return}
 if(state.locked){$('state').textContent='Bloqueado';show('access',true);options(['reset']);show('sensitive',true);return}
 const data=await lab.view(),enabled=await lab.recoveryStatus();if(g!==epoch||stage!=='idle'||busy)return;
 if(!data||enabled===null){lab.lock('changed');return}
 $('state').textContent='Desbloqueado';
 $('institution').textContent=data.institution.parish;$('components').textContent='6 dominios ficticios verificados';$('recovery-state').textContent=enabled?'Activada':'Desactivada';
 show('summary',true);options(enabled?['renew','disable','change']:['enroll','change']);show('sensitive',true);
 }catch{if(g===epoch){hideAll();$('state').textContent='Estado no verificable';message('No se pudo verificar el ensayo. No se sobrescribe el archivo.');}}
}
function attach(){
 unsubscribe=lab.onLock(reason=>{
  if(reason==='commit'||reason==='unlock-start')return;
  const text=reason==='idle'?'Bloqueado por inactividad.':reason==='hidden'?'Bloqueado al ocultar la página.':reason==='changed'?'El archivo cambió; se revocó la autorización.':'Archivo bloqueado; operación cancelada.';
  invalidate(text);
 });
}
$('start').addEventListener('click',async()=>{
 if(lab||busy)return;
 busy=true;$('start').disabled=true;
 try{lab=await E05Lab.openLab(name);attach();busy=false;await refresh(epoch)}
 catch{busy=false;$('start').disabled=false;message('No se pudo abrir el laboratorio aislado.')}
});
$('lock').addEventListener('click',()=>cancel('Bloqueado; operación cancelada.'));
document.addEventListener('pointerdown',e=>{if(e.isTrusted&&lab)lab.activity()},true);
document.addEventListener('keydown',e=>{if(e.isTrusted&&lab)lab.activity()},true);
document.addEventListener('input',e=>{if(e.isTrusted&&lab)lab.activity()},true);
window.addEventListener('pagehide',()=>{if(lab){lab.lock('hidden');if(unsubscribe)unsubscribe();lab.close()}});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
$('action').addEventListener('change',()=>{if(stage==='idle'&&!busy){wipeFields();operationFields()}});
async function access(create){
 if(!lab||busy||stage!=='idle'||$(create?'create':'access').hidden)return;
 busy=true;const g=++epoch;hideAll();$('state').textContent='Verificando…';
 let p=$(create?'create-pass':'unlock-pass').value,conf=create?$('create-repeat').value:'';
 wipeFields();
 try{
 const ok=create?await lab.initialize(p,conf):await lab.unlock(p);
 if(g!==epoch)return;
 message(ok?(create?'Archivo ficticio creado. Inicia sesión.':'Acceso verificado.'):'Operación no completada; vuelve a intentar.');
 }catch{if(g===epoch)message('No se pudo verificar la credencial o el estado. Espera antes de reintentar.')}
 finally{p='';conf='';if(g===epoch){busy=false;await refresh(g)}}
}
$('create-form').addEventListener('submit',e=>{e.preventDefault();void access(true)});
$('unlock-form').addEventListener('submit',e=>{e.preventDefault();void access(false)});
function selectCopy(blob,g){
 return new Promise(resolve=>{
 if(g!==epoch||stage!=='preparing'){resolve(null);return}
 pending=resolve;stage='copy';url=URL.createObjectURL(blob);
 show('copy-step',true);$('download').disabled=false;$('copy-file').disabled=true;$('copy-status').textContent='Descarga la copia y selecciónala desde tu dispositivo.';
 });
}
$('download').addEventListener('click',()=>{
 if(stage!=='copy'||url===null||!pending)return;
 const a=document.createElement('a');a.href=url;a.download='ParroDoc-E05-ficticio-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';document.body.append(a);a.click();a.remove();
 $('copy-file').disabled=false;$('copy-status').textContent='Selecciona el archivo que acabas de descargar. La descarga no se considera verificada todavía.';
});
$('copy-file').addEventListener('change',()=>{
 if(stage!=='copy'||!pending)return;
 const file=$('copy-file').files[0]||null,resolver=pending;pending=null;stage='preparing';dropCopy();resolver(file);
});
$('copy-file').addEventListener('cancel',()=>{if(stage==='copy')cancel('Selección cancelada; ningún cambio autorizado.')});
$('cancel-copy').addEventListener('click',()=>cancel('Respaldo cancelado; ningún cambio autorizado.'));
$('cancel-confirm').addEventListener('click',()=>cancel('Confirmación cancelada; ningún cambio autorizado.'));
$('custody-check').addEventListener('change',()=>{if(stage==='confirm')$('confirm').disabled=!$('custody-check').checked});
$('sensitive-form').addEventListener('submit',async e=>{
 e.preventDefault();if(!lab||stage!=='idle'||busy||$('sensitive').hidden)return;
 const action=$('action').value,needs=action==='reset'||action==='change';
 const args={credential:$('credential').value,next:needs?$('next').value:'',confirmation:needs?$('repeat').value:'',backup:$('backup').value,backupConfirmation:$('backup-repeat').value};
 const g=++epoch;busy=true;stage='preparing';hideAll();wipeFields();$('state').textContent='Preparando operación…';message('');
 try{
 const response=await lab.prepareSensitive(action,args,blob=>selectCopy(blob,g));
 if(g!==epoch)return;
 grant={token:response.token,custody:response.secret!==null};stage='confirm';$('state').textContent='Respaldo verificado; espera confirmación';
 $('operation-status').textContent=operationNames[action]+'. Copia seleccionada y verificada.';
 show('confirm-step',true);show('custody',grant.custody);$('secret').textContent=response.secret||'';$('custody-check').checked=false;$('confirm').disabled=grant.custody;
 confirmTimer=setTimeout(()=>{if(g===epoch&&stage==='confirm')cancel('Confirmación caducada. No se autorizó ningún cambio.')},60000);
 }catch{if(g===epoch){stage='idle';busy=false;clearPending();message('Operación rechazada o copia incorrecta. No se autorizó ningún cambio.');await refresh(g)}}
 finally{for(const k of Object.keys(args))args[k]=''}
});
$('confirm').addEventListener('click',async()=>{
 if(stage!=='confirm'||!grant||$('confirm').disabled)return;
 const {token,custody}=grant,confirmed=!custody||$('custody-check').checked,g=epoch;
 if(!confirmed)return;
 stage='committing';dropGrant();$('state').textContent='Confirmando…';
 try{
 const ok=await lab.commit(token,true,false,confirmed);
 if(g!==epoch)return;
 message(ok?'Operación confirmada. Inicia sesión nuevamente.':'La autorización caducó o el estado cambió; vuelve a verificar.');
 }catch{if(g===epoch)message('No se pudo confirmar el resultado; vuelve a verificar el estado.')}
 finally{if(g===epoch){stage='idle';busy=false;await refresh(g)}}
});
})();
