(()=>{
'use strict';
// D04 experimental presentation, not loaded by the application.
let busy=false;
async function custody(lab,password,renew=false,external=()=>true,expectedRevision){
 if(busy||document.hidden)return false;
 busy=true;
 let live=true,dialog=null,secretNode=null,settle=null,checkbox=null;
 const deadline=performance.now()+60000;
 const guard=()=>live&&!document.hidden&&performance.now()<deadline&&external();
 function clear(){
 if(secretNode)secretNode.textContent='';
 if(checkbox)checkbox.checked=false;
 if(dialog){dialog.oncancel=null;dialog.onclose=null;if(dialog.open)dialog.close();dialog.remove()}
 dialog=null;secretNode=null;checkbox=null;
 }
 function revoke(){live=false;const resolve=settle;settle=null;clear();if(resolve)resolve(false)}
 const visibility=()=>{if(document.hidden)revoke()};
 const timer=setTimeout(revoke,60000);
 window.addEventListener('pagehide',revoke);
 document.addEventListener('visibilitychange',visibility);
 function present(secret){
 if(!guard())return Promise.resolve(false);
 return new Promise(resolve=>{
 settle=resolve;
 dialog=document.createElement('dialog');dialog.dataset.d04='recovery';
 const title=document.createElement('h2');title.id='d04-title';title.textContent=renew?'Nueva clave de recuperación experimental':'Clave de recuperación experimental';
 dialog.setAttribute('aria-labelledby',title.id);
 const info=document.createElement('p');info.textContent='Guarda esta clave fuera de ParroDoc. Solo se muestra durante esta operación. Sin credenciales válidas ni respaldo accesible, los datos no podrán recuperarse.'+(renew?' Al confirmar, la clave anterior dejará de funcionar en el archivo experimental actualizado. Las copias anteriores no se revocan.':'');
 secretNode=document.createElement('code');secretNode.dataset.d04='secret';secretNode.textContent=secret;secret='';
 secretNode.style.overflowWrap='anywhere';secretNode.style.userSelect='text';
 const label=document.createElement('label');checkbox=document.createElement('input');checkbox.type='checkbox';
 label.append(checkbox,document.createTextNode(' He guardado la clave en un lugar seguro e independiente.'));
 const confirm=document.createElement('button');confirm.type='button';confirm.textContent='Confirmar custodia';confirm.disabled=true;
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancelar';
 checkbox.onchange=()=>{confirm.disabled=!checkbox.checked};
 confirm.onclick=()=>{if(!guard()||!checkbox.checked)return;const finish=settle;settle=null;clear();if(finish)finish(true)};
 cancel.onclick=revoke;dialog.oncancel=e=>{e.preventDefault();revoke()};dialog.onclose=revoke;
 dialog.append(title,info,secretNode,label,confirm,cancel);document.body.append(dialog);
 try{dialog.showModal()}catch(e){revoke()}
 });
 }
 try{return await (renew?lab.renewRecovery(password,present,guard,expectedRevision):lab.enrollRecovery(password,present,guard,expectedRevision))}
 finally{
 password='';revoke();clearTimeout(timer);window.removeEventListener('pagehide',revoke);document.removeEventListener('visibilitychange',visibility);busy=false;
 }
}
// D05: confirmation dialogs never display the supplied credentials.
async function authorizeChange(lab,action,credential,next='',confirmation='',external=()=>true,expectedRevision){
 if(busy||document.hidden)return false;
 busy=true;
 let live=true,dialog=null,settle=null;
 const deadline=performance.now()+60000,guard=()=>live&&!document.hidden&&performance.now()<deadline&&external();
 function clear(){if(dialog){dialog.oncancel=null;dialog.onclose=null;if(dialog.open)dialog.close();dialog.remove()}dialog=null}
 function revoke(){live=false;const resolve=settle;settle=null;clear();if(resolve)resolve(false)}
 const visibility=()=>{if(document.hidden)revoke()};
 const timer=setTimeout(revoke,60000);
 window.addEventListener('pagehide',revoke);document.addEventListener('visibilitychange',visibility);
 function confirm(){
 if(!guard())return Promise.resolve(false);
 return new Promise(resolve=>{
 settle=resolve;dialog=document.createElement('dialog');dialog.dataset.d05=action;
 const title=document.createElement('h2');title.id='d05-title';title.textContent=action==='reset'?'Restablecer contraseña experimental':'Desactivar recuperación experimental';dialog.setAttribute('aria-labelledby',title.id);
 const warning=document.createElement('p');warning.textContent=action==='reset'?'La contraseña anterior dejará de abrir el archivo actualizado. La clave de recuperación vigente seguirá funcionando. Las copias anteriores conservan sus credenciales.':'La clave de recuperación dejará de abrir este archivo actualizado. Conserva la contraseña maestra y los respaldos. Las copias anteriores no se revocan.';
 const yes=document.createElement('button');yes.type='button';yes.textContent='Confirmar operación';
 const no=document.createElement('button');no.type='button';no.textContent='Cancelar';
 yes.onclick=()=>{if(!guard())return;const finish=settle;settle=null;clear();if(finish)finish(true)};
 no.onclick=revoke;dialog.oncancel=e=>{e.preventDefault();revoke()};dialog.onclose=revoke;
 dialog.append(title,warning,yes,no);document.body.append(dialog);try{dialog.showModal()}catch(e){revoke()}
 });
 }
 try{return await (action==='reset'?lab.resetWithRecovery(credential,next,confirmation,confirm,guard,expectedRevision):lab.removeRecovery(credential,confirm,guard,expectedRevision))}
 finally{credential='';next='';confirmation='';revoke();clearTimeout(timer);window.removeEventListener('pagehide',revoke);document.removeEventListener('visibilitychange',visibility);busy=false}
}
globalThis.experimentalCustodyD04={
 enroll:(lab,password,guard,rev)=>custody(lab,password,false,guard,rev),
 renew:(lab,password,guard,rev)=>custody(lab,password,true,guard,rev),
 reset:(lab,secret,next,confirmation,guard,rev)=>authorizeChange(lab,'reset',secret,next,confirmation,guard,rev),
 disable:(lab,password,guard,rev)=>authorizeChange(lab,'disable',password,'','',guard,rev)
};
})();
