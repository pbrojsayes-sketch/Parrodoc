const {test,expect}=require('@playwright/test');
const fs=require('node:fs'),path=require('node:path');
test('Chromium V3: legado v1/v2, abortos, concurrencia y conservación',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 await page.addScriptTag({content:fs.readFileSync(path.join(__dirname,'prototipo-browser.js'),'utf8')});
 await expect.poll(()=>page.evaluate(()=>typeof globalThis.experimentalV3?.create)).toBe('function');
 const result=await page.evaluate(async()=>{
 const v=globalThis.experimentalV3,p='credencial experimental 123';
 const rows=[{...Object.fromEntries(recordKeys.map(k=>[k,''])),id:'fixture',name:'Ficticio',history:[{reason:'Corrección ficticia'}]}];
 const salt=crypto.getRandomValues(new Uint8Array(16)),key=await derive(p,salt),raw=await seal(rows,key,salt);
 const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(vaultId)},key,enc.encode(JSON.stringify(rows)));
 const legacy=JSON.stringify({version:1,salt:b64(salt),iv:b64(iv),ciphertext:b64(new Uint8Array(ct))});
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const compatible=equal(await unseal(legacy,key),await unseal(raw,key));
 const data={records:await unseal(raw,key),photos:['AAEC','AwQF'],'institution':{name:'Ficticia'},'security-history':[{event:'fixture'}]};
 const candidate=await v.create(p,data),other=await v.create(p,data);
 const dbname='parrodoc-experimental-v3-'+crypto.randomUUID();
 const db=await new Promise((res,rej)=>{const q=indexedDB.open(dbname,1);q.onupgradeneeded=()=>q.result.createObjectStore('state');q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
 const get=()=>new Promise((res,rej)=>{const q=db.transaction('state').objectStore('state').get('active');q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
 const put=(expected,value,abort=false)=>new Promise((res,rej)=>{const tx=db.transaction('state','readwrite'),store=tx.objectStore('state');let changed=false;const q=store.get('active');q.onsuccess=()=>{if(!equal(q.result,expected))return;store.put(value,'active');changed=true;if(abort)tx.abort()};tx.oncomplete=()=>res(changed);tx.onabort=()=>res(false);tx.onerror=()=>{} });
 try{
 await put(undefined,raw);
 const aborted=!(await put(raw,candidate,true))&&equal(await get(),raw);
 const race=await Promise.all([put(raw,candidate),put(raw,other)]);
 const active=await get(),preserved=equal(await v.recover(active,p),data);
 let rejected=false;try{await v.recover({...active,blocks:{...active.blocks,records:active.blocks.photos}},p)}catch{rejected=true}
 return {compatible,aborted,race,preserved,rejected,original:equal(await unseal(raw,key),rows)};
 }finally{db.close();await new Promise((res,rej)=>{const q=indexedDB.deleteDatabase(dbname);q.onsuccess=res;q.onerror=()=>rej(q.error)})}
 });
 expect(result).toEqual({compatible:true,aborted:true,race:[true,false],preserved:true,rejected:true,original:true});
});

test('V3 interoperabilidad Node y Chromium y truncamiento',async({page})=>{
 const node=require('./prototipo-v3.cjs'),p='frase ficticia interoperable 🔑 ',data={records:[{name:'Árbol'}],photos:['AAEC'],institution:{name:'Prueba'},'security-history':[]};
 const original=await node.create(p,data);
 await page.goto('http://127.0.0.1:8765/');
 await page.addScriptTag({content:fs.readFileSync(path.join(__dirname,'prototipo-browser.js'),'utf8')});
 const result=await page.evaluate(async({original,p,data})=>{
 const v=globalThis.experimentalV3,decoded=await v.recover(original,p),candidate=await v.create(p,data);
 let rejected=false;try{const block=candidate.blocks.records;await v.recover({...candidate,blocks:{...candidate.blocks,records:{...block,ct:block.ct.slice(0,-4)}}},p)}catch{rejected=true}
 return {decoded,candidate,rejected};
 },{original,p,data});
 expect(result.decoded).toEqual(data);expect(result.rejected).toBe(true);
 expect(await node.recover(result.candidate,p)).toEqual(data);
 await expect(node.recover(result.candidate,p.trim())).rejects.toThrow();
});
test('IndexedDB experimental: dos pestañas, error de escritura y reapertura',async({page,context})=>{
 const second=await context.newPage(),url='http://127.0.0.1:8765/',name='audit-v3-'+Date.now();
 await Promise.all([page.goto(url),second.goto(url)]);
 const op=async(tab,mode,value)=>tab.evaluate(async({name,mode,value})=>{
 const db=await new Promise((res,rej)=>{let q=indexedDB.open(name,1);q.onupgradeneeded=()=>q.result.createObjectStore('x');q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
 try{return await new Promise((res,rej)=>{
 const tx=db.transaction('x','readwrite'),s=tx.objectStore('x');let out=false;
 if(mode==='read'){let q=s.get('active');q.onsuccess=()=>out=q.result}
 else if(mode==='init'){s.put('legacy','active');out=true}
 else {let q=s.get('active');q.onsuccess=()=>{if(q.result!=='legacy')return;s.put(value,'active');out=true;if(mode==='abort')tx.abort();if(mode==='error'){s.add('duplicate','active')}}}
 tx.oncomplete=()=>res(out);tx.onabort=()=>res(false);tx.onerror=()=>{};
 })}finally{db.close()}
 },{name,mode,value});
 try{expect(await op(page,'init')).toBe(true);expect(await op(second,'abort','candidate')).toBe(false);expect(await op(page,'error','candidate')).toBe(false);expect(await op(second,'read')).toBe('legacy');
 const result=await Promise.all([op(page,'commit','v3-a'),op(second,'commit','v3-b')]);expect(result.filter(Boolean)).toHaveLength(1);
 await page.reload();expect(await op(page,'read')).toBe(result[0]?'v3-a':'v3-b');
 }finally{await second.close();await page.evaluate(name=>new Promise((res,rej)=>{let q=indexedDB.deleteDatabase(name);q.onsuccess=res;q.onerror=()=>rej(q.error)}),name)}
});

test('V3 rotación aislada con presupuesto de una generación',async()=>{
 const v=require('./prototipo-v3.cjs'),p='credencial experimental 123',data={records:[{history:[{reason:'ficticio'}]}],photos:['AAEC'],institution:{},'security-history':[]};
 // Every attempt creates an independent random root; failed candidates are discarded.
 const original=await v.create(p,data),aborted=await v.create(p,data),next=await v.create(p,data);
 expect(new Set([original.envelope.id,aborted.envelope.id,next.envelope.id]).size).toBe(3);
 const roots=await Promise.all([original,aborted,next].map(x=>v.unwrap(x.envelope,p,x.envelope.id)));
 try{expect(new Set(roots.map(x=>v.b(x))).size).toBe(3)}finally{roots.forEach(x=>x.fill(0))}
 expect(await v.recover(next,p)).toEqual(data);expect(await v.recover(original,p)).toEqual(data);
 await expect(v.recover({...next,blocks:original.blocks},p)).rejects.toThrow();
});
test('V3 migración experimental cifrada entre pestañas',async({page,context})=>{
 const node=require('./prototipo-v3.cjs'),p='credencial experimental 123',data={records:[{tomo:'A',folio:'2',partida:'3',history:[{reason:'ficticio'}]}],photos:['AAEC','AwQF'],institution:{name:'Ficticia'},'security-history':[{event:'fixture'}]};
 const second=await context.newPage(),name='audit-full-'+Date.now(),url='http://127.0.0.1:8765/';
 const original=await node.create(p,data),a=await node.create(p,data),b=await node.create(p,data);
 await Promise.all([page.goto(url),second.goto(url)]);
 const op=(tab,mode,value)=>tab.evaluate(async({name,mode,value,original})=>{
 const db=await new Promise((res,rej)=>{let q=indexedDB.open(name,1);q.onupgradeneeded=()=>q.result.createObjectStore('x');q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
 try{return await new Promise((res,rej)=>{let tx=db.transaction('x','readwrite'),s=tx.objectStore('x'),out=false;
 if(mode==='init'){s.put(original,'active');out=true}else{let q=s.get('active');q.onsuccess=()=>{if(mode==='read'){out=q.result;return}if(q.result.envelope.id!==original.envelope.id)return;s.put(value,'active');out=true;if(mode==='abort')tx.abort()}}
 tx.oncomplete=()=>res(out);tx.onabort=()=>res(false);tx.onerror=()=>{}})}finally{db.close()}
 },{name,mode,value,original});
 try{await op(page,'init');expect(await op(second,'abort',a)).toBe(false);expect(await op(page,'read')).toEqual(original);
 const race=await Promise.all([op(page,'commit',a),op(second,'commit',b)]);expect(race.filter(Boolean)).toHaveLength(1);
 await second.reload();const active=await op(second,'read');expect(await node.recover(active,p)).toEqual(data);expect(active).toEqual(race[0]?a:b);
 }finally{await second.close();await page.evaluate(name=>new Promise((res,rej)=>{let q=indexedDB.deleteDatabase(name);q.onsuccess=res;q.onerror=()=>rej(q.error)}),name)}
});

test('V3 recuperación aislada: regeneración, rechazo de secreto antiguo y conservación',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 expect(await page.evaluate(()=>typeof globalThis.experimentalV3)).toBe('undefined');
 await page.addScriptTag({content:fs.readFileSync(path.join(__dirname,'prototipo-browser.js'),'utf8')});
 const result=await page.evaluate(async()=>{
 const v=globalThis.experimentalV3,p='credencial ficticia de recuperación',data={records:[{name:'Ficticio'}],photos:['AAEC'],institution:{name:'Prueba'},'security-history':[]};
 const original=await v.create(p,data),first=await v.regenerateRecovery(original,p),second=await v.regenerateRecovery(first.candidate,p);
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b),denied=async fn=>{try{await fn();return false}catch{return true}};
 return {first:equal(await v.recoverWithSecret(first.candidate,first.secret),data),next:equal(await v.recoverWithSecret(second.candidate,second.secret),data),oldDenied:await denied(()=>v.recoverWithSecret(second.candidate,first.secret)),oldCopy:equal(await v.recoverWithSecret(first.candidate,first.secret),data),password:equal(await v.recover(second.candidate,p),data),wrongPassword:await denied(()=>v.regenerateRecovery(first.candidate,'incorrecta')),unchanged:equal(original.blocks,second.candidate.blocks)&&equal(original.envelope,second.candidate.envelope),noPlain:!JSON.stringify(second.candidate).includes(second.secret),different:first.secret!==second.secret,productionUntouched:!vaultKey&&await storageGet()===null};
 });
 expect(result).toEqual({first:true,next:true,oldDenied:true,oldCopy:true,password:true,wrongPassword:true,unchanged:true,noPlain:true,different:true,productionUntouched:true});
});

test('V3 envoltura de recuperación rechaza alteración y sustitución entre archivos',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 await page.addScriptTag({content:fs.readFileSync(path.join(__dirname,'prototipo-browser.js'),'utf8')});
 expect(await page.evaluate(async()=>{
 const v=globalThis.experimentalV3,p='credencial ficticia de recuperación',data={records:[],photos:[],institution:null,'security-history':[]};
 const a=await v.regenerateRecovery(await v.create(p,data),p),b=await v.regenerateRecovery(await v.create(p,data),p);
 const denied=async fn=>{try{await fn();return false}catch{return true}};
 const o=a.candidate.recovery,ct=Uint8Array.from(atob(o.ct),c=>c.charCodeAt(0));ct[0]^=1;
 const patches=[{v:2},{type:'password'},{id:b.candidate.envelope.id},{iv:v.b(v.rand(12))},{ct:v.b(ct)},{ct:o.ct.slice(0,-4)}];
 const result=[];for(const patch of patches)result.push(await denied(()=>v.recoverWithSecret({...a.candidate,recovery:{...o,...patch}},a.secret)));
 result.push(await denied(()=>v.recoverWithSecret({...b.candidate,recovery:o},a.secret)),await denied(()=>v.recoverWithSecret(a.candidate,'malformado')));
 return result;
 })).toEqual(Array(8).fill(true));
});

test('V3 D01 restablecimiento offline conserva datos y rechaza contraseña anterior',async({page,context})=>{
 await page.goto('http://127.0.0.1:8765/');
 expect(await page.evaluate(()=>typeof globalThis.experimentalV3)).toBe('undefined');
 await page.addScriptTag({content:fs.readFileSync(path.join(__dirname,'prototipo-browser.js'),'utf8')});
 await context.setOffline(true);
 try{
 const result=await page.evaluate(async()=>{
 const v=globalThis.experimentalV3,p='credencial inicial ficticia',next='Nueva clave ficticia ñ 🔒',data={records:[{name:'Ficticio',revisions:[{reason:'Prueba'}],expeditions:[{id:'fixture'}]},{type:'administrativo'}],photos:['AAEC','AwQF'],institution:{name:'Prueba'},'security-history':[{event:'fixture'}]};
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b),denied=async fn=>{try{await fn();return false}catch{return true}};
 const first=await v.regenerateRecovery(await v.create(p,data),p),source=JSON.stringify(first.candidate);
 const updated=await v.resetPasswordWithRecovery(first.candidate,first.secret,next,next);
 return {newPassword:equal(await v.recover(updated,next),data),oldDenied:await denied(()=>v.recover(updated,p)),recovery:equal(await v.recoverWithSecret(updated,first.secret),data),oldCopy:equal(await v.recover(first.candidate,p),data),unchanged:JSON.stringify(first.candidate)===source&&equal(updated.blocks,first.candidate.blocks)&&equal(updated.recovery,first.candidate.recovery),newSalt:updated.envelope.salt!==first.candidate.envelope.salt,newIV:updated.envelope.iv!==first.candidate.envelope.iv,noPlain:![next,first.secret].some(x=>JSON.stringify(updated).includes(x)),productionUntouched:!vaultKey&&await storageGet()===null};
 });
 expect(result).toEqual({newPassword:true,oldDenied:true,recovery:true,oldCopy:true,unchanged:true,newSalt:true,newIV:true,noPlain:true,productionUntouched:true});
 }finally{await context.setOffline(false)}
});

test('V3 D01 restablecimiento rechaza credenciales, confirmaciones y bloques alterados',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 await page.addScriptTag({content:fs.readFileSync(path.join(__dirname,'prototipo-browser.js'),'utf8')});
 const result=await page.evaluate(async()=>{
 const v=globalThis.experimentalV3,p='credencial inicial ficticia',next='nueva contraseña ficticia',data={records:[{name:'Ficticio'}],photos:['AAEC'],institution:{name:'Prueba'},'security-history':[]};
 const first=await v.regenerateRecovery(await v.create(p,data),p),source=JSON.stringify(first.candidate),reset=(...args)=>v.resetPasswordWithRecovery(first.candidate,...args);
 const denied=async fn=>{try{await fn();return false}catch{return true}};
 const ct=Uint8Array.from(atob(first.candidate.blocks.photos.ct),c=>c.charCodeAt(0));ct[0]^=1;
 const damaged={...first.candidate,blocks:{...first.candidate.blocks,photos:{...first.candidate.blocks.photos,ct:v.b(ct)}}};
 const checks=await Promise.all([denied(()=>reset(v.b(v.rand(32)),next,next)),denied(()=>reset('malformado',next,next)),denied(()=>reset(first.secret,'a'.repeat(11),'a'.repeat(11))),denied(()=>reset(first.secret,'a'.repeat(129),'a'.repeat(129))),denied(()=>reset(first.secret,next,'otra contraseña')),denied(()=>reset(first.secret,p,p)),denied(()=>v.resetPasswordWithRecovery(damaged,first.secret,next,next)),denied(()=>v.resetPasswordWithRecovery({...first.candidate,recovery:undefined},first.secret,next,next))]);
 return {checks,unchanged:JSON.stringify(first.candidate)===source,oldAccess:JSON.stringify(await v.recover(first.candidate,p))===JSON.stringify(data),productionUntouched:!vaultKey&&await storageGet()===null};
 });
 expect(result).toEqual({checks:Array(8).fill(true),unchanged:true,oldAccess:true,productionUntouched:true});
});

