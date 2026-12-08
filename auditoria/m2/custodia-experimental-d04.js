(()=>{
'use strict';
// D04 experimental presentation, not loaded by the application.
let busy=false;
async function enroll(lab,password){
 if(busy||document.hidden)return false;
 busy=true;
 let live=true,dialog=null,secretNode=null,settle=null,checkbox=null;
 const deadline=performance.now()+60000;
 const guard=()=>live&&!document.hidden&&performance.now()<deadline;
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
 const title=document.createElement('h2');title.id='d04-title';title.textContent='Clave de recuperación experimental';
 dialog.setAttribute('aria-labelledby',title.id);
 const info=document.createElement('p');info.textContent='Guarda esta clave fuera de ParroDoc. Solo se muestra durante esta operación. Sin credenciales válidas ni respaldo accesible, los datos no podrán recuperarse.';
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
 try{return await lab.enrollRecovery(password,present,guard)}
 finally{
 password='';revoke();clearTimeout(timer);window.removeEventListener('pagehide',revoke);document.removeEventListener('visibilitychange',visibility);busy=false;
 }
}
globalThis.experimentalCustodyD04={enroll};
})();
