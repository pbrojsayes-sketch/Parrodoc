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