test('V3 D01 desactivación offline exige contraseña y conserva copia anterior',async({page,context})=>{
 await page.goto('http://127.0.0.1:8765/');
 await page.addScriptTag({content:fs.readFileSync(path.join(__dirname,'prototipo-browser.js'),'utf8')});
 await context.setOffline(true);
 try{
 const result=await page.evaluate(async()=>{
 const v=globalThis.experimentalV3,p='credencial inicial ficticia',next='otra clave ficticia',data={records:[{name:'Ficticio'}],photos:['AAEC'],institution:{name:'Prueba'},'security-history':[]};
 const first=await v.regenerateRecovery(await v.create(p,data),p),source=JSON.stringify(first.candidate),equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b),denied=async fn=>{try{await fn();return false}catch{return true}};
 const wrong=await denied(()=>v.disableRecovery(first.candidate,'incorrecta'));
 const disabled=await v.disableRecovery(first.candidate,p),renewed=await v.regenerateRecovery(disabled,p);
 return {wrong,absent:!Object.hasOwn(disabled,'recovery'),newAccess:equal(await v.recover(disabled,p),data),oldSecretDenied:await denied(()=>v.recoverWithSecret(disabled,first.secret)),resetDenied:await denied(()=>v.resetPasswordWithRecovery(disabled,first.secret,next,next)),oldCopy:equal(await v.recoverWithSecret(first.candidate,first.secret),data),unchanged:JSON.stringify(first.candidate)===source&&equal(disabled.blocks,first.candidate.blocks)&&equal(disabled.envelope,first.candidate.envelope),renewed:equal(await v.recoverWithSecret(renewed.candidate,renewed.secret),data)&&await denied(()=>v.recoverWithSecret(renewed.candidate,first.secret)),productionUntouched:!vaultKey&&await storageGet()===null};
 });
 expect(result).toEqual({wrong:true,absent:true,newAccess:true,oldSecretDenied:true,resetDenied:true,oldCopy:true,unchanged:true,renewed:true,productionUntouched:true});
 }finally{await context.setOffline(false)}
});

test('V3 D02 preparación de cambio valida credenciales independientes y conserva datos',async({page,context})=>{
 await page.goto('http://127.0.0.1:8765/');
 await page.addScriptTag({content:fs.readFileSync(path.join(__dirname,'prototipo-browser.js'),'utf8')});
 await context.setOffline(true);
 try{
 const result=await page.evaluate(async()=>{
 const v=globalThis.experimentalV3,p='credencial ficticia vigente',next='🔑'.repeat(12),long='ñ'.repeat(128),backup='respaldo ficticio separado',data={records:[{name:'Ficticio',revisions:[{reason:'Prueba'}],expeditions:[{id:'fixture'}]}],photos:['AAEC','AwQF'],institution:{name:'Prueba'},'security-history':[{event:'fixture'}]};
 const first=await v.regenerateRecovery(await v.create(p,data),p),source=JSON.stringify(first.candidate),equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b),denied=async fn=>{try{await fn();return false}catch{return true}};
 const prepare=(current,n,c,b,bc)=>v.preparePasswordChange(first.candidate,current,n,c,b,bc);
 const checks=await Promise.all([
 denied(()=>prepare('incorrecta',next,next,backup,backup)),
 denied(()=>prepare(p,p,p,backup,backup)),
 denied(()=>prepare(p,next,next,p,p)),
 denied(()=>prepare(p,next,next,next,next)),
 denied(()=>prepare(p,next,next,backup,backup+' ')),
 denied(()=>prepare(p,next,next+' ',backup,backup)),
 denied(()=>prepare(p,'a'.repeat(11),'a'.repeat(11),backup,backup)),
 denied(()=>prepare(p,'a'.repeat(129),'a'.repeat(129),backup,backup)),
 denied(()=>prepare(p,next,next,null,null)),
 denied(()=>prepare(p,null,null,backup,backup))
 ]);
 const short=await prepare(p,next,next,backup,backup),maximum=await prepare(p,long,long,backup,backup);
 const ct=Uint8Array.from(atob(first.candidate.blocks.institution.ct),c=>c.charCodeAt(0));ct[0]^=1;
 const damaged={...first.candidate,blocks:{...first.candidate.blocks,institution:{...first.candidate.blocks.institution,ct:v.b(ct)}}};
 return {checks,short:equal(await v.recover(short,next),data),maximum:equal(await v.recover(maximum,long),data),oldDenied:await denied(()=>v.recover(short,p)),backupDenied:await denied(()=>v.recover(short,backup)),damagedDenied:await denied(()=>v.preparePasswordChange(damaged,p,next,next,backup,backup)),unchanged:JSON.stringify(first.candidate)===source&&equal(short.blocks,first.candidate.blocks)&&equal(short.recovery,first.candidate.recovery),recovery:equal(await v.recoverWithSecret(short,first.secret),data),noPlain:![p,next,backup,first.secret].some(x=>JSON.stringify(short).includes(x)),productionUntouched:!vaultKey&&await storageGet()===null};
 });
 expect(result).toEqual({checks:Array(10).fill(true),short:true,maximum:true,oldDenied:true,backupDenied:true,damagedDenied:true,unchanged:true,recovery:true,noPlain:true,productionUntouched:true});
 }finally{await context.setOffline(false)}
});

const d03Scripts=['prototipo-browser.js','migracion-experimental-d03.js'].map(x=>fs.readFileSync(path.join(__dirname,x),'utf8'));
async function d03Load(page){for(const content of d03Scripts)await page.addScriptTag({content})}
async function d03Lock(page){
 const handler=d=>d.type()==='confirm'&&d.message().includes('Si bloqueas el archivo, se descartarán')?d.accept():d.dismiss();
 page.on('dialog',handler);
 try{await page.locator('#lockNow').click();await expect(page.locator('#gate')).toBeVisible();expect(await page.evaluate(()=>vaultKey===null&&!pendingLock)).toBe(true)}
 finally{page.off('dialog',handler)}
}
for(const format of ['json','pdoc'])test('V3 D03 importación '+format+' verificada, reapertura y reversión sin tocar V2',async({page,context})=>{
 const p='credencial ficticia vigente',backup='respaldo ficticio separado',next='nueva clave ficticia V3';
 await page.goto('http://127.0.0.1:8765/');
 expect(await page.evaluate(()=>typeof globalThis.experimentalMigrationD03)).toBe('undefined');
 await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 await d03Load(page);
 const input=await page.evaluate(async({format,backup})=>{
 const base=Object.fromEntries(recordKeys.map(k=>[k,'Ficticio '+k])),cfg={parish:'Institución ficticia D03',logo:'',letterhead:true};
 const sac={...base,id:'d03-sac',sacrament:'baptism'},admin={...base,id:'d03-admin',sacrament:'prebaptism'},at='2026-01-01T12:00:00.000Z';
 for(const r of [sac,admin]){const prior={...r};r.revisions=[{kind:r===sac?sacRevKinds[0]:adminRevKinds[0],reason:'Prueba',at,before:prior}];r.expeditions=[{id:r.id+'-issue',recordId:r.id,model:r.sacrament,version:1,date:'2026-01-01',at,status:'issued',data:prior,institution:cfg,format:'letter-v1',tree:['Documento ficticio']}]}
 await persistRows([sac,admin]);localStorage.setItem(configId,JSON.stringify(cfg));
 await photoWrite(sac.id,{items:[{id:'d03-p1',kind:photoKinds[0],data:'data:image/png;base64,AA=='},{id:'d03-p2',kind:photoKinds[1],data:'data:image/png;base64,AQ=='}],removed:[{reason:'Prueba'}]},null);
 const encrypted=format==='json'?await makeBackup(backup):await (await blockEncode(backup)).text();
 return {encrypted,data:{records:archiveRead(),photos:await photoExport(),institution:backupConfig(),'security-history':[]},raw:await storageGet(),keys:await storageKeys(),photo:await rcPhotoRevision(),cfg:localStorage.getItem(configId),name:'parrodoc-d03-'+crypto.randomUUID()};
 },{format,backup});
 await d03Lock(page);
 await context.setOffline(true);
 try{
 const migrated=await page.evaluate(async({input,format,backup,next})=>{
 const lab=await experimentalMigrationD03.openLab(input.name);
 try{const blob=new Blob([input.encrypted]),initial=await lab.seed(format,blob,backup),stage=await lab.prepare(backup,next,next);
 const cancelled=await lab.commit(stage,backup,next,true,true),preserved=JSON.stringify(await lab.read())===JSON.stringify(initial);
 const committed=await lab.commit(stage,backup,next,true),state=await lab.read();
 return {cancelled,preserved,committed,mode:state.mode,source:state.source.encrypted===input.encrypted,recovered:await experimentalV3.recover(state.candidate,next),noPlain:![backup,next,'Institución ficticia D03'].some(x=>JSON.stringify(state).includes(x)),unchanged:await storageGet()===input.raw&&JSON.stringify(await storageKeys())===JSON.stringify(input.keys)&&await rcPhotoRevision()===input.photo&&localStorage.getItem(configId)===input.cfg};
 }finally{lab.close()}
 },{input,format,backup,next});
 expect(migrated).toEqual({cancelled:false,preserved:true,committed:true,mode:'v3',source:true,recovered:input.data,noPlain:true,unchanged:true});
 // Reopen the same isolated DB without relying on the previous JS object.
 const restored=await page.evaluate(async({input,backup,next})=>{
 const lab=await experimentalMigrationD03.openLab(input.name);
 try{const state=await lab.read(),aborted=await lab.rollback(state.revision,backup,next,true,true),preserved=JSON.stringify(await lab.read())===JSON.stringify(state);
 const done=await lab.rollback(state.revision,backup,next,true),after=await lab.read();
 return {aborted,preserved,done,mode:after.mode,source:after.source.encrypted===input.encrypted,candidate:JSON.stringify(after.candidate)===JSON.stringify(state.candidate),stale:await lab.rollback(state.revision,backup,next,true),unchanged:await storageGet()===input.raw&&JSON.stringify(await storageKeys())===JSON.stringify(input.keys)&&localStorage.getItem(configId)===input.cfg};
 }finally{lab.close()}
 },{input,backup,next});
 expect(restored).toEqual({aborted:false,preserved:true,done:true,mode:'legacy-restored',source:true,candidate:true,stale:false,unchanged:true});
 }finally{await context.setOffline(false)}
});

