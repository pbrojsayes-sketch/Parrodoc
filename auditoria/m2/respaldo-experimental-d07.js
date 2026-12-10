(()=>{
'use strict';
// D07: logical encrypted copy of fixed fictional data. NOT a production backup format.
const format='parrodoc-d07-preventive-v1',equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const valid=p=>typeof p==='string'&&Array.from(p).length>=12&&Array.from(p).length<=128;
const fixture=()=>experimentalMigrationD03.fixtureD07();
async function readBackup(blob,password){
 if(!(blob instanceof Blob)||blob.size>2*1024*1024)throw Error('fixture backup required');
 const obj=JSON.parse(await blob.text());
 if(obj.format!==format||!obj.candidate||obj.candidate.recovery!==undefined)throw Error('fixture backup format');
 const data=await experimentalV3.recover(obj.candidate,password);
 if(!equal(data,fixture()))throw Error('not D07 fictional dataset');
 return data;
}
async function execute(lab,action,args,selectCopy,confirm,guard){
 if(!['enroll','renew','reset','disable','change'].includes(action)||typeof selectCopy!=='function'||typeof guard!=='function'||!guard())return false;
 let {credential,next='',confirmation='',backup,backupConfirmation}=args;
 args=null;
 try{
 if(!valid(backup)||backup!==backupConfirmation||backup===credential||backup===next)throw Error('independent backup password');
 if(['reset','change'].includes(action)&&(!valid(next)||next!==confirmation||next===credential))throw Error('new password');
 const state=await lab.read();
 if(!state||state.mode!=='v3'||state.source?.format!=='fixture-d07')throw Error('D07 fixture required');
 const candidate=state.candidate;
 if(action==='enroll'?candidate.recovery!==undefined:['renew','reset','disable'].includes(action)&&!candidate.recovery)return false;
 const data=action==='reset'?await experimentalV3.recoverWithSecret(candidate,credential):await experimentalV3.recover(candidate,credential);
 if(!equal(data,fixture())||!guard())return false;
 // When recovering, the old password may be unknown: reject if the proposed backup password opens its envelope.
 if(action==='reset'){
 let same=false;try{await experimentalV3.recover(candidate,backup);same=true}catch{}
 if(same)throw Error('independent backup password');
 }
 const raw=JSON.stringify({format,candidate:await experimentalV3.create(backup,data)});
 if(!equal(await readBackup(new Blob([raw]),backup),data)||!guard())return false;
 const selected=await selectCopy(new Blob([raw],{type:'application/json'}));
 if(!guard()||!(selected instanceof Blob)||selected.size>2*1024*1024||await selected.text()!==raw)return false;
 if(!equal(await readBackup(selected,backup),data)||!guard())return false;
 // Check exact source revision again inside the lab mutation, not just at this layer.
 const rev=state.revision;
 if(action==='change')return await lab.changePasswordD07(credential,next,confirmation,backup,backupConfirmation,confirm,guard,rev);
 if(action==='reset')return await experimentalCustodyD04.reset(lab,credential,next,confirmation,guard,rev);
 return await experimentalCustodyD04[action](lab,credential,guard,rev);
 }finally{credential='';next='';confirmation='';backup='';backupConfirmation=''}
}
globalThis.experimentalBackupD07={execute,readBackup};
})();