test('V3 D03 rechaza importación alterada, credenciales y confirmación; CAS de dos pestañas',async({page,context})=>{
 const backup='respaldo ficticio separado',next='nueva clave ficticia V3',other='otra clave ficticia V3';
 await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(backup);await page.locator('#repeatSecret').fill(backup);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();await d03Load(page);
 const input=await page.evaluate(async backup=>({encrypted:await makeBackup(backup),name:'parrodoc-d03-'+crypto.randomUUID(),raw:await storageGet()}),backup);
 await d03Lock(page);
 const setup=await page.evaluate(async({input,backup,next,other})=>{
 const lab=await experimentalMigrationD03.openLab(input.name),denied=async fn=>{try{await fn();return false}catch{return true}};
 try{
 const obj=JSON.parse(input.encrypted),ct=Uint8Array.from(atob(obj.ciphertext),x=>x.charCodeAt(0));ct[0]^=1;obj.ciphertext=btoa(String.fromCharCode(...ct));
 const rejects=[await denied(()=>lab.seed('json',new Blob([JSON.stringify(obj)]),backup)),await denied(()=>lab.seed('json',new Blob([input.encrypted]),'incorrecta')),await denied(()=>lab.seed('pdoc',new Blob([input.encrypted]),backup))],empty=await lab.read()===null;
 await lab.seed('json',new Blob([input.encrypted]),backup);
 const a=await lab.prepare(backup,next,next),b=await lab.prepare(backup,other,other);
 rejects.push(await denied(()=>lab.prepare(backup,backup,backup)),await denied(()=>lab.prepare(backup,next,other)),await denied(()=>lab.commit(a,backup,next,false)),await denied(()=>lab.commit({...a,candidate:b.candidate},backup,next,true)));
 return {rejects,empty,a,b,legacy:(await lab.read()).mode==='legacy',production:await storageGet()===input.raw};
 }finally{lab.close()}
 },{input,backup,next,other});
 expect(setup.rejects).toEqual(Array(7).fill(true));expect(setup.empty&&setup.legacy&&setup.production).toBe(true);
 const second=await context.newPage();
 try{await second.goto('http://127.0.0.1:8765/');await d03Load(second);
 const run=(tab,stage,password)=>tab.evaluate(async({name,stage,password,backup})=>{const lab=await experimentalMigrationD03.openLab(name);try{return await lab.commit(stage,backup,password,true)}finally{lab.close()}},{name:input.name,stage,password,backup});
 const race=await Promise.all([run(page,setup.a,next),run(second,setup.b,other)]);
 expect(race.filter(Boolean)).toHaveLength(1);
 const result=await second.evaluate(async({name,backup,password,raw})=>{const lab=await experimentalMigrationD03.openLab(name);try{const state=await lab.read();return {mode:state.mode,data:await experimentalV3.recover(state.candidate,password),source:state.source.encrypted.length>0,production:await storageGet()===raw}}finally{lab.close()}},{name:input.name,backup,password:race[0]?next:other,raw:input.raw});
 expect(result).toEqual({mode:'v3',data:{records:[],photos:[],institution:null,'security-history':[]},source:true,production:true});
 }finally{await second.close()}
});

async function d04Fixture(page,withData=false){
 const backup='respaldo ficticio D04',password='credencial ficticia D04';
 await page.goto('http://127.0.0.1:8765/');
 expect(await page.evaluate(()=>typeof globalThis.experimentalCustodyD04)).toBe('undefined');
 await page.locator('#secret').fill(backup);await page.locator('#repeatSecret').fill(backup);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 await d03Load(page);await page.addScriptTag({content:fs.readFileSync(path.join(__dirname,'custodia-experimental-d04.js'),'utf8')});
 const name=await page.evaluate(async({backup,password,withData})=>{
 if(withData){
 const base=Object.fromEntries(recordKeys.map(k=>[k,'Ficticio '+k])),cfg={parish:'Institución ficticia D05',logo:'',letterhead:true},at='2026-01-01T12:00:00.000Z';
 const sac={...base,id:'d05-sac',sacrament:'baptism'},admin={...base,id:'d05-admin',sacrament:'prebaptism'};
 for(const row of [sac,admin]){const prior={...row};row.revisions=[{kind:row===sac?sacRevKinds[0]:adminRevKinds[0],reason:'Prueba',at,before:prior}];row.expeditions=[{id:row.id+'-issue',recordId:row.id,model:row.sacrament,version:1,date:'2026-01-01',at,status:'issued',data:prior,institution:cfg,format:'letter-v1',tree:['Documento ficticio']}]}
 await persistRows([sac,admin]);localStorage.setItem(configId,JSON.stringify(cfg));await photoWrite(sac.id,{items:[{id:'d05-photo',kind:photoKinds[0],data:'data:image/png;base64,AA=='}],removed:[{reason:'Prueba'}]},null);
 }
 const raw=await makeBackup(backup),name='parrodoc-d03-'+crypto.randomUUID(),lab=await experimentalMigrationD03.openLab(name);
 try{await lab.seed('json',new Blob([raw]),backup);const stage=await lab.prepare(backup,password,password);if(!await lab.commit(stage,backup,password,true))throw Error('fixture');return name}finally{lab.close()}
 },{backup,password,withData});
 await d03Lock(page);
 await page.evaluate(async name=>{window.d04Lab=await experimentalMigrationD03.openLab(name)},name);
 return {name,password};
}
async function d04Start(page,password){await page.evaluate(password=>{window.d04Result=experimentalCustodyD04.enroll(window.d04Lab,password).catch(()=>false)},password)}
test('V3 D04 alta opcional offline: custodia explícita, clave efímera y persistencia cifrada',async({page,context})=>{
 const {name,password}=await d04Fixture(page);
 const before=await page.evaluate(()=>d04Lab.read());
 expect(before.candidate.recovery).toBeUndefined();
 await context.setOffline(true);
 try{
 await d04Start(page,'incorrecta');expect(await page.evaluate(()=>d04Result)).toBe(false);
 await expect(page.locator('[data-d04="recovery"]')).toHaveCount(0);
 await d04Start(page,password);
 const dialog=page.locator('[data-d04="recovery"]'),secretNode=dialog.locator('[data-d04="secret"]'),confirm=dialog.getByRole('button',{name:'Confirmar custodia'});
 await expect(dialog).toBeVisible();await expect(confirm).toBeDisabled();
 const secret=await secretNode.textContent();expect(Buffer.from(secret,'base64')).toHaveLength(32);expect(Buffer.from(secret,'base64').toString('base64')).toBe(secret);
 expect(await page.evaluate(()=>d04Lab.read())).toEqual(before);
 expect(await page.evaluate(password=>experimentalCustodyD04.enroll(d04Lab,password),password)).toBe(false);
 await dialog.getByRole('checkbox').check();await confirm.click();
 expect(await page.evaluate(()=>d04Result)).toBe(true);await expect(dialog).toHaveCount(0);
 const result=await page.evaluate(async({secret,password,name})=>{
 const state=await d04Lab.read();d04Lab.close();const reopened=await experimentalMigrationD03.openLab(name);
 try{const again=await reopened.read(),data=await experimentalV3.recover(again.candidate,password),recovery=await experimentalV3.recoverWithSecret(again.candidate,secret);
 return {same:JSON.stringify(state)===JSON.stringify(again),data:JSON.stringify(data)===JSON.stringify(recovery),noPlain:!JSON.stringify(again).includes(secret)&&!JSON.stringify({...localStorage}).includes(secret)&&!JSON.stringify({...sessionStorage}).includes(secret)&&!document.body.textContent.includes(secret),envelope:!!again.candidate.recovery,repeat:await experimentalCustodyD04.enroll(reopened,password),blocks:again.candidate.blocks,source:again.source}
 }finally{reopened.close()}
 },{secret,password,name});
 expect(result).toEqual({same:true,data:true,noPlain:true,envelope:true,repeat:false,blocks:before.candidate.blocks,source:before.source});
 }finally{await context.setOffline(false)}
});
test('V3 D04 cancelar, ocultar página y caducar descartan la clave sin persistir',async({page})=>{
 const {password}=await d04Fixture(page);const before=await page.evaluate(()=>d04Lab.read());
 await page.clock.install();
 for(const reason of ['cancel','pagehide','expire']){
 await d04Start(page,password);const dialog=page.locator('[data-d04="recovery"]');
 await expect(dialog).toBeVisible();const secret=await dialog.locator('[data-d04="secret"]').textContent();
 if(reason==='cancel')await dialog.getByRole('button',{name:'Cancelar'}).click();
 if(reason==='pagehide')await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
 if(reason==='expire')await page.clock.fastForward(61000);
 expect(await page.evaluate(()=>d04Result),reason).toBe(false);await expect(dialog).toHaveCount(0);
 expect(await page.evaluate(()=>d04Lab.read()),reason).toEqual(before);
 expect(await page.evaluate(secret=>document.body.textContent.includes(secret),secret)).toBe(false);
 }
 await page.evaluate(()=>d04Lab.close());
});
test('V3 D04 CAS impide confirmar dos altas sobre la misma revisión',async({page})=>{
 const {name,password}=await d04Fixture(page);
 await d04Start(page,password);const dialog=page.locator('[data-d04="recovery"]');await expect(dialog).toBeVisible();
 const first=await dialog.locator('[data-d04="secret"]').textContent();
 const other=await page.evaluate(async({name,password})=>{
 const second=await experimentalMigrationD03.openLab(name);let secret='';
 try{const committed=await second.enrollRecovery(password,s=>{secret=s;return true},()=>true);return {committed,secret,state:await second.read()}}finally{second.close()}
 },{name,password});
 expect(other.committed).toBe(true);expect(other.secret).not.toBe(first);
 await dialog.getByRole('checkbox').check();await dialog.getByRole('button',{name:'Confirmar custodia'}).click();
 expect(await page.evaluate(()=>d04Result)).toBe(false);await expect(dialog).toHaveCount(0);
 expect(await page.evaluate(()=>d04Lab.read())).toEqual(other.state);
 const result=await page.evaluate(async({first,secret})=>{
 const state=await d04Lab.read();let rejected=false;try{await experimentalV3.recoverWithSecret(state.candidate,first)}catch{rejected=true}
 const valid=await experimentalV3.recoverWithSecret(state.candidate,secret);d04Lab.close();return {rejected,valid:!!valid}
 },{first,secret:other.secret});
 expect(result).toEqual({rejected:true,valid:true});
});

async function d05Start(page,method,args){
 await page.evaluate(({method,args})=>{window.d05Result=experimentalCustodyD04[method](window.d04Lab,...args).catch(()=>false)},{method,args});
}
async function d05Enroll(page,password){
 await d04Start(page,password);const dialog=page.locator('[data-d04="recovery"]');
 await expect(dialog).toBeVisible();const secret=await dialog.locator('[data-d04="secret"]').textContent();
 await dialog.getByRole('checkbox').check();await dialog.getByRole('button',{name:'Confirmar custodia'}).click();
 expect(await page.evaluate(()=>d04Result)).toBe(true);await expect(dialog).toHaveCount(0);return secret;
}
test('V3 D05 restablecimiento offline confirmado conserva datos y revoca contraseña anterior del candidato',async({page,context})=>{
 const {name,password}=await d04Fixture(page,true),next='contraseña nueva ficticia D05',secret=await d05Enroll(page,password);
 const before=await page.evaluate(async password=>{const state=await d04Lab.read();return {state,data:await experimentalV3.recover(state.candidate,password),raw:await storageGet(),keys:await storageKeys(),config:localStorage.getItem(configId)}},password);
 expect(before.data.records).toHaveLength(2);expect(before.data.photos).toHaveLength(1);
 await context.setOffline(true);
 try{
 for(const args of [['incorrecta',next,next],[secret,next,next+' '],[secret,'breve','breve'],[secret,password,password]]){
 await d05Start(page,'reset',args);expect(await page.evaluate(()=>d05Result)).toBe(false);await expect(page.locator('[data-d05="reset"]')).toHaveCount(0);
 expect(await page.evaluate(()=>d04Lab.read())).toEqual(before.state);
 }
 await d05Start(page,'reset',[secret,next,next]);const dialog=page.locator('[data-d05="reset"]');await expect(dialog).toBeVisible();
 expect(await dialog.textContent()).not.toContain(secret);expect(await dialog.textContent()).not.toContain(next);expect(await page.evaluate(()=>d04Lab.read())).toEqual(before.state);
 await dialog.getByRole('button',{name:'Cancelar'}).click();expect(await page.evaluate(()=>d05Result)).toBe(false);expect(await page.evaluate(()=>d04Lab.read())).toEqual(before.state);
 await d05Start(page,'reset',[secret,next,next]);await expect(dialog).toBeVisible();await dialog.getByRole('button',{name:'Confirmar operación'}).click();
 expect(await page.evaluate(()=>d05Result)).toBe(true);await expect(dialog).toHaveCount(0);
 const result=await page.evaluate(async({name,password,next,secret,before})=>{
 d04Lab.close();const lab=await experimentalMigrationD03.openLab(name);try{const state=await lab.read(),denied=async fn=>{try{await fn();return false}catch{return true}};
 return {data:await experimentalV3.recover(state.candidate,next),recovery:await experimentalV3.recoverWithSecret(state.candidate,secret),oldDenied:await denied(()=>experimentalV3.recover(state.candidate,password)),oldCopy:await experimentalV3.recover(before.state.candidate,password),blocks:state.candidate.blocks,source:state.source,changed:state.revision!==before.state.revision&&state.candidate.envelope.salt!==before.state.candidate.envelope.salt&&state.candidate.envelope.iv!==before.state.candidate.envelope.iv,noPlain:![password,next,secret].some(x=>JSON.stringify(state).includes(x)||document.body.textContent.includes(x)||JSON.stringify({...localStorage,...sessionStorage}).includes(x)),v2:await storageGet()===before.raw&&JSON.stringify(await storageKeys())===JSON.stringify(before.keys)&&localStorage.getItem(configId)===before.config};
 }finally{lab.close()}
 },{name,password,next,secret,before});
 expect(result).toEqual({data:before.data,recovery:before.data,oldDenied:true,oldCopy:before.data,blocks:before.state.candidate.blocks,source:before.state.source,changed:true,noPlain:true,v2:true});
 }finally{await context.setOffline(false)}
});
test('V3 D05 regeneración con custodia y desactivación offline conservan datos y copias anteriores',async({page,context})=>{
 const {password}=await d04Fixture(page,true),old=await d05Enroll(page,password);
 const before=await page.evaluate(async password=>{const state=await d04Lab.read();return {state,data:await experimentalV3.recover(state.candidate,password)}},password);
 await context.setOffline(true);
 try{
 for(const method of ['renew','disable']){
 await d05Start(page,method,['incorrecta']);expect(await page.evaluate(()=>d05Result)).toBe(false);expect(await page.evaluate(()=>d04Lab.read())).toEqual(before.state);
 }
 const custody=page.locator('[data-d04="recovery"]');
 await d05Start(page,'renew',[password]);await expect(custody).toBeVisible();await custody.getByRole('button',{name:'Cancelar'}).click();
 expect(await page.evaluate(()=>d05Result)).toBe(false);expect(await page.evaluate(()=>d04Lab.read())).toEqual(before.state);
 await d05Start(page,'renew',[password]);await expect(custody).toBeVisible();const secret=await custody.locator('[data-d04="secret"]').textContent();
 expect(secret).not.toBe(old);await expect(custody.getByRole('button',{name:'Confirmar custodia'})).toBeDisabled();
 await custody.getByRole('checkbox').check();await custody.getByRole('button',{name:'Confirmar custodia'}).click();expect(await page.evaluate(()=>d05Result)).toBe(true);
 const renewed=await page.evaluate(async({old,secret})=>{const state=await d04Lab.read();let denied=false;try{await experimentalV3.recoverWithSecret(state.candidate,old)}catch{denied=true}return {state,denied,data:await experimentalV3.recoverWithSecret(state.candidate,secret)}},{old,secret});
 expect(renewed.denied).toBe(true);expect(renewed.data).toEqual(before.data);
 const dialog=page.locator('[data-d05="disable"]');
 await d05Start(page,'disable',[password]);await expect(dialog).toBeVisible();await dialog.getByRole('button',{name:'Cancelar'}).click();expect(await page.evaluate(()=>d05Result)).toBe(false);expect(await page.evaluate(()=>d04Lab.read())).toEqual(renewed.state);
 await d05Start(page,'disable',[password]);await expect(dialog).toBeVisible();await dialog.getByRole('button',{name:'Confirmar operación'}).click();expect(await page.evaluate(()=>d05Result)).toBe(true);await expect(dialog).toHaveCount(0);
 const after=await page.evaluate(async({password,old,secret,before,renewed})=>{const state=await d04Lab.read(),denied=async fn=>{try{await fn();return false}catch{return true}};
 return {disabled:!Object.hasOwn(state.candidate,'recovery'),data:await experimentalV3.recover(state.candidate,password),oldDenied:await denied(()=>experimentalV3.recoverWithSecret(state.candidate,old)),newDenied:await denied(()=>experimentalV3.recoverWithSecret(state.candidate,secret)),oldCopy:await experimentalV3.recoverWithSecret(before.state.candidate,old),renewedCopy:await experimentalV3.recoverWithSecret(renewed.state.candidate,secret),blocks:state.candidate.blocks,source:state.source,noPlain:![old,secret,password].some(x=>JSON.stringify(state).includes(x)||document.body.textContent.includes(x))};
 },{password,old,secret,before,renewed});
 expect(after).toEqual({disabled:true,data:before.data,oldDenied:true,newDenied:true,oldCopy:before.data,renewedCopy:before.data,blocks:before.state.candidate.blocks,source:before.state.source,noPlain:true});
 await d05Start(page,'renew',[password]);expect(await page.evaluate(()=>d05Result)).toBe(false);
 await page.evaluate(()=>d04Lab.close());
 }finally{await context.setOffline(false)}
});
test('V3 D05 revocación de confirmación y revisión obsoleta impiden restablecimiento',async({page})=>{
 const {name,password}=await d04Fixture(page),secret=await d05Enroll(page,password),next='contraseña nueva ficticia D05';
 const before=await page.evaluate(()=>d04Lab.read()),dialog=page.locator('[data-d05="reset"]');
 await page.clock.install();
 for(const event of ['pagehide','expire']){
 await d05Start(page,'reset',[secret,next,next]);await expect(dialog).toBeVisible();
 if(event==='pagehide')await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));else await page.clock.fastForward(61000);
 expect(await page.evaluate(()=>d05Result)).toBe(false);await expect(dialog).toHaveCount(0);expect(await page.evaluate(()=>d04Lab.read())).toEqual(before);
 }
 await d05Start(page,'reset',[secret,next,next]);await expect(dialog).toBeVisible();
 const winner=await page.evaluate(async({name,password})=>{const lab=await experimentalMigrationD03.openLab(name);try{const ok=await lab.removeRecovery(password,()=>true,()=>true);return {ok,state:await lab.read()}}finally{lab.close()}},{name,password});
 expect(winner.ok).toBe(true);
 await dialog.getByRole('button',{name:'Confirmar operación'}).click();expect(await page.evaluate(()=>d05Result)).toBe(false);await expect(dialog).toHaveCount(0);expect(await page.evaluate(()=>d04Lab.read())).toEqual(winner.state);
 expect(await page.evaluate(async password=>{const state=await d04Lab.read();try{await experimentalV3.recover(state.candidate,password);return true}catch{return false}finally{d04Lab.close()}},password)).toBe(true);
});

test('V3 D06 autorización de uso único: vínculo exacto, caducidad, revocación y aislamiento',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');await d03Load(page);
 await page.clock.install();
 const first=await page.evaluate(()=>{
 const a=experimentalMigrationD03.createAuthorizationScope(),b=experimentalMigrationD03.createAuthorizationScope(),state={revision:'fixture'},candidate={envelope:'fixture'};
 window.d06Scope={a,state,candidate};
 const token=()=>a.issue('renew',state,candidate);
 const one=token(),wrong=token(),otherState=token(),otherCandidate=token(),foreign=token(),revoked=token(),discarded=token();
 const results={first:a.consume(one,'renew',state,candidate),replay:a.consume(one,'renew',state,candidate),forged:a.consume({},'renew',state,candidate),wrongAction:a.consume(wrong,'disable',state,candidate),afterWrong:a.consume(wrong,'renew',state,candidate),wrongState:a.consume(otherState,'renew',{...state},candidate),wrongCandidate:a.consume(otherCandidate,'renew',state,{...candidate}),foreign:b.consume(foreign,'renew',state,candidate)};
 a.discard(discarded);results.discarded=a.consume(discarded,'renew',state,candidate);
 a.revoke();results.revoked=a.consume(revoked,'renew',state,candidate);
 window.d06Scope.expiring=token();return results;
 });
 expect(first).toEqual({first:true,replay:false,forged:false,wrongAction:false,afterWrong:false,wrongState:false,wrongCandidate:false,foreign:false,discarded:false,revoked:false});
 await page.clock.fastForward(60001);
 expect(await page.evaluate(()=>{const {a,state,candidate,expiring}=d06Scope;return a.consume(expiring,'renew',state,candidate)})).toBe(false);
});
test('V3 D06 revocación explícita después de autenticar impide las cuatro escrituras offline',async({page,context})=>{
 const {password}=await d04Fixture(page,true),next='otra contraseña ficticia D06';
 await context.setOffline(true);
 try{
 const run=async(method,args)=>{
 const before=await page.evaluate(()=>d04Lab.read());
 await page.evaluate(({method,args})=>{
 window.d06Ready=false;window.d06Release=null;
 const confirm=()=>new Promise(resolve=>{window.d06Release=resolve;window.d06Ready=true});
 window.d06Pending=d04Lab[method](...args,confirm,()=>true);
 },{method,args});
 await expect.poll(()=>page.evaluate(()=>d06Ready)).toBe(true);
 expect(await page.evaluate(()=>d04Lab.read())).toEqual(before);
 await page.evaluate(()=>{d04Lab.revoke();d06Release(true)});
 expect(await page.evaluate(()=>d06Pending)).toBe(false);
 expect(await page.evaluate(()=>d04Lab.read())).toEqual(before);
 };
 await run('enrollRecovery',[password]);
 const secret=await d05Enroll(page,password);
 await run('renewRecovery',[password]);await run('resetWithRecovery',[secret,next,next]);await run('removeRecovery',[password]);
 expect(await page.evaluate(async({password,secret})=>{const state=await d04Lab.read();return JSON.stringify(await experimentalV3.recover(state.candidate,password))===JSON.stringify(await experimentalV3.recoverWithSecret(state.candidate,secret))},{password,secret})).toBe(true);
 }finally{await page.evaluate(()=>d04Lab.close());await context.setOffline(false)}
});
test('V3 D06 autorización interna caducada impide escritura aunque confirmación externa sea afirmativa',async({page,context})=>{
 const {password}=await d04Fixture(page),secret=await d05Enroll(page,password),next='otra contraseña ficticia D06';
 const before=await page.evaluate(()=>d04Lab.read());await context.setOffline(true);
 try{
 await page.clock.install();
 await page.evaluate(({secret,next})=>{
 window.d06Ready=false;window.d06Pending=d04Lab.resetWithRecovery(secret,next,next,()=>new Promise(resolve=>{window.d06Release=resolve;window.d06Ready=true}),()=>true);
 },{secret,next});
 await expect.poll(()=>page.evaluate(()=>d06Ready)).toBe(true);
 await page.clock.fastForward(60001);
 await page.evaluate(()=>d06Release(true));
 expect(await page.evaluate(()=>d06Pending)).toBe(false);expect(await page.evaluate(()=>d04Lab.read())).toEqual(before);
 }finally{await page.evaluate(()=>d04Lab.close());await context.setOffline(false)}
});
test('V3 D06 dos pestañas offline: restablecimiento y desactivación incompatibles tienen un solo ganador',async({page,context})=>{
 const {name,password}=await d04Fixture(page,true),secret=await d05Enroll(page,password),next='otra contraseña ficticia D06';
 const before=await page.evaluate(async password=>{const state=await d04Lab.read();return {state,data:await experimentalV3.recover(state.candidate,password),raw:await storageGet()}},password);
 const second=await context.newPage();
 try{
 await second.goto('http://127.0.0.1:8765/');await d03Load(second);
 await second.evaluate(async name=>{window.d04Lab=await experimentalMigrationD03.openLab(name)},name);
 await context.setOffline(true);
 const arm=(tab,method,args)=>tab.evaluate(({method,args})=>{
 window.d06Ready=false;window.d06Pending=d04Lab[method](...args,()=>new Promise(resolve=>{window.d06Release=resolve;window.d06Ready=true}),()=>true);
 },{method,args});
 await Promise.all([arm(page,'resetWithRecovery',[secret,next,next]),arm(second,'removeRecovery',[password])]);
 await expect.poll(()=>page.evaluate(()=>d06Ready)).toBe(true);await expect.poll(()=>second.evaluate(()=>d06Ready)).toBe(true);
 await Promise.all([page.evaluate(()=>d06Release(true)),second.evaluate(()=>d06Release(true))]);
 const results=await Promise.all([page.evaluate(()=>d06Pending),second.evaluate(()=>d06Pending)]);
 expect(results.filter(Boolean)).toHaveLength(1);
 const result=await second.evaluate(async({password,next,secret,before,resetWon})=>{
 const state=await d04Lab.read(),denied=async fn=>{try{await fn();return false}catch{return true}};
 return {data:await experimentalV3.recover(state.candidate,resetWon?next:password),otherDenied:await denied(()=>experimentalV3.recover(state.candidate,resetWon?password:next)),hasRecovery:!!state.candidate.recovery,secretWorks:!await denied(()=>experimentalV3.recoverWithSecret(state.candidate,secret)),blocks:state.candidate.blocks,source:state.source,v2:await storageGet()===before.raw};
 },{password,next,secret,before,resetWon:results[0]});
 expect(result).toEqual({data:before.data,otherDenied:true,hasRecovery:results[0],secretWorks:results[0],blocks:before.state.candidate.blocks,source:before.state.source,v2:true});
 }finally{await context.setOffline(false);await second.evaluate(()=>window.d04Lab?.close());await second.close();await page.evaluate(()=>d04Lab.close())}
});

const d07Url='http://127.0.0.1:8765/auditoria/m2/laboratorio-d07.html';
const d07Master='maestra ficticia D07',d07Backup='respaldo ficticio D07';
async function d07Create(page){
 await page.goto(d07Url);await expect(page.locator('#initial')).toBeVisible();
 await page.locator('#createPass').fill(d07Master);await page.locator('#createRepeat').fill(d07Master);await page.locator('#create button').click();
 await expect(page.locator('#status')).toContainText('Archivo ficticio creado');
 await d07Login(page,d07Master);
}
async function d07Login(page,password){
 await page.locator('#loginPass').fill(password);await page.locator('#login button').click();await expect(page.locator('#status')).toContainText('Acceso autorizado');
 await expect(page.locator('#summary')).toContainText('2 registros; 1 fotografía');
}
async function d07Prepare(page,action,credential,next='',backup=d07Backup){
 await page.locator('#action').selectOption(action);await page.locator('#credential').fill(credential);
 if(next){await page.locator('#next').fill(next);await page.locator('#nextRepeat').fill(next)}
 await page.locator('#backupPass').fill(backup);await page.locator('#backupRepeat').fill(backup);
 await page.locator('#operation button').click();
}
async function d07File(page){
 await expect(page.locator('#backupStage')).toBeVisible();
 const pending=page.waitForEvent('download');await page.locator('#download').click();const download=await pending;
 const raw=fs.readFileSync(await download.path());return raw;
}
async function d07Select(page,raw){
 await page.locator('#verifyFile').setInputFiles({name:'D07-ficticio.json',mimeType:'application/json',buffer:raw});await page.locator('#verify').click();
}
test('V3 D07 interfaz offline: respaldo releído, alta, recuperación y restauración ficticia',async({page,context})=>{
 await d07Create(page);const next='nueva maestra ficticia D07';
 await context.setOffline(true);
 let saved;
 try{
 await d07Prepare(page,'enroll',d07Master);saved=await d07File(page);await d07Select(page,saved);
 const custody=page.locator('[data-d04="recovery"]');await expect(custody).toBeVisible();
 const secret=await custody.locator('[data-d04="secret"]').textContent();
 expect(saved.toString()).not.toContain(d07Master);expect(saved.toString()).not.toContain(d07Backup);expect(saved.toString()).not.toContain('Persona ficticia D07');
 await custody.getByRole('checkbox').check();await custody.getByRole('button',{name:'Confirmar custodia'}).click();await expect(page.locator('#status')).toContainText('Operación confirmada');
 await d07Prepare(page,'reset',secret,next);const second=await d07File(page);await d07Select(page,second);
 const reset=page.locator('[data-d05="reset"]');await expect(reset).toBeVisible();await reset.getByRole('button',{name:'Confirmar operación'}).click();
 await expect(page.locator('#status')).toContainText('Operación confirmada');
 await page.locator('#loginPass').fill(d07Master);await page.locator('#login button').click();await expect(page.locator('#status')).toContainText('Acceso rechazado');
 await d07Login(page,next);
 expect(await page.locator('input[type=password]').evaluateAll(els=>els.every(e=>e.value===''))).toBe(true);
 }finally{await context.setOffline(false)}
 await page.goto(d07Url+'?restore=1');await expect(page.locator('#initial')).toBeVisible();
 const restored='restaurada ficticia D07';await page.locator('#createPass').fill(restored);await page.locator('#createRepeat').fill(restored);await page.locator('#restorePass').fill(d07Backup);
 await page.locator('#restoreFile').setInputFiles({name:'D07-ficticio.json',mimeType:'application/json',buffer:saved});await page.locator('#create button').click();
 await expect(page.locator('#status')).toContainText('Restauración ficticia verificada');await d07Login(page,restored);
 expect(await page.evaluate(async()=>{const lab=await experimentalMigrationD03.openLab('parrodoc-d07-00000000-0000-4000-8000-000000000002');try{return !(await lab.read()).candidate.recovery}finally{lab.close()}})).toBe(true);
});
test('V3 D07 rechazo de respaldo alterado, cancelación y contraseña independiente; cambio válido',async({page})=>{
 await d07Create(page);const next='nueva maestra ficticia D07';
 await d07Prepare(page,'change',d07Master,next,d07Master);await expect(page.locator('#status')).toContainText('Operación rechazada');await d07Login(page,d07Master);
 await d07Prepare(page,'change',d07Master,next);const raw=await d07File(page);
 await d07Select(page,Buffer.concat([raw,Buffer.from(' ')]));await expect(page.locator('#status')).toContainText('Operación no completada');await d07Login(page,d07Master);
 await d07Prepare(page,'change',d07Master,next);await expect(page.locator('#backupStage')).toBeVisible();await page.locator('#cancelBackup').click();
 await expect(page.locator('#status')).toContainText('Operación no completada');await d07Login(page,d07Master);
 await d07Prepare(page,'change',d07Master,next);const valid=await d07File(page);
 const handler=d=>d.type()==='confirm'&&d.message().includes('Confirmas el cambio')?d.accept():d.dismiss();page.on('dialog',handler);
 try{await d07Select(page,valid);await expect(page.locator('#status')).toContainText('Operación confirmada')}finally{page.off('dialog',handler)}
 await d07Login(page,next);
});
test('V3 D07 respaldo de una revisión anterior no autoriza mutación y no admite importación V2',async({page})=>{
 await d07Create(page);
 const result=await page.evaluate(async({p,backup})=>{
 const name='parrodoc-d07-00000000-0000-4000-8000-000000000001',lab=await experimentalMigrationD03.openLab(name),other=await experimentalMigrationD03.openLab(name);
 try{
 const before=await lab.read(),denied=async fn=>{try{await fn();return false}catch{return true}};
 const noLegacy=await denied(()=>lab.seed('json',new Blob(['{}']),p));
 const noReal=await denied(()=>lab.seedD07(p,p,{records:[{person:'No es fixture'}]},()=>true));
 let winner=false;
 const done=await experimentalBackupD07.execute(lab,'change',{credential:p,next:'nueva clave ficticia D07',confirmation:'nueva clave ficticia D07',backup,backupConfirmation:backup},async blob=>{
 winner=await other.enrollRecovery(p,()=>true,()=>true,before.revision);return blob
 },()=>true,()=>true);
 const state=await lab.read();
 return {noLegacy,noReal,winner,done,changed:state.revision!==before.revision,recovery:!!state.candidate.recovery,password:JSON.stringify(await experimentalV3.recover(state.candidate,p))===JSON.stringify(experimentalMigrationD03.fixtureD07()),source:state.source};
 }finally{lab.close();other.close()}
 },{p:d07Master,backup:d07Backup});
 expect(result).toEqual({noLegacy:true,noReal:true,winner:true,done:false,changed:true,recovery:true,password:true,source:{format:'fixture-d07'}});
});


// E05.1: new loopback origin, no V2 page, SW, or real import. Server serves allowlisted resources only.
test.describe('E05 núcleo de persistencia independiente',()=>{
 const http=require('node:http');
 let server,url;
 test.beforeAll(async()=>{
  const resources={'/e05/':['text/html; charset=utf-8',fs.readFileSync(path.join(__dirname,'laboratorio-e05.html'))],'/e05/nucleo-e05.js':['text/javascript; charset=utf-8',fs.readFileSync(path.join(__dirname,'nucleo-e05.js'))],'/e05/interfaz-e05.js':['text/javascript; charset=utf-8',fs.readFileSync(path.join(__dirname,'interfaz-e05.js'))],'/e05/laboratorio-e05.css':['text/css; charset=utf-8',fs.readFileSync(path.join(__dirname,'laboratorio-e05.css'))]};
  server=http.createServer((req,res)=>{
   if(req.method!=='GET'||!Object.hasOwn(resources,req.url)){res.writeHead(404);res.end();return}
   const [type,body]=resources[req.url];res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"});res.end(body);
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
  url='http://127.0.0.1:'+server.address().port+'/e05/';
 });
 test.afterAll(async()=>{if(server)await new Promise(resolve=>server.close(resolve))});
 const start=async(page,name)=>{
  await page.goto(url);
  await page.evaluate(async name=>{globalThis.lab=await E05Lab.openLab(name)},name);
 };
 const name=()=> 'parrodoc-e05-'+require('node:crypto').randomUUID();
 const p='Frase ficticia E05 para pruebas 123';
 const access=async page=>page.evaluate(p=>lab.unlock(p),p);
 test('E05.1 cifra institución, logo, registros, historial y residuos; reapertura y bloqueo',async({page,context})=>{
  const n=name();await start(page,n);
  const inventory=await page.evaluate(async({p,n})=>{
   const made=await lab.initialize(p,p),before=await lab.status(),locked=await lab.view();
   const db=await new Promise((res,rej)=>{const q=indexedDB.open(n);q.onsuccess=()=>res(q.result);q.onerror=rej});
   const raw=await new Promise((res,rej)=>{const q=db.transaction('snapshot').objectStore('snapshot').get('active');q.onsuccess=()=>res(q.result);q.onerror=rej});db.close();
   const markers=['PERSONA_FICTICIA_E05','TRANSCRIPCION_FICTICIA_E05','CORRECCION_FICTICIA_E05','EXPEDICION_FICTICIA_E05','REIMPRESION_FICTICIA_E05','INSTITUCION_FICTICIA_E05_A','CONTACTO_FICTICIO_E05','RESIDUO_HISTORICO_FICTICIO_E05',E05Crypto.fixture().institution.logo,p];
   const serialized=JSON.stringify({raw,local:{...localStorage},session:{...sessionStorage},cache:await caches.keys(),body:document.body.textContent});
   return {made,before,locked,clear:markers.some(x=>serialized.includes(x)),objects:JSON.parse(raw).objects.length,storage:[localStorage.length,sessionStorage.length,(await caches.keys()).length]};
  },{p,n});
  expect(inventory).toEqual({made:true,before:{exists:true,locked:true},locked:null,clear:false,objects:6,storage:[0,0,0]});
  expect(await access(page)).toBe(true);
  expect(await page.evaluate(async()=>JSON.stringify(await lab.view())===JSON.stringify(E05Crypto.fixture()))).toBe(true);
  await page.evaluate(()=>lab.close());await page.close();
  const second=await context.newPage();await start(second,n);
  expect(await second.evaluate(()=>lab.view())).toBeNull();expect(await access(second)).toBe(true);
  expect(await second.evaluate(async()=>JSON.stringify(await lab.view())===JSON.stringify(E05Crypto.fixture()))).toBe(true);
  await second.evaluate(()=>lab.close());
 });
 test('E05.2 rechazo bitflip, intercambio, omisión, bloque antiguo válido, cabecera y envoltura',async({page})=>{
  await page.goto(url);
  const result=await page.evaluate(async p=>{
   const raw=await E05Crypto.seed(p,p),next=await E05Crypto.prepare(raw,p,1),original=JSON.parse(raw),current=JSON.parse(next);
   const samples=[];
   const mutate=fn=>{const x=structuredClone(current);fn(x);samples.push(JSON.stringify(x))};
   const flip=ct=>(ct[0]==='A'?'B':'A')+ct.slice(1);
   mutate(x=>x.objects[3].ct=flip(x.objects[3].ct));
   mutate(x=>[x.objects[0],x.objects[3]]=[x.objects[3],x.objects[0]]);
   mutate(x=>x.objects.pop());
   mutate(x=>x.objects[3]=original.objects[3]);
   mutate(x=>x.manifest=original.manifest);
   mutate(x=>x.revision=original.revision);
   mutate(x=>x.envelope.ct=flip(x.envelope.ct));
   mutate(x=>x.envelope.iterations=1);
   mutate(x=>x.objects[3].version=original.objects[3].version);
   mutate(x=>x.recovery={});
   const rejected=[];
   for(const candidate of samples){try{await E05Crypto.verify(candidate,p);rejected.push(false)}catch{rejected.push(true)}}
   let wrong=false;try{await E05Crypto.verify(next,p+'!')}catch{wrong=true}
   return {rejected,wrong,original:JSON.stringify(await E05Crypto.verify(raw,p))===JSON.stringify(E05Crypto.fixture()),next:JSON.stringify(await E05Crypto.verify(next,p))===JSON.stringify(E05Crypto.fixture(1))};
  },p);
  expect(result).toEqual({rejected:Array(10).fill(true),wrong:true,original:true,next:true});
 });
 test('E05.3 alteración persistida no se materializa al abrir bloqueado ni tras fallo de autenticación',async({page})=>{
  const n=name();await start(page,n);
  const result=await page.evaluate(async({p,n})=>{
   await lab.initialize(p,p);
   const db=await new Promise((res,rej)=>{const q=indexedDB.open(n);q.onsuccess=()=>res(q.result);q.onerror=rej});
   const read=()=>new Promise((res,rej)=>{const q=db.transaction('snapshot').objectStore('snapshot').get('active');q.onsuccess=()=>res(q.result);q.onerror=rej});
   const original=await read(),candidate=JSON.parse(original);candidate.manifest.ct=(candidate.manifest.ct[0]==='A'?'B':'A')+candidate.manifest.ct.slice(1);const altered=JSON.stringify(candidate);
   await new Promise((res,rej)=>{const tx=db.transaction('snapshot','readwrite');tx.objectStore('snapshot').put(altered,'active');tx.oncomplete=res;tx.onabort=rej});
   lab.close();globalThis.lab=await E05Lab.openLab(n);
   const status=await lab.status(),locked=await lab.view();let rejected=false;try{await lab.unlock(p)}catch{rejected=true}
   const unchanged=await read()===altered;db.close();lab.close();
   return {status,locked,rejected,unchanged,local:localStorage.length,clear:document.body.textContent.includes('INSTITUCION_FICTICIA')};
  },{p,n});
  expect(result).toEqual({status:{exists:true,locked:true},locked:null,rejected:true,unchanged:true,local:0,clear:false});
 });
 test('E05.4 cancelación, revocación, token de un uso, aborto transaccional y cambio verificado',async({page})=>{
  const n=name();await start(page,n);
  const result=await page.evaluate(async p=>{
   const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
   await lab.initialize(p,p);await lab.unlock(p);
   const token=await lab.prepareInstitution(p,1),cancel=await lab.commit(token,false),reuse=await lab.commit(token,true);
   const revoked=await lab.prepareInstitution(p,1);lab.lock();const afterLock=await lab.commit(revoked,true);await lab.unlock(p);
   const aborted=await lab.prepareInstitution(p,1),abort=await lab.commit(aborted,true,true),preserved=eq(await lab.view(),E05Crypto.fixture());
   const good=await lab.prepareInstitution(p,1),committed=await lab.commit(good,true),locked=await lab.view()===null;
   await lab.unlock(p);const verified=eq(await lab.view(),E05Crypto.fixture(1));lab.close();
   return {cancel,reuse,afterLock,abort,preserved,committed,locked,verified};
  },p);
  expect(result).toEqual({cancel:false,reuse:false,afterLock:false,abort:false,preserved:true,committed:true,locked:true,verified:true});
 });
 test('E05.5 CAS en dos conexiones y reapertura independiente sin Internet',async({page,context})=>{
  const n=name();await start(page,n);
  // Two independent IDB connections in one visible document: deterministic CAS, not full UI cross-tab proof.
  await context.setOffline(true);
  const result=await page.evaluate(async({p,n})=>{
   await lab.initialize(p,p);
   const other=await E05Lab.openLab(n);
   await Promise.all([lab.unlock(p),other.unlock(p)]);
   const [a,b]=await Promise.all([lab.prepareInstitution(p,1),other.prepareInstitution(p,1)]);
   const race=await Promise.all([lab.commit(a,true),other.commit(b,true)]);
   lab.close();other.close();
   const reopened=await E05Lab.openLab(n);await reopened.unlock(p);
   const preserved=JSON.stringify(await reopened.view())===JSON.stringify(E05Crypto.fixture(1));reopened.close();return {winners:race.filter(Boolean).length,preserved};
  },{p,n});
  expect(result).toEqual({winners:1,preserved:true});await context.setOffline(false);
 });

 test('E05.6 no sobrescribe valor nulo ni entrada desconocida de inventario',async({page})=>{
  const n=name();await start(page,n);
  const result=await page.evaluate(async({p,n})=>{
   const db=await new Promise((res,rej)=>{const q=indexedDB.open(n);q.onsuccess=()=>res(q.result);q.onerror=rej});
   const write=(k,v)=>new Promise((res,rej)=>{const tx=db.transaction('snapshot','readwrite');tx.objectStore('snapshot').put(v,k);tx.oncomplete=res;tx.onabort=rej});
   const inspect=k=>new Promise((res,rej)=>{const q=db.transaction('snapshot').objectStore('snapshot').get(k);q.onsuccess=()=>res(q.result);q.onerror=rej});
   await write('active',null);let invalid=false;try{await lab.initialize(p,p)}catch{invalid=true}
   const nullPreserved=await inspect('active')===null;
   await write('unknown-marker','FICTICIO_NO_APLICAR');let unknown=false;try{await lab.initialize(p,p)}catch{unknown=true}
   const unknownPreserved=await inspect('unknown-marker')==='FICTICIO_NO_APLICAR';
   db.close();lab.close();return {invalid,nullPreserved,unknown,unknownPreserved};
  },{p,n});
  expect(result).toEqual({invalid:true,nullPreserved:true,unknown:true,unknownPreserved:true});
 });

 test('E05.7 alta con custodia explícita, respaldo independiente y rechazo de secreto como contraseña',async({page})=>{
  const n=name();await start(page,n);
  const result=await page.evaluate(async({p,n})=>{
   const backup='Respaldo ficticio independiente 789';
   const args={credential:p,next:'',confirmation:'',backup,backupConfirmation:backup};
   await lab.initialize(p,p);await lab.unlock(p);
   let copy=null;const select=async blob=>{copy=await blob.text();return new Blob([copy],{type:'application/json'})};
   const cancelled=await lab.prepareSensitive('enroll',args,select);
   const refused=await lab.commit(cancelled.token,true,false,false),reused=await lab.commit(cancelled.token,true,false,true);
   const grant=await lab.prepareSensitive('enroll',args,select);
   const copied=await E05Crypto.readBackup(copy,backup);
   let cross=false;try{await E05Crypto.readBackup(copy,p)}catch{cross=true}
   const committed=await lab.commit(grant.token,true,false,true),locked=await lab.view()===null;
   const db=await new Promise((res,rej)=>{const q=indexedDB.open(n);q.onsuccess=()=>res(q.result);q.onerror=rej});
   const raw=await new Promise((res,rej)=>{const q=db.transaction('snapshot').objectStore('snapshot').get('active');q.onsuccess=()=>res(q.result);q.onerror=rej});db.close();
   const recovered=JSON.stringify(await E05Crypto.verifyRecovery(raw,grant.secret))===JSON.stringify(E05Crypto.fixture());
   let wrong=false;try{await E05Crypto.verify(raw,grant.secret)}catch{wrong=true}
   const clear=[grant.secret,p,backup,'INSTITUCION_FICTICIA_E05_A','RESIDUO_HISTORICO_FICTICIO_E05'].some(v=>raw.includes(v)||copy.includes(v)||document.body.textContent.includes(v)||JSON.stringify({...localStorage,...sessionStorage}).includes(v));
   lab.close();return {refused,reused,committed,locked,recovered,wrong,cross,clear,backupData:JSON.stringify(copied.data)===JSON.stringify(E05Crypto.fixture())};
  },{p,n});
  expect(result).toEqual({refused:false,reused:false,committed:true,locked:true,recovered:true,wrong:true,cross:true,clear:false,backupData:true});
 });
 test('E05.8 renovación, restablecimiento, cambio y desactivación conservan los seis dominios',async({page,context})=>{
  const n=name();await start(page,n);await context.setOffline(true);
  const result=await page.evaluate(async({p,n})=>{
   const b='Respaldo ficticio independiente 789',next='Nueva contraseña ficticia E05 456',last='Tercera contraseña ficticia E05 321';
   const args=(credential,next='')=>({credential,next,confirmation:next,backup:b,backupConfirmation:b});
   const select=async blob=>new Blob([await blob.arrayBuffer()]);
   const read=async()=>{const db=await new Promise((res,rej)=>{const q=indexedDB.open(n);q.onsuccess=()=>res(q.result);q.onerror=rej});try{return await new Promise((res,rej)=>{const q=db.transaction('snapshot').objectStore('snapshot').get('active');q.onsuccess=()=>res(q.result);q.onerror=rej})}finally{db.close()}};
   const denied=async fn=>{try{await fn();return false}catch{return true}};
   await lab.initialize(p,p);await lab.unlock(p);
   const one=await lab.prepareSensitive('enroll',args(p),select);await lab.commit(one.token,true,false,true);
   const historical=await read();await lab.unlock(p);
   const two=await lab.prepareSensitive('renew',args(p),select);const renewed=await lab.commit(two.token,true,false,true);
   const current=await read(),oldRejected=await denied(()=>E05Crypto.verifyRecovery(current,one.secret));
   const oldSnapshotStillValid=JSON.stringify(await E05Crypto.verifyRecovery(historical,one.secret))===JSON.stringify(E05Crypto.fixture());
   const reset=await lab.prepareSensitive('reset',args(two.secret,next),select);const resetOk=await lab.commit(reset.token,true);
   const resetRaw=await read();const oldPasswordRejected=await denied(()=>E05Crypto.verify(resetRaw,p));
   const resetRecovery=JSON.stringify(await E05Crypto.verifyRecovery(resetRaw,two.secret))===JSON.stringify(E05Crypto.fixture());
   await lab.unlock(next);
   const change=await lab.prepareSensitive('change',args(next,last),select);const changed=await lab.commit(change.token,true);
   const changeRaw=await read();const previousRejected=await denied(()=>E05Crypto.verify(changeRaw,next));
   const currentRecovery=JSON.stringify(await E05Crypto.verifyRecovery(changeRaw,two.secret))===JSON.stringify(E05Crypto.fixture());
   await lab.unlock(last);
   const dis=await lab.prepareSensitive('disable',args(last),select),disabled=await lab.commit(dis.token,true);
   const final=await read(),disabledRejected=await denied(()=>E05Crypto.verifyRecovery(final,two.secret));
   const preserved=await lab.unlock(last)&&JSON.stringify(await lab.view())===JSON.stringify(E05Crypto.fixture());lab.close();
   return {renewed,oldRejected,oldSnapshotStillValid,resetOk,oldPasswordRejected,resetRecovery,changed,previousRejected,currentRecovery,disabled,disabledRejected,preserved};
  },{p,n});
  expect(Object.values(result)).toEqual(Array(12).fill(true));await context.setOffline(false);
 });
 test('E05.9 copia cancelada, alterada o credencial reutilizada no autoriza ninguna mutación',async({page})=>{
  const n=name();await start(page,n);
  const result=await page.evaluate(async p=>{
   const b='Respaldo ficticio independiente 789',args={credential:p,next:'',confirmation:'',backup:b,backupConfirmation:b};
   await lab.initialize(p,p);await lab.unlock(p);
   const no=async fn=>{try{await fn();return false}catch{return true}};
   const rejected=[];
   for(const select of [async()=>null,async blob=>new Blob([await blob.text(),' ']),async blob=>new Blob([(await blob.text()).slice(0,-1)])])rejected.push(await no(()=>lab.prepareSensitive('enroll',args,select)));
   rejected.push(await no(()=>lab.prepareSensitive('enroll',{...args,backup:p,backupConfirmation:p},async x=>x)));
   rejected.push(await no(()=>lab.prepareSensitive('enroll',{...args,backupConfirmation:'no coincide'},async x=>x)));
   const g=await lab.prepareSensitive('enroll',args,async x=>new Blob([await x.arrayBuffer()]));
   lab.lock();const afterLock=await lab.commit(g.token,true,false,true);
   await lab.unlock(p);const h=await lab.prepareSensitive('enroll',args,async x=>x);
   const abort=await lab.commit(h.token,true,true,true),preserved=JSON.stringify(await lab.view())===JSON.stringify(E05Crypto.fixture());
   const final=await lab.prepareSensitive('enroll',args,async x=>x),committed=await lab.commit(final.token,true,false,true);
   await lab.unlock(p);rejected.push(await no(()=>lab.prepareSensitive('renew',{...args,backup:final.secret,backupConfirmation:final.secret},async x=>x)));
   lab.close();return {rejected,afterLock,abort,preserved,committed};
  },p);
  expect(result).toEqual({rejected:Array(6).fill(true),afterLock:false,abort:false,preserved:true,committed:true});
 });
 test('E05.10 envoltura de recuperación ligada al manifiesto y respaldo no intercambiable',async({page})=>{
  const n=name();await start(page,n);
  const result=await page.evaluate(async({p,n})=>{
   const backup='Respaldo ficticio independiente 789',args={credential:p,next:'',confirmation:'',backup,backupConfirmation:backup};let copy;
   const select=async blob=>{copy=await blob.text();return new Blob([copy])};
   const read=async()=>{const db=await new Promise((res,rej)=>{const q=indexedDB.open(n);q.onsuccess=()=>res(q.result);q.onerror=rej});try{return await new Promise((res,rej)=>{const q=db.transaction('snapshot').objectStore('snapshot').get('active');q.onsuccess=()=>res(q.result);q.onerror=rej})}finally{db.close()}};
   await lab.initialize(p,p);await lab.unlock(p);const a=await lab.prepareSensitive('enroll',args,select);await lab.commit(a.token,true,false,true);const old=JSON.parse(await read());
   await lab.unlock(p);const b=await lab.prepareSensitive('renew',args,select);await lab.commit(b.token,true,false,true);const raw=await read(),now=JSON.parse(raw);
   const denied=async fn=>{try{await fn();return false}catch{return true}};
   const altered=[];
   for(const fn of [x=>delete x.recovery,x=>x.recovery=old.recovery,x=>x.recovery.ct=(x.recovery.ct[0]==='A'?'B':'A')+x.recovery.ct.slice(1)]){
    const x=structuredClone(now);fn(x);altered.push(await denied(()=>E05Crypto.verify(JSON.stringify(x),p)));
   }
   const wrongFormat=await denied(()=>E05Crypto.verify(copy,backup));
   const backupWrongFormat=await denied(()=>E05Crypto.readBackup(raw,p));
   const backupAltered=JSON.parse(copy);backupAltered.payload.ct=(backupAltered.payload.ct[0]==='A'?'B':'A')+backupAltered.payload.ct.slice(1);
   const backupRejected=await denied(()=>E05Crypto.readBackup(JSON.stringify(backupAltered),backup));
   const good=JSON.stringify(await E05Crypto.verifyRecovery(raw,b.secret))===JSON.stringify(E05Crypto.fixture());lab.close();
   return {altered,wrongFormat,backupWrongFormat,backupRejected,good};
  },{p,n});
  expect(result).toEqual({altered:[true,true,true],wrongFormat:true,backupWrongFormat:true,backupRejected:true,good:true});
 });
 test('E05.11 restablecimiento desde bloqueo: contraseña anterior o copia reutilizada y confirmación inválida',async({page})=>{
  const n=name();await start(page,n);
  const result=await page.evaluate(async p=>{
   const b='Respaldo ficticio independiente 789',args={credential:p,next:'',confirmation:'',backup:b,backupConfirmation:b};
   await lab.initialize(p,p);await lab.unlock(p);const g=await lab.prepareSensitive('enroll',args,async b=>b);await lab.commit(g.token,true,false,true);
   const next='Contraseña completamente nueva E05 456',reset={credential:g.secret,next,confirmation:next,backup:b,backupConfirmation:b};
   const no=async fn=>{try{await fn();return false}catch{return true}};
   const rejected=[];
   rejected.push(await no(()=>lab.prepareSensitive('reset',{...reset,next:p,confirmation:p},async x=>x)));
   rejected.push(await no(()=>lab.prepareSensitive('reset',{...reset,backup:p,backupConfirmation:p},async x=>x)));
   rejected.push(await no(()=>lab.prepareSensitive('reset',{...reset,confirmation:'diferente'},async x=>x)));
   rejected.push(await no(()=>lab.prepareSensitive('reset',{...reset,credential:btoa(String.fromCharCode(...new Uint8Array(32)))},async x=>x)));
   const unchanged=await lab.view()===null;
   // A failed recovery has an intentional local backoff. Wait until it expires before testing a valid credential.
   await new Promise(resolve=>setTimeout(resolve,650));
   const h=await lab.prepareSensitive('reset',reset,async x=>x),cancel=await lab.commit(h.token,false);
   const oldWorks=await lab.unlock(p);lab.close();return {rejected,unchanged,cancel,oldWorks};
  },p);
  expect(result).toEqual({rejected:[true,true,true,true],unchanged:true,cancel:false,oldWorks:true});
 });


 test('E05.12 restablecimientos concurrentes: una sola revisión ganadora',async({page})=>{
  const n=name();await start(page,n);
  const result=await page.evaluate(async({p,n})=>{
   const backup='Respaldo ficticio independiente 789',args={credential:p,next:'',confirmation:'',backup,backupConfirmation:backup};
   const read=async()=>{const db=await new Promise((res,rej)=>{const q=indexedDB.open(n);q.onsuccess=()=>res(q.result);q.onerror=rej});try{return await new Promise((res,rej)=>{const q=db.transaction('snapshot').objectStore('snapshot').get('active');q.onsuccess=()=>res(q.result);q.onerror=rej})}finally{db.close()}};
   await lab.initialize(p,p);await lab.unlock(p);const g=await lab.prepareSensitive('enroll',args,async x=>x);await lab.commit(g.token,true,false,true);
   const other=await E05Lab.openLab(n),a='Nueva credencial ficticia de A 123',b='Nueva credencial ficticia de B 456';
   const reset=next=>({credential:g.secret,next,confirmation:next,backup,backupConfirmation:backup});
   const [x,y]=await Promise.all([lab.prepareSensitive('reset',reset(a),async x=>x),other.prepareSensitive('reset',reset(b),async x=>x)]);
   const race=await Promise.all([lab.commit(x.token,true),other.commit(y.token,true)]);
   const raw=await read(),winner=race[0]?a:b,loser=race[0]?b:a;
   let rejected=false;try{await E05Crypto.verify(raw,loser)}catch{rejected=true}
   const preserved=JSON.stringify(await E05Crypto.verify(raw,winner))===JSON.stringify(E05Crypto.fixture());
   const recovery=JSON.stringify(await E05Crypto.verifyRecovery(raw,g.secret))===JSON.stringify(E05Crypto.fixture());other.close();lab.close();
   return {winners:race.filter(Boolean).length,rejected,preserved,recovery};
  },{p,n});
  expect(result).toEqual({winners:1,rejected:true,preserved:true,recovery:true});
 });


 // E05.3: UI uses real browser download events and reselects files saved in the test's disposable output directory.
 const uiStart=async(page,master=p)=>{
  await page.goto(url);await page.locator('#start').click();
  await expect(page.locator('#state')).toHaveText('Sin archivo ficticio');
  await page.locator('#create-pass').fill(master);await page.locator('#create-repeat').fill(master);await page.locator('#create-form button').click();
  await expect(page.locator('#state')).toHaveText('Bloqueado');
  await page.locator('#unlock-pass').fill(master);await page.locator('#unlock-form button').click();
  await expect(page.locator('#state')).toHaveText('Desbloqueado');
 };
 const uiUnlock=async(page,master)=>{
  await page.locator('#unlock-pass').fill(master);await page.locator('#unlock-form button').click();await expect(page.locator('#state')).toHaveText('Desbloqueado');
 };
 const bp='Respaldo ficticio E05 interfaz 789';
 const uiPrepare=async(page,action,credential,next='')=>{
  await page.locator('#action').selectOption(action);await page.locator('#credential').fill(credential);
  if(next){await page.locator('#next').fill(next);await page.locator('#repeat').fill(next)}
  await page.locator('#backup').fill(bp);await page.locator('#backup-repeat').fill(bp);await page.locator('#prepare').click();
  await expect(page.locator('#copy-step')).toBeVisible();await expect(page.locator('#copy-file')).toBeDisabled();await expect(page.locator('#confirm-step')).toBeHidden();
 };
 const uiDownload=async(page,testInfo,filename)=>{
  const downloading=page.waitForEvent('download');await page.locator('#download').click();const download=await downloading;
  expect(download.suggestedFilename()).toMatch(/^ParroDoc-E05-ficticio-.*\.json$/);
  const saved=testInfo.outputPath(filename);await download.saveAs(saved);expect(await download.failure()).toBeNull();return saved;
 };
 const uiSelect=async(page,path)=>{await page.locator('#copy-file').setInputFiles(path);await expect(page.locator('#confirm-step')).toBeVisible()};
 const uiConfirm=async(page,custody=false)=>{
  if(custody){await expect(page.locator('#confirm')).toBeDisabled();await page.locator('#custody-check').check()}
  await page.locator('#confirm').click();await expect(page.locator('#state')).toHaveText('Bloqueado');await expect(page.locator('#secret')).toHaveText('');
 };
 test('E05.13 interfaz: descarga real, reselección y custodia obligatoria del secreto',async({page},testInfo)=>{
  await uiStart(page);await uiPrepare(page,'enroll',p);
  const file=await uiDownload(page,testInfo,'alta.json');const encrypted=fs.readFileSync(file,'utf8');
  expect(encrypted).not.toContain(p);expect(encrypted).not.toContain(bp);expect(encrypted).not.toContain('INSTITUCION_FICTICIA_E05_A');
  expect(await page.evaluate(async({encrypted,bp})=>JSON.stringify((await E05Crypto.readBackup(encrypted,bp)).data)===JSON.stringify(E05Crypto.fixture()),{encrypted,bp})).toBe(true);
  await uiSelect(page,file);await expect(page.locator('#secret')).toHaveText(/^[A-Za-z0-9+/]{43}=$/);
  await uiConfirm(page,true);await expect(page.locator('#institution')).toHaveText('');
  await uiUnlock(page,p);await expect(page.locator('#recovery-state')).toHaveText('Activada');
  await page.reload();await page.locator('#start').click();await expect(page.locator('#state')).toHaveText('Bloqueado');
  await uiUnlock(page,p);await expect(page.locator('#recovery-state')).toHaveText('Activada');
 });
 test('E05.14 interfaz: recuperar acceso desde bloqueo, cambio, renovación y desactivación',async({page,context},testInfo)=>{
  test.setTimeout(60000);
  await uiStart(page);await context.setOffline(true);
  await uiPrepare(page,'enroll',p);await uiSelect(page,await uiDownload(page,testInfo,'alta.json'));
  const first=await page.locator('#secret').textContent();expect(first).toMatch(/^[A-Za-z0-9+/]{43}=$/);await uiConfirm(page,true);
  const next='Nueva maestra ficticia interfaz 456',last='Otra maestra ficticia interfaz 789';
  await uiPrepare(page,'reset',first,next);await uiSelect(page,await uiDownload(page,testInfo,'reset.json'));await uiConfirm(page);
  await uiUnlock(page,next);await expect(page.locator('#institution')).toHaveText('INSTITUCION_FICTICIA_E05_A');
  await uiPrepare(page,'change',next,last);await uiSelect(page,await uiDownload(page,testInfo,'change.json'));await uiConfirm(page);await uiUnlock(page,last);
  await uiPrepare(page,'renew',last);await uiSelect(page,await uiDownload(page,testInfo,'renew.json'));
  expect(await page.locator('#secret').textContent()).not.toBe(first);await uiConfirm(page,true);await uiUnlock(page,last);
  await uiPrepare(page,'disable',last);await uiSelect(page,await uiDownload(page,testInfo,'disable.json'));await uiConfirm(page);await uiUnlock(page,last);
  await expect(page.locator('#recovery-state')).toHaveText('Desactivada');await context.setOffline(false);
 });
 test('E05.15 interfaz: copia manipulada, cancelación de descarga y cancelación de custodia',async({page},testInfo)=>{
  await uiStart(page);await uiPrepare(page,'enroll',p);
  const file=await uiDownload(page,testInfo,'original.json'),bad=testInfo.outputPath('alterado.json');fs.writeFileSync(bad,fs.readFileSync(file,'utf8')+' ');
  await page.locator('#copy-file').setInputFiles(bad);await expect(page.locator('#message')).toContainText('Operación rechazada');await expect(page.locator('#recovery-state')).toHaveText('Desactivada');await expect(page.locator('#secret')).toHaveText('');
  await uiPrepare(page,'enroll',p);await page.locator('#cancel-copy').click();await expect(page.locator('#state')).toHaveText('Bloqueado');await uiUnlock(page,p);
  await uiPrepare(page,'enroll',p);await uiSelect(page,await uiDownload(page,testInfo,'cancelar-custodia.json'));
  await expect(page.locator('#secret')).not.toHaveText('');await page.locator('#cancel-confirm').click();
  await expect(page.locator('#secret')).toHaveText('');await expect(page.locator('#confirm-step')).toBeHidden();await expect(page.locator('#state')).toHaveText('Bloqueado');
  await uiUnlock(page,p);await expect(page.locator('#recovery-state')).toHaveText('Desactivada');
 });
 test('E05.16 interfaz: caducidad de custodia, inactividad y ocultación controlada',async({page},testInfo)=>{
  test.setTimeout(60000);
  await page.clock.install();await uiStart(page);
  await uiPrepare(page,'enroll',p);await uiSelect(page,await uiDownload(page,testInfo,'caducar.json'));
  await page.clock.fastForward(61000);await expect(page.locator('#secret')).toHaveText('');await expect(page.locator('#confirm-step')).toBeHidden();await expect(page.locator('#state')).toHaveText('Bloqueado');
  await uiUnlock(page,p);await expect(page.locator('#recovery-state')).toHaveText('Desactivada');
  await page.clock.fastForward(121000);await expect(page.locator('#state')).toHaveText('Bloqueado');await expect(page.locator('#institution')).toHaveText('');
  await uiUnlock(page,p);await uiPrepare(page,'enroll',p);await uiSelect(page,await uiDownload(page,testInfo,'ocultar.json'));
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))});
  await expect(page.locator('#secret')).toHaveText('');await expect(page.locator('#state')).toHaveText('Bloqueado');await expect(page.locator('#confirm-step')).toBeHidden();
  await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
  await uiUnlock(page,p);await expect(page.locator('#recovery-state')).toHaveText('Desactivada');
 });

});

const e06=require('./compatibilidad-e06.js');
const e06SourcePw='respaldo ficticio E06 separado',e06CapsulePw='capsula ficticia E06 independiente';
async function e06Generate(page,format,fixture=e06.fixture()){
 const p='clave maestra ficticia E06';
 await page.goto('http://127.0.0.1:8765/');
 await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 return page.evaluate(async({fixture,format,backup})=>{
  await persistRows(fixture.rows);localStorage.setItem(configId,JSON.stringify(fixture.config));
  for(const photo of fixture.photos)await photoWrite(photo.recordId,{items:photo.items,removed:photo.removed},null);
  let encrypted;
  if(format==='json')encrypted=await makeBackup(backup);
  else if(format==='pdoc')encrypted=await (await blockEncode(backup)).text();
  else {
   const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),k=await derive(backup,salt);
   const ct=await m2EncryptJSON({name:'AES-GCM',iv,additionalData:enc.encode(vaultId)},k,fixture.v1Rows);
   encrypted=JSON.stringify({version:1,salt:b64(salt),iv:b64(iv),ciphertext:b64(new Uint8Array(ct))});
   if(JSON.stringify(await unseal(encrypted,k))!==JSON.stringify(fixture.v1Rows))throw Error('V1 no reconocido');
  }
  return {encrypted,snapshot:{raw:await storageGet(),keys:await storageKeys(),photo:await rcPhotoRevision(),cfg:localStorage.getItem(configId)}};
 },{fixture,format,backup:e06SourcePw});
}
async function e06SourceUnchanged(page,snapshot){
 expect(await page.evaluate(async()=>({raw:await storageGet(),keys:await storageKeys(),photo:await rcPhotoRevision(),cfg:localStorage.getItem(configId)}))).toEqual(snapshot);
}
const e06Bytes=s=>Buffer.from(s,'utf8');
for(const format of ['json','pdoc'])test('E06.1 '+format+' V2 genuino: procedencia completa y origen intacto',async({page})=>{
 const input=await e06Generate(page,format),raw=e06Bytes(input.encrypted),f=e06.fixture();
 const read=await e06.decodeSource(format,raw,e06SourcePw);
 expect(read.logical).toEqual({created:expect.any(String),rows:f.rows,config:f.config,photos:f.photos,missing:['security-history','credentials']});
 const capsule=await e06.createCapsule(format,raw,e06SourcePw,e06CapsulePw,e06CapsulePw);
 expect(Buffer.from(capsule).toString()).not.toContain(f.config.parish);
 expect(Buffer.from(capsule).toString()).not.toContain(e06SourcePw);
 expect(Buffer.from(capsule).toString()).not.toContain(e06CapsulePw);
 const reopened=await e06.verifyCapsule(capsule,e06CapsulePw,e06SourcePw);
 expect(reopened.source).toEqual(read.source);expect(reopened.logical).toEqual(read.logical);
 expect(Buffer.from(reopened.source.bytes,'base64')).toEqual(raw);
 expect(reopened.source.sha256).toBe(require('node:crypto').createHash('sha256').update(raw).digest('hex'));
 expect(reopened.residues.map(r=>r.classification)).toEqual(['unknown','conflict']);
 expect(Buffer.from(reopened.residues[0].bytes,'base64')).toEqual(Buffer.from([0,1,255,254]));
 expect(reopened.logical.rows).toHaveLength(2);
 await e06SourceUnchanged(page,input.snapshot);
});
test('E06.2 contenedor V1: no inventar configuración, fotografías ni historiales',async({page})=>{
 const input=await e06Generate(page,'v1'),raw=e06Bytes(input.encrypted);
 const read=await e06.decodeSource('v1',raw,e06SourcePw);
 expect(read.logical.rows).toEqual(e06.fixture().v1Rows);
 expect(read.logical.missing).toEqual(['backup-created','config','photos','revisions','expeditions','security-history','credentials']);
 expect(Object.keys(read.logical)).toEqual(['rows','missing']);
 const capsule=await e06.createCapsule('v1',raw,e06SourcePw,e06CapsulePw,e06CapsulePw);
 const verified=await e06.verifyCapsule(capsule,e06CapsulePw,e06SourcePw);
 expect(verified.logical).toEqual(read.logical);expect(Buffer.from(verified.source.bytes,'base64')).toEqual(raw);
 await e06SourceUnchanged(page,input.snapshot);
});
test('E06.3 origen: contraseña errónea, bloques truncados, reordenados, repetidos y formato incorrecto',async({page})=>{
 const input=await e06Generate(page,'pdoc'),raw=e06Bytes(input.encrypted),lines=input.encrypted.trimEnd().split('\n');
 const rej=(format,data,p=e06SourcePw)=>expect(e06.decodeSource(format,data,p)).rejects.toThrow();
 await rej('pdoc',raw,'incorrecta ficticia E06');
 await rej('json',raw);
 await rej('pdoc',e06Bytes(lines.slice(0,-1).join('\n')+'\n'));
 await rej('pdoc',e06Bytes([lines[0],lines[2],lines[1],...lines.slice(3)].join('\n')+'\n'));
 await rej('pdoc',e06Bytes([lines[0],lines[1],lines[1],...lines.slice(3)].join('\n')+'\n'));
 await rej('pdoc',e06Bytes(input.encrypted+lines[1]+'\n'));
 await rej('pdoc',new Uint8Array(e06.LIMIT+1));
 const block=JSON.parse(lines[1]),ct=Buffer.from(block.ct,'base64');ct[0]^=1;block.ct=ct.toString('base64');
 await rej('pdoc',e06Bytes([lines[0],JSON.stringify(block),...lines.slice(2)].join('\n')+'\n'));
 await e06SourceUnchanged(page,input.snapshot);
});
test('E06.4 cápsula: autenticación independiente, alteración y rechazo de conjunto no autorizado',async({page})=>{
 const input=await e06Generate(page,'json'),raw=e06Bytes(input.encrypted);
 const capsule=await e06.createCapsule('json',raw,e06SourcePw,e06CapsulePw,e06CapsulePw);
 await expect(e06.openCapsule(capsule,e06SourcePw)).rejects.toThrow();
 await expect(e06.verifyCapsule(capsule,e06CapsulePw,'origen ficticio incorrecto')).rejects.toThrow();
 await expect(e06.createCapsule('json',raw,e06SourcePw,e06SourcePw,e06SourcePw)).rejects.toThrow();
 await expect(e06.createCapsule('json',raw,e06SourcePw,e06CapsulePw,'confirmación incorrecta')).rejects.toThrow();
 const o=JSON.parse(Buffer.from(capsule).toString()),ct=Buffer.from(o.ciphertext,'base64');ct[0]^=1;o.ciphertext=ct.toString('base64');
 await expect(e06.openCapsule(e06Bytes(JSON.stringify(o)),e06CapsulePw)).rejects.toThrow();
 const source=JSON.parse(input.encrypted),sct=Buffer.from(source.ciphertext,'base64');sct[0]^=1;source.ciphertext=sct.toString('base64');
 await expect(e06.decodeSource('json',e06Bytes(JSON.stringify(source)),e06SourcePw)).rejects.toThrow();
 await e06SourceUnchanged(page,input.snapshot);
 // Un respaldo auténtico y válidamente cifrado, pero con fixture distinto, no se admite.
 const different=await page.evaluate(async backup=>{const rows=archiveRead();rows[0].person='OTRO FICTICIO NO AUTORIZADO';await persistRows(rows);return makeBackup(backup)},e06SourcePw);
 await expect(e06.createCapsule('json',e06Bytes(different),e06SourcePw,e06CapsulePw,e06CapsulePw)).rejects.toThrow();
});

const e062=require('./transaccion-e06.js');
const e062Creds={source:e06SourcePw,capsule:e06CapsulePw,candidate:'candidato V3 ficticio E06 independiente'};
test('E06.5 JSON V2: commit, cierre/reapertura SQLite y reversión autenticada exacta',async({page})=>{
 const input=await e06Generate(page,'json'),raw=e06Bytes(input.encrypted),c=e062Creds,ref=e062.createLab(),lab=e062.openLab(ref);
 let migrated;
 try{
  expect(await lab.seed('json',raw,c,true)).toBe(true);
  const initial=await lab.view(c);expect(initial.o.mode).toBe('legacy');
  expect(initial.o.source).toBe(raw.toString('base64'));
  const before=lab.read(),token=await lab.prepare(c);expect(lab.read()).toBe(before);
  expect(await lab.commit(token,c,true)).toBe(true);expect(await lab.commit(token,c,true)).toBe(false);
  migrated=await lab.view(c);expect(migrated.o.mode).toBe('v3');expect(migrated.o.parent).toBe(initial.o.revision);
  expect(migrated.o.source).toBe(initial.o.source);expect(migrated.o.provenance).toBe(initial.o.provenance);
  expect(migrated.data).toEqual({records:e06.fixture().rows,photos:e06.fixture().photos,institution:e06.fixture().config,'security-history':null});
  for(const marker of [c.source,c.capsule,c.candidate,e06.fixture().config.parish])expect(lab.read()).not.toContain(marker);
 }finally{lab.close()}
 const again=e062.openLab(ref);
 try{
  const reopened=await again.view(c);expect(reopened).toEqual(migrated);
  expect(await again.rollback(reopened.o.revision,c,true)).toBe(true);
  const restored=await again.view(c);expect(restored.o.mode).toBe('legacy-restored');expect(restored.o.parent).toBe(reopened.o.revision);
  expect(restored.o.provenance).toBe(reopened.o.provenance);expect(restored.o.candidate).toEqual(reopened.o.candidate);
  expect(Buffer.from(restored.o.source,'base64')).toEqual(raw);expect(restored.provenance).toEqual(reopened.provenance);
  expect(await again.rollback(reopened.o.revision,c,true)).toBe(false);
 }finally{again.close()}
 const third=e062.openLab(ref);try{expect((await third.view(c)).o.mode).toBe('legacy-restored')}finally{third.close()}
 await e06SourceUnchanged(page,input.snapshot);
});
test('E06.6 PDOC V2: dos conexiones, cancelación, aborto SQLite y CAS sin sobrescritura',async({page})=>{
 const input=await e06Generate(page,'pdoc'),raw=e06Bytes(input.encrypted),c=e062Creds,ref=e062.createLab(),a=e062.openLab(ref),b=e062.openLab(ref);
 try{
  expect(await a.seed('pdoc',raw,c,false)).toBe(false);expect(a.read()).toBe(null);
  expect(await a.seed('pdoc',raw,c,true)).toBe(true);const before=a.read();expect(b.read()).toBe(before);
  const cancel=await a.prepare(c);expect(await a.commit(cancel,c,false)).toBe(false);expect(await a.commit(cancel,c,true)).toBe(false);expect(a.read()).toBe(before);
  const abort=await a.prepare(c);expect(await a.commit(abort,c,true,true)).toBe(false);expect(b.read()).toBe(before);
  const [first,second]=await Promise.all([a.prepare(c),b.prepare(c)]);expect(a.read()).toBe(before);
  const results=await Promise.all([a.commit(first,c,true),b.commit(second,c,true)]);
  expect(results.filter(Boolean)).toHaveLength(1);
  const current=a.read();expect(current).toBe(b.read());const active=await b.view(c);expect(active.o.mode).toBe('v3');
  expect(await a.rollback(active.o.revision,c,false)).toBe(false);
  expect(await a.rollback(active.o.revision,c,true,true)).toBe(false);expect(b.read()).toBe(current);
  expect(await b.rollback(active.o.revision,c,true)).toBe(true);expect(await a.rollback(active.o.revision,c,true)).toBe(false);
  expect(Buffer.from((await a.view(c)).o.source,'base64')).toEqual(raw);
 }finally{a.close();b.close()}
 await e06SourceUnchanged(page,input.snapshot);
});
test('E06.7 V1: ausencias explícitas, rechazo de credenciales y metadatos manipulados',async({page})=>{
 const input=await e06Generate(page,'v1'),raw=e06Bytes(input.encrypted),c=e062Creds,ref=e062.createLab(),lab=e062.openLab(ref);
 try{
  await expect(lab.seed('v1',raw,{...c,candidate:c.capsule},true)).rejects.toThrow();expect(lab.read()).toBe(null);
  expect(await lab.seed('v1',raw,c,true)).toBe(true);
  const token=await lab.prepare(c);expect(await lab.commit(token,c,true)).toBe(true);
  const original=lab.read(),active=await lab.view(c);
  expect(active.data).toEqual({records:e06.fixture().v1Rows,photos:null,institution:null,'security-history':null});
  expect(active.provenance.logical.missing).toEqual(['backup-created','config','photos','revisions','expeditions','security-history','credentials']);
  for(const field of ['source','capsule','candidate'])await expect(lab.view({...c,[field]:'credencial ficticia errónea '+field})).rejects.toThrow();
  const state=JSON.parse(original);state.mode='legacy-restored';await expect(e062.verifyRaw(JSON.stringify(state),c)).rejects.toThrow();
  const altered=JSON.parse(original);altered.source=Buffer.from('FICTICIO alterado').toString('base64');await expect(e062.verifyRaw(JSON.stringify(altered),c)).rejects.toThrow();
  expect(lab.read()).toBe(original);
  expect(await lab.rollback(active.o.revision,c,true)).toBe(true);expect(Buffer.from((await lab.view(c)).o.source,'base64')).toEqual(raw);
 }finally{lab.close()}
 await e06SourceUnchanged(page,input.snapshot);
});

const e063Digest=x=>require('node:crypto').createHash('sha256').update(x).digest('hex');
function e063Inventory(logical){
 const photoHashes=logical.photos.flatMap(r=>r.items.map(p=>[r.recordId,p.id,e063Digest(Buffer.from(p.data.split(',')[1],'base64'))]));
 return {records:logical.rows.length,photos:photoHashes.length,revisions:logical.rows.reduce((n,r)=>n+(r.revisions||[]).length,0),expeditions:logical.rows.reduce((n,r)=>n+(r.expeditions||[]).length,0),removed:logical.photos.reduce((n,r)=>n+r.removed.length,0),photoHashes};
}
for(const count of [50,100])for(const format of ['json','pdoc'])test('E06.8 capacidad '+count+' '+format+' V2: inventario, huellas y conservación',async({page})=>{
 test.setTimeout(120000);
 const fixture=e06.capacityFixture(count),start=performance.now(),input=await e06Generate(page,format,fixture),sourceMs=Math.round(performance.now()-start),raw=e06Bytes(input.encrypted);
 expect(raw.length).toBeLessThanOrEqual(e06.LIMIT);
 const begin=performance.now(),decoded=await e06.decodeSource(format,raw,e06SourcePw);
 expect(decoded.logical.rows).toEqual(fixture.rows);expect(decoded.logical.config).toEqual(fixture.config);expect(decoded.logical.photos).toEqual(fixture.photos);
 const inventory=e063Inventory(decoded.logical);expect(inventory.records).toBe(count);expect(inventory.photos).toBe(count);
 expect(inventory.revisions).toBe(count/5);expect(inventory.expeditions).toBe(count/5);expect(inventory.removed).toBe(count/5);
 expect(new Set(inventory.photoHashes.map(x=>x[2])).size).toBe(count);
 const capsule=await e06.createCapsule(format,raw,e06SourcePw,e06CapsulePw,e06CapsulePw),restored=await e06.verifyCapsule(capsule,e06CapsulePw,e06SourcePw);
 expect(restored.source.sha256).toBe(e063Digest(raw));expect(Buffer.from(restored.source.bytes,'base64')).toEqual(raw);
 expect(e063Inventory(restored.logical)).toEqual(inventory);expect(restored.logical).toEqual(decoded.logical);
 const verifyMs=Math.round(performance.now()-begin);
 let transactionMs=null,stateBytes=null;
 if(count===100){
  // At the larger workload, prove the actual temporary SQLite state remains
  // unchanged after an aborted UPDATE, then reopen a successful commit.
  const c=e062Creds,ref=e062.createLab(),lab=e062.openLab(ref),txstart=performance.now();
  let active;
  try{
   expect(await lab.seed(format,raw,c,true)).toBe(true);
   const pre=lab.read(),cancel=await lab.prepare(c);
   expect(await lab.commit(cancel,c,true,true)).toBe(false);expect(lab.read()).toBe(pre);
   const token=await lab.prepare(c);expect(await lab.commit(token,c,true)).toBe(true);
   stateBytes=Buffer.byteLength(lab.read());active=await lab.view(c);expect(active.o.mode).toBe('v3');
   expect(e063Inventory({rows:active.data.records,photos:active.data.photos})).toEqual(inventory);
   expect(active.data.institution).toEqual(fixture.config);
   expect(active.provenance.residues).toEqual(restored.residues);
  }finally{lab.close()}
  const fresh=e062.openLab(ref);
  try{
   expect(await fresh.view(c)).toEqual(active);
   expect(await fresh.rollback(active.o.revision,c,true)).toBe(true);
   const result=await fresh.view(c);expect(result.o.mode).toBe('legacy-restored');
   expect(result.o.source).toBe(raw.toString('base64'));expect(result.o.candidate).toEqual(active.o.candidate);
   expect(result.provenance).toEqual(active.provenance);
  }finally{fresh.close()}
  transactionMs=Math.round(performance.now()-txstart);
 }
 await e06SourceUnchanged(page,input.snapshot);
 console.log('E06_CAPACITY_METRIC '+JSON.stringify({format,count,photos:inventory.photos,revisions:inventory.revisions,expeditions:inventory.expeditions,removed:inventory.removed,sourceBytes:raw.length,capsuleBytes:capsule.length,stateBytes,sourceMs,verifyMs,transactionMs}));
});
test('E06.9 capacidad: exceso auténtico de tamaño, estado intacto y límites defensivos',async({page})=>{
 test.setTimeout(120000);
 const fixture=e06.capacityFixture(100);fixture.rows[0].margin+='X'.repeat(600000);
 const input=await e06Generate(page,'json',fixture),raw=e06Bytes(input.encrypted);
 expect(raw.length).toBeGreaterThan(e06.LIMIT);
 const ref=e062.createLab(),lab=e062.openLab(ref);
 try{
  await expect(e06.decodeSource('json',raw,e06SourcePw)).rejects.toThrow();
  await expect(lab.seed('json',raw,e062Creds,true)).rejects.toThrow();expect(lab.read()).toBe(null);
  await expect(e06.openCapsule(new Uint8Array(e06.CAPLIMIT+1),e06CapsulePw)).rejects.toThrow();
  await expect(e062.verifyRaw('X'.repeat(16*1024*1024+1),e062Creds)).rejects.toThrow();
 }finally{lab.close()}
 await e06SourceUnchanged(page,input.snapshot);
 console.log('E06_CAPACITY_REJECT '+JSON.stringify({authenticSourceBytes:raw.length,limitBytes:e06.LIMIT}));
});
test('E06.10 capacidad: PDOC auténtico con fotografía ausente',async({page})=>{
 test.setTimeout(120000);
 const fixture=e06.capacityFixture(50);
 // Source generator authenticates all blocks, but a reduced inventory must not pass.
 fixture.photos.pop();
 const input=await e06Generate(page,'pdoc',fixture),raw=e06Bytes(input.encrypted);
 await expect(e06.decodeSource('pdoc',raw,e06SourcePw)).rejects.toThrow();
 const ref=e062.createLab(),lab=e062.openLab(ref);
 try{await expect(lab.seed('pdoc',raw,e062Creds,true)).rejects.toThrow();expect(lab.read()).toBe(null)}finally{lab.close()}
 await e06SourceUnchanged(page,input.snapshot);
});

test('E06.11 capacidad: JSON auténtico con inventario de fotografías discrepante',async({page})=>{
 test.setTimeout(120000);
 const fixture=e06.capacityFixture(50);
 fixture.photos[0].items[0].data=fixture.photos[1].items[0].data;
 const input=await e06Generate(page,'json',fixture),raw=e06Bytes(input.encrypted);
 expect(raw.length).toBeLessThan(e06.LIMIT);
 await expect(e06.decodeSource('json',raw,e06SourcePw)).rejects.toThrow();
 await e06SourceUnchanged(page,input.snapshot);
});
