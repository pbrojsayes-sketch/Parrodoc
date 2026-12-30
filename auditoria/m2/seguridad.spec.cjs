const {test,expect}=require('@playwright/test');
test('M2 contraseña nueva: límites, confirmación y visibilidad',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 await expect(page.locator('#secret')).toBeVisible();
 const p=page.locator('#secret'),q=page.locator('#repeatSecret');
 await p.fill('a'.repeat(129));await q.fill('a'.repeat(129));await page.locator('#unlock').click();
 await expect(page.locator('#gateStatus')).toContainText('12 y 128');await expect(p).toHaveValue('');await expect(q).toHaveValue('');
 await p.fill('a'.repeat(11));await q.fill('a'.repeat(11));await page.locator('#unlock').click();
 await expect(page.locator('#gateStatus')).toContainText('12 y 128');await expect(p).toHaveValue('');await expect(q).toHaveValue('');
 await p.fill('  ñÁ🔑 contraseña  ');await q.fill('  ñÁ🔑 contraseña  ');
 await page.locator('#m2ShowSecret').check();await expect(p).toHaveAttribute('type','text');
 await page.locator('#unlock').click();await expect.poll(async()=>({open:await page.locator('#form').isVisible(),status:await page.locator('#gateStatus').textContent()})).toEqual({open:true,status:''});
 await page.locator('#lockNow').click();await expect(p).toHaveAttribute('type','password');
 await p.fill('  ñÁ🔑 contraseña  ');await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
});
test('M2 Web Crypto: clave, sal, IV, autenticación y alteraciones',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 const result=await page.evaluate(async()=>{
 const salt=crypto.getRandomValues(new Uint8Array(16)),other=crypto.getRandomValues(new Uint8Array(16));
 const start=performance.now(),key=await derive('contraseña ficticia 123',salt),ms=performance.now()-start;
 const wrong=await derive('contraseña ficticia 124',salt),different=await derive('contraseña ficticia 123',other);
 const a=await seal([],key,salt),b=await seal([],key,salt),obj=JSON.parse(a);
 const rejects=async(raw,k)=>{try{await unseal(raw,k);return false}catch{return true}};
 const altered=JSON.parse(a);let ct=bytes(altered.ciphertext);ct[0]^=1;altered.ciphertext=b64(ct);
 return {ms,length:key.algorithm.length,extractable:key.extractable,iv:bytes(obj.iv).length,unique:obj.iv!==JSON.parse(b).iv,roundtrip:(await unseal(a,key)).length===0,wrong:await rejects(a,wrong),different:await rejects(a,different),tampered:await rejects(JSON.stringify(altered),key),aad:await rejects(JSON.stringify({...obj,photoSet:obj.photoSet+'x'}),key),truncated:await rejects(JSON.stringify({...obj,ciphertext:''}),key)};
 });
 console.log('PBKDF2 600000 Chromium ms:',result.ms);
 expect(result).toMatchObject({length:256,extractable:false,iv:12,unique:true,roundtrip:true,wrong:true,different:true,tampered:true,aad:true,truncated:true});
});

test('M2 límites exactos y confirmación distinta',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 await expect(page.locator('#unlock')).toBeEnabled();
 const cases=await page.evaluate(()=>['','a'.repeat(11),'a'.repeat(12),'a'.repeat(128),'a'.repeat(129),'🔑'.repeat(12),' '.repeat(12)].map(m2PasswordValid));
 expect(cases).toEqual([false,false,true,true,false,true,true]);
 await page.locator('#secret').fill('a'.repeat(12));await page.locator('#repeatSecret').fill('b'.repeat(12));await page.locator('#unlock').click();
 await expect(page.locator('#gateStatus')).toContainText('confirma');await expect(page.locator('#secret')).toHaveValue('');
 expect(await page.evaluate(()=>storageGet())).toBeNull();
});
test('M2 IV, etiqueta y sal alterados; parámetros de derivación',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 const result=await page.evaluate(async()=>{
 const salt=crypto.getRandomValues(new Uint8Array(16)),key=await derive('ficticia pruebas 123',salt),raw=await seal([],key,salt),o=JSON.parse(raw);
 const reject=async(x,k=key)=>{try{await unseal(JSON.stringify(x),k);return false}catch{return true}};
 let iv=bytes(o.iv);iv[0]^=1;let ct=bytes(o.ciphertext);ct[ct.length-1]^=1;
 let changed=bytes(o.salt);changed[0]^=1;
 return [await reject({...o,iv:b64(iv)}),await reject({...o,ciphertext:b64(ct)}),await reject({...o,salt:b64(changed)},await derive('ficticia pruebas 123',changed)),await reject({...o,version:99}),await reject({...o,iv:'AA=='})];
 });
 expect(result).toEqual([true,true,true,true,true]);
});

test('M2 advertencias de patrones previsibles sin bloquear frases',async({page})=>{await page.goto('http://127.0.0.1:8765/');const p=page.locator('#secret');for(const value of ['aaaaaaaaaaaa','123456123456','contraseña123','            ']){await p.fill(value);await expect(page.locator('#m2Strength')).toContainText('Patrón previsible')}await p.fill('Nube faro bosque reloj');await expect(page.locator('#m2Strength')).toContainText('no garantiza fortaleza');expect(await page.evaluate(()=>m2PasswordValid('aaaaaaaaaaaa'))).toBe(true)});

test('M2 persistencia tras recarga y Unicode exacto',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 const password='  ficticia e\u0301 🔑 ñ  ';
 await page.locator('#secret').fill(password);await page.locator('#repeatSecret').fill(password);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 await page.reload();await expect(page.locator('#secret')).toBeVisible();
 const stored=await page.evaluate(async()=>({raw:await storageGet(),local:JSON.stringify(localStorage),session:JSON.stringify(sessionStorage)}));
 expect(stored.raw).toBeTruthy();for(const value of Object.values(stored))expect(value).not.toContain(password);
 await page.locator('#secret').fill(password.normalize('NFC'));await page.locator('#unlock').click();await expect(page.locator('#secret')).toHaveValue('');await expect(page.locator('#form')).toBeHidden();
 await page.locator('#secret').fill(password);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
});

test('M2 fase 3 plazos exactos de bloqueo y retorno',async({page})=>{await page.goto('http://127.0.0.1:8765/');expect(await page.evaluate(()=>[m2Expired(599999,0,null),m2Expired(600000,0,null),m2Expired(59999,0,0),m2Expired(60000,0,0)])).toEqual([false,true,false,true]);const p='credencial ficticia 123';await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();await page.evaluate(()=>{lastActivity=Date.now()-600000;idleCheck()});await expect(page.locator('#form')).toBeHidden();expect(await page.evaluate(()=>vaultKey===null)).toBe(true)});

test('M2 limpieza y rechazo de clave de sesión anterior',async({page})=>{await page.goto('http://127.0.0.1:8765/');const p='credencial ficticia 123';await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();const result=await page.evaluate(()=>{let old=vaultKey;$('photoList').textContent='foto ficticia';$('histList').textContent='historial ficticio';$('adminList').textContent='registro ficticio';verified={data:{fixture:true}};lockVault();let denied=false;try{m2SessionCheck(old)}catch{denied=true}return {denied,key:vaultKey===null,backup:verified===null,clean:['photoList','histList','adminList'].every(id=>!$(id).textContent)}});expect(result).toEqual({denied:true,key:true,backup:true,clean:true})});
test('M2 retrasos progresivos y archivo intacto',async({page})=>{await page.goto('http://127.0.0.1:8765/');expect(await page.evaluate(()=>[1,2,3,4,5,9,20].map(m2Delay))).toEqual([0,0,1000,2000,4000,60000,60000]);const p='credencial ficticia 123';await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();await page.evaluate(()=>lockVault());let raw=await page.evaluate(()=>storageGet());for(let i=0;i<3;i++){await page.locator('#secret').fill('incorrecta');await page.locator('#unlock').click();await expect(page.locator('#secret')).toHaveValue('')}expect(await page.evaluate(()=>waitUntil>Date.now())).toBe(true);expect(await page.evaluate(()=>storageGet())).toBe(raw)});

test('M2 bloqueo manual coordinado entre pestañas',async({page,context})=>{const url='http://127.0.0.1:8765/',p='credencial ficticia 123';await page.goto(url);await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();const second=await context.newPage();try{await second.goto(url);await second.locator('#secret').fill(p);await second.locator('#unlock').click();await expect(second.locator('#form')).toBeVisible();await page.evaluate(()=>m2ManualLock());await expect(second.locator('#form')).toBeHidden();expect(await second.evaluate(()=>vaultKey===null)).toBe(true)}finally{await second.close()}});

test('M2 autorización efímera: objeto, acción, consumo y bloqueo',async({page})=>{await page.goto('http://127.0.0.1:8765/');const p='credencial ficticia 123';await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();expect(await page.evaluate(()=>{const obj={},key=vaultKey,raw=vaultRaw;const denied=(t,a,o)=>{try{m2Consume(t,a,o);return false}catch{return true}};let t=m2Grant(key,raw,'restore',obj);m2Consume(t,'restore',obj);let replay=denied(t,'restore',obj);let wrongAction=denied(m2Grant(key,raw,'restore',obj),'storage-clean',obj);let wrongObject=denied(m2Grant(key,raw,'restore',obj),'restore',{});let old=m2Grant(key,raw,'restore',obj);lockVault();return [replay,wrongAction,wrongObject,denied(old,'restore',obj)]})).toEqual([true,true,true,true])});

test('M2 escritura fotográfica rechazada durante bloqueo pendiente',async({page})=>{await page.goto('http://127.0.0.1:8765/');const p='credencial ficticia 123';await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();expect(await page.evaluate(async()=>{busy=true;try{lockVault();try{await photoWrite('fixture',{items:[],removed:[]},null);return false}catch(e){return e.message==='Sesión cerrada'}}finally{busy=false;lockVault()}})).toBe(true)});

test('M2 señal alternativa de bloqueo entre pestañas',async({page,context})=>{const url='http://127.0.0.1:8765/',p='credencial ficticia 123';await page.goto(url);await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();const second=await context.newPage();try{await second.goto(url);await second.locator('#secret').fill(p);await second.locator('#unlock').click();await expect(second.locator('#form')).toBeVisible();await page.evaluate(()=>{m2Channel?.close();m2Channel=null;m2ManualLock()});await expect(second.locator('#form')).toBeHidden();expect(await second.evaluate(()=>vaultKey===null)).toBe(true)}finally{await second.close()}});
test('M2 guarda transaccional rechaza escritura invalidada',async({page})=>{await page.goto('http://127.0.0.1:8765/');const p='credencial ficticia 123';await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();expect(await page.evaluate(async()=>{let raw=await storageGet(),denied=false;try{await storagePut(raw,raw,undefined,undefined,()=>false)}catch{denied=true}return denied&&(await storageGet())===raw})).toBe(true)});

test('M2 autorización caducada y revocación durante operación activa',async({page})=>{await page.goto('http://127.0.0.1:8765/');const p='credencial ficticia 123';await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();expect(await page.evaluate(()=>{const denied=(t)=>{try{m2Consume(t,'correct','fixture');return false}catch{return true}};let t=m2Grant(vaultKey,vaultRaw,'correct','fixture');m2Grants.get(t).expires=performance.now()-1;let expired=denied(t);let u=m2Grant(vaultKey,vaultRaw,'correct','fixture');busy=true;try{lockVault();return [expired,denied(u),pendingLock,$('form').hidden]}finally{busy=false;lockVault()}})).toEqual([true,true,true,true])});

test('M2 autenticación adicional sin conexión y rechazo de contraseña incorrecta',async({page,context})=>{await page.goto('http://127.0.0.1:8765/');const p='credencial ficticia 123';await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();await context.setOffline(true);try{page.once('dialog',d=>d.accept('incorrecta'));expect(await page.evaluate(async()=>{try{await storageAuth('backup','fixture');return false}catch{return true}})).toBe(true);page.once('dialog',d=>d.accept(p));expect(await page.evaluate(async()=>{let t=await storageAuth('backup','fixture');m2Consume(t,'backup','fixture');return true})).toBe(true)}finally{await context.setOffline(false)}});

test('M2 CSV administrativo exige reautenticación y no descarga al cancelar',async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 let downloads=0;page.on('download',()=>downloads++);
 let mode='cancel';const handler=async d=>{if(d.type()==='prompt'){if(mode==='cancel')await d.dismiss();else await d.accept(mode==='wrong'?'incorrecta':p)}else await d.accept()};
 page.on('dialog',handler);
 try{
  await page.evaluate(()=>document.getElementById('adminCSV').onclick());expect(downloads).toBe(0);
  mode='wrong';await page.evaluate(()=>document.getElementById('adminCSV').onclick());expect(downloads).toBe(0);
  mode='correct';const download=page.waitForEvent('download');await page.evaluate(()=>document.getElementById('adminCSV').onclick());expect((await download).suggestedFilename()).toBe('ParroDoc-indice-administrativo.csv');
  expect(await page.evaluate(()=>busy)).toBe(false);
 }finally{page.off('dialog',handler)}
});

test('M2 índice PDF administrativo requiere contraseña antes de preparar datos',async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 let mode='cancel';const handler=async d=>{if(d.type()==='prompt'){if(mode==='cancel')await d.dismiss();else await d.accept(mode==='wrong'?'incorrecta':p)}else await d.accept()};page.on('dialog',handler);
 try{
 const run=()=>page.evaluate(()=>document.getElementById('adminPDF').onclick());
 await run();await expect(page.locator('#paper')).not.toContainText('ÍNDICE ADMINISTRATIVO');
 mode='wrong';await run();await expect(page.locator('#paper')).not.toContainText('ÍNDICE ADMINISTRATIVO');
 mode='correct';await run();await expect(page.locator('#paper')).toContainText('ÍNDICE ADMINISTRATIVO');
 await page.evaluate(()=>lockVault());await expect(page.locator('#paper')).toBeEmpty();
 }finally{page.off('dialog',handler)}
});

test('M2 bloqueo pendiente elimina buffers de impresión y vistas confidenciales inmediatamente',async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 expect(await page.evaluate(()=>{
 const ids=['paper','rpPrint','daPrintArea','histPaper','histDetail','rpHistory','igBody','revDetails','adminList','archiveList','globalResults','recentDocs'];
 for(const id of ids)$(id).textContent='dato ficticio';
 document.body.classList.add('rpPrinting','daPrinting','histViewing','anViewing');
 let style=document.createElement('style');style.id='daPageStyle';document.head.append(style);
 busy=true;try{lockVault();return {pending:pendingLock,clean:ids.every(id=>!$(id).textContent),print:['rpPrinting','daPrinting','histViewing','anViewing'].every(c=>!document.body.classList.contains(c)),style:!$('daPageStyle'),hidden:['paper','rpPrint','daPrintArea','form','actions'].every(id=>$(id).hidden)}}finally{busy=false;lockVault()}
 })).toEqual({pending:true,clean:true,print:true,style:true,hidden:true});
});

test('M2 buffer de contraseña se limpia tras importar clave incluso ante error',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 expect(await page.evaluate(async()=>{
 const original=crypto.subtle.importKey;let captured,fail=false;
 crypto.subtle.importKey=function(format,data,...args){captured=data;if(fail)return Promise.reject(Error('fixture'));return original.call(this,format,data,...args)};
 try{const salt=new Uint8Array(16),key=await derive('contraseña ficticia',salt);const clean=captured.every(n=>n===0);fail=true;let rejected=false;try{await derive('otra contraseña ficticia',salt)}catch{rejected=true}return {clean,rejected,cleanAfterError:captured.every(n=>n===0),nonextractable:!key.extractable}}finally{crypto.subtle.importKey=original}
 })).toEqual({clean:true,rejected:true,cleanAfterError:true,nonextractable:true});
});

test('M2 verificación tardía de respaldo no reactiva restauración tras bloqueo',async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 await page.locator('#backupFile').setInputFiles({name:'fixture.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 expect(await page.evaluate(async()=>{
 const original=readBackupFile;let release,started;const entered=new Promise(r=>started=r);
 readBackupFile=async()=>{started();await new Promise(r=>release=r);return {rows:[],photos:[],created:'2026-01-01'}};
 try{const task=$('backupVerify').onclick();await entered;lockVault();release();await task;return {locked:!vaultKey,verified:verified===null,disabled:$('backupRestore').disabled}}finally{readBackupFile=original}
 })).toEqual({locked:true,verified:true,disabled:true});
});

test('M2 buffer descifrado se limpia en éxito, JSON inválido y guardia revocada',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 expect(await page.evaluate(async()=>{
 const original=crypto.subtle.decrypt;let captured;
 crypto.subtle.decrypt=async function(){return captured=enc.encode('{"fixture":true}').buffer};
 try{
 const value=await m2DecryptJSON({},null,null);
 const success=value.fixture===true&&new Uint8Array(captured).every(n=>n===0);
 crypto.subtle.decrypt=async function(){return captured=enc.encode('JSON inválido').buffer};
 let invalid=false;try{await m2DecryptJSON({},null,null)}catch{invalid=new Uint8Array(captured).every(n=>n===0)}
 crypto.subtle.decrypt=async function(){return captured=enc.encode('{"fixture":true}').buffer};
 let revoked=false;try{await m2DecryptJSON({},null,null,()=>{throw Error('Sesión cerrada')})}catch(e){revoked=e.message==='Sesión cerrada'&&new Uint8Array(captured).every(n=>n===0)}
 return {success,invalid,revoked};
 }finally{crypto.subtle.decrypt=original}
 })).toEqual({success:true,invalid:true,revoked:true});
});

test('M2 descifrado fotográfico tardío no entrega datos tras revocación',async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 expect(await page.evaluate(async()=>{
 await photoWrite('fixture',{items:[],removed:[]},null);
 const original=crypto.subtle.decrypt;let release,started,captured;
 const entered=new Promise(r=>started=r);
 crypto.subtle.decrypt=async function(...args){captured=await original.apply(this,args);started();await new Promise(r=>release=r);return captured};
 try{const task=photoRead('fixture').then(()=>false,e=>e.message==='Sesión cerrada');await entered;lockVault();release();return {denied:await task,clean:new Uint8Array(captured).every(n=>n===0),locked:!vaultKey}}finally{crypto.subtle.decrypt=original}
 })).toEqual({denied:true,clean:true,locked:true});
});

test('M2 buffer de cifrado se limpia en éxito, error y revocación tardía',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 expect(await page.evaluate(async()=>{
 const original=crypto.subtle.encrypt;let captured,fail=false,revoked=false;
 crypto.subtle.encrypt=async function(algorithm,key,data){captured=data;if(fail)throw Error('fixture');revoked=true;return new ArrayBuffer(16)};
 try{
 await m2EncryptJSON({},null,{fixture:true});const clean=captured.every(n=>n===0);
 fail=true;let error=false;try{await m2EncryptJSON({},null,{fixture:true})}catch{error=captured.every(n=>n===0)}
 fail=false;revoked=false;let denied=false;try{await m2EncryptJSON({},null,{fixture:true},()=>{if(revoked)throw Error('Sesión cerrada')})}catch(e){denied=e.message==='Sesión cerrada'&&captured.every(n=>n===0)}
 return {clean,error,denied};
 }finally{crypto.subtle.encrypt=original}
 })).toEqual({clean:true,error:true,denied:true});
});

test('M2 cifrado fotográfico tardío no persiste datos tras bloqueo',async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 expect(await page.evaluate(async()=>{
 const original=crypto.subtle.encrypt,pk=photoKey(photoSet(),'fixture-late');let release,started,captured;
 const entered=new Promise(r=>started=r);
 crypto.subtle.encrypt=async function(...args){captured=args[2];const ct=await original.apply(this,args);started();await new Promise(r=>release=r);return ct};
 try{const task=photoWrite('fixture-late',{items:[],removed:[]},null).then(()=>false,e=>e.message==='Sesión cerrada');await entered;lockVault();release();const denied=await task;return {denied,clean:captured.every(n=>n===0),absent:!(await storageKeys()).includes(pk),locked:!vaultKey}}finally{crypto.subtle.encrypt=original}
 })).toEqual({denied:true,clean:true,absent:true,locked:true});
});

test('M2 tiempo de inactividad configurable, persistente y limitado',async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 await expect(page.locator('#m2IdleMinutes')).toHaveValue('10');await page.locator('#m2SecurityPanel summary').click();page.once('dialog',d=>d.accept(p));await page.locator('#m2IdleMinutes').selectOption('2');await expect(page.locator('#m2SecurityStatus')).toHaveText('Tiempo de inactividad actualizado.');
 expect(await page.evaluate(()=>[m2Expired(119999,0,null),m2Expired(120000,0,null),m2Expired(60000,0,0),localStorage.getItem(m2IdlePreference)])).toEqual([false,true,true,'2']);
 await page.reload();await expect(page.locator('#m2IdleMinutes')).toHaveValue('2');
 expect(await page.evaluate(()=>{localStorage.setItem(m2IdlePreference,'999');m2SyncIdle();return [m2IdleLimit,$('m2IdleMinutes').value]})).toEqual([600000,'10']);
});

test('M2 diagnósticos no exponen datos de errores desconocidos',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 expect(await page.evaluate(()=>[m2Diagnostic(Error('Contraseña incorrecta')),m2Diagnostic(Error('credencial ficticia SECRETA')),m2Diagnostic(new DOMException('dato privado','QuotaExceededError')),m2Diagnostic(new DOMException('clave privada','OperationError'))])).toEqual(['Contraseña incorrecta','No se pudo completar la operación. Comprueba los datos e inténtalo nuevamente.','Espacio de almacenamiento insuficiente','No se pudo completar la operación criptográfica']);
});

test('M2 cambio de seguridad exige reautenticación y sincroniza pestañas',async({page,context})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const other=await context.newPage();try{
 await other.goto('http://127.0.0.1:8765/');await other.locator('#secret').fill(p);await other.locator('#unlock').click();await expect(other.locator('#form')).toBeVisible();
 const change=()=>page.evaluate(async()=>{$('m2IdleMinutes').value='5';await $('m2IdleMinutes').onchange()});
 page.once('dialog',d=>d.dismiss());await change();await expect(page.locator('#m2IdleMinutes')).toHaveValue('10');await expect(other.locator('#m2IdleMinutes')).toHaveValue('10');
 page.once('dialog',d=>d.accept('incorrecta'));await change();await expect(page.locator('#m2IdleMinutes')).toHaveValue('10');
 page.once('dialog',d=>d.accept(p));await change();await expect(page.locator('#m2IdleMinutes')).toHaveValue('5');await expect(other.locator('#m2IdleMinutes')).toHaveValue('5');expect(await other.evaluate(()=>m2IdleLimit)).toBe(300000);
 }finally{await other.close()}
});

test('M2 diagnóstico real de cambio de seguridad no muestra mensaje privado',async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 await page.evaluate(async()=>{const original=storageAuth;storageAuth=async()=>{throw Error('dato privado ficticio')};try{$('m2IdleMinutes').value='5';await $('m2IdleMinutes').onchange()}finally{storageAuth=original}});
 await expect(page.locator('#m2SecurityStatus')).toHaveText('No se pudo completar la operación. Comprueba los datos e inténtalo nuevamente.');await expect(page.locator('#m2IdleMinutes')).toHaveValue('10');
});

test('M2 cambio de contraseña conserva registros y fotos, rechaza clave anterior y bloquea pestañas',async({page,context})=>{
 const p='credencial ficticia 123',next='nueva credencial ficticia 456',backup='respaldo independiente 789';
 await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const original=await page.evaluate(async()=>{const row={id:'fixture-rotation',sacrament:'baptism',...Object.fromEntries(recordKeys.map(k=>[k,'fixture']))};await persistRows([row]);const photo={items:[{id:'photo-1',kind:photoKinds[0],data:'data:image/png;base64,AA=='}],removed:[]};await photoWrite(row.id,photo,null);return {rows:archiveRead(),photo,raw:vaultRaw,pk:photoKey(photoSet(),row.id)}});
 const other=await context.newPage();try{
 await other.goto('http://127.0.0.1:8765/');await other.locator('#secret').fill(p);await other.locator('#unlock').click();await expect(other.locator('#form')).toBeVisible();
 let cancel=true;const handler=async d=>{if(d.type()==='prompt'){const m=d.message();await d.accept(m.includes('Confirma la contraseña de acceso')?p:m.includes('respaldo preventivo')?backup:next)}else if(d.type()==='confirm'&&d.message().includes('guardaste el respaldo preventivo')&&cancel)await d.dismiss();else await d.accept()};page.on('dialog',handler);
 try{
 let download=page.waitForEvent('download');await page.evaluate(()=>$('m2ChangePassword').onclick());await download;expect(await page.evaluate(()=>storageGet())).toBe(original.raw);
 cancel=false;download=page.waitForEvent('download');await page.evaluate(()=>$('m2ChangePassword').onclick());await download;
 await expect(page.locator('#gate')).toBeVisible();await expect(other.locator('#gate')).toBeVisible();
 expect(await page.evaluate(async old=>{const raw=await storageGet();let rejected=false;try{await unseal(raw,await derive(old,bytes(JSON.parse(raw).salt)))}catch{rejected=true}return rejected},p)).toBe(true);
 await page.locator('#secret').fill(next);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const result=await page.evaluate(async pk=>{const d=await photoRead('fixture-rotation');return {rows:archiveRead(),photo:{items:d.items,removed:d.removed},oldPhotoAbsent:!(await storageKeys()).includes(pk)}},original.pk);
 expect(result).toEqual({rows:original.rows,photo:original.photo,oldPhotoAbsent:true});
 }finally{page.off('dialog',handler)}
 }finally{await other.close()}
});

test('M2 recifrado abortado conserva archivo y fotografías anteriores',async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 expect(await page.evaluate(async()=>{
 const row={id:'fixture-abort',sacrament:'baptism',...Object.fromEntries(recordKeys.map(k=>[k,'fixture']))};await persistRows([row]);const photo={items:[{id:'photo-1',kind:photoKinds[0],data:'data:image/png;base64,AA=='}],removed:[]};await photoWrite(row.id,photo,null);
 const snapshot=await rcSnapshot(),original=m2EncryptJSON;let denied=false;try{m2EncryptJSON=async(...args)=>{if(args[2]?.items)throw Error('fixture');return original(...args)};await m2RotatePassword(snapshot,'nueva credencial ficticia 456')}catch{denied=true}finally{m2EncryptJSON=original}
 const d=await photoRead(row.id);return {denied,raw:await storageGet()===snapshot.raw,photo:JSON.stringify(d.items)===JSON.stringify(photo.items),rows:archiveRead().length===1}
 })).toEqual({denied:true,raw:true,photo:true,rows:true});
});

test('M2 eliminación local requiere confirmación escrita y conserva respaldo externo',async({page,context})=>{
 const p='credencial ficticia 123',backup='respaldo ficticio independiente 789';
 await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const original=await page.evaluate(async()=>{const row={id:'fixture-delete',sacrament:'baptism',...Object.fromEntries(recordKeys.map(k=>[k,'fixture']))};await persistRows([row]);await photoWrite(row.id,{items:[{id:'photo-1',kind:photoKinds[0],data:'data:image/png;base64,AA=='}],removed:[]},null);localStorage.setItem('unrelated-fixture','keep');localStorage.setItem(m2IdlePreference,'5');localStorage.setItem('parrodoc.lastBackup','2026-01-01');return {raw:vaultRaw,keys:await storageKeys()}});
 const other=await context.newPage();try{
 await other.goto('http://127.0.0.1:8765/');await other.locator('#secret').fill(p);await other.locator('#unlock').click();await expect(other.locator('#form')).toBeVisible();
 let cancel=true;const handler=async d=>{if(d.type()==='prompt'){const m=d.message();await d.accept(m.includes('Confirma la contraseña de acceso')?p:m.includes('ELIMINAR ARCHIVO')?(cancel?'CANCELAR':'ELIMINAR ARCHIVO'):backup)}else await d.accept()};page.on('dialog',handler);
 try{
 let dl=page.waitForEvent('download');await page.evaluate(()=>$('m2DeleteArchive').onclick());await dl;
 expect(await page.evaluate(async()=>({raw:await storageGet(),keys:await storageKeys()}))).toEqual(original);
 cancel=false;dl=page.waitForEvent('download');await page.evaluate(()=>$('m2DeleteArchive').onclick());const file=await dl;
 await expect(page.locator('#gate')).toBeVisible();await expect(other.locator('#gate')).toBeVisible();
 expect(await page.evaluate(async()=>({raw:await storageGet(),keys:await storageKeys(),cfg:localStorage.getItem(configId),idle:localStorage.getItem(m2IdlePreference),last:localStorage.getItem('parrodoc.lastBackup'),unrelated:localStorage.getItem('unrelated-fixture')}))).toEqual({raw:null,keys:[],cfg:null,idle:null,last:null,unrelated:'keep'});
 const fs=require('node:fs');const raw=fs.readFileSync(await file.path(),'utf8');
 expect(await page.evaluate(async({raw,backup})=>{const d=await readBackup(raw,backup);return [d.rows[0].id,d.photos[0].items[0].id]}, {raw,backup})).toEqual(['fixture-delete','photo-1']);
 await page.reload();await expect(page.locator('#repeatBox')).toBeVisible();
 }finally{page.off('dialog',handler)}
 }finally{await other.close()}
});

test('M2 borrado transaccional rechaza revisión fotográfica obsoleta y conserva archivo',async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 expect(await page.evaluate(async()=>{
 const snapshot=await rcSnapshot(),before=await storageKeys(),original=rcSnapshotCheck;let denied=false;
 try{rcSnapshotCheck=async()=>{};await m2DeleteLocal({...snapshot,photo:'fixture-obsolete'})}catch{denied=true}finally{rcSnapshotCheck=original}
 return {denied,raw:await storageGet()===snapshot.raw,keys:JSON.stringify(await storageKeys())===JSON.stringify(before)};
 })).toEqual({denied:true,raw:true,keys:true});
});

for(const offline of [false,true])test('M2 seis operaciones ordinarias sin reautenticación '+(offline?'offline':'online'),async({page,context})=>{
 const p='credencial ficticia 123',name='Persona ficticia ordinaria';
 await page.addInitScript(()=>{window.print=()=>{window.__printRequests=(window.__printRequests||0)+1}});
 await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const fill=(id,value)=>page.locator('#'+id).fill(value),click=id=>page.locator('#'+id).click(),nav=view=>page.locator('#nav button[data-view="'+view+'"]').click();
 const authenticate=d=>d.type()==='prompt'?d.accept(p):d.accept();
 page.on('dialog',authenticate);
 try{await nav('settings');for(const [k,v] of Object.entries({parish:'Parroquia ficticia',place:'Lugar ficticio',priest:'Sacerdote ficticio'}))await fill(k,v);await click('saveInstitution');await expect.poll(()=>page.evaluate(()=>backupConfig()?.parish)).toBe('Parroquia ficticia')}finally{page.off('dialog',authenticate)}
 const prompts=[];const ordinary=d=>{if(d.type()==='prompt'){prompts.push(d.message());return d.dismiss()}return d.accept()};page.on('dialog',ordinary);
 try{
 if(offline){await page.evaluate(()=>navigator.serviceWorker.ready);await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);await context.setOffline(true);expect(await page.evaluate(()=>navigator.onLine)).toBe(false)}
 // 065.1 Crear.
 await nav('sac');await click('archiveNew');for(const [k,v] of Object.entries({person:name,volume:'VII',folio:'023',record:'0042',act:'Partida ficticia',date:'2026-01-01'}))await fill(k,v);
 await click('archiveSave');await expect.poll(()=>page.evaluate(()=>vaultRows.length)).toBe(1);
 await expect(page.locator('#photoAdd')).toBeEnabled();
 await page.locator('#photoFiles').setInputFiles({name:'fixture.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64')});await click('photoAdd');await expect(page.locator('#photoList img')).toHaveCount(1);
 // 065.2 Consultar y 065.4 buscar.
 await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);await click('archiveNew');await nav('archive');await fill('archiveQuery','inexistente');await expect(page.locator('#archiveList')).not.toContainText(name);await fill('archiveQuery','ordinaria');await expect(page.locator('#archiveList')).toContainText(name);
 await page.locator('#archiveList').getByRole('button',{name:'Recuperar partida',exact:true}).click();await expect(page.locator('#person')).toHaveValue(name);
 // 065.3 Consultar foto.
 await expect(page.locator('#photoList img')).toHaveCount(1);await page.locator('#photoList img').click();await expect(page.locator('#photoViewer')).toBeVisible();await expect(page.locator('#photoImage')).toHaveAttribute('src',/^data:image/);await click('photoClose');
 // 065.5 Expedir.
 await fill('date','2026-01-01');await click('preview');await click('issueCommit');await expect.poll(()=>page.evaluate(()=>vaultRows[0]?.expeditions?.length)).toBe(1);
 // 065.6 Reimprimir documento vigente.
 await click('histNav');await page.locator('#histList').getByRole('button',{name:'Reimprimir documento',exact:true}).click();await page.locator('#rpReason').selectOption({index:1});await click('rpConfirm');await expect.poll(()=>page.evaluate(()=>vaultRows[0].expeditions[0].reprints?.length)).toBe(1);
 expect(await page.evaluate(()=>window.__printRequests)).toBe(1);
 await nav('home');await fill('globalQuery','ordinaria');await expect(page.locator('#globalResults')).toContainText(name);
 expect(prompts).toEqual([]);expect(await page.evaluate(async()=>{const rows=await unseal(await storageGet(),vaultKey);return {records:rows.length,issues:rows[0].expeditions.length,reprints:rows[0].expeditions[0].reprints.length}})).toEqual({records:1,issues:1,reprints:1});
 }finally{page.off('dialog',ordinary);if(offline)await context.setOffline(false)}
});

test('M2 bloqueo manual advierte borrador y propaga descarte entre pestañas',async({page,context})=>{
 const p='credencial ficticia 123',draft='BORRADOR FICTICIO NO ARCHIVADO';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const other=await context.newPage();try{
 await other.goto('http://127.0.0.1:8765/');await other.locator('#secret').fill(p);await other.locator('#unlock').click();await expect(other.locator('#form')).toBeVisible();
 for(const tab of [page,other]){await tab.locator('#nav button[data-view="sac"]').click();await tab.locator('#person').fill(draft)}
 const before=await page.evaluate(()=>storageGet());
 page.once('dialog',d=>d.dismiss());await page.locator('#lockNow').click();await expect(page.locator('#person')).toHaveValue(draft);await expect(other.locator('#person')).toHaveValue(draft);
 page.once('dialog',d=>d.accept());await page.locator('#lockNow').click();
 for(const tab of [page,other]){await expect(tab.locator('#gate')).toBeVisible();await expect(tab.locator('#person')).toHaveValue('');await expect(tab.locator('#gateStatus')).toContainText('cambios sin guardar');expect(await tab.evaluate(()=>baseline)).toBe('')}
 expect(await page.evaluate(()=>storageGet())).toBe(before);
 expect(await page.evaluate(d=>Object.values(localStorage).some(x=>x.includes(d)),draft)).toBe(false);
 }finally{await other.close()}
});

test('M2 bloqueo automático durante edición o busy elimina borrador sin persistir',async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const before=await page.evaluate(()=>storageGet());
 await page.locator('#nav button[data-view="sac"]').click();await page.locator('#person').fill('BORRADOR FICTICIO');await page.evaluate(()=>{lastActivity=Date.now()-m2IdleLimit;idleCheck()});
 await expect(page.locator('#gate')).toBeVisible();await expect(page.locator('#person')).toHaveValue('');await expect(page.locator('#gateStatus')).toContainText('cambios sin guardar');
 await page.locator('#secret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 expect(await page.evaluate(()=>{ $('person').value='BORRADOR FICTICIO';$('act').value='TEXTO FICTICIO';$('revReason').value='MOTIVO FICTICIO';$('parish').value='INSTITUCIÓN FICTICIA';busy=true;try{lastActivity=Date.now()-m2IdleLimit;idleCheck();return {pending:pendingLock,hidden:$('form').hidden,clean:['person','act','revReason','parish'].every(k=>!$(k).value),baseline:baseline==='' }}finally{busy=false;lockVault()}})).toEqual({pending:true,hidden:true,clean:true,baseline:true});
 await expect(page.locator('#gateStatus')).toContainText('cambios sin guardar');expect(await page.evaluate(()=>storageGet())).toBe(before);
});

test('M2 inventario real de persistencia: ningún CryptoKey ni credencial o partida en claro',async({page})=>{
 const p='credencial ficticia exclusiva 123',marker='PARTIDA FICTICIA CONFIDENCIAL 78261';
 await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const result=await page.evaluate(async({p,marker})=>{
 const row={id:'fixture-inventory',sacrament:'baptism',...Object.fromEntries(recordKeys.map(k=>[k,marker]))};
 await persistRows([row]);await photoWrite(row.id,{items:[{id:'fixture-photo',kind:photoKinds[0],data:'data:image/png;base64,AA=='}],removed:[]},null);
 const key=vaultKey,raw=await storageGet(),json=await makeBackup('respaldo ficticio independiente'),pdoc=await (await blockEncode('respaldo ficticio independiente')).text();
 let exportDenied=false;try{await crypto.subtle.exportKey('raw',key)}catch{exportDenied=true}
 const db=await photoDB();const entries=await new Promise((resolve,reject)=>{const tx=db.transaction('encrypted'),store=tx.objectStore('encrypted'),q=store.openCursor(),items=[];q.onsuccess=()=>{const c=q.result;if(c){items.push([c.key,c.value]);c.continue()}else resolve(items)};q.onerror=()=>reject(q.error)});
 const containsKey=x=>x instanceof CryptoKey||(x&&typeof x==='object'&&!ArrayBuffer.isView(x)&&!(x instanceof ArrayBuffer)&&Object.values(x).some(containsKey));
 const ls=Object.entries(localStorage),ss=Object.entries(sessionStorage);
 const serialized=JSON.stringify({ls,ss,entries,json,pdoc});
 const cacheNames=await caches.keys(),cachePaths=[];for(const name of cacheNames){for(const req of await (await caches.open(name)).keys())cachePaths.push(new URL(req.url).pathname)}
 const vault=JSON.parse(raw),photo=entries.find(([k])=>k===photoKey(photoSet(),row.id))?.[1];
 const result={nonextractable:!key.extractable,exportDenied,noCryptoKey:!entries.some(([,v])=>containsKey(v)),noPlain:!serialized.includes(marker)&&!serialized.includes(p)&&!serialized.includes('data:image/png;base64,AA=='),vaultCipher:typeof vault.ciphertext==='string'&&bytes(vault.iv).length===12,photoCipher:photo?.ct instanceof Uint8Array&&bytes(photo.iv).length===12,knownKeys:entries.every(([k])=>k===storageKey||k==='@photo-revision'||k===photoKey(photoSet(),row.id)),staticCache:cachePaths.every(k=>['/','/index.html','/manifest.webmanifest','/icon.svg'].includes(k)),noSessionStorage:ss.length===0};
 lockVault();return {...result,locked:!vaultKey&&vaultRaw===null&&vaultRows.length===0}
 },{p,marker});
 expect(result).toEqual({nonextractable:true,exportDenied:true,noCryptoKey:true,noPlain:true,vaultCipher:true,photoCipher:true,knownKeys:true,staticCache:true,noSessionStorage:true,locked:true});
});

test('M2 estimación de almacenamiento limpia su buffer temporal',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 expect(await page.evaluate(()=>{
 const original=enc.encode;let buffer;enc.encode=function(...args){buffer=original.apply(this,args);return buffer};
 try{const size=storageBytes({fixture:'dato privado ficticio'});return {size:size>0,clean:buffer.every(x=>x===0)}}finally{enc.encode=original}
 })).toEqual({size:true,clean:true});
});

test('M2 restauración revocada antes de commit conserva archivo vigente',async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const authenticate=d=>d.type()==='prompt'?d.accept(p):d.accept();page.on('dialog',authenticate);
 try{
 const before=await page.evaluate(async()=>{const raw=await storageGet(),d={version:1,created:new Date().toISOString(),rows:[],photos:[],config:backupConfig()};verified={data:d,expected:raw,config:localStorage.getItem(configId)};$('backupRestore').disabled=false;const original=storagePut;storagePut=async(...args)=>{lockVault();return original(...args)};return raw});
 const download=page.waitForEvent('download');await page.evaluate(()=>$('backupRestore').onclick());await download;
 await expect(page.locator('#gate')).toBeVisible();expect(await page.evaluate(()=>storageGet())).toBe(before);
 expect(await page.evaluate(async()=>({locked:!vaultKey,marker:(await storageKeys()).includes('@restore-config')}))).toEqual({locked:true,marker:false});
 }finally{page.off('dialog',authenticate)}
});

test('M2 miniatura cifrada y marcador de restauración sin CryptoKey persistida',async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 expect(await page.evaluate(async()=>{
 const row={id:'fixture-thumbnail-audit',sacrament:'baptism',...Object.fromEntries(recordKeys.map(k=>[k,'fixture']))};await persistRows([row]);
 const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;const photo={items:[{id:'fixture-photo',kind:photoKinds[0],data:canvas.toDataURL('image/png')}],removed:[]};await photoWrite(row.id,photo,null);
 const thumb=await miniRead(row.id),tk='thumb:'+photoKey(photoSet(),row.id),raw=await storageGet(),before=localStorage.getItem(configId);
 const env=JSON.parse(raw),next=await seal(archiveRead(),vaultKey,bytes(env.salt),env.photoSet);await storagePut(next,raw,await rcPhotoRevision(),{before,after:before});
 const db=await photoDB();const read=k=>new Promise((resolve,reject)=>{const q=db.transaction('encrypted').objectStore('encrypted').get(k);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
 const t=await read(tk),m=await read('@restore-config');const decoded=await m2DecryptJSON({name:'AES-GCM',iv:bytes(t.iv),additionalData:enc.encode(tk)},vaultKey,t.ct);
 const result={thumb:thumb.count===1&&decoded.items[0].data===thumb.items[0].data,cipher:t.ct instanceof Uint8Array&&bytes(t.iv).length===12,marker:rcRestoreShape(m)&&Object.keys(m).length===3,markerNoKey:!Object.values(m).some(x=>x instanceof CryptoKey)};
 await rcRecoverRestore(await rcPendingRestore(),vaultKey,await unseal(next,vaultKey),()=>!pendingLock&&!!vaultKey);return {...result,cleared:!(await storageKeys()).includes('@restore-config')};
 })).toEqual({thumb:true,cipher:true,marker:true,markerNoKey:true,cleared:true});
});

for(const scenario of ['revocation','concurrent-photo'])test('M2 limpieza de residuos aborta de forma segura: '+scenario,async({page,context})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const before=await page.evaluate(async()=>{const row={id:'fixture-active-clean',sacrament:'baptism',...Object.fromEntries(recordKeys.map(k=>[k,'fixture']))};await persistRows([row]);await photoWrite(row.id,{items:[],removed:[]},null);const set='fixture-orphan-set';await photoWrite('fixture-orphan',{items:[],removed:[]},null,set);return {raw:await storageGet(),orphan:photoKey(set,'fixture-orphan'),active:photoKey(photoSet(),row.id)}});
 const other=await context.newPage();try{
 await other.goto('http://127.0.0.1:8765/');await other.locator('#secret').fill(p);await other.locator('#unlock').click();await expect(other.locator('#form')).toBeVisible();
 const auth=d=>d.type()==='prompt'?d.accept(p):d.accept();page.on('dialog',auth);
 try{
 await page.evaluate(scenario=>{
 const confirmOriginal=window.confirm,checkOriginal=rcSnapshotCheck;let armed=false;
 window.confirm=function(message){const answer=confirmOriginal(message);if(answer&&message.includes('Los residuos de restauraciones anteriores'))armed=true;return answer};
 rcSnapshotCheck=async function(...args){await checkOriginal(...args);if(!armed)return;armed=false;
 if(scenario==='revocation'){const get=IDBObjectStore.prototype.getKey;IDBObjectStore.prototype.getKey=function(k){const req=get.call(this,k);if(this.name==='encrypted'&&k==='@restore-config'){IDBObjectStore.prototype.getKey=get;window.__m2CleanReached=true;lockVault()}return req}}
 else{window.__m2CleanReached=true;await new Promise(resolve=>window.__m2CleanRelease=resolve)}
 };
 },scenario);
 const dl=page.waitForEvent('download');const operation=page.evaluate(()=>$('storageClean').onclick());await dl;await expect.poll(()=>page.evaluate(()=>window.__m2CleanReached===true)).toBe(true);
 if(scenario==='concurrent-photo'){await other.evaluate(async()=>{const d=await photoRead('fixture-active-clean');await photoWrite('fixture-active-clean',{items:[],removed:[{reason:'Retiro ficticio concurrente'}]},d.stored)});await page.evaluate(()=>window.__m2CleanRelease())}
 await operation;const after=await page.evaluate(async()=>({raw:await storageGet(),keys:await storageKeys(),locked:!vaultKey}));
 expect(after.raw).toBe(before.raw);expect(after.keys).toContain(before.orphan);expect(after.keys).toContain(before.active);
 if(scenario==='revocation'){expect(after.locked).toBe(true);await expect(page.locator('#gate')).toBeVisible()}else{expect(after.locked).toBe(false);expect(await other.evaluate(async()=> (await photoRead('fixture-active-clean')).removed[0].reason)).toBe('Retiro ficticio concurrente');await expect(page.locator('#storageReport')).toContainText('Archivo cambiado')}
 }finally{page.off('dialog',auth)}
 }finally{await other.close()}
});

test('M2 operaciones sensibles offline: configuración y respaldo requieren contraseña vigente',async({page,context})=>{
 const p='credencial ficticia 123',backup='respaldo independiente 456';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 await page.evaluate(()=>navigator.serviceWorker.ready);await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);await context.setOffline(true);
 let answer=null,count=0;const auth=d=>{if(d.type()==='prompt'){count++;return answer===null?d.dismiss():d.accept(answer)}return d.accept()};page.on('dialog',auth);
 try{
 expect(await page.evaluate(()=>navigator.onLine)).toBe(false);
 const change=()=>page.evaluate(async()=>{$('m2IdleMinutes').value='5';await $('m2IdleMinutes').onchange()});
 await change();await expect(page.locator('#m2IdleMinutes')).toHaveValue('10');
 answer='incorrecta';await change();await expect(page.locator('#m2IdleMinutes')).toHaveValue('10');
 answer=p;await change();await expect(page.locator('#m2IdleMinutes')).toHaveValue('5');
 await page.locator('#nav button[data-view="settings"]').click();await page.locator('#backupPass').fill(backup);await page.locator('#backupRepeat').fill(backup);
 const dl=page.waitForEvent('download');await page.locator('#backupCreate').click();const file=await dl;await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 const raw=require('node:fs').readFileSync(await file.path(),'utf8');expect(await page.evaluate(async({raw,backup})=>(await readBackup(raw,backup)).version,{raw,backup})).toBe(1);expect(count).toBe(4);
 }finally{page.off('dialog',auth);await context.setOffline(false)}
});

test('M2 reautenticación rechaza archivo canónico cambiado durante la comprobación',async({page,context})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const other=await context.newPage();try{
 await other.goto('http://127.0.0.1:8765/');await other.locator('#secret').fill(p);await other.locator('#unlock').click();await expect(other.locator('#form')).toBeVisible();
 await page.evaluate(()=>{const original=unseal;unseal=async(...args)=>{const rows=await original(...args);window.__m2AuthReached=true;await new Promise(resolve=>window.__m2AuthRelease=resolve);return rows}});
 page.once('dialog',d=>d.accept(p));const operation=page.evaluate(async()=>{try{await storageAuth('backup',{});return 'granted'}catch(e){return e.message}});
 await expect.poll(()=>page.evaluate(()=>window.__m2AuthReached===true)).toBe(true);
 await other.evaluate(async()=>{const row={id:'fixture-auth-race',sacrament:'baptism',...Object.fromEntries(recordKeys.map(k=>[k,'fixture']))};await persistRows([row])});
 await page.evaluate(()=>window.__m2AuthRelease());expect(await operation).toBe('Archivo cambiado');
 expect(await page.evaluate(async()=>{try{await storageAuth('backup',{});return 'granted'}catch(e){return e.message}})).toBe('Archivo cambiado');
 }finally{await other.close()}
});

async function r022c3PendingSource(page,password,kind){
 return page.evaluate(async({password,kind})=>{
  const snap=await rcPendingRestore(),env=JSON.parse(snap.raw),key=await derive(password,bytes(env.salt));
  const m=snap.marker,aad=kind==='delete-archive-v2'?await rcDeleteAAD(snap.raw):await rcRestoreAAD(snap.raw),d=await m2DecryptJSON({name:'AES-GCM',iv:bytes(m.iv),additionalData:aad},key,bytes(m.ct));
  const source=await unseal(d.source,key),target=await unseal(snap.raw,key,kind);
  return {source:d.source,pending:rcPendingKind(snap.raw),targetMatchesSource:JSON.stringify(source)===JSON.stringify(target)};
 },{password,kind});
}
test('M2 R02.2c2 eliminación interrumpida tras confirmar intención: conservación y reapertura autenticada',async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await e01Unlock(page,p,true);
 await page.evaluate(async()=>{const row={id:'fixture-delete-interrupt',sacrament:'baptism',...Object.fromEntries(recordKeys.map(k=>[k,'fixture']))};await persistRows([row]);await photoWrite(row.id,{items:[],removed:[]},null);localStorage.setItem(configId,JSON.stringify({parish:'Institución ficticia',logo:'',letterhead:true}));localStorage.setItem(m2IdlePreference,'5');localStorage.setItem('parrodoc.lastBackup','2026-01-01');localStorage.setItem('unrelated-fixture','keep');const original=m2DeleteLocal;m2DeleteLocal=async(...args)=>{await original(...args);window.__deleteCommitted=true;await new Promise(()=>{})}});
 const before=await e01Inventory(page);let allow=true,confirmations=0;const auth=d=>{if(d.type()==='prompt'&&d.message().includes('ELIMINAR ARCHIVO')){confirmations++;return d.accept(allow?'ELIMINAR ARCHIVO':'CANCELAR')}return d.type()==='prompt'?d.accept(p):d.accept()};page.on('dialog',auth);
 try{
 const download=page.waitForEvent('download');const operation=page.evaluate(()=>$('m2DeleteArchive').onclick()).catch(()=>{});await download;await expect.poll(()=>page.evaluate(()=>window.__deleteCommitted===true)).toBe(true);
 const pending=await e01Inventory(page),m=JSON.parse(Object.fromEntries(pending.entries)['@restore-config']);
 expect(m.kind).toBe('delete-archive-v2');expect(Object.keys(m).sort()).toEqual(['ct','iv','kind']);expect(JSON.stringify(m)).not.toContain('Institución ficticia');
 expect(pending.entries.filter(([k])=>!['@restore-config','@vault-v2'].includes(k))).toEqual(before.entries.filter(([k])=>k!=='@vault-v2'));expect(pending.local).toEqual(before.local);
 expect(await r022c3PendingSource(page,p,'delete-archive-v2')).toEqual({source:JSON.parse(Object.fromEntries(before.entries)['@vault-v2']),pending:'delete-archive-v2',targetMatchesSource:true});
 await page.reload();await operation;await expect(page.locator('#unlock')).toBeEnabled();await expect(page.locator('#repeatBox')).toBeHidden();await expect(page.locator('#gateStatus')).toContainText('Eliminación pendiente de autenticación');expect(await e01Inventory(page)).toEqual(pending);
 const attempt=async password=>{await page.locator('#secret').fill(password);await page.locator('#unlock').click();await expect.poll(()=>page.evaluate(()=>busy)).toBe(false)};
 await attempt('credencial ficticia incorrecta');expect(confirmations).toBe(1);expect(await e01Inventory(page)).toEqual(pending);
 allow=false;await attempt(p);expect(confirmations).toBe(2);await expect(page.locator('#gateStatus')).toContainText('Operación cancelada');expect(await e01Inventory(page)).toEqual(pending);
 allow=true;await attempt(p);expect(confirmations).toBe(3);await expect(page.locator('#repeatBox')).toBeVisible();await expect(page.locator('#gateStatus')).toContainText('Archivo local eliminado');
 expect(await page.evaluate(async()=>({keys:await storageKeys(),raw:await storageGet(),config:localStorage.getItem(configId),idle:m2IdleLimit,last:localStorage.getItem('parrodoc.lastBackup'),unrelated:localStorage.getItem('unrelated-fixture')}))).toEqual({keys:[],raw:null,config:null,idle:600000,last:null,unrelated:'keep'});
 console.log('R022C2_DELETE_REOPEN_OK source exact, wrong credential denied, cancellation exact, fresh written confirmation');
 }finally{page.off('dialog',auth)}
});

test('M2 R02.2c2 eliminación confirmada con fallo de limpieza conserva fuente y marcador y exige reintento autenticado',async({page,context})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await e01Unlock(page,p,true);
 await page.evaluate(async()=>{const row={id:'fixture-delete-quota',sacrament:'baptism',...Object.fromEntries(recordKeys.map(k=>[k,'fixture']))};await persistRows([row]);await photoWrite(row.id,{items:[],removed:[]},null);localStorage.setItem(configId,JSON.stringify({parish:'Institución ficticia',logo:'',letterhead:true}));localStorage.setItem(m2IdlePreference,'5');localStorage.setItem('parrodoc.lastBackup','2026-01-01')});
 const before=await e01Inventory(page),other=await context.newPage();try{
 await other.goto('http://127.0.0.1:8765/');await e01Unlock(other,p);
 await page.evaluate(()=>{const original=m2DeleteLocal;m2DeleteLocal=async(...args)=>{await original(...args);const remove=Storage.prototype.removeItem;Storage.prototype.removeItem=function(k){if(k===m2IdlePreference)throw new DOMException('fallo ficticio','QuotaExceededError');return remove.call(this,k)}}});
 const auth=d=>d.type()==='prompt'?d.accept(d.message().includes('ELIMINAR ARCHIVO')?'ELIMINAR ARCHIVO':p):d.accept();page.on('dialog',auth);other.on('dialog',auth);
 try{const dl=page.waitForEvent('download');await page.evaluate(()=>$('m2DeleteArchive').onclick());await dl;await expect(page.locator('#unlock')).toBeEnabled();await expect(page.locator('#gateStatus')).toContainText('limpieza pendiente');
 const pending=await e01Inventory(page);expect(pending.entries.filter(([k])=>!['@restore-config','@vault-v2'].includes(k))).toEqual(before.entries.filter(([k])=>k!=='@vault-v2'));expect(await r022c3PendingSource(page,p,'delete-archive-v2')).toEqual({source:JSON.parse(Object.fromEntries(before.entries)['@vault-v2']),pending:'delete-archive-v2',targetMatchesSource:true});expect(Object.fromEntries(pending.local)['parrodoc.institution.v1']).toBeUndefined();expect(Object.fromEntries(pending.local)['parrodoc.security.idleMinutes']).toBe('5');
 await expect(other.locator('#gate')).toBeVisible();await other.locator('#secret').fill(p);await other.locator('#unlock').click();await expect(other.locator('#repeatBox')).toBeVisible();await expect(other.locator('#gateStatus')).toContainText('Archivo local eliminado');expect(await other.evaluate(async()=>({raw:await storageGet(),keys:await storageKeys(),idle:localStorage.getItem(m2IdlePreference)}))).toEqual({raw:null,keys:[],idle:null});
 await page.reload();await expect(page.locator('#unlock')).toBeEnabled();await expect(page.locator('#repeatBox')).toBeVisible();
 console.log('R022C2_DELETE_PARTIAL_RETRY_OK full IDB source retained, partial local cleanup, other tab authenticated retry');
 }finally{page.off('dialog',auth);other.off('dialog',auth)}
 }finally{await other.close()}
});

test('M2 R02.2c2 marcador de eliminación: legado, adulteración, cruce de dominio, divergencia, revocación y replay',async({page})=>{
 test.setTimeout(90000);const p='credencial ficticia eliminación R022C2';
 await page.goto('http://127.0.0.1:8765/');await e01Unlock(page,p,true);
 await page.evaluate(async()=>{const row={id:'delete-guard-fixture',sacrament:'baptism',...Object.fromEntries(recordKeys.map(k=>[k,'fixture']))};await persistRows([row]);await photoWrite(row.id,{items:[],removed:[]},null);localStorage.setItem(configId,JSON.stringify({parish:'R022C2 INSTITUCION FICTICIA',logo:'',letterhead:true}));localStorage.setItem('unrelated-fixture','keep')});
 const base=await e01Inventory(page),proof=await page.evaluate(async()=>{const snap=await rcSnapshot();await m2DeleteLocal(snap);return (await rcPendingRestore()).marker});
 const intended=await e01Inventory(page);expect(intended.entries.filter(([k])=>!['@restore-config','@vault-v2'].includes(k))).toEqual(base.entries.filter(([k])=>k!=='@vault-v2'));expect(intended.local).toEqual(base.local);expect(await r022c3PendingSource(page,p,'delete-archive-v2')).toEqual({source:JSON.parse(Object.fromEntries(base.entries)['@vault-v2']),pending:'delete-archive-v2',targetMatchesSource:true});
 let prompts=0;const auth=d=>{prompts++;return d.type()==='prompt'?d.accept('ELIMINAR ARCHIVO'):d.accept()};page.on('dialog',auth);
 const attempt=async()=>{await page.locator('#secret').fill(p);await page.locator('#unlock').click();await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);await expect(page.locator('#gate')).toBeVisible()};
 const inject=async marker=>{await e03Marker(page,marker);const inv=await e01Inventory(page);await page.reload();return inv};
 try{
 for(const changed of [{...proof,ct:(proof.ct[0]==='A'?'B':'A')+proof.ct.slice(1)},{...proof,iv:(proof.iv[0]==='A'?'B':'A')+proof.iv.slice(1)},{...proof,kind:'restore-config-v2'}]){
  const inv=await inject(changed);if(changed.kind!==proof.kind){await expect(page.locator('#unlock')).toBeDisabled();await expect(page.locator('#gateStatus')).toContainText('El acceso está detenido')}else{await expect(page.locator('#unlock')).toBeEnabled();await attempt()}expect(await e01Inventory(page)).toEqual(inv);expect(prompts).toBe(0);
 }
 await e03Marker(page,proof);await page.evaluate(()=>localStorage.setItem(configId,'{"parish":"DIVERGENTE FICTICIA","logo":"","letterhead":true}'));const diverged=await e01Inventory(page);await page.reload();await attempt();expect(await e01Inventory(page)).toEqual(diverged);expect(prompts).toBe(0);
 await page.evaluate(value=>localStorage.setItem(configId,value),Object.fromEntries(intended.local)['parrodoc.institution.v1']);
 await page.evaluate(async()=>{const db=await photoDB();await new Promise((res,rej)=>{const tx=db.transaction('encrypted','readwrite');tx.objectStore('encrypted').put('fixture','r022c2-residual-extra');tx.oncomplete=res;tx.onabort=rej})});
 const extra=await e01Inventory(page);await page.reload();await attempt();expect(await e01Inventory(page)).toEqual(extra);expect(prompts).toBe(0);
 await page.evaluate(async()=>{const db=await photoDB();await new Promise((res,rej)=>{const tx=db.transaction('encrypted','readwrite');tx.objectStore('encrypted').delete('r022c2-residual-extra');tx.oncomplete=res;tx.onabort=rej})});
 await page.reload();await expect(page.locator('#unlock')).toBeEnabled();
 await page.evaluate(()=>{const original=m2DecryptJSON;m2DecryptJSON=async(...args)=>{const result=await original(...args);if(args[3])lockVault();return result}});
 await attempt();expect(await e01Inventory(page)).toEqual(intended);expect(prompts).toBe(0);
 await page.reload();await expect(page.locator('#unlock')).toBeEnabled();
 await page.evaluate(()=>{const original=IDBObjectStore.prototype.clear;IDBObjectStore.prototype.clear=function(...args){const req=original.apply(this,args);if(this.name==='encrypted')this.transaction.abort();return req}});
 await attempt();expect(prompts).toBe(1);await expect(page.locator('#gateStatus')).toContainText('no se ha confirmado el estado de los datos');const aborted=await e01Inventory(page);expect(aborted.entries).toEqual(intended.entries);expect(Object.fromEntries(aborted.local)['parrodoc.institution.v1']).toBeUndefined();expect(Object.fromEntries(aborted.local)['unrelated-fixture']).toBe('keep');
 await page.reload();await attempt();expect(prompts).toBe(2);await expect(page.locator('#repeatBox')).toBeVisible();expect(await page.evaluate(()=>storageKeys())).toEqual([]);
 // A previously authenticated deletion marker cannot authorize anything without its original encrypted source.
 const replay=await inject(proof);await expect(page.locator('#unlock')).toBeDisabled();await expect(page.locator('#gateStatus')).toContainText('El acceso está detenido');expect(await e01Inventory(page)).toEqual(replay);
 // A legacy deletion marker alone in an otherwise empty store must never clear local data.
 await page.evaluate(()=>localStorage.setItem(configId,'{"parish":"LEGADO FICTICIO","logo":"","letterhead":true}'));
 const legacy=await inject({raw:null,config:null,deleteArchive:true});await expect(page.locator('#unlock')).toBeDisabled();await expect(page.locator('#gateStatus')).toContainText('El acceso está detenido');expect(await e01Inventory(page)).toEqual(legacy);expect(prompts).toBe(2);
 expect(await page.evaluate(()=>localStorage.getItem('unrelated-fixture'))).toBe('keep');
 console.log('R022C2_DELETE_REJECT_OK legacy, replay, ciphertext, iv, cross-domain, local divergence, inventory divergence, revocation, clear abort and retry');
 }finally{page.off('dialog',auth)}
});

test('M2 creación simultánea en dos pestañas conserva exclusivamente el archivo ganador',async({page,context})=>{
 const p='credencial ficticia primera 123',q='credencial ficticia segunda 456',url='http://127.0.0.1:8765/';
 await page.goto(url);await expect(page.locator('#unlock')).toBeEnabled();const other=await context.newPage();
 try{
 await other.goto(url);await expect(other.locator('#unlock')).toBeEnabled();
 for(const [tab,password] of [[page,p],[other,q]]){await tab.locator('#secret').fill(password);await tab.locator('#repeatSecret').fill(password);await tab.evaluate(()=>{const original=storagePut;storagePut=async(...args)=>{window.__createReached=true;await new Promise(resolve=>window.__createRelease=resolve);return original(...args)}})}
 const first=page.evaluate(()=>$('unlock').onclick()),second=other.evaluate(()=>$('unlock').onclick());
 await expect.poll(()=>page.evaluate(()=>window.__createReached===true)).toBe(true);await expect.poll(()=>other.evaluate(()=>window.__createReached===true)).toBe(true);
 await page.evaluate(()=>window.__createRelease());await first;await expect(page.locator('#form')).toBeVisible();const raw=await page.evaluate(()=>storageGet());
 await other.evaluate(()=>window.__createRelease());await second;await expect(other.locator('#gate')).toBeVisible();expect(await other.evaluate(()=>vaultKey===null)).toBe(true);expect(await other.evaluate(()=>storageGet())).toBe(raw);
 expect(await page.evaluate(async({p,q,raw})=>{const salt=bytes(JSON.parse(raw).salt);let denied=false;try{await unseal(raw,await derive(q,salt))}catch{denied=true}return {winner:(await unseal(raw,await derive(p,salt))).length===0,denied}}, {p,q,raw})).toEqual({winner:true,denied:true});
 }finally{await other.close()}
});

test('M2 sin Web Locks rechaza operaciones críticas antes de autenticar o modificar',async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const result=await page.evaluate(async()=>{
 const before=await storageGet(),keys=await storageKeys(),cfg=localStorage.getItem(configId);
 const descriptor=Object.getOwnPropertyDescriptor(navigator,'locks'),originalPrompt=window.prompt,originalConfirm=window.confirm;let prompts=0;
 Object.defineProperty(navigator,'locks',{configurable:true,value:undefined});window.prompt=()=>{prompts++;return null};window.confirm=()=>true;
 try{
 await $('storageClean').onclick();await $('m2ChangePassword').onclick();await $('m2DeleteArchive').onclick();await $('backupRestore').onclick();await $('saveInstitution').onclick();
 return {prompts,raw:await storageGet()===before,keys:JSON.stringify(await storageKeys())===JSON.stringify(keys),config:localStorage.getItem(configId)===cfg,blocked:$('storageReport').textContent.includes('sin Web Locks')};
 }finally{if(descriptor)Object.defineProperty(navigator,'locks',descriptor);else delete navigator.locks;window.prompt=originalPrompt;window.confirm=originalConfirm}
 });
 expect(result).toEqual({prompts:0,raw:true,keys:true,config:true,blocked:true});
});

test('M2 reautenticación aplica retraso progresivo y no modifica archivo',async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const result=await page.evaluate(async p=>{
 const original=window.prompt,now=Date.now,before=await storageGet();let clock=now(),answer='incorrecta',prompts=0;const delays=[],blocked=[];Date.now=()=>clock;window.prompt=()=>{prompts++;return answer};
 try{
 for(let i=0;i<5;i++){try{await storageAuth('backup',{})}catch{}delays.push(revWait-clock);if(i>=2){const count=prompts;try{await storageAuth('backup',{})}catch(e){blocked.push(e.message==='Espera antes de reintentar'&&count===prompts)}clock=revWait+1}}
 answer=p;const target={};let grant=await storageAuth('backup',target);m2Consume(grant,'backup',target);
 return {delays,blocked,reset:revFailures===0,unchanged:await storageGet()===before,prompts};
 }finally{Date.now=now;window.prompt=original}
 },p);
 expect(result).toEqual({delays:[0,0,1000,2000,4000],blocked:[true,true,true],reset:true,unchanged:true,prompts:6});
});

test('M2 creación revocada dentro de transacción no deja archivo ni sesión',async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await expect(page.locator('#unlock')).toBeEnabled();
 await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);
 await page.evaluate(()=>{const original=storagePut;storagePut=async(...args)=>{const get=IDBObjectStore.prototype.getKey;IDBObjectStore.prototype.getKey=function(k){const request=get.call(this,k);if(k==='@restore-config'){IDBObjectStore.prototype.getKey=get;window.__creationRevoked=true;lockVault()}return request};try{return await original(...args)}finally{IDBObjectStore.prototype.getKey=get}}});
 await page.evaluate(()=>$('unlock').onclick());await expect(page.locator('#gate')).toBeVisible();
 expect(await page.evaluate(async()=>({reached:window.__creationRevoked===true,raw:await storageGet(),keys:await storageKeys(),locked:!vaultKey,secret:$('secret').value,repeat:$('repeatSecret').value}))).toEqual({reached:true,raw:null,keys:[],locked:true,secret:'',repeat:''});
});

test('M2 desbloqueo revocado por segunda pestaña no reactiva sesión ni altera archivo',async({page,context})=>{
 const p='credencial ficticia 123',url='http://127.0.0.1:8765/';await page.goto(url);await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const raw=await page.evaluate(()=>storageGet());const other=await context.newPage();
 try{
 await other.goto(url);await other.locator('#secret').fill(p);await other.locator('#unlock').click();await expect(other.locator('#form')).toBeVisible();
 await page.evaluate(()=>lockVault());await page.locator('#secret').fill(p);
 await page.evaluate(()=>{const original=unseal;unseal=async(...args)=>{const rows=await original(...args);window.__openReached=true;await new Promise(resolve=>window.__openRelease=resolve);return rows}});
 const operation=page.evaluate(()=>$('unlock').onclick());await expect.poll(()=>page.evaluate(()=>window.__openReached===true)).toBe(true);
 await other.evaluate(()=>m2ManualLock());await expect.poll(()=>page.evaluate(()=>pendingLock)).toBe(true);
 await page.evaluate(()=>window.__openRelease());await operation;await expect(page.locator('#gate')).toBeVisible();
 expect(await page.evaluate(async()=>({raw:await storageGet(),locked:!vaultKey,failures,secret:$('secret').value}))).toEqual({raw,locked:true,failures:0,secret:''});
 }finally{await other.close()}
});

test('M2 diagnósticos de acceso y seguridad no filtran secreto en interfaz ni consola',async({page})=>{
 const secret='credencial ficticia confidencial 92651',marker='ERROR PRIVADO FICTICIO 71942',events=[];
 page.on('console',m=>events.push(m.text()));page.on('pageerror',e=>events.push(e.message));
 await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(secret);await page.locator('#repeatSecret').fill(secret);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 await page.evaluate(()=>lockVault());await page.locator('#secret').fill('incorrecta');await page.locator('#unlock').click();await expect(page.locator('#secret')).toHaveValue('');
 await page.locator('#secret').fill(secret);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 await page.evaluate(async marker=>{const original=storageAuth;storageAuth=async()=>{throw Error(marker)};try{$('m2IdleMinutes').value='5';await $('m2IdleMinutes').onchange()}finally{storageAuth=original}},marker);
 await expect(page.locator('#m2SecurityStatus')).toContainText('No se pudo completar');
 const ui=await page.locator('body').innerText();expect(ui).not.toContain(secret);expect(ui).not.toContain(marker);
 expect(events.join('\n')).not.toContain(secret);expect(events.join('\n')).not.toContain(marker);
});

test('M2 corrección y anulación offline requieren credencial y conservan historia',async({page,context})=>{
 const p='credencial ficticia 123',original='Persona ficticia inicial',corrected='Persona ficticia corregida';
 const auth=d=>d.type()==='prompt'?d.accept(p):d.accept();page.on('dialog',auth);
 const fill=(id,v)=>page.locator('#'+id).fill(v),click=id=>page.locator('#'+id).click(),nav=view=>page.locator('#nav button[data-view="'+view+'"]').click();
 const raw=()=>page.evaluate(()=>storageGet());
 try{
 await page.goto('http://127.0.0.1:8765/');await fill('secret',p);await fill('repeatSecret',p);await click('unlock');await expect(page.locator('#form')).toBeVisible();
 await nav('settings');for(const [k,v] of Object.entries({parish:'Parroquia ficticia',place:'Lugar ficticio',priest:'Sacerdote ficticio'}))await fill(k,v);await click('saveInstitution');await expect.poll(()=>page.evaluate(()=>backupConfig()?.parish)).toBe('Parroquia ficticia');
 await nav('sac');for(const [k,v] of Object.entries({person:original,volume:'VII',folio:'023',record:'0042',act:'Partida ficticia',date:'2026-01-01'}))await fill(k,v);
 await click('archiveSave');await expect.poll(()=>page.evaluate(()=>vaultRows.length)).toBe(1);await click('preview');await click('issueCommit');await expect.poll(()=>page.evaluate(()=>vaultRows[0].expeditions?.length)).toBe(1);
 await context.setOffline(true);expect(await page.evaluate(()=>navigator.onLine)).toBe(false);const before=await raw();
 await nav('archive');await page.locator('#archiveList').getByRole('button',{name:'Corregir',exact:true}).click();await fill('person',corrected);await fill('date','2026-01-01');await fill('revReason','Motivo ficticio');
 await click('archiveSave');await click('revClose');expect(await raw()).toBe(before);
 await click('archiveSave');await fill('revPassword','incorrecta');await click('revConfirm');await expect(page.locator('#revMessage')).toContainText('Contraseña incorrecta');expect(await raw()).toBe(before);
 await fill('revPassword',p);await click('revConfirm');await expect.poll(()=>page.evaluate(()=>vaultRows[0].person)).toBe(corrected);
 await click('histNav');const an=()=>page.locator('#histList').getByRole('button',{name:'Anular expedición',exact:true}).click();await an();await click('anCancel');const correctedRaw=await raw();await an();
 await page.locator('#anReason').selectOption({index:1});await fill('anWhy','Justificación ficticia');await fill('anWho','Responsable ficticio');await page.locator('#anAccept').check();
 await fill('anPass','incorrecta');await click('anConfirm');await expect(page.locator('#anStatus')).toContainText('Contraseña incorrecta');expect(await raw()).toBe(correctedRaw);
 await fill('anPass',p);await click('anConfirm');await expect.poll(()=>page.evaluate(()=>vaultRows[0].expeditions[0].status)).toBe('void');
 expect(await page.evaluate(async()=>{const [row]=await unseal(await storageGet(),vaultKey);return {previous:row.revisions[0].before.person,issued:row.expeditions[0].data.person,now:row.person,why:row.expeditions[0].annulment.why}})).toEqual({previous:original,issued:original,now:corrected,why:'Justificación ficticia'});
 }finally{page.off('dialog',auth);await context.setOffline(false)}
});

test('M2 exportación documental offline: CSV y PDF exigen autorización separada',async({page,context})=>{
 const p='credencial ficticia 123';await page.addInitScript(()=>{window.print=()=>{window.__m2Print=(window.__m2Print||0)+1}});
 await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 await context.setOffline(true);let response=null,prompts=0;const auth=d=>{if(d.type()==='prompt'){prompts++;return response===null?d.dismiss():d.accept(response)}return d.accept()};page.on('dialog',auth);
 try{
 await page.locator('#daNav').click();await expect(page.locator('#daPanel')).toBeVisible();
 for(const id of ['daIndex','daReport','daCSV']){await page.evaluate(id=>$ (id).onclick(),id);await expect(page.locator('#daDialog')).not.toBeVisible()}
 response='incorrecta';await page.evaluate(()=>$('daIndex').onclick());await expect(page.locator('#daWarning')).toContainText('Contraseña incorrecta');await expect(page.locator('#daDialog')).not.toBeVisible();
 response=p;await page.evaluate(()=>$('daIndex').onclick());await expect(page.locator('#daDialog')).toBeVisible();await page.locator('#daPrint').click();await expect.poll(()=>page.evaluate(()=>window.__m2Print)).toBe(1);await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 await page.evaluate(()=>$('daReport').onclick());await expect(page.locator('#daDialog')).toBeVisible();await expect(page.locator('#daPreview')).toContainText('Informe de actividad documental');await expect(page.locator('#daPreview table').first()).toBeVisible();await page.locator('#daClose').click();
 const dl=page.waitForEvent('download');await page.evaluate(()=>$('daCSV').onclick());expect((await dl).suggestedFilename()).toBe('ParroDoc-indice.csv');expect(prompts).toBe(7);
 await page.evaluate(()=>{const original=storageAuth;storageAuth=async(...args)=>{const grant=await original(...args);lockVault();return grant}});
 await page.evaluate(()=>$('daIndex').onclick());await expect(page.locator('#gate')).toBeVisible();await expect(page.locator('#daDialog')).not.toBeVisible();expect(await page.evaluate(()=>$('daPreview').childNodes.length)).toBe(0);
 }finally{page.off('dialog',auth);await context.setOffline(false)}
});

test('M2 respaldo y restauración offline conservan datos y exigen autorización',async({page,context})=>{
 const p='credencial ficticia 123',backup='respaldo ficticio independiente 789',url='http://127.0.0.1:8765/';
 await page.goto(url);await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const fixture=await page.evaluate(async()=>{const row={id:'fixture-offline-restore',sacrament:'baptism',...Object.fromEntries(recordKeys.map(k=>[k,'fixture']))};await persistRows([row]);return row});
 await page.evaluate(()=>navigator.serviceWorker.ready);await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);await context.setOffline(true);
 let answer=p,cancelRestore=false;const handler=d=>{if(d.type()==='prompt')return d.accept(d.message().includes('Confirma la contraseña de acceso')?answer:backup);return d.type()==='confirm'&&cancelRestore?d.dismiss():d.accept()};page.on('dialog',handler);
 try{
 await page.locator('#nav button[data-view="settings"]').click();await page.locator('#backupPass').fill(backup);await page.locator('#backupRepeat').fill(backup);
 const dl=page.waitForEvent('download');await page.locator('#backupCreate').click();const file=await dl;await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 await page.evaluate(async()=>{await persistRows([])});const before=await page.evaluate(()=>storageGet());
 await page.locator('#backupFile').setInputFiles(await file.path());await page.locator('#restorePass').fill(backup);await page.locator('#backupVerify').click();await expect(page.locator('#backupRestore')).toBeEnabled();
 cancelRestore=true;await page.evaluate(()=>$('backupRestore').onclick());await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);expect(await page.evaluate(()=>storageGet())).toBe(before);await expect(page.locator('#backupRestore')).toBeEnabled();
 cancelRestore=false;answer='incorrecta';await page.evaluate(()=>$('backupRestore').onclick());await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);await expect(page.locator('#backupStatus')).toContainText('Contraseña incorrecta');expect(await page.evaluate(()=>storageGet())).toBe(before);await expect(page.locator('#backupRestore')).toBeEnabled();
 answer=p;const preventive=page.waitForEvent('download',{timeout:10000});await page.locator('#backupRestore').click();const preventiveFile=await preventive;expect(preventiveFile.suggestedFilename()).toMatch(/^ParroDoc-respaldo-.*\.json$/);await expect(page.locator('#gate')).toBeVisible();
 await page.locator('#secret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();expect(await page.evaluate(()=>vaultRows)).toEqual([fixture]);
 }finally{page.off('dialog',handler);await context.setOffline(false)}
});

test('M2 cambio de contraseña y eliminación offline con respaldo preventivo independiente',async({page,context})=>{
 const p='credencial ficticia 123',next='nueva credencial ficticia 456',backup='respaldo ficticio independiente 789';
 await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const original=await page.evaluate(async()=>{const row={id:'fixture-offline-sensitive',sacrament:'baptism',...Object.fromEntries(recordKeys.map(k=>[k,'fixture']))};await persistRows([row]);return vaultRaw});
 await context.setOffline(true);let answer='incorrecta';const handler=d=>{if(d.type()!=='prompt')return d.accept();const m=d.message();return d.accept(m.includes('Confirma la contraseña de acceso')?answer:m.includes('ELIMINAR ARCHIVO')?'ELIMINAR ARCHIVO':m.includes('respaldo preventivo')?backup:next)};page.on('dialog',handler);
 try{
 await page.evaluate(()=>$('m2ChangePassword').onclick());expect(await page.evaluate(()=>storageGet())).toBe(original);
 answer=p;let dl=page.waitForEvent('download');await page.evaluate(()=>$('m2ChangePassword').onclick());await dl;await expect(page.locator('#gate')).toBeVisible();
 await page.locator('#secret').fill(next);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();expect(await page.evaluate(()=>vaultRows[0].id)).toBe('fixture-offline-sensitive');
 const rotated=await page.evaluate(()=>storageGet());answer=p;await page.evaluate(()=>$('m2DeleteArchive').onclick());expect(await page.evaluate(()=>storageGet())).toBe(rotated);
 answer=next;dl=page.waitForEvent('download');await page.evaluate(()=>$('m2DeleteArchive').onclick());const file=await dl;await expect(page.locator('#gate')).toBeVisible();expect(await page.evaluate(()=>storageGet())).toBeNull();
 const raw=require('node:fs').readFileSync(await file.path(),'utf8');expect(await page.evaluate(async({raw,backup})=>(await readBackup(raw,backup)).rows[0].id,{raw,backup})).toBe('fixture-offline-sensitive');
 }finally{page.off('dialog',handler);await context.setOffline(false)}
});

test('M2 configuración institucional offline exige credencial y conserva cambios autorizados',async({page,context})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 await page.evaluate(()=>navigator.serviceWorker.ready);await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);await context.setOffline(true);
 let mode='cancel',prompts=0;const handler=d=>{if(d.type()==='prompt'){prompts++;return mode==='cancel'?d.dismiss():d.accept(mode==='wrong'?'incorrecta':p)}return d.accept()};page.on('dialog',handler);
 try{
 expect(await page.evaluate(()=>navigator.onLine)).toBe(false);await page.locator('#nav button[data-view="settings"]').click();
 const before=await page.evaluate(async()=>({config:localStorage.getItem(configId),raw:await storageGet()}));
 for(const [k,v] of Object.entries({parish:'Parroquia ficticia offline',place:'Lugar ficticio',priest:'Sacerdote ficticio'}))await page.locator('#'+k).fill(v);
 const save=()=>page.evaluate(()=>$('saveInstitution').onclick());
 await save();expect(await page.evaluate(()=>localStorage.getItem(configId))).toBe(before.config);
 mode='wrong';await save();expect(await page.evaluate(()=>localStorage.getItem(configId))).toBe(before.config);
 mode='correct';await save();await expect(page.locator('#configStatus')).toContainText('Configuración guardada');expect(prompts).toBe(3);
 const saved=await page.evaluate(()=>backupConfig());expect(saved.parish).toBe('Parroquia ficticia offline');expect(await page.evaluate(()=>storageGet())).toBe(before.raw);
 await page.reload();await expect(page.locator('#unlock')).toBeEnabled();await page.locator('#secret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 expect(await page.evaluate(()=>backupConfig())).toEqual(saved);expect(await page.evaluate(()=>v('parish'))).toBe(saved.parish);
 }finally{page.off('dialog',handler);await context.setOffline(false)}
});

test('M2 PDOC offline: respaldo y restauración autorizados conservan registros y fotos',async({page,context})=>{
 const p='credencial ficticia 123',backup='respaldo independiente ficticio 789';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const original=await page.evaluate(async()=>{const row={id:'fixture-pdoc-offline',sacrament:'baptism',...Object.fromEntries(recordKeys.map(k=>[k,'fixture']))};await persistRows([row]);const photo={items:[{id:'photo-pdoc',kind:photoKinds[0],data:'data:image/png;base64,AA=='}],removed:[]};await photoWrite(row.id,photo,null);return {row,photo}});
 await page.evaluate(()=>navigator.serviceWorker.ready);await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);await context.setOffline(true);
 let mode='cancel',downloads=0;page.on('download',()=>downloads++);const handler=d=>{if(d.type()==='prompt'){if(d.message().includes('Confirma la contraseña de acceso'))return mode==='cancel'?d.dismiss():d.accept(mode==='wrong'?'incorrecta':p);return d.accept(backup)}return d.accept()};page.on('dialog',handler);
 try{
 expect(await page.evaluate(()=>navigator.onLine)).toBe(false);await page.locator('#nav button[data-view="settings"]').click();
 const fillBackup=async()=>{await page.locator('#backupPass').fill(backup);await page.locator('#backupRepeat').fill(backup)};
 const before=await page.evaluate(()=>storageGet());
 await fillBackup();await page.evaluate(()=>$('blockBackup').onclick());expect(downloads).toBe(0);expect(await page.evaluate(()=>storageGet())).toBe(before);
 mode='wrong';await fillBackup();await page.evaluate(()=>$('blockBackup').onclick());await expect(page.locator('#backupStatus')).toContainText('Contraseña incorrecta');expect(downloads).toBe(0);
 mode='correct';await fillBackup();const dl=page.waitForEvent('download',{timeout:10000});await page.evaluate(()=>$('blockBackup').onclick());const file=await dl;expect(file.suggestedFilename()).toMatch(/\.pdoc$/);
 await page.evaluate(async()=>{await persistRows([])});const changed=await page.evaluate(()=>storageGet());
 await page.locator('#backupFile').setInputFiles(await file.path());await page.locator('#restorePass').fill(backup);await page.locator('#backupVerify').click();await expect(page.locator('#backupRestore')).toBeEnabled();await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 mode='cancel';await page.evaluate(()=>$('backupRestore').onclick());expect(await page.evaluate(()=>storageGet())).toBe(changed);expect(downloads).toBe(1);
 mode='correct';const preventive=page.waitForEvent('download',{timeout:10000});await page.locator('#backupRestore').click();await preventive;await expect(page.locator('#gate')).toBeVisible();
 await page.locator('#secret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 expect(await page.evaluate(async()=>{const d=await photoRead('fixture-pdoc-offline');return {row:vaultRows[0],photo:{items:d.items,removed:d.removed}}})).toEqual(original);
 }finally{page.off('dialog',handler);await context.setOffline(false)}
});

test('M2 índices administrativos offline protegen datos reales de fixture y respetan filtro',async({page,context})=>{
 const p='credencial ficticia 123',included='Persona ficticia seleccionada',excluded='Persona ficticia excluida';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 await page.evaluate(async({included,excluded})=>{const base=Object.fromEntries(recordKeys.map(k=>[k,'']));await persistRows([{...base,id:'fixture-admin-a',sacrament:'prebaptism',person:included,issueDate:'2026-01-01'},{...base,id:'fixture-admin-b',sacrament:'prebaptism',person:excluded,issueDate:'2026-01-02'}])},{included,excluded});
 await context.setOffline(true);let mode='cancel',downloads=0;page.on('download',()=>downloads++);const handler=d=>d.type()==='prompt'?(mode==='cancel'?d.dismiss():d.accept(mode==='wrong'?'incorrecta':p)):d.accept();page.on('dialog',handler);
 try{
 expect(await page.evaluate(()=>navigator.onLine)).toBe(false);await page.locator('#nav button[data-view="admin"]').click();await page.locator('#adminQuery').fill('seleccionada');await expect(page.locator('#adminList')).toContainText(included);await expect(page.locator('#adminList')).not.toContainText(excluded);
 const run=id=>page.evaluate(id=>$(id).onclick(),id);
 await run('adminCSV');await run('adminPDF');expect(downloads).toBe(0);await expect(page.locator('#paper')).not.toContainText(included);
 mode='wrong';await run('adminCSV');await run('adminPDF');expect(downloads).toBe(0);await expect(page.locator('#paper')).not.toContainText(included);
 mode='correct';const dl=page.waitForEvent('download',{timeout:10000});await run('adminCSV');const file=await dl;const csv=require('node:fs').readFileSync(await file.path(),'utf8');expect(csv).toContain(included);expect(csv).not.toContain(excluded);
 await run('adminPDF');await expect(page.locator('#paper')).toContainText('ÍNDICE ADMINISTRATIVO');await expect(page.locator('#paper')).toContainText(included);await expect(page.locator('#paper')).not.toContainText(excluded);
 await page.evaluate(()=>lockVault());await expect(page.locator('#paper')).toBeEmpty();
 }finally{page.off('dialog',handler);await context.setOffline(false)}
});

test('M2 C01 pagehide y pageshow purgan borrador, configuración, vistas y autorización anterior',async({page})=>{
 const p='credencial ficticia 123',marker='DATO CONFIDENCIAL FICTICIO C01';
 await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const result=await page.evaluate(async marker=>{
 const raw=await storageGet(),key=vaultKey,object={},grant=m2Grant(key,vaultRaw,'backup',object),generation=m2Generation;
 $('person').value=marker;$('act').value=marker;$('parish').value=marker;$('revReason').value=marker;$('backupPass').value=marker;
 $('globalResults').textContent=marker;$('adminList').textContent=marker;$('paper').textContent=marker;$('daPreview').textContent=marker;
 $('photoImage').src='data:image/png;base64,AA==';
 window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
 window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
 let denied=false;try{m2Consume(grant,'backup',object)}catch{denied=true}
 return {locked:!vaultKey&&vaultRows.length===0&&vaultRaw===null,gate:!$('gate').hidden,hidden:$('form').hidden,generation:m2Generation>generation,denied,raw:await storageGet()===raw,fields:['person','act','parish','revReason','backupPass'].every(id=>!$(id).value),views:['globalResults','adminList','paper','daPreview'].every(id=>!$(id).textContent),photo:!$('photoImage').hasAttribute('src'),baseline:baseline==='',notice:$('gateStatus').textContent.includes('cambios sin guardar')};
 },marker);
 expect(result).toEqual({locked:true,gate:true,hidden:true,generation:true,denied:true,raw:true,fields:true,views:true,photo:true,baseline:true,notice:true});
 await page.locator('#secret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();expect(await page.evaluate(marker=>!$('person').value&&!$('act').value&&$('parish').value!==marker,marker)).toBe(true);
});

test('M2 C01 pagehide durante cifrado de respaldo revoca descarga y limpia inmediatamente',async({page})=>{
 const p='credencial ficticia 123',backup='respaldo ficticio independiente 789';
 await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 let downloads=0;page.on('download',()=>downloads++);const auth=d=>d.type()==='prompt'?d.accept(p):d.accept();page.on('dialog',auth);
 try{
 const raw=await page.evaluate(()=>storageGet());
 await page.evaluate(backup=>{$('backupPass').value=backup;$('backupRepeat').value=backup;const original=m2EncryptJSON;m2EncryptJSON=async(...args)=>{window.__c01Reached=true;await new Promise(resolve=>window.__c01Release=resolve);return original(...args)}},backup);
 const operation=page.evaluate(()=>$('backupCreate').onclick());await expect.poll(()=>page.evaluate(()=>window.__c01Reached===true)).toBe(true);
 const during=await page.evaluate(()=>{$('person').value='BORRADOR FICTICIO';$('parish').value='PARROQUIA FICTICIA';$('paper').textContent='VISTA FICTICIA';window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));return {pending:pendingLock,hidden:$('form').hidden,fields:['person','parish','backupPass','backupRepeat'].every(id=>!$(id).value),paper:!$('paper').textContent}});
 expect(during).toEqual({pending:true,hidden:true,fields:true,paper:true});
 await page.evaluate(()=>window.__c01Release());await operation;await expect(page.locator('#gate')).toBeVisible();
 expect(await page.evaluate(async raw=>({locked:!vaultKey&&vaultRaw===null&&vaultRows.length===0,unchanged:await storageGet()===raw,busy,pending:pendingLock}),raw)).toEqual({locked:true,unchanged:true,busy:false,pending:false});
 expect(downloads).toBe(0);
 }finally{page.off('dialog',auth)}
});

test('M2 C02 configuración obsoleta en otra pestaña no sobrescribe versión autorizada',async({page,context})=>{
 const p='credencial ficticia 123',url='http://127.0.0.1:8765/';await page.goto(url);await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const other=await context.newPage();let prompts=0;const auth=d=>{if(d.type()==='prompt'){prompts++;return d.accept(p)}return d.accept()};page.on('dialog',auth);other.on('dialog',auth);
 try{
 await other.goto(url);await other.locator('#secret').fill(p);await other.locator('#unlock').click();await expect(other.locator('#form')).toBeVisible();
 for(const tab of [page,other])await tab.locator('#nav button[data-view="settings"]').click();
 await page.locator('#parish').fill('Parroquia ficticia autorizada');await other.locator('#parish').fill('Parroquia ficticia obsoleta');
 const raw=await page.evaluate(()=>storageGet());
 await page.evaluate(()=>$('saveInstitution').onclick());await expect(page.locator('#configStatus')).toContainText('Configuración guardada');
 const saved=await page.evaluate(()=>localStorage.getItem(configId));expect(JSON.parse(saved).parish).toBe('Parroquia ficticia autorizada');
 await other.evaluate(()=>$('saveInstitution').onclick());await expect(other.locator('#configStatus')).toContainText('Archivo cambiado en otra pestaña');expect(prompts).toBe(1);
 expect(await other.evaluate(()=>localStorage.getItem(configId))).toBe(saved);
 await other.evaluate(()=>lockVault());await other.locator('#secret').fill(p);await other.locator('#unlock').click();await expect(other.locator('#form')).toBeVisible();await other.locator('#nav button[data-view="settings"]').click();
 await expect(other.locator('#parish')).toHaveValue('Parroquia ficticia autorizada');await other.locator('#parish').fill('Parroquia ficticia nueva');
 await other.evaluate(()=>$('saveInstitution').onclick());await expect(other.locator('#configStatus')).toContainText('Configuración guardada');expect(prompts).toBe(2);
 expect(await page.evaluate(()=>backupConfig().parish)).toBe('Parroquia ficticia nueva');expect(await page.evaluate(()=>storageGet())).toBe(raw);
 }finally{page.off('dialog',auth);other.off('dialog',auth);await other.close()}
});

for(const scenario of ['selection','external-config','lock'])test('M2 C02 guardado institucional revocado durante autenticación: '+scenario,async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 await page.locator('#nav button[data-view="settings"]').click();await page.locator('#parish').fill('Parroquia ficticia propuesta');
 const before=await page.evaluate(async()=>({raw:await storageGet(),config:localStorage.getItem(configId)}));
 const auth=d=>d.type()==='prompt'?d.accept(p):d.accept();page.on('dialog',auth);
 try{
 await page.evaluate(()=>{const original=storageAuth;storageAuth=async(...args)=>{let token=await original(...args);window.__c02Reached=true;await new Promise(resolve=>window.__c02Release=resolve);return token}});
 const operation=page.evaluate(()=>$('saveInstitution').onclick());await expect.poll(()=>page.evaluate(()=>window.__c02Reached===true)).toBe(true);
 expect(await page.evaluate(()=>busy&&$('saveInstitution').disabled)).toBe(true);
 const external=await page.evaluate(scenario=>{if(scenario==='selection')$('parish').value='Parroquia ficticia no autorizada';if(scenario==='external-config'){const cfg={...JSON.parse(m2InstitutionSelection()),parish:'Parroquia ficticia externa'};localStorage.setItem(configId,JSON.stringify(cfg));return JSON.stringify(cfg)}if(scenario==='lock')lockVault();return null},scenario);
 await page.evaluate(()=>window.__c02Release());await operation;
 expect(await page.evaluate(()=>storageGet())).toBe(before.raw);expect(await page.evaluate(()=>localStorage.getItem(configId))).toBe(scenario==='external-config'?external:before.config);
 expect(await page.evaluate(()=>busy)).toBe(false);
 if(scenario==='lock'){await expect(page.locator('#gate')).toBeVisible();expect(await page.evaluate(()=>!vaultKey&&!$('parish').value)).toBe(true)}
 else await expect(page.locator('#configStatus')).toContainText(scenario==='selection'?'Los datos cambiaron':'Archivo cambiado en otra pestaña');
 }finally{page.off('dialog',auth)}
});

for(const scenario of ['admin-csv','admin-pdf','document-csv','document-index','document-report'])test('M2 C03 cambio de selección durante autenticación revoca exportación: '+scenario,async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 let downloads=0;page.on('download',()=>downloads++);const auth=d=>d.type()==='prompt'?d.accept(p):d.accept();page.on('dialog',auth);
 try{
 const admin=scenario.startsWith('admin'),id=({'admin-csv':'adminCSV','admin-pdf':'adminPDF','document-csv':'daCSV','document-index':'daIndex','document-report':'daReport'})[scenario];
 if(admin){await page.locator('#nav button[data-view="admin"]').click();await page.locator('#adminQuery').fill('selección ficticia inicial')}
 else{await page.locator('#daNav').click();await expect(page.locator('#daPanel')).toBeVisible();await page.locator('#daQuery').fill('selección ficticia inicial')}
 const raw=await page.evaluate(()=>storageGet());
 await page.evaluate(()=>{const original=storageAuth;storageAuth=async(...args)=>{let grant=await original(...args);window.__c03Reached=true;await new Promise(resolve=>window.__c03Release=resolve);return grant}});
 const operation=page.evaluate(id=>$(id).onclick(),id);await expect.poll(()=>page.evaluate(()=>window.__c03Reached===true)).toBe(true);
 await page.evaluate(({admin,scenario})=>{if(admin)$('adminQuery').value='selección ficticia modificada';else if(scenario==='document-report')$('daReportType').value=$('daReportType').value==='issue'?'all':'issue';else $('daQuery').value='selección ficticia modificada'},{admin,scenario});
 await page.evaluate(()=>window.__c03Release());await operation;
 expect(downloads).toBe(0);expect(await page.evaluate(()=>storageGet())).toBe(raw);
 expect(await page.evaluate(()=>!busy&&!$('daDialog').open&&!$('daPreview').textContent&&!$('paper').textContent)).toBe(true);
 if(!admin)await expect(page.locator('#daWarning')).toContainText('Los datos cambiaron');
 }finally{page.off('dialog',auth)}
});

test('M2 C03 vista PDF documental no imprime tras modificación de filtros',async({page})=>{
 const p='credencial ficticia 123';await page.addInitScript(()=>{window.print=()=>{window.__c03Print=(window.__c03Print||0)+1}});await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const auth=d=>d.type()==='prompt'?d.accept(p):d.accept();page.on('dialog',auth);
 try{
 await page.locator('#daNav').click();await expect(page.locator('#daPanel')).toBeVisible();
 await page.evaluate(()=>$('daIndex').onclick());await expect(page.locator('#daDialog')).toBeVisible();
 await page.evaluate(()=>{$('daQuery').value='filtro modificado';return $('daPrint').onclick()});
 await expect(page.locator('#daDialog')).not.toBeVisible();await expect(page.locator('#daWarning')).toContainText('Los datos cambiaron');expect(await page.evaluate(()=>window.__c03Print||0)).toBe(0);
 expect(await page.evaluate(()=>daAuthorizedPreview===null&&!$('daPreview').textContent&&!$('daPrintArea').textContent)).toBe(true);
 await page.evaluate(()=>$('daIndex').onclick());await expect(page.locator('#daDialog')).toBeVisible();await page.locator('#daPrint').click();await expect.poll(()=>page.evaluate(()=>window.__c03Print)).toBe(1);await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 expect(await page.evaluate(()=>daAuthorizedPreview===null&&!$('daPreview').textContent&&!$('daPrintArea').textContent)).toBe(true);
 }finally{page.off('dialog',auth)}
});

for(const scenario of ['local-revocation','config-failure','normal'])test('M2 C04 restauración confirmada invalida todas las pestañas: '+scenario,async({page,context})=>{
 const p='credencial ficticia 123',url='http://127.0.0.1:8765/';
 await page.goto(url);await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const fixture=await page.evaluate(async()=>{let old={id:'fixture-before-c04',sacrament:'baptism',...Object.fromEntries(recordKeys.map(k=>[k,'fixture anterior']))};await persistRows([old]);let row={...old,id:'fixture-restored-c04',person:'Persona ficticia restaurada'};let config={...JSON.parse(m2InstitutionSelection()),parish:'Institución ficticia restaurada'};return {row,config,raw:vaultRaw}});
 const other=await context.newPage();const auth=d=>d.type()==='prompt'?d.accept(p):d.accept();page.on('dialog',auth);
 try{
 await other.goto(url);await other.locator('#secret').fill(p);await other.locator('#unlock').click();await expect(other.locator('#form')).toBeVisible();
 await other.evaluate(()=>{window.__c04Object={};window.__c04Grant=m2Grant(vaultKey,vaultRaw,'backup',window.__c04Object);$('person').value='BORRADOR FICTICIO';$('paper').textContent='VISTA FICTICIA'});
 await page.evaluate(({fixture,scenario})=>{
 verified={data:{version:1,created:new Date().toISOString(),rows:[fixture.row],photos:[],config:fixture.config},expected:vaultRaw,config:localStorage.getItem(configId)};$('backupRestore').disabled=false;
 const put=storagePut;storagePut=async(...args)=>{await put(...args);window.__c04Committed=true;if(scenario==='local-revocation')lockVault();if(scenario==='config-failure'){const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===configId)throw new DOMException('Cuota ficticia','QuotaExceededError');return original.call(this,k,v)};window.__c04Recover=()=>{Storage.prototype.setItem=original}}};
 },{fixture,scenario});
 const download=page.waitForEvent('download',{timeout:10000});await page.evaluate(()=>$('backupRestore').onclick());await download;
 await expect(page.locator('#gate')).toBeVisible();await expect(other.locator('#gate')).toBeVisible();
 expect(await page.evaluate(()=>window.__c04Committed===true&&!vaultKey&&!busy)).toBe(true);
 expect(await other.evaluate(()=>{let denied=false;try{m2Consume(window.__c04Grant,'backup',window.__c04Object)}catch{denied=true}return denied&&!vaultKey&&!$('person').value&&!$('paper').textContent})).toBe(true);
 await expect(page.locator('#gateStatus')).toContainText('configuración pendiente');
 expect(await page.evaluate(async()=> (await storageKeys()).includes('@restore-config'))).toBe(true);
 if(scenario==='config-failure'){
  await page.locator('#secret').fill(p);await page.locator('#unlock').click();await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
  await expect(page.locator('#gate')).toBeVisible();expect(await page.evaluate(async()=> (await storageKeys()).includes('@restore-config'))).toBe(true);
  await page.evaluate(()=>window.__c04Recover())
 }
 await page.locator('#secret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 expect(await page.evaluate(async()=>({rows:vaultRows,config:backupConfig(),marker:(await storageKeys()).includes('@restore-config')}))).toEqual({rows:[fixture.row],config:fixture.config,marker:false});
 expect(await page.evaluate(()=>storageGet())).not.toBe(fixture.raw);
 }finally{page.off('dialog',auth);await other.close()}
});

for(const route of ['institution','security','json','pdoc','admin-csv','document-index'])test('M2 C04 autorización caducada rechazada en ruta real: '+route,async({page})=>{
 const p='credencial ficticia 123';await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 let downloads=0,dialogs=[];page.on('download',()=>downloads++);const auth=d=>{dialogs.push(d.message());return d.type()==='prompt'?d.accept(p):d.accept()};page.on('dialog',auth);
 try{
 if(route==='admin-csv')await page.locator('#nav button[data-view="admin"]').click();else if(route==='document-index')await page.locator('#daNav').click();else await page.locator('#nav button[data-view="settings"]').click();
 const before=await page.evaluate(async()=>({raw:await storageGet(),config:localStorage.getItem(configId),idle:localStorage.getItem(m2IdlePreference),last:localStorage.getItem('parrodoc.lastBackup')}));
 await page.evaluate(()=>{const original=storageAuth;storageAuth=async(...args)=>{const grant=await original(...args);m2Grants.get(grant).expires=performance.now()-1;window.__expiredReached=true;return grant}});
 if(route==='institution'){await page.locator('#parish').fill('Parroquia ficticia no autorizada');await page.evaluate(()=>$('saveInstitution').onclick());await expect(page.locator('#configStatus')).toContainText('Autorización inválida')}
 if(route==='security'){await page.evaluate(()=>{$('m2IdleMinutes').value='5';return $('m2IdleMinutes').onchange()});await expect(page.locator('#m2SecurityStatus')).toContainText('Autorización inválida')}
 if(route==='json'||route==='pdoc'){await page.locator('#backupPass').fill(p);await page.locator('#backupRepeat').fill(p);await page.evaluate(id=>$(id).onclick(),route==='json'?'backupCreate':'blockBackup');await expect(page.locator('#backupStatus')).toContainText('Autorización inválida')}
 if(route==='admin-csv'){await page.evaluate(()=>$('adminCSV').onclick());expect(dialogs).toContain('Autorización inválida')}
 if(route==='document-index'){await page.evaluate(()=>$('daIndex').onclick());await expect(page.locator('#daWarning')).toContainText('Autorización inválida')}
 expect(await page.evaluate(async()=>({raw:await storageGet(),config:localStorage.getItem(configId),idle:localStorage.getItem(m2IdlePreference),last:localStorage.getItem('parrodoc.lastBackup')}))).toEqual(before);
 expect(await page.evaluate(()=>window.__expiredReached===true&&!busy&&!$('daDialog').open)).toBe(true);expect(downloads).toBe(0);
 }finally{page.off('dialog',auth)}
});

for(const format of ['json','pdoc'])test('M2 C04 respaldo verificado no descarga tras cambio concurrente de archivo: '+format,async({page,context})=>{
 const p='credencial ficticia 123',url='http://127.0.0.1:8765/';await page.goto(url);await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const other=await context.newPage();let downloads=0;page.on('download',()=>downloads++);const auth=d=>d.type()==='prompt'?d.accept(p):d.accept();page.on('dialog',auth);
 try{
 await other.goto(url);await other.locator('#secret').fill(p);await other.locator('#unlock').click();await expect(other.locator('#form')).toBeVisible();await page.locator('#nav button[data-view="settings"]').click();
 await page.locator('#backupPass').fill(p);await page.locator('#backupRepeat').fill(p);
 await page.evaluate(format=>{const original=format==='json'?readBackup:blockRead;const wrapped=async(...args)=>{let data=await original(...args);window.__c04BackupVerified=true;await new Promise(resolve=>window.__c04BackupRelease=resolve);return data};if(format==='json')readBackup=wrapped;else blockRead=wrapped},format);
 const operation=page.evaluate(id=>$(id).onclick(),format==='json'?'backupCreate':'blockBackup');await expect.poll(()=>page.evaluate(()=>window.__c04BackupVerified===true)).toBe(true);
 const raw=await other.evaluate(async()=>{await persistRows([{id:'fixture-c04-concurrent',sacrament:'baptism',...Object.fromEntries(recordKeys.map(k=>[k,'fixture']))}]);return vaultRaw});
 await page.evaluate(()=>window.__c04BackupRelease());await operation;
 await expect(page.locator('#backupStatus')).toContainText('cambiaron');expect(downloads).toBe(0);expect(await page.evaluate(()=>storageGet())).toBe(raw);expect(await page.evaluate(()=>localStorage.getItem('parrodoc.lastBackup'))).toBeNull();expect(await page.evaluate(()=>busy)).toBe(false);
 }finally{page.off('dialog',auth);await other.close()}
});

for(const group of ['configuration','backup','export','maintenance'])test('M2 C04 diagnóstico de rutas sensibles no revela datos privados: '+group,async({page})=>{
 const p='credencial ficticia 123',marker='DETALLE PRIVADO FICTICIO C04 58927',generic='No se pudo completar la operación. Comprueba los datos e inténtalo nuevamente.';
 const events=[],dialogs=[];let downloads=0;page.on('console',m=>events.push(m.text()));page.on('pageerror',e=>events.push(e.message));page.on('download',()=>downloads++);
 await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const auth=d=>{dialogs.push(d.message());return d.type()==='prompt'?d.accept(p):d.accept()};page.on('dialog',auth);
 try{
 const before=await page.evaluate(async()=>({raw:await storageGet(),config:localStorage.getItem(configId),idle:localStorage.getItem(m2IdlePreference),last:localStorage.getItem('parrodoc.lastBackup')}));
 await page.evaluate(marker=>{window.__diagActions=[];storageAuth=async action=>{window.__diagActions.push(action);throw Error(marker)}},marker);
 const run=id=>page.evaluate(id=>$(id).onclick(),id);
 let expected=[];
 if(group==='configuration'){
 await page.locator('#nav button[data-view="settings"]').click();await page.locator('#parish').fill('Institución ficticia');
 await run('saveInstitution');await expect(page.locator('#configStatus')).toContainText(generic);
 await page.evaluate(()=>{$('m2IdleMinutes').value='5';return $('m2IdleMinutes').onchange()});await expect(page.locator('#m2SecurityStatus')).toContainText(generic);expected=['institution','security-config'];
 }else if(group==='backup'){
 await page.locator('#nav button[data-view="settings"]').click();
 for(const id of ['backupCreate','blockBackup']){await page.locator('#backupPass').fill(p);await page.locator('#backupRepeat').fill(p);await run(id);await expect(page.locator('#backupStatus')).toContainText(generic)}
 await page.evaluate(()=>{verified={data:{version:1,created:new Date().toISOString(),rows:[],photos:[],config:backupConfig()},expected:vaultRaw,config:localStorage.getItem(configId)};$('backupRestore').disabled=false});
 await run('backupRestore');await expect(page.locator('#backupStatus')).toContainText(generic);expected=['backup','backup','restore'];
 }else if(group==='export'){
 await page.locator('#nav button[data-view="admin"]').click();await run('adminCSV');await run('adminPDF');expect(dialogs.filter(x=>x===generic)).toHaveLength(2);
 await page.locator('#daNav').click();for(const id of ['daCSV','daIndex','daReport']){await run(id);await expect(page.locator('#daWarning')).toContainText(generic)}expected=['admin-csv','admin-pdf','csv','docarchive-pdf','docarchive-pdf'];
 }else{
 await page.evaluate(()=>{const analyze=storageAnalyze,refresh=storageRefresh;storageAnalyze=async(...args)=>{const result=await analyze(...args);window.__diagScanReady=true;await new Promise(resolve=>window.__diagScanRelease=resolve);return result};storageRefresh=(...args)=>{const operation=refresh(...args);window.__diagScanOperation=operation;return operation}});
 await page.locator('#nav button[data-view="settings"]').click();await expect.poll(()=>page.evaluate(()=>window.__diagScanReady===true)).toBe(true);
 await run('storageClean');await expect(page.locator('#storageReport')).toContainText(generic);
 await page.evaluate(async()=>{window.__diagScanRelease();await window.__diagScanOperation});await expect(page.locator('#storageReport')).toHaveText(generic);
 await page.evaluate(()=>$('m2SecurityStatus').textContent='');await run('m2ChangePassword');await expect(page.locator('#m2SecurityStatus')).toContainText(generic);
 await page.evaluate(()=>$('m2SecurityStatus').textContent='');await run('m2DeleteArchive');await expect(page.locator('#m2SecurityStatus')).toContainText(generic);expected=['storage-clean','change-master-password','delete-local-archive'];
 }
 expect(await page.evaluate(()=>window.__diagActions)).toEqual(expected);
 expect(await page.evaluate(async()=>({raw:await storageGet(),config:localStorage.getItem(configId),idle:localStorage.getItem(m2IdlePreference),last:localStorage.getItem('parrodoc.lastBackup')}))).toEqual(before);
 expect(await page.evaluate(()=>!busy&&!!vaultKey&&!$('daDialog').open)).toBe(true);expect(downloads).toBe(0);
 const visible=await page.locator('body').innerText();for(const output of [visible,dialogs.join('\n'),events.join('\n')]){expect(output).not.toContain(marker);expect(output).not.toContain(p)}
 }finally{page.off('dialog',auth)}
});

test('M2 C04 diagnósticos de cuota y cifrado conservan mensajes seguros en rutas reales',async({page})=>{
 const p='credencial ficticia 123',marker='DETALLE PRIVADO FICTICIO C04 CUOTA',events=[];page.on('console',m=>events.push(m.text()));page.on('pageerror',e=>events.push(e.message));
 await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(p);await page.locator('#repeatSecret').fill(p);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();await page.locator('#nav button[data-view="settings"]').click();
 const auth=d=>d.type()==='prompt'?d.accept(p):d.accept();page.on('dialog',auth);
 try{
 const before=await page.evaluate(async()=>({raw:await storageGet(),config:localStorage.getItem(configId)}));
 await page.locator('#parish').fill('Institución ficticia');
 await page.evaluate(async marker=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===configId)throw new DOMException(marker,'QuotaExceededError');return original.call(this,k,v)};try{await $('saveInstitution').onclick()}finally{Storage.prototype.setItem=original}},marker);
 await expect(page.locator('#configStatus')).toContainText('Espacio de almacenamiento insuficiente');
 await page.locator('#backupPass').fill(p);await page.locator('#backupRepeat').fill(p);
 await page.evaluate(async marker=>{const original=makeBackup;makeBackup=async()=>{throw new DOMException(marker,'OperationError')};try{await $('backupCreate').onclick()}finally{makeBackup=original}},marker);
 await expect(page.locator('#backupStatus')).toContainText('No se pudo completar la operación criptográfica');
 expect(await page.evaluate(async()=>({raw:await storageGet(),config:localStorage.getItem(configId)}))).toEqual(before);
 expect(await page.locator('body').innerText()).not.toContain(marker);expect(events.join('\n')).not.toContain(marker);expect(await page.evaluate(()=>!busy&&!!vaultKey)).toBe(true);
 }finally{page.off('dialog',auth)}
});

test('M2 D02 cambio de contraseña: límites, cancelación y confirmación exacta en ruta real',async({page})=>{
 const current='credencial ficticia vigente',next='Nueva clave ficticia ñ 🔑',backup='respaldo ficticio separado';
 await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(current);await page.locator('#repeatSecret').fill(current);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const before=await page.evaluate(async()=>({raw:await storageGet(),photo:await rcPhotoRevision(),config:localStorage.getItem(configId)}));
 let downloads=0;page.on('download',()=>downloads++);
 for(const [label,prompts] of [
 ['autenticación cancelada',[null]],['contraseña incorrecta',['incorrecta']],
 ['nueva cancelada',[current,null]],['11 caracteres',[current,'a'.repeat(11)]],
 ['129 caracteres',[current,'a'.repeat(129)]],['confirmación distinta',[current,next,next+' ']],
 ['confirmación cancelada',[current,next,null]],['misma contraseña',[current,current,current]],
 ['respaldo igual a nueva',[current,next,next,next]],['respaldo cancelado',[current,next,next,null]],
 ['respaldo sin confirmación',[current,next,next,backup,backup+' ']]
 ]){
 let i=0;const handler=d=>{if(d.type()!=='prompt')return d.dismiss();const v=prompts[i++];return v==null?d.dismiss():d.accept(v)};
 page.on('dialog',handler);try{await page.evaluate(()=>$('m2ChangePassword').onclick())}finally{page.off('dialog',handler)}
 expect(i,label).toBe(prompts.length);
 expect(await page.evaluate(async()=>({raw:await storageGet(),photo:await rcPhotoRevision(),config:localStorage.getItem(configId)})),label).toEqual(before);
 expect(await page.evaluate(()=>!busy&&!!vaultKey),label).toBe(true);
 }
 expect(downloads).toBe(0);
});

test('M2 D02 recifrado integral y respaldo preventivo conservan documento, historial, fotos e institución',async({page})=>{
 const current='credencial ficticia vigente',next='🔑'.repeat(12),backup='respaldo ficticio separado';
 await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(current);await page.locator('#repeatSecret').fill(current);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const before=await page.evaluate(async()=>{
 const base=Object.fromEntries(recordKeys.map(k=>[k,'Ficticio '+k])),cfg={parish:'Institución ficticia D02',logo:'',letterhead:true};
 const sac={...base,id:'d02-sac',sacrament:'baptism'},admin={...base,id:'d02-admin',sacrament:'prebaptism'};
 const at='2026-01-01T12:00:00.000Z';
 for(const r of [sac,admin]){
 const prior={...r};r.revisions=[{kind:r===sac?sacRevKinds[0]:adminRevKinds[0],reason:'Prueba ficticia',at,before:prior}];
 r.expeditions=[{id:r.id+'-issue',recordId:r.id,model:r.sacrament,version:1,date:'2026-01-01',at,status:'issued',data:prior,institution:cfg,format:'letter-v1',tree:['Documento ficticio']}];
 }
 await persistRows([sac,admin]);localStorage.setItem(configId,JSON.stringify(cfg));
 await photoWrite(sac.id,{items:[{id:'d02-p1',kind:photoKinds[0],data:'data:image/png;base64,AA=='},{id:'d02-p2',kind:photoKinds[1],data:'data:image/png;base64,AQ=='}],removed:[{reason:'Prueba ficticia'}]},null);
 return {rows:archiveRead(),photos:await photoExport(),config:backupConfig(),raw:JSON.parse(vaultRaw)};
 });
 const handler=d=>{if(d.type()!=='prompt')return d.accept();const m=d.message();return d.accept(m.includes('Confirma la contraseña de acceso')?current:m.includes('respaldo preventivo')?backup:next)};
 page.on('dialog',handler);let dl;
 try{const pending=page.waitForEvent('download');await page.evaluate(()=>$('m2ChangePassword').onclick());dl=await pending;await expect(page.locator('#gate')).toBeVisible()}finally{page.off('dialog',handler)}
 const raw=require('node:fs').readFileSync(await dl.path(),'utf8');
 await page.locator('#secret').fill(next);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 const after=await page.evaluate(async({raw,backup,current})=>{
 const old=await readBackup(raw,backup);const active=JSON.parse(vaultRaw);let denied=false;try{await unseal(vaultRaw,await derive(current,bytes(active.salt)))}catch{denied=true}
 return {rows:archiveRead(),photos:await photoExport(),config:backupConfig(),active,old:{rows:old.rows,photos:old.photos,config:old.config},denied};
 },{raw,backup,current});
 const expected={rows:before.rows,photos:before.photos,config:before.config};
 expect({rows:after.rows,photos:after.photos,config:after.config}).toEqual(expected);expect(after.old).toEqual(expected);
 for(const key of ['salt','iv','photoSet'])expect(after.active[key]).not.toBe(before.raw[key]);expect(after.denied).toBe(true);
});

test('M2 D02 residuo fotográfico impide recifrado sin borrar datos ni modificar archivo',async({page})=>{
 const current='credencial ficticia vigente',next='nueva contraseña ficticia';
 await page.goto('http://127.0.0.1:8765/');await page.locator('#secret').fill(current);await page.locator('#repeatSecret').fill(current);await page.locator('#unlock').click();await expect(page.locator('#form')).toBeVisible();
 expect(await page.evaluate(async next=>{
 const row={...Object.fromEntries(recordKeys.map(k=>[k,'Ficticio '+k])),id:'d02-photo',sacrament:'baptism'};
 await persistRows([row]);const data={items:[{id:'ficticio',kind:photoKinds[0],data:'data:image/png;base64,AA=='}],removed:[]};
 await photoWrite(row.id,data,null);const other=crypto.randomUUID();await photoWrite(row.id,data,null,other);
 const snapshot=await rcSnapshot(),keys=await storageKeys(),old=await photoRead(row.id,other);
 let denied=false;try{await m2RotatePassword(snapshot,next)}catch(e){denied=e.message.includes('residuos')}
 const active=await photoRead(row.id),orphan=await photoRead(row.id,other);
 return {denied,raw:await storageGet()===snapshot.raw,keys:JSON.stringify(await storageKeys())===JSON.stringify(keys),active:JSON.stringify(active.items)===JSON.stringify(data.items),orphan:JSON.stringify(orphan.stored)===JSON.stringify(old.stored)};
 },next)).toEqual({denied:true,raw:true,keys:true,active:true,orphan:true});
});


// E01: characterize persistence in disposable Chromium contexts. Read storage directly;
// storageGet() is intentionally not used by the inventory helper because it may consume a marker.
async function e01Inventory(page){
 await page.evaluate(()=>navigator.serviceWorker.ready);
 await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 return page.evaluate(async()=>{
  const db=await photoDB();
  const entries=await new Promise((resolve,reject)=>{
   const tx=db.transaction('encrypted','readonly'),items=[],q=tx.objectStore('encrypted').openCursor();
   q.onsuccess=()=>{const cursor=q.result;if(cursor){items.push([cursor.key,JSON.stringify(cursor.value)]);cursor.continue()}else resolve(items)};
   q.onerror=()=>reject(q.error);tx.onabort=()=>reject(tx.error);
  });
  const dbs=(await indexedDB.databases()).map(x=>({name:x.name,version:x.version})).sort((a,b)=>a.name.localeCompare(b.name));
  const names=(await caches.keys()).sort(),cache=[];
  for(const name of names)cache.push({name,paths:(await (await caches.open(name)).keys()).map(r=>new URL(r.url).pathname).sort()});
  return {dbs,stores:Array.from(db.objectStoreNames).sort(),entries,local:Object.entries(localStorage).sort(),session:Object.entries(sessionStorage).sort(),cache};
 });
}
async function e01Unlock(page,password,create=false){
 await expect(page.locator('#unlock')).toBeEnabled();
 await page.locator('#secret').fill(password);
 if(create)await page.locator('#repeatSecret').fill(password);
 await page.locator('#unlock').click();
 await expect(page.locator('#form')).toBeVisible();
}

test('M2 E01 inventario de almacenamiento activo: sesión, bloqueo y reapertura del mismo perfil ficticio',async({page,context})=>{
 const password='E01 credencial ficticia activa 123',docMarker='E01 DOCUMENTO FICTICIO 45167',institutionMarker='E01 INSTITUCION FICTICIA 45168';
 await page.goto('http://127.0.0.1:8765/');await e01Unlock(page,password,true);
 await page.evaluate(()=>navigator.serviceWorker.ready);
 await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 // Use the existing institutional UI and credential check; the record fixture is seeded via persistence functions.
 await page.locator('#nav button[data-view="settings"]').click();
 for(const [id,value] of Object.entries({parish:institutionMarker,place:'Lugar ficticio E01',priest:'Sacerdote ficticio E01',contact:'Contacto ficticio E01'}))await page.locator('#'+id).fill(value);
 const handler=d=>d.type()==='prompt'?d.accept(password):d.accept();page.on('dialog',handler);
 try{await page.evaluate(()=>$('saveInstitution').onclick());await expect(page.locator('#configStatus')).toContainText('Configuración guardada')}finally{page.off('dialog',handler)}
 const fixture=await page.evaluate(async marker=>{
  const base=Object.fromEntries(recordKeys.map(k=>[k,marker+' '+k])),cfg=backupConfig(),date='2026-01-01T12:00:00.000Z';
  const sac={...base,id:'e01-sac',sacrament:'baptism'},admin={...base,id:'e01-admin',sacrament:'prebaptism'};
  for(const r of [sac,admin]){
   const prior={...r};
   r.revisions=[{kind:r===sac?sacRevKinds[0]:adminRevKinds[0],reason:marker,at:date,before:prior}];
   r.expeditions=[{id:r.id+'-issue',recordId:r.id,model:r.sacrament,version:1,date:'2026-01-01',at:date,status:'issued',data:prior,institution:cfg,format:'letter-v1',tree:[marker]}];
  }
  await persistRows([sac,admin]);
  const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;const ctx=canvas.getContext('2d');ctx.fillStyle='#b17e42';ctx.fillRect(0,0,2,2);
  const image=canvas.toDataURL('image/png');
  const photo={items:[{id:'e01-photo',kind:photoKinds[0],data:image}],removed:[]};
  await photoWrite(sac.id,photo,null);const thumb=await miniRead(sac.id);
  const pk=photoKey(photoSet(),sac.id);
  return {rows:archiveRead(),photo:await photoExport(),config:backupConfig(),image,thumb:thumb.items[0].data,keys:[storageKey,'@photo-revision',pk,'thumb:'+pk].sort()};
 },docMarker);
 const active=await e01Inventory(page);
 const activeKeys=active.entries.map(([k])=>k).sort();
 expect(active.dbs).toEqual([{name:'ParroDocPhotos',version:1}]);expect(active.stores).toEqual(['encrypted']);expect(activeKeys).toEqual(fixture.keys);
 const canonical=JSON.parse(JSON.parse(active.entries.find(([k])=>k==='@vault-v2')[1]));expect(canonical.version).toBe(2);expect(typeof canonical.ciphertext).toBe('string');
 expect(active.session).toEqual([]);expect(active.cache).toEqual([{name:'parrodoc-rc1-m2-v2',paths:['/','/icon.svg','/index.html','/manifest.webmanifest']}]);
 const local=Object.fromEntries(active.local);
 const allowed=['parrodoc.institution.v1','parrodoc.security.idleMinutes','parrodoc.lock-signal.v1','parrodoc.lastBackup'];
 expect(active.local.every(([key])=>allowed.includes(key))).toBe(true);
 expect(JSON.parse(local['parrodoc.institution.v1']).parish).toBe(institutionMarker);
 const serialized=JSON.stringify(active);
 for(const marker of [password,docMarker,fixture.image,fixture.thumb])expect(serialized.includes(marker)).toBe(false);
 // Known V2 exposure: institutional configuration is legible outside authentication.
 expect(serialized.includes(institutionMarker)).toBe(true);
 await page.evaluate(()=>lockVault());await expect(page.locator('#gate')).toBeVisible();
 expect(await page.evaluate(()=>!vaultKey&&vaultRaw===null&&vaultRows.length===0)).toBe(true);
 expect(await e01Inventory(page)).toEqual(active);
 await page.close();
 const reopened=await context.newPage();
 try{
  await reopened.goto('http://127.0.0.1:8765/');await expect(reopened.locator('#unlock')).toBeEnabled();
  expect(await reopened.evaluate(()=>!vaultKey&&vaultRaw===null&&vaultRows.length===0)).toBe(true);
  expect(await e01Inventory(reopened)).toEqual(active);
  await e01Unlock(reopened,password);
  expect(await reopened.evaluate(async()=>({rows:archiveRead(),photo:await photoExport(),config:backupConfig()}))).toEqual({rows:fixture.rows,photo:fixture.photo,config:fixture.config});
  expect(await e01Inventory(reopened)).toEqual(active);
 }finally{await reopened.close()}
});

test('M2 E01 R02.2c1 marcador institucional cifrado y recuperación solo tras autenticar',async({page})=>{
 const password='E01 credencial ficticia marcador 123',recordMarker='E01 REGISTRO FICTICIO 45169',cfgMarker='E01 CONFIGURACION PENDIENTE 45170';
 await page.goto('http://127.0.0.1:8765/');await e01Unlock(page,password,true);
 const fixture=await page.evaluate(async({recordMarker,cfgMarker})=>{
  const row={...Object.fromEntries(recordKeys.map(k=>[k,recordMarker+' '+k])),sacrament:'baptism',id:'e01-marker-row'};
  await persistRows([row]);
  const old=await storageGet(),env=JSON.parse(old),raw=await seal(archiveRead(),vaultKey,bytes(env.salt),env.photoSet),before=localStorage.getItem(configId),after=JSON.stringify({parish:cfgMarker,logo:'',letterhead:true});
  await storagePut(raw,old,await rcPhotoRevision(),{before,after});return {row,raw:(await rcPendingRestore()).raw,old,before,after};
 },{recordMarker,cfgMarker});
 const pending=await e01Inventory(page),marker=JSON.parse(pending.entries.find(([k])=>k==='@restore-config')[1]);
 expect(Object.keys(marker).sort()).toEqual(['ct','iv','kind']);expect(marker.kind).toBe('restore-config-v2');expect(await r022c3PendingSource(page,password,'restore-config-v2')).toEqual({source:fixture.old,pending:'restore-config-v2',targetMatchesSource:true});
 expect(Object.fromEntries(pending.local)['parrodoc.institution.v1']??null).toBe(fixture.before);
 for(const value of [cfgMarker,recordMarker,password])expect(JSON.stringify(pending).includes(value)).toBe(false);
 await page.reload();await expect(page.locator('#unlock')).toBeEnabled();expect(await e01Inventory(page)).toEqual(pending);
 expect(await page.evaluate(()=>!vaultKey&&vaultRows.length===0)).toBe(true);
 await page.locator('#secret').fill('credencial ficticia incorrecta');await page.locator('#unlock').click();await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 await expect(page.locator('#gate')).toBeVisible();expect(await e01Inventory(page)).toEqual(pending);
 await e01Unlock(page,password);
 const recovered=await e01Inventory(page);
 expect(recovered.entries.some(([k])=>k==='@restore-config')).toBe(false);
 expect(Object.fromEntries(recovered.local)['parrodoc.institution.v1']).toBe(fixture.after);
 expect(JSON.parse(recovered.entries.find(([k])=>k==='@vault-v2')[1])).not.toBe(fixture.raw);
 expect(recovered.entries.filter(([k])=>k!=='@vault-v2')).toEqual(pending.entries.filter(([k])=>!['@restore-config','@vault-v2'].includes(k)));
 expect(await page.evaluate(()=>archiveRead())).toEqual([fixture.row]);expect(await page.evaluate(()=>backupConfig())).toEqual(JSON.parse(fixture.after));
 console.log('R022C1_AUTHENTICATED_REOPEN_OK');
});

test('M2 E01 legado de partidas en claro: inventario antes y cifrado verificado después de crear archivo ficticio',async({page})=>{
 const password='E01 credencial ficticia legado 123',marker='E01 PARTIDA LEGADA FICTICIA 45171';
 await page.goto('http://127.0.0.1:8765/');await expect(page.locator('#unlock')).toBeEnabled();
 const row=await page.evaluate(marker=>{
  const row={...Object.fromEntries(recordKeys.map(k=>[k,marker+' '+k])),id:'e01-legacy-plain',sacrament:'baptism'};
  localStorage.setItem(archiveKey,JSON.stringify([row]));return row;
 },marker);
 const original=await e01Inventory(page);
 expect(Object.fromEntries(original.local)['parrodoc.test.baptisms.v1']).toBe(JSON.stringify([row]));
 expect(original.entries.some(([k])=>k==='@vault-v2')).toBe(false);
 await e01Unlock(page,password,true);
 const converted=await e01Inventory(page);
 expect(Object.fromEntries(converted.local)['parrodoc.test.baptisms.v1']).toBeUndefined();
 expect(converted.entries.some(([k])=>k==='@vault-v2')).toBe(true);
 expect(JSON.stringify(converted).includes(marker)).toBe(false);
 expect(await page.evaluate(()=>archiveRead())).toEqual([row]);
 await page.reload();await e01Unlock(page,password);
 expect(await page.evaluate(()=>archiveRead())).toEqual([row]);
 expect(await e01Inventory(page)).toEqual(converted);
});

test('M2 E01 legado cifrado V1: duplicado histórico conservado y copia canónica verificada sin borrado',async({page})=>{
 const password='E01 credencial ficticia archivo V1 123',marker='E01 PARTIDA V1 FICTICIA 45172';
 await page.goto('http://127.0.0.1:8765/');await expect(page.locator('#unlock')).toBeEnabled();
 const fixture=await page.evaluate(async({password,marker})=>{
  const row={...Object.fromEntries(recordKeys.map(k=>[k,marker+' '+k])),id:'e01-legacy-v1',sacrament:'baptism'};
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await derive(password,salt);
  const ct=await m2EncryptJSON({name:'AES-GCM',iv,additionalData:enc.encode(vaultId)},key,[row]);
  const raw=JSON.stringify({version:1,salt:b64(salt),iv:b64(iv),ciphertext:b64(new Uint8Array(ct))});
  localStorage.setItem(vaultId,raw);return {row,raw};
 },{password,marker});
 const before=await e01Inventory(page);
 expect(Object.fromEntries(before.local)['parrodoc.vault.v1']).toBe(fixture.raw);
 expect(before.entries.some(([k])=>k==='@vault-v2')).toBe(false);
 await page.reload();await e01Unlock(page,password);
 const after=await e01Inventory(page);
 // The currently observed V2 migration retains the encrypted V1 localStorage copy.
 expect(Object.fromEntries(after.local)['parrodoc.vault.v1']).toBe(fixture.raw);
 expect(JSON.parse(after.entries.find(([k])=>k==='@vault-v2')[1])).toBe(fixture.raw);
 expect(JSON.stringify(after).includes(marker)).toBe(false);
 expect(await page.evaluate(()=>archiveRead())).toEqual([fixture.row]);
 await page.reload();await e01Unlock(page,password);
 expect(await page.evaluate(()=>archiveRead())).toEqual([fixture.row]);
 expect(await e01Inventory(page)).toEqual(after);
});


// E02 fixtures use distinct markers for each category. No real records or credentials.
const e02Markers={
 sacramental:'E02 SACRAMENTAL FICTICIO 52701',
 administrative:'E02 ADMINISTRATIVO FICTICIO 52702',
 transcription:'E02 TRANSCRIPCION FICTICIA 52703',
 marginal:'E02 MARGEN FICTICIO 52704',
 revision:'E02 HISTORIAL REVISION FICTICIO 52705',
 expedition:'E02 DOCUMENTO EXPEDIDO FICTICIO 52706',
 photoHistory:'E02 HISTORIAL FOTO FICTICIO 52707',
 institution:'E02 DATOS INSTITUCIONALES FICTICIOS 52708'
};
async function e02Seed(page,password){
 await page.goto('http://127.0.0.1:8765/');await e01Unlock(page,password,true);
 return page.evaluate(async m=>{
  const image=(w,h,color)=>{
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   const ctx=canvas.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,w,h);
   return canvas.toDataURL('image/png');
  };
  const p1=image(3,2,'#4179c2'),p2=image(2,3,'#da8237'),logo=image(4,4,'#527a48');
  const cfg={parish:m.institution,place:m.institution+' lugar',priest:m.institution+' sacerdote',diocese:m.institution+' diócesis',contact:m.institution+' contacto',locality:m.institution+' localidad',logo,letterhead:true};
  const fields=marker=>Object.fromEntries(recordKeys.map(k=>[k,marker+' '+k]));
  const sac={...fields(m.sacramental),id:'e02-sac-fixture',sacrament:'baptism',act:m.transcription,margin:m.marginal};
  const admin={...fields(m.administrative),id:'e02-admin-fixture',sacrament:'prebaptism'};
  const at='2026-01-01T12:00:00.000Z';
  for(const r of [sac,admin]){
   const previous={...r};
   r.revisions=[{kind:r===sac?sacRevKinds[1]:adminRevKinds[0],reason:m.revision,at,before:previous}];
   r.expeditions=[{id:r.id+'-issue',recordId:r.id,model:r.sacrament,version:1,date:'2026-01-01',at,status:'issued',data:previous,institution:cfg,format:'letter-v1',tree:[m.expedition]}];
  }
  // Seed a known confidential institutional fixture; E01 already checks the authorized UI write.
  localStorage.setItem(configId,JSON.stringify(cfg));await persistRows([sac,admin]);
  const photo={items:[{id:'e02-photo-a',kind:photoKinds[0],data:p1},{id:'e02-photo-b',kind:photoKinds[1],data:p2}],removed:[{reason:m.photoHistory}]};
  await photoWrite(sac.id,photo,null);
  const thumb=await miniRead(sac.id),pk=photoKey(photoSet(),sac.id);
  return {rows:archiveRead(),photos:await photoExport(),config:backupConfig(),images:[p1,p2],logo,thumb,pk,tk:'thumb:'+pk};
 },e02Markers);
}

test('M2 E02 cifrado autenticado por categoría, claves y caché sin marcadores documentales',async({page})=>{
 const password='E02 credencial maestra ficticia categoría 123';
 const fixture=await e02Seed(page,password);
 const inventory=await e01Inventory(page);
 const active=await page.evaluate(async({password,pk,tk})=>{
  const db=await photoDB(),key=vaultKey,raw=await storageGet(),env=JSON.parse(raw);
  const entries=await new Promise((resolve,reject)=>{
   const tx=db.transaction('encrypted','readonly'),items=[],q=tx.objectStore('encrypted').openCursor();
   q.onsuccess=()=>{const c=q.result;if(c){items.push([c.key,c.value]);c.continue()}else resolve(items)};
   q.onerror=()=>reject(q.error);
  });
  const values=Object.fromEntries(entries),wrong=await derive(password+' incorrecta',bytes(env.salt));
  const decrypt=(k,credential)=>m2DecryptJSON({name:'AES-GCM',iv:bytes(values[k].iv),additionalData:enc.encode(k)},credential,values[k].ct);
  const denied=async fn=>{try{await fn();return false}catch{return true}};
  const containsCryptoKey=x=>x instanceof CryptoKey||!!(x&&typeof x==='object'&&!ArrayBuffer.isView(x)&&!(x instanceof ArrayBuffer)&&Object.values(x).some(containsCryptoKey));
  return {
   rows:await unseal(raw,key),photo:await decrypt(pk,key),thumb:await decrypt(tk,key),
   wrongRow:await denied(()=>unseal(raw,wrong)),wrongPhoto:await denied(()=>decrypt(pk,wrong)),wrongThumb:await denied(()=>decrypt(tk,wrong)),
   nonextractable:!key.extractable,exportDenied:await denied(()=>crypto.subtle.exportKey('raw',key)),
   noStoredCryptoKey:!entries.some(([,value])=>containsCryptoKey(value)),
   envelopeFields:Object.keys(env).sort(),photoFields:Object.keys(values[pk]).sort(),thumbFields:Object.keys(values[tk]).sort(),
   photoCipher:values[pk].ct instanceof Uint8Array&&bytes(values[pk].iv).length===12,
   thumbCipher:values[tk].ct instanceof Uint8Array&&bytes(values[tk].iv).length===12
  };
 },{password,pk:fixture.pk,tk:fixture.tk});
 expect(active).toEqual({
  rows:fixture.rows,photo:{items:fixture.photos[0].items,removed:fixture.photos[0].removed},thumb:fixture.thumb,
  wrongRow:true,wrongPhoto:true,wrongThumb:true,nonextractable:true,exportDenied:true,noStoredCryptoKey:true,
  envelopeFields:['ciphertext','iv','photoSet','salt','version'],photoFields:['ct','iv'],thumbFields:['ct','iv'],photoCipher:true,thumbCipher:true
 });
 const privateMarkers=[...Object.entries(e02Markers).filter(([k])=>k!=='institution').map(([,v])=>v),...fixture.images,fixture.thumb.items[0].data,password];
 const storeText=JSON.stringify(inventory);
 expect(privateMarkers.map(m=>storeText.includes(m))).toEqual(privateMarkers.map(()=>false));
 expect(storeText.includes(e02Markers.institution)).toBe(true);expect(storeText.includes(fixture.logo)).toBe(true);
 const indexedText=JSON.stringify(inventory.entries);
 expect(indexedText.includes(e02Markers.institution)).toBe(false);expect(indexedText.includes(fixture.logo)).toBe(false);
 const cache=await page.evaluate(async markers=>{
  const cached=[];for(const name of await caches.keys()){
   const cache=await caches.open(name);
   for(const req of await cache.keys()){
    const response=await cache.match(req),body=await response.text();
    cached.push({path:new URL(req.url).pathname,contains:markers.some(m=>body.includes(m))});
   }
  }
  return cached.sort((a,b)=>a.path.localeCompare(b.path));
 },[...privateMarkers,e02Markers.institution,fixture.logo]);
 expect(cache.length).toBe(4);expect(cache.every(x=>!x.contains)).toBe(true);
 await page.evaluate(()=>lockVault());await expect(page.locator('#gate')).toBeVisible();
 expect(await page.evaluate(()=>!vaultKey&&vaultRaw===null&&vaultRows.length===0&&Array.from(document.querySelectorAll('input[type=password]')).every(x=>x.value===''))).toBe(true);
 expect(await e01Inventory(page)).toEqual(inventory);
});

test('M2 E02 respaldo JSON y PDOC: confidencialidad por categoría, claves independientes y metadatos visibles',async({page})=>{
 const password='E02 maestra ficticia respaldo 123',backupJSON='E02 respaldo JSON ficticio separado 456',backupPDOC='E02 respaldo PDOC ficticio separado 789';
 const fixture=await e02Seed(page,password),before=await e01Inventory(page);
 const result=await page.evaluate(async({password,backupJSON,backupPDOC,markers})=>{
  const json=await makeBackup(backupJSON),pdoc=await blockEncode(backupPDOC),text=await pdoc.text();
  const j=JSON.parse(json),lines=text.trimEnd().split('\n').map(JSON.parse),header=lines[0],blocks=lines.slice(1);
  const a=await readBackup(json,backupJSON),b=await blockRead(pdoc,backupPDOC),select=x=>({rows:x.rows,photos:x.photos,config:x.config});
  const denied=async fn=>{try{await fn();return false}catch{return true}};
  return {
   json:select(a),pdoc:select(b),noJSON:!markers.some(m=>json.includes(m)),noPDOC:!markers.some(m=>text.includes(m)),
   masterDeniedJSON:await denied(()=>readBackup(json,password)),masterDeniedPDOC:await denied(()=>blockRead(pdoc,password)),
   crossDeniedJSON:await denied(()=>readBackup(json,backupPDOC)),crossDeniedPDOC:await denied(()=>blockRead(pdoc,backupJSON)),
   jsonFields:Object.keys(j).sort(),jsonFormat:j.format,jsonIV:bytes(j.iv).length,jsonSalt:bytes(j.salt).length,
   pdocHeaderFields:Object.keys(header).sort(),pdocFormat:header.format,pdocSalt:bytes(header.salt).length,
   blockCount:blocks.length,pdocBlocks:blocks.every(x=>Object.keys(x).sort().join(',')==='ct,iv'&&bytes(x.iv).length===12),
   independentSalts:j.salt!==header.salt&&j.salt!==JSON.parse(vaultRaw).salt&&header.salt!==JSON.parse(vaultRaw).salt
  };
 },{password,backupJSON,backupPDOC,markers:[...Object.values(e02Markers),...fixture.images,fixture.logo,fixture.thumb.items[0].data,password,backupJSON,backupPDOC,...fixture.rows.map(r=>r.id)]});
 const expected={rows:fixture.rows,photos:fixture.photos,config:fixture.config};
 expect(result).toEqual({
  json:expected,pdoc:expected,noJSON:true,noPDOC:true,masterDeniedJSON:true,masterDeniedPDOC:true,crossDeniedJSON:true,crossDeniedPDOC:true,
  jsonFields:['ciphertext','format','iv','salt'],jsonFormat:'ParroDocBackup:1',jsonIV:12,jsonSalt:16,
  pdocHeaderFields:['format','id','salt'],pdocFormat:'ParroDoc-blocks-v1',pdocSalt:16,blockCount:5,pdocBlocks:true,independentSalts:true
 });
 expect(await e01Inventory(page)).toEqual(before);
});

test('M2 E02 metadatos y preferencias legibles: identificadores técnicos, fecha de respaldo y límite de sesión',async({page})=>{
 const password='E02 maestra ficticia metadata 123',backup='E02 respaldo ficticio metadata 456';
 const fixture=await e02Seed(page,password);
 const handler=d=>d.type()==='prompt'?d.accept(password):d.accept();page.on('dialog',handler);
 try{
  await page.evaluate(async()=>{$('m2IdleMinutes').value='2';await $('m2IdleMinutes').onchange()});
  await expect(page.locator('#m2SecurityStatus')).toHaveText('Tiempo de inactividad actualizado.');
  await page.locator('#nav button[data-view="settings"]').click();await page.locator('#backupPass').fill(backup);await page.locator('#backupRepeat').fill(backup);
  const pendingDownload=page.waitForEvent('download');await page.locator('#backupCreate').click();const download=await pendingDownload;
  expect(await download.failure()).toBeNull();await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 }finally{page.off('dialog',handler)}
 await page.evaluate(()=>lockVault());await expect(page.locator('#gate')).toBeVisible();
 const locked=await e01Inventory(page),ls=Object.fromEntries(locked.local),entries=Object.fromEntries(locked.entries);
 const env=JSON.parse(JSON.parse(entries['@vault-v2'])),revision=JSON.parse(entries['@photo-revision']);
 expect(Object.keys(env).sort()).toEqual(['ciphertext','iv','photoSet','salt','version']);
 expect(fixture.pk).toBe(env.photoSet+'|'+fixture.rows[0].id);expect(fixture.tk).toBe('thumb:'+fixture.pk);
 expect(Object.keys(entries).sort()).toEqual(['@vault-v2','@photo-revision',fixture.pk,fixture.tk].sort());
 expect(typeof revision).toBe('string');expect(revision).not.toHaveLength(0);
 expect(ls['parrodoc.security.idleMinutes']).toBe('2');expect(Number.isFinite(Date.parse(ls['parrodoc.lastBackup']))).toBe(true);
 expect(JSON.parse(ls['parrodoc.institution.v1']).parish).toBe(e02Markers.institution);
 const preferenceKeys=Object.keys(ls).filter(k=>k!=='parrodoc.institution.v1').sort();
 expect(preferenceKeys).toEqual(['parrodoc.lastBackup','parrodoc.security.idleMinutes']);
 expect(locked.session).toEqual([]);
 const visibleMetadata=JSON.stringify({keys:Object.keys(entries),envelope:{version:env.version,photoSet:env.photoSet,salt:env.salt,iv:env.iv},revision,preferences:preferenceKeys.map(k=>[k,ls[k]])});
 expect(visibleMetadata.includes(fixture.rows[0].id)).toBe(true);
 for(const m of [...Object.values(e02Markers),password,backup,...fixture.images,fixture.logo])expect(visibleMetadata.includes(m)).toBe(false);
 const all=JSON.stringify(locked);expect(all.includes(password)).toBe(false);expect(all.includes(backup)).toBe(false);
 await page.reload();await expect(page.locator('#unlock')).toBeEnabled();expect(await e01Inventory(page)).toEqual(locked);
});

test('M2 E02 legado discrepante en texto claro: caracterizar persistencia sin pérdida ni borrado automático',async({page})=>{
 const password='E02 credencial ficticia legado discrepante 123',legacyMarker='E02 PARTIDA LEGADA DISCREPANTE FICTICIA 52709';
 const fixture=await e02Seed(page,password);
 const legacy=await page.evaluate(marker=>{
  const row={...Object.fromEntries(recordKeys.map(k=>[k,marker+' '+k])),id:'e02-legacy-divergent',sacrament:'baptism'};
  localStorage.setItem(archiveKey,JSON.stringify([row]));return JSON.stringify([row]);
 },legacyMarker);
 const before=await e01Inventory(page);
 expect(Object.fromEntries(before.local)['parrodoc.test.baptisms.v1']).toBe(legacy);
 await page.reload();await e01Unlock(page,password);
 const after=await e01Inventory(page);
 // A divergent historical entry is not discarded by the current unlock route.
 expect(Object.fromEntries(after.local)['parrodoc.test.baptisms.v1']).toBe(legacy);
 expect(JSON.stringify(after.local).includes(legacyMarker)).toBe(true);
 expect(JSON.stringify(after.entries).includes(legacyMarker)).toBe(false);
 expect(after.entries).toEqual(before.entries);expect(await page.evaluate(()=>archiveRead())).toEqual(fixture.rows);
 await page.evaluate(()=>lockVault());await expect(page.locator('#gate')).toBeVisible();
 expect(Object.fromEntries((await e01Inventory(page)).local)['parrodoc.test.baptisms.v1']).toBe(legacy);
});


// E03 interventions use only isolated fixture databases created by the Playwright context.
async function e03Marker(page,marker){
 await page.evaluate(async marker=>{
  const db=await photoDB();
  await new Promise((resolve,reject)=>{
   const tx=db.transaction('encrypted','readwrite'),store=tx.objectStore('encrypted');
   if(marker===null)store.delete('@restore-config');else store.put(marker,'@restore-config');
   tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error);
  });
 },marker);
}

test('M2 E03 marcadores incoherentes: rechazo y conservación de cada estructura en un perfil ficticio',async({page})=>{
 const password='E03 credencial ficticia marcador rechazo 123',fixture=await e02Seed(page,password);
 const baseline=await e01Inventory(page),raw=JSON.parse(Object.fromEntries(baseline.entries)['@vault-v2']);
 const invalid=[
  {raw:'E03 origen ficticio incoherente',config:JSON.stringify(fixture.config)},
  {raw,config:{parish:'E03 tipo de configuración inválido'}},
  {raw,config:null,deleteArchive:true}
 ];
 for(const marker of invalid){
  await e03Marker(page,marker);
  const injected=await e01Inventory(page);
  expect(await page.evaluate(async()=>{try{await storageGet();return false}catch{return true}})).toBe(true);
  expect(await e01Inventory(page)).toEqual(injected);
  expect(await page.evaluate(()=>archiveRead())).toEqual(fixture.rows);
  // Remove only the marker deliberately injected into this disposable browser context.
  await e03Marker(page,null);expect(await e01Inventory(page)).toEqual(baseline);
 }
 expect(await page.evaluate(()=>backupConfig())).toEqual(fixture.config);
});

test('M2 E03 R02.2c1 autenticidad del marcador: manipulación, legado, revocación y replay rechazados',async({page})=>{
 const password='E03 credencial ficticia integridad 123',fixture=await e02Seed(page,password);
 const marker=await page.evaluate(async()=>{
  const old=await storageGet(),env=JSON.parse(old),raw=await seal(archiveRead(),vaultKey,bytes(env.salt),env.photoSet),before=localStorage.getItem(configId),after=JSON.stringify({...backupConfig(),parish:'E03 RESTAURACION FICTICIA ORIGINAL'});
  await storagePut(raw,old,await rcPhotoRevision(),{before,after});
  return {raw:(await rcPendingRestore()).raw,after,marker:(await rcPendingRestore()).marker};
 });
 const alternate=JSON.stringify({...fixture.config,parish:'E03 RESTAURACION FICTICIA ALTERADA'});
 await e03Marker(page,{raw:marker.raw,config:alternate});const legacy=await e01Inventory(page);
 await page.reload();await expect(page.locator('#unlock')).toBeDisabled();await expect(page.locator('#gateStatus')).toContainText('El acceso está detenido');expect(await e01Inventory(page)).toEqual(legacy);
 for(const altered of [{...marker.marker,ct:(marker.marker.ct[0]==='A'?'B':'A')+marker.marker.ct.slice(1)},{...marker.marker,iv:(marker.marker.iv[0]==='A'?'B':'A')+marker.marker.iv.slice(1)}]){
  await e03Marker(page,altered);const injected=await e01Inventory(page);
  await page.reload();await expect(page.locator('#unlock')).toBeEnabled();expect(await e01Inventory(page)).toEqual(injected);
  await page.locator('#secret').fill(password);await page.locator('#unlock').click();await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
  await expect(page.locator('#gate')).toBeVisible();expect(await e01Inventory(page)).toEqual(injected);
 }
 // Revocation during asynchronous cryptographic verification must deny mutation.
 await e03Marker(page,marker.marker);await page.reload();await expect(page.locator('#unlock')).toBeEnabled();const intact=await e01Inventory(page);
 await page.evaluate(()=>{const original=m2DecryptJSON;m2DecryptJSON=async(...args)=>{const result=await original(...args);if(args[3])lockVault();return result}});
 await page.locator('#secret').fill(password);await page.locator('#unlock').click();await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);await expect(page.locator('#gate')).toBeVisible();expect(await e01Inventory(page)).toEqual(intact);
 await page.reload();await e01Unlock(page,password);
 expect(await page.evaluate(async()=>({rows:archiveRead(),photos:await photoExport(),config:backupConfig()}))).toEqual({rows:fixture.rows,photos:fixture.photos,config:JSON.parse(marker.after)});
 const completed=await e01Inventory(page);expect(completed.entries.some(([k])=>k==='@restore-config')).toBe(false);
 await e03Marker(page,marker.marker);const replay=await e01Inventory(page);await page.reload();await expect(page.locator('#unlock')).toBeDisabled();await expect(page.locator('#gateStatus')).toContainText('El acceso está detenido');await expect(page.locator('#gate')).toBeVisible();expect(await e01Inventory(page)).toEqual(replay);
 await e03Marker(page,null);expect(await e01Inventory(page)).toEqual(completed);await page.reload();await e01Unlock(page,password);
 console.log('R022C1_TAMPER_AND_REPLAY_OK legacy, ciphertext, iv, revocation, replay');
});

for(const kind of ['restore-config-v2','delete-archive-v2'])test('M2 R02.2c3 anclaje criptográfico del canónico '+kind,async({page})=>{
 test.setTimeout(90000);const password='R022C3 credencial ficticia 123',fixture=await e02Seed(page,password);
 const prepared=await page.evaluate(async kind=>{
  const source=await storageGet(),o=JSON.parse(source),rows=archiveRead(),before=localStorage.getItem(configId);
  const after=JSON.stringify({...backupConfig(),parish:'R022C3 DESTINO FICTICIO'});
  // Exercise the final issue-validation wrapper: it must forward the pending domain without weakening validation.
  const invalidRows=structuredClone(rows);invalidRows[0].expeditions='R022C3 INVALIDO FICTICIO';const invalidRejected=[];
  for(const mode of [null,kind]){const invalid=await seal(invalidRows,vaultKey,bytes(o.salt),o.photoSet,mode);try{await unseal(invalid,vaultKey,mode);invalidRejected.push(false)}catch(e){invalidRejected.push(e.message==='Expediciones inválidas')}}
  if(kind==='restore-config-v2'){rows[0].person='R022C3 REGISTRO DESTINO FICTICIO';const next=await seal(rows,vaultKey,bytes(o.salt),o.photoSet);await storagePut(next,source,await rcPhotoRevision(),{before,after})}
  else await m2DeleteLocal(await rcSnapshot());
  const snap=await rcPendingRestore();return {source,raw:snap.raw,marker:snap.marker,rows,before,after,invalidRejected};
 },kind);
 const exact=await e01Inventory(page);
 expect(prepared.invalidRejected).toEqual([true,true]);expect(JSON.parse(prepared.raw).pending.kind).toBe(kind);expect(prepared.raw).not.toBe(prepared.source);
 expect(await r022c3PendingSource(page,password,kind)).toEqual({source:prepared.source,pending:kind,targetMatchesSource:kind==='delete-archive-v2'});
 // Change only the disposable origin's explicitly injected operational state.
 const set=async(raw,marker)=>page.evaluate(async({raw,marker})=>{const db=await photoDB();await new Promise((resolve,reject)=>{const tx=db.transaction('encrypted','readwrite'),store=tx.objectStore('encrypted');store.put(raw,storageKey);if(marker===null)store.delete('@restore-config');else store.put(marker,'@restore-config');tx.oncomplete=resolve;tx.onabort=reject})},{raw,marker});
 const attempt=async()=>{await page.locator('#secret').fill(password);await page.locator('#unlock').click();await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);await expect(page.locator('#gate')).toBeVisible()};
 let prompts=0;const auth=d=>{prompts++;return d.type()==='prompt'?d.accept('ELIMINAR ARCHIVO'):d.accept()};page.on('dialog',auth);
 try{
 await set(prepared.raw,null);const suppressed=await e01Inventory(page);
 expect(await page.evaluate(async raw=>{const fail=async fn=>{try{await fn();return false}catch{return true}};return [await fail(()=>storageGet()),await fail(()=>storagePut(raw,raw))]},prepared.raw)).toEqual([true,true]);
 await page.reload();await expect(page.locator('#unlock')).toBeDisabled();await expect(page.locator('#gateStatus')).toContainText('El acceso está detenido');expect(await e01Inventory(page)).toEqual(suppressed);
 const stripped=JSON.parse(prepared.raw);delete stripped.pending;
 await set(JSON.stringify(stripped),null);const noFlag=await e01Inventory(page);await page.reload();await expect(page.locator('#unlock')).toBeEnabled();await attempt();expect(await e01Inventory(page)).toEqual(noFlag);
 // A syntax-valid different UUID changes AAD, not just the marker.
 const altered=JSON.parse(prepared.raw);altered.pending.id='01234567-89ab-4def-8abc-0123456789ab';
 await set(JSON.stringify(altered),prepared.marker);const newId=await e01Inventory(page);await page.reload();await expect(page.locator('#unlock')).toBeEnabled();await attempt();expect(await e01Inventory(page)).toEqual(newId);
 // Marker from the old candidate is never accepted without authenticated anchor.
 await set(prepared.raw,{...prepared.marker,kind:kind.replace(/v2$/,'v1')});const legacy=await e01Inventory(page);await page.reload();await expect(page.locator('#unlock')).toBeDisabled();await expect(page.locator('#gateStatus')).toContainText('El acceso está detenido');expect(await e01Inventory(page)).toEqual(legacy);
 expect(prompts).toBe(0);
 await set(prepared.raw,prepared.marker);expect(await e01Inventory(page)).toEqual(exact);await page.reload();await expect(page.locator('#unlock')).toBeEnabled();
 if(kind==='restore-config-v2'){
  await e01Unlock(page,password);expect(await page.evaluate(async()=>({rows:archiveRead(),photos:await photoExport(),config:backupConfig(),kind:rcPendingKind(await storageGet())}))).toEqual({rows:prepared.rows,photos:fixture.photos,config:JSON.parse(prepared.after),kind:null});expect(prompts).toBe(0);
 }else{await attempt();await expect(page.locator('#repeatBox')).toBeVisible();expect(await page.evaluate(async()=>({keys:await storageKeys(),raw:await storageGet()}))).toEqual({keys:[],raw:null});expect(prompts).toBe(1)}
 console.log('R022C3_PENDING_ANCHOR_OK '+kind+' missing marker denied, stripped anchor denied, UUID alteration denied, legacy denied, exact authenticated recovery');
 }finally{page.off('dialog',auth)}
});

test('M2 E03 CAS del almacenamiento: guardas incompatibles y una única escritura ganadora en la misma revisión',async({page})=>{
 const password='E03 credencial ficticia carrera 123',fixture=await e02Seed(page,password),baseline=await e01Inventory(page);
 const guards=await page.evaluate(async()=>{
  const raw=await storageGet(),revision=await rcPhotoRevision(),config=localStorage.getItem(configId),env=JSON.parse(raw);
  const next=await seal(archiveRead(),vaultKey,bytes(env.salt),env.photoSet);
  const fail=async fn=>{try{await fn();return false}catch{return true}};
  return [
   await fail(()=>storagePut(next,'E03 revision obsoleta',revision)),
   await fail(()=>storagePut(next,raw,'E03 foto obsoleta')),
   await fail(()=>storagePut(next,raw,revision,{before:'E03 config obsoleta',after:config})),
   await fail(()=>storagePut(next,raw,revision,undefined,()=>false))
  ];
 });
 expect(guards).toEqual([true,true,true,true]);expect(await e01Inventory(page)).toEqual(baseline);
 const race=await page.evaluate(async()=>{
  const raw=await storageGet(),revision=await rcPhotoRevision(),config=localStorage.getItem(configId),env=JSON.parse(raw);
  const rowsA=archiveRead(),rowsB=archiveRead();rowsA[0].person='E03 RESULTADO FICTICIO A';rowsB[0].person='E03 RESULTADO FICTICIO B';
  const a=await seal(rowsA,vaultKey,bytes(env.salt),env.photoSet),b=await seal(rowsB,vaultKey,bytes(env.salt),env.photoSet);
  const outcomes=await Promise.allSettled([storagePut(a,raw,revision),storagePut(b,raw,revision)]);
  const stored=await storageGet(),winner=outcomes.findIndex(x=>x.status==='fulfilled');
  return {statuses:outcomes.map(x=>x.status),stored,winner,correct:stored===(winner===0?a:b),rows:await unseal(stored,vaultKey),sameRevision:await rcPhotoRevision()===revision,sameConfig:localStorage.getItem(configId)===config};
 });
 expect(race.statuses.slice().sort()).toEqual(['fulfilled','rejected']);expect(race.correct).toBe(true);expect(race.sameRevision).toBe(true);expect(race.sameConfig).toBe(true);
 const expected=structuredClone(fixture.rows);expected[0].person=race.winner===0?'E03 RESULTADO FICTICIO A':'E03 RESULTADO FICTICIO B';
 expect(race.rows).toEqual(expected);
 const after=await e01Inventory(page);
 expect(after.entries.filter(([k])=>k!=='@vault-v2')).toEqual(baseline.entries.filter(([k])=>k!=='@vault-v2'));
 expect(after.local).toEqual(baseline.local);
 await page.reload();await e01Unlock(page,password);
 expect(await page.evaluate(async()=>({rows:archiveRead(),photos:await photoExport(),config:backupConfig()}))).toEqual({rows:expected,photos:fixture.photos,config:fixture.config});
});

test('M2 E03 aborto controlado entre escrituras: reversión atómica del archivo y marcador',async({page})=>{
 const password='E03 credencial ficticia aborto 123',fixture=await e02Seed(page,password),baseline=await e01Inventory(page);
 const result=await page.evaluate(async()=>{
  const raw=await storageGet(),revision=await rcPhotoRevision(),env=JSON.parse(raw),before=localStorage.getItem(configId),after=JSON.stringify({...backupConfig(),parish:'E03 CONFIGURACION FICTICIA NO APLICADA'});
  const rows=archiveRead();rows[0].person='E03 REGISTRO FICTICIO NO APLICADO';
  const next=await seal(rows,vaultKey,bytes(env.salt),env.photoSet);
  const original=IDBObjectStore.prototype.put;let reached=false,rejected=false;
  try{
   IDBObjectStore.prototype.put=function(...args){
    const request=original.apply(this,args);
    if(this.name==='encrypted'&&args[1]==='@restore-config'){reached=true;this.transaction.abort()}
    return request;
   };
   try{await storagePut(next,raw,revision,{before,after})}catch{rejected=true}
  }finally{IDBObjectStore.prototype.put=original}
  return {reached,rejected};
 });
 expect(result).toEqual({reached:true,rejected:true});
 expect(await e01Inventory(page)).toEqual(baseline);
 await page.reload();await e01Unlock(page,password);
 expect(await page.evaluate(async()=>({rows:archiveRead(),photos:await photoExport(),config:backupConfig()}))).toEqual({rows:fixture.rows,photos:fixture.photos,config:fixture.config});
 expect(await e01Inventory(page)).toEqual(baseline);
});

test('M2 E03 limpieza de residuos sintéticos: cancelación, respaldo vigente y alcance de eliminación reconocido',async({page})=>{
 const password='E03 credencial ficticia limpieza 123',backup='E03 respaldo preventivo ficticio separado 456',legacyMarker='E03 V1 HISTORICO FICTICIO DISTINTO';
 const fixture=await e02Seed(page,password);
 const old=await page.evaluate(async({legacyMarker,thumb,photos})=>{
  const set='e03-prior-fixture-set',id='e03-orphan-fixture',pk=photoKey(set,id),tk='thumb:'+pk;
  await photoWrite(id,{items:photos[0].items,removed:[{reason:'E03 RESIDUO FOTOGRAFICO FICTICIO'}]},null,set);
  const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await m2EncryptJSON({name:'AES-GCM',iv,additionalData:enc.encode(tk)},vaultKey,thumb);
  const db=await photoDB();await new Promise((resolve,reject)=>{const tx=db.transaction('encrypted','readwrite');tx.objectStore('encrypted').put({iv:b64(iv),ct:new Uint8Array(ct)},tk);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)});
  const env=JSON.parse(vaultRaw),legacyRow={...Object.fromEntries(recordKeys.map(k=>[k,legacyMarker+' '+k])),id:'e03-legacy-distinct',sacrament:'baptism'};
  const oldIV=crypto.getRandomValues(new Uint8Array(12)),oldCT=await m2EncryptJSON({name:'AES-GCM',iv:oldIV,additionalData:enc.encode(vaultId)},vaultKey,[legacyRow]);
  const oldRaw=JSON.stringify({version:1,salt:env.salt,iv:b64(oldIV),ciphertext:b64(new Uint8Array(oldCT))});
  localStorage.setItem(vaultId,oldRaw);
  const divergent=JSON.stringify([{...legacyRow,id:'e03-legacy-plain-distinct'}]);localStorage.setItem(archiveKey,divergent);
  const historical=await unseal(oldRaw,vaultKey);
  return {keys:[pk,tk].sort(),oldRaw,historical,divergent};
 },{legacyMarker,thumb:fixture.thumb,photos:fixture.photos});
 expect(old.historical[0].person).toContain(legacyMarker);
 const initial=await e01Inventory(page);
 expect((await page.evaluate(async()=>{const a=await storageAnalyze();return a.orphans.sort()}))).toEqual(old.keys);
 let confirmFinal=false;
 const handler=d=>d.type()==='prompt'?d.accept(d.message().includes('Confirma la contraseña de acceso')?password:backup):(d.message().includes('Los residuos de restauraciones anteriores')&&!confirmFinal?d.dismiss():d.accept());
 page.on('dialog',handler);
 try{
  const cleanAndRead=async()=>{
   const pending=page.waitForEvent('download');await page.evaluate(()=>$('storageClean').onclick());const dl=await pending;
   expect(await dl.failure()).toBeNull();
   const raw=require('node:fs').readFileSync(await dl.path(),'utf8');
   return page.evaluate(async({raw,backup})=>{const d=await readBackup(raw,backup);return {rows:d.rows,photos:d.photos,config:d.config}},{raw,backup});
  };
  const expected={rows:fixture.rows,photos:fixture.photos,config:fixture.config};
  expect(await cleanAndRead()).toEqual(expected);
  expect(await e01Inventory(page)).toEqual(initial);
  confirmFinal=true;
  const verifiedBackup=await cleanAndRead();expect(verifiedBackup).toEqual(expected);
  expect(JSON.stringify(verifiedBackup).includes(legacyMarker)).toBe(false);
  expect(JSON.stringify(verifiedBackup).includes('E03 RESIDUO FOTOGRAFICO FICTICIO')).toBe(false);
  const after=await e01Inventory(page),ls=Object.fromEntries(after.local);
  expect(after.entries).toEqual(initial.entries.filter(([k])=>!old.keys.includes(k)));
  expect(ls['parrodoc.vault.v1']).toBeUndefined();
  expect(ls['parrodoc.test.baptisms.v1']).toBe(old.divergent);
  expect(Number.isFinite(Date.parse(ls['parrodoc.lastBackup']))).toBe(true);
  expect(await page.evaluate(async()=>({rows:archiveRead(),photos:await photoExport(),config:backupConfig(),orphans:(await storageAnalyze()).orphans}))).toEqual({...expected,orphans:[]});
 }finally{page.off('dialog',handler)}
});

/* Fase 6 P6.1 — characterization of the frozen V2, not a production fix. */
test('M2 P6.1.1 admisión: JPEG PNG WebP, bytes originales y rechazos de tipo, tamaño y decodificación',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 const result=await page.evaluate(async()=>{
  const canvas=document.createElement('canvas');canvas.width=12;canvas.height=8;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#247ba0';ctx.fillRect(0,0,12,8);
  const types=['image/jpeg','image/png','image/webp'],valid=[];
  for(const type of types){
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,type,.9));
   if(!blob||blob.type!==type)throw Error('Codificador de fixture no disponible');
   const f=new File([blob],'ficticio.'+type.split('/')[1],{type});
   const output=await photoPrepare(f,false);
   const im=new Image();im.src=output;await im.decode();
   valid.push({type,exact:output===await fileData(f),dimensions:[im.naturalWidth,im.naturalHeight]});
  }
  const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png')),fail=async f=>{try{await photoPrepare(f,false);return false}catch{return true}};
  return {valid,rejected:[
   await fail(new File([png],'ficticio.txt',{type:'text/plain'})),
   await fail(new File([png],'ficticio.gif',{type:'image/gif'})),
   await fail(new File([png],'ficticio.svg',{type:'image/svg+xml'})),
   await fail(new File([new Uint8Array(12*1024*1024+1)],'ficticio-grande.png',{type:'image/png'})),
   await fail(new File(['NO ES IMAGEN FICTICIA'],'ficticio-danado.png',{type:'image/png'})),
   await fail(new File([],'ficticio-vacio.jpeg',{type:'image/jpeg'}))
  ]};
 });
 expect(result.valid).toEqual(['image/jpeg','image/png','image/webp'].map(type=>({type,exact:true,dimensions:[12,8]})));
 expect(result.rejected).toEqual([true,true,true,true,true,true]);
});
test('M2 P6.1.2 lote de selección: válido seguido de inválido no altera inventario ni revisión',async({page})=>{
 const password='P6 credencial ficticia lote 123',fixture=await e02Seed(page,password);
 await page.evaluate(async()=>{showView('sac');currentRecord='e02-sac-fixture';await photoRender()});
 await expect(page.locator('#photoAdd')).toBeEnabled();
 const baseline=await e01Inventory(page);
 const png=Buffer.from(fixture.images[0].split(',')[1],'base64');
 await page.locator('#photoFiles').setInputFiles([{name:'ficticio-valido.png',mimeType:'image/png',buffer:png},{name:'ficticio-invalido.png',mimeType:'image/png',buffer:Buffer.from('NO ES IMAGEN FICTICIA')}]);
 await page.locator('#photoAdd').click();
 await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 expect(await page.evaluate(async()=>({rows:archiveRead(),photos:await photoExport(),config:backupConfig()}))).toEqual({rows:fixture.rows,photos:fixture.photos,config:fixture.config});
 expect(await e01Inventory(page)).toEqual(baseline);
 await page.reload();await e01Unlock(page,password);
 expect(await page.evaluate(async()=>({rows:archiveRead(),photos:await photoExport(),config:backupConfig()}))).toEqual({rows:fixture.rows,photos:fixture.photos,config:fixture.config});
});
test('M2 P6.1.3 caracterización de MIME declarado distinto de firma de imagen',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 const results=await page.evaluate(async()=>{
  const c=document.createElement('canvas');c.width=8;c.height=8;c.getContext('2d').fillRect(0,0,8,8);
  const combinations=[['image/png','image/jpeg'],['image/jpeg','image/png'],['image/webp','image/jpeg']],out=[];
  for(const [actual,declared] of combinations){
   const blob=await new Promise(resolve=>c.toBlob(resolve,actual,.9));
   if(!blob||blob.type!==actual)throw Error('Fixture no disponible');
   const f=new File([blob],'ficticio.'+declared.split('/')[1],{type:declared});
   // Distinguish browser-dependent sniffing from a security fix. Never
   // label acceptance as rejection; log the actual characterization.
   let data;try{data=await photoPrepare(f,false)}catch{out.push({actual,declared,accepted:false});continue}
   const im=new Image();im.src=data;await im.decode();
   out.push({actual,declared,accepted:true,exact:data===await fileData(f),declaredPrefix:data.startsWith('data:'+declared+';base64,'),dimensions:[im.naturalWidth,im.naturalHeight]});
  }
  return out;
 });
 expect(results).toHaveLength(3);
 for(const item of results){
  expect(item.actual).not.toBe(item.declared);
  if(item.accepted){expect(item.exact).toBe(true);expect(item.declaredPrefix).toBe(true);expect(item.dimensions).toEqual([8,8])}
 }
 console.log('P6_MIME_CHARACTERIZATION '+JSON.stringify(results));
});
test('M2 P6.1.4 caracterización: JSON y PDOC autenticados con fotografía no decodificable pasan lector estructural',async({page})=>{
 const password='P6 credencial ficticia respaldo 123',backup='P6 secreto ficticio respaldo separado',fixture=await e02Seed(page,password);
 const artifact=await page.evaluate(async p=>{
  const id='e02-sac-fixture',original=await photoRead(id),invalid='data:image/png;base64,AA==';
  // Deliberate malformed fixture written only in this disposable profile.
  const changed={items:[{...original.items[0],data:invalid},...original.items.slice(1)],removed:original.removed};
  await photoWrite(id,changed,original.stored);
  const json=await makeBackup(p),pdoc=await blockEncode(p);
  return {json,pdoc:await pdoc.text(),invalid};
 },backup);
 const baseline=await e01Inventory(page);
 const out=await page.evaluate(async({artifact,p})=>{
  const json=await readBackup(artifact.json,p),pdoc=await blockRead(new Blob([artifact.pdoc]),p);
  const im=new Image();im.src=json.photos[0].items[0].data;let decodable=true;try{await im.decode()}catch{decodable=false}
  const invalidStructure=structuredClone(json);invalidStructure.photos[0].items[0].data='data:image/png;base64,***';
  let malformedRejected=false;try{validateBackup(invalidStructure)}catch{malformedRejected=true}
  return {same:JSON.stringify(json.rows)===JSON.stringify(pdoc.rows)&&JSON.stringify(json.photos)===JSON.stringify(pdoc.photos)&&JSON.stringify(json.config)===JSON.stringify(pdoc.config),rows:json.rows,config:json.config,invalid:json.photos[0].items[0].data===artifact.invalid,decodable,malformedRejected};
 },{artifact,p:backup});
 expect(out).toEqual({same:true,rows:fixture.rows,config:fixture.config,invalid:true,decodable:false,malformedRejected:true});
 // Readers were exercised, not restoring/activating the corrupted backup.
 expect(await e01Inventory(page)).toEqual(baseline);
 console.log('P6_BACKUP_IMAGE_CHARACTERIZATION '+JSON.stringify({jsonReaderAccepted:true,pdocReaderAccepted:true,decodable:false,malformedBase64Rejected:true,restoreExecuted:false}));
});

/* P6.2: lifecycle, metadata and photographic association of frozen V2. */
function p62ExifJpeg(jpeg){
 const description=Buffer.from('P6_EXIF_FICTICIO_SIN_DATOS_PERSONALES '+'.'.repeat(4096)+'\0','ascii');
 const tiff=Buffer.alloc(38+description.length);tiff.write('II',0,'ascii');tiff.writeUInt16LE(42,2);tiff.writeUInt32LE(8,4);
 tiff.writeUInt16LE(2,8);
 // ImageDescription (ASCII) and Orientation 6; no GPS or real personal data.
 tiff.writeUInt16LE(0x010e,10);tiff.writeUInt16LE(2,12);tiff.writeUInt32LE(description.length,14);tiff.writeUInt32LE(38,18);
 tiff.writeUInt16LE(0x0112,22);tiff.writeUInt16LE(3,24);tiff.writeUInt32LE(1,26);tiff.writeUInt16LE(6,30);tiff.writeUInt32LE(0,34);description.copy(tiff,38);
 const app=Buffer.concat([Buffer.from('Exif\0\0','ascii'),tiff]),seg=Buffer.alloc(4);seg[0]=0xff;seg[1]=0xe1;seg.writeUInt16BE(app.length+2,2);
 expect(jpeg[0]).toBe(0xff);expect(jpeg[1]).toBe(0xd8);
 return Buffer.concat([jpeg.subarray(0,2),seg,app,jpeg.subarray(2)]);
}
test('M2 P6.2.1 EXIF ficticio: original exacto, rechazo de compresión y conversión expresamente aceptada',async({page})=>{
 const password='P6 credencial ficticia EXIF 123',backup='P6 respaldo ficticio EXIF separado',fixture=await e02Seed(page,password);
 const original=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=80;c.height=60;const x=c.getContext('2d');x.fillStyle='#c46a31';x.fillRect(0,0,80,60);return c.toDataURL('image/jpeg',.9)});
 const jpeg=p62ExifJpeg(Buffer.from(original.split(',')[1],'base64')),b64jpeg=jpeg.toString('base64'),wanted='data:image/jpeg;base64,'+b64jpeg;
 const out=await page.evaluate(async b64jpeg=>{
  const file=new File([bytes(b64jpeg)],'ficticio-exif.jpg',{type:'image/jpeg'}),original=window.confirm;
  let prompts=0,allow=false;
  window.confirm=()=>{prompts++;return allow};
  try{
   const plain=await photoPrepare(file,false),declined=await photoPrepare(file,true);allow=true;
   const accepted=await photoPrepare(file,true),im=new Image();im.src=accepted;await im.decode();
   return {plain,declined,accepted,prompts,dimensions:[im.naturalWidth,im.naturalHeight]};
  }finally{window.confirm=original}
 },b64jpeg);
 expect(out.plain).toBe(wanted);expect(out.declined).toBe(wanted);expect(out.prompts).toBe(2);
 const compressed=Buffer.from(out.accepted.split(',')[1],'base64');expect(out.accepted).toMatch(/^data:image\/jpeg;base64,/);expect(compressed.length).toBeLessThan(jpeg.length);
 expect(compressed.includes(Buffer.from('P6_EXIF_FICTICIO_SIN_DATOS_PERSONALES'))).toBe(false);
 expect(out.dimensions.every(x=>x>0)).toBe(true);
 // The original, when uncompressed, is also preserved by the actual file UI and V2 backup reader.
 await page.evaluate(async()=>{showView('sac');currentRecord='e02-sac-fixture';await photoRender()});
 await page.locator('#photoFiles').setInputFiles({name:'ficticio-exif.jpg',mimeType:'image/jpeg',buffer:jpeg});
 await page.locator('#photoAdd').click();await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 const persisted=await page.evaluate(async p=>{const live=await photoExport(),copy=await readBackup(await makeBackup(p),p);return {live,copy:copy.photos,rows:copy.rows,config:copy.config}},backup);
 expect(persisted.live[0].items).toHaveLength(3);expect(persisted.live[0].items[2].data).toBe(wanted);
 expect(persisted.copy).toEqual(persisted.live);expect(persisted.rows).toEqual(fixture.rows);expect(persisted.config).toEqual(fixture.config);
 console.log('P6_EXIF_CHARACTERIZATION '+JSON.stringify({originalBytes:jpeg.length,compressedBytes:compressed.length,declinedExact:true,markerRetainedOriginal:true,markerAbsentCompressed:true,compressedDimensions:out.dimensions}));
});
test('M2 P6.2.2 asociación autenticada: foto cruzada y alterada rechazadas; miniatura cruzada reconstruida',async({page})=>{
 const f=await e02Seed(page,'P6 credencial ficticia asociación 123');
 const result=await page.evaluate(async f=>{
  const a='e02-sac-fixture',b='p62-sac-fixture-second',row={...Object.fromEntries(recordKeys.map(k=>[k,'P6 FICTICIO '+k])),id:b,sacrament:'baptism'};
  await persistRows([...archiveRead(),row]);
  const second={items:[{id:'p62-foto-distinta',kind:photoKinds[0],data:f.images[1]}],removed:[]};
  await photoWrite(b,second,null);const thumbA=await miniRead(a),thumbB=await miniRead(b),db=await photoDB();
  const ka=photoKey(photoSet(),a),kb=photoKey(photoSet(),b),ta='thumb:'+ka,tb='thumb:'+kb;
  const get=k=>new Promise((resolve,reject)=>{const q=db.transaction('encrypted').objectStore('encrypted').get(k);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
  const put=(k,value)=>new Promise((resolve,reject)=>{const tx=db.transaction('encrypted','readwrite');tx.objectStore('encrypted').put(value,k);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)});
  const deny=async fn=>{try{await fn();return false}catch{return true}};
  const [pa,pb,otherThumb]=await Promise.all([get(ka),get(kb),get(tb)]),raw=await storageGet(),revision=await rcPhotoRevision();
  await put(ka,pb);const crossDenied=await deny(()=>photoRead(a));
  const corrupt=structuredClone(pa);corrupt.ct[0]^=1;await put(ka,corrupt);const alteredDenied=await deny(()=>photoRead(a));await put(ka,pa);
  await put(ta,otherThumb);const rebuilt=await miniRead(a),saved=await get(ta);
  const decoded=await m2DecryptJSON({name:'AES-GCM',iv:bytes(saved.iv),additionalData:enc.encode(ta)},vaultKey,saved.ct);
  const reverseDenied=await deny(()=>m2DecryptJSON({name:'AES-GCM',iv:bytes(saved.iv),additionalData:enc.encode(tb)},vaultKey,saved.ct));
  return {crossDenied,alteredDenied,reverseDenied,thumbDistinct:JSON.stringify(thumbA)!==JSON.stringify(thumbB),rebuilt:JSON.stringify(rebuilt)===JSON.stringify(thumbA),cached:JSON.stringify(decoded)===JSON.stringify(thumbA),originalA:(await photoRead(a)).items,originalB:(await photoRead(b)).items,rawIntact:await storageGet()===raw,revisionIntact:await rcPhotoRevision()===revision};
 },f);
 expect(result).toEqual({crossDenied:true,alteredDenied:true,reverseDenied:true,thumbDistinct:true,rebuilt:true,cached:true,originalA:f.photos[0].items,originalB:[{id:'p62-foto-distinta',kind:'Partida original',data:f.images[1]}],rawIntact:true,revisionIntact:true});
});
test('M2 P6.2.3 caracterización: miniatura antigua auténtica con misma asociación puede reaparecer',async({page})=>{
 const fixture=await e02Seed(page,'P6 credencial ficticia miniatura antigua 123');
 const result=await page.evaluate(async fixture=>{
  const id='e02-sac-fixture',key='thumb:'+photoKey(photoSet(),id),db=await photoDB();
  const get=k=>new Promise((resolve,reject)=>{const q=db.transaction('encrypted').objectStore('encrypted').get(k);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
  const put=(k,value)=>new Promise((resolve,reject)=>{const tx=db.transaction('encrypted','readwrite');tx.objectStore('encrypted').put(value,k);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)});
  const oldThumb=await miniRead(id),oldCipher=await get(key),before=await photoRead(id);
  // Legitimate photo update invalidates its old derived cache.
  const newItems=[{...before.items[0],data:fixture.images[1]}];
  await photoWrite(id,{items:newItems,removed:before.removed},before.stored);
  const invalidated=!(await get(key)),newThumb=await miniRead(id);
  // Replay only a previously genuine encrypted derived artifact, never a real file.
  await put(key,oldCipher);const observed=await miniRead(id),current=await photoRead(id);
  return {invalidated,distinct:JSON.stringify(oldThumb)!==JSON.stringify(newThumb),oldAccepted:JSON.stringify(observed)===JSON.stringify(oldThumb),originalCurrent:JSON.stringify(current.items)===JSON.stringify(newItems),oldCount:oldThumb.count,newCount:newThumb.count,observedCount:observed.count};
 },fixture);
 expect(result).toEqual({invalidated:true,distinct:true,oldAccepted:true,originalCurrent:true,oldCount:2,newCount:1,observedCount:2});
 console.log('P6_THUMB_REPLAY_CHARACTERIZATION '+JSON.stringify(result));
});
test('M2 P6.2.4 visor y mesa: datos temporales, bloqueo y ausencia de URL Blob fotográfica',async({page})=>{
 const password='P6 credencial ficticia visor 123',f=await e02Seed(page,password);
 await page.evaluate(async()=>{showView('sac');currentRecord='e02-sac-fixture';await photoRender()});
 await page.locator('#photoList img').first().click();await expect(page.locator('#photoViewer')).toBeVisible();await expect(page.locator('#photoImage')).toHaveAttribute('src',f.images[0]);
 await page.evaluate(()=>lockVault());
 await expect(page.locator('#form')).toBeHidden();await expect(page.locator('#photoViewer')).toBeHidden();
 expect(await page.evaluate(()=>({src:$('photoImage').hasAttribute('src'),count:$('photoList').querySelectorAll('img').length,thumbs:document.querySelectorAll('.archiveThumb').length}))).toEqual({src:false,count:0,thumbs:0});
 await e01Unlock(page,password);
 await page.evaluate(async()=>{showView('sac');currentRecord='e02-sac-fixture';await photoRender()});
 const baseline=await e01Inventory(page);
 const observer=await page.evaluate(()=>{
  const origCreate=URL.createObjectURL,origRevoke=URL.revokeObjectURL;let create=0,revoke=0;
  URL.createObjectURL=function(...args){create++;return origCreate.apply(this,args)};
  URL.revokeObjectURL=function(...args){revoke++;return origRevoke.apply(this,args)};
  window.__p62URL=()=>{URL.createObjectURL=origCreate;URL.revokeObjectURL=origRevoke;delete window.__p62URL;return {create,revoke}};
  return true;
 });
 expect(observer).toBe(true);
 try{
  await page.locator('#deskToggle').click();await expect(page.locator('#deskImage')).toHaveAttribute('src',f.images[0]);
  await page.locator('#deskFile').setInputFiles({name:'ficticio-temporal.png',mimeType:'image/png',buffer:Buffer.from(f.images[1].split(',')[1],'base64')});
  await expect.poll(()=>page.evaluate(()=>deskItems.some(p=>p.temporary))).toBe(true);
  expect(await page.evaluate(()=>deskItems.length)).toBe(3);
  expect(await e01Inventory(page)).toEqual(baseline);
  await page.evaluate(()=>lockVault());await expect(page.locator('#form')).toBeHidden();
  expect(await page.evaluate(()=>({desk:deskOpen,items:deskItems.length,src:$('deskImage').hasAttribute('src'),selector:$('deskSelect').options.length,file:$('deskFile').value,photo:$('photoImage').hasAttribute('src')}))).toEqual({desk:false,items:0,src:false,selector:0,file:'',photo:false});
 }finally{expect(await page.evaluate(()=>window.__p62URL())).toEqual({create:0,revoke:0})}
 await e01Unlock(page,password);expect(await page.evaluate(async()=>({rows:archiveRead(),photos:await photoExport(),config:backupConfig()}))).toEqual({rows:f.rows,photos:f.photos,config:f.config});
});
test('M2 P6.2.5 decodificación tardía de imagen temporal no repuebla escritorio tras bloqueo',async({page})=>{
 const password='P6 credencial ficticia carrera de mesa 123',f=await e02Seed(page,password);
 const result=await page.evaluate(async data=>{
  showView('sac');currentRecord='e02-sac-fixture';await photoRender();await deskStart();
  const dt=new DataTransfer();dt.items.add(new File([bytes(data.split(',')[1])],'ficticio-temporal.png',{type:'image/png'}));$('deskFile').files=dt.files;
  const original=photoPrepare;let start,release;const entered=new Promise(r=>start=r);
  photoPrepare=async(...args)=>{const output=await original(...args);start();await new Promise(r=>release=r);return output};
  try{
   const operation=$('deskFile').onchange();await entered;lockVault();release();await operation;
   return {locked:!vaultKey,desk:deskOpen,items:deskItems.length,src:$('deskImage').hasAttribute('src'),file:$('deskFile').value};
  }finally{photoPrepare=original}
 },f.images[1]);
 expect(result).toEqual({locked:true,desk:false,items:0,src:false,file:''});
 await e01Unlock(page,password);expect(await page.evaluate(async()=>({rows:archiveRead(),photos:await photoExport(),config:backupConfig()}))).toEqual({rows:f.rows,photos:f.photos,config:f.config});
});

/* P6.3: separate experimental validator injected only in disposable test contexts. */
async function p63Load(page){
 await page.addScriptTag({content:require('node:fs').readFileSync(require('node:path').join(__dirname,'validacion-foto-p63.js'),'utf8')});
 await expect.poll(()=>page.evaluate(()=>typeof globalThis.P63PhotoLab?.inspect)).toBe('function');
}
test('M2 P6.3.1 admisión estricta: firma y decodificación, CRC, trailing y límites previos',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');await p63Load(page);
 const result=await page.evaluate(async()=>{
  const p=globalThis.P63PhotoLab,c=document.createElement('canvas');c.width=14;c.height=9;c.getContext('2d').fillRect(0,0,14,9);
  const valid=[];
  for(const mime of ['image/png','image/jpeg','image/webp']){
   const raw=c.toDataURL(mime,.9),info=await p.inspect(raw);valid.push({mime:info.mime,encoded:info.encoded,decoded:info.decoded,exact:info.sha256===b64(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes(raw.split(',')[1]))))});
  }
  const raw=c.toDataURL('image/png'),a=bytes(raw.split(',')[1]),fail=async fn=>{try{await fn();return false}catch(e){return e.message}};
  const crcCorrupt=a.slice();crcCorrupt[29]^=1;
  const trailing=new Uint8Array(a.length+1);trailing.set(a);
  // Modify only synthetic PNG IHDR width and repair CRC, no allocation/decoding of a huge image.
  const oversize=a.slice();new DataView(oversize.buffer).setUint32(16,p.limits.maxEdge+1,false);
  let crc=0xffffffff;for(let i=12;i<29;i++){crc^=oversize[i];for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  new DataView(oversize.buffer).setUint32(29,(crc^0xffffffff)>>>0,false);
  const rejected=[
   await fail(()=>p.inspect(raw.replace('image/png','image/jpeg'))),
   await fail(()=>p.inspect('data:image/png;base64,AA==')),
   await fail(()=>p.inspect('data:image/png;base64,'+b64(crcCorrupt))),
   await fail(()=>p.inspect('data:image/png;base64,'+b64(trailing))),
   await fail(()=>p.inspect('data:image/png;base64,'+b64(oversize))),
   await fail(()=>p.preflight(new Uint8Array(p.limits.maxBytes+1),'image/png')),
   await fail(()=>p.inspect('data:image/png;base64,AB=='))
  ];
  return {valid,rejected};
 });
 expect(result.valid).toEqual(['image/png','image/jpeg','image/webp'].map(mime=>({mime,encoded:{width:14,height:9},decoded:{width:14,height:9},exact:true})));
 expect(result.rejected).toEqual(['signature','signature','crc','structure','dimensions','size','base64']);
});
test('M2 P6.3.2 JPEG histórico EXIF: firma, dimensiones rotadas y bytes exactos sin transformación',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');await p63Load(page);
 const original=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=80;c.height=60;c.getContext('2d').fillRect(0,0,80,60);return c.toDataURL('image/jpeg',.9)});
 const jpeg=p62ExifJpeg(Buffer.from(original.split(',')[1],'base64')),raw='data:image/jpeg;base64,'+jpeg.toString('base64');
 const result=await page.evaluate(async raw=>{
  const original=await P63PhotoLab.inspect(raw),entries=await P63PhotoLab.classify([{id:'p63-exif',raw}]);
  return {original,raw:entries[0].raw,disposition:entries[0].disposition};
 },raw);
 expect(result.original).toEqual({mime:'image/jpeg',bytes:jpeg.length,sha256:require('node:crypto').createHash('sha256').update(jpeg).digest('base64'),encoded:{width:80,height:60},decoded:{width:60,height:80}});
 expect(result.raw).toBe(raw);expect(result.disposition).toBe('eligible-fixture');
});
test('M2 P6.3.3 cápsula de procedencia: válidos y cuarentena exacta, credenciales y límites',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');await p63Load(page);
 const result=await page.evaluate(async()=>{
  const p=P63PhotoLab,c=document.createElement('canvas');c.width=5;c.height=7;c.getContext('2d').fillRect(0,0,5,7);
  const png=c.toDataURL('image/png'),entries=[
   {id:'p63-valido',raw:png},{id:'p63-discrepante',raw:png.replace('image/png','image/jpeg')},
   {id:'p63-inutilizable',raw:'data:image/png;base64,AA=='},{id:'p63-desconocido',raw:'data:image/gif;base64,AA=='},
   {id:'p63-no-canonico',raw:'data:image/png;base64,AB=='}
  ],pw='P63 cápsula ficticia independiente 123';
  const capsule=await p.makeCapsule(entries,pw,pw),opened=await p.readCapsule(capsule,pw),again=await p.classify(entries);
  const fail=async fn=>{try{await fn();return false}catch{return true}};
  const altered=JSON.parse(capsule),ct=bytes(altered.ciphertext);ct[0]^=1;altered.ciphertext=b64(ct);
  return {classes:opened.map(x=>[x.id,x.disposition,x.reason||null]),exact:JSON.stringify(opened.map(({id,raw})=>({id,raw})))===JSON.stringify(entries),rechecked:JSON.stringify(opened)===JSON.stringify(again),
   hashes:await Promise.all(opened.map(async x=>x.sourceHash===b64(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(x.raw)))))),
   noPlain:!entries.some(x=>capsule.includes(x.raw))&&!capsule.includes(pw),
   rejected:[await fail(()=>p.readCapsule(capsule,'credencial ficticia incorrecta')),await fail(()=>p.readCapsule(JSON.stringify(altered),pw)),await fail(()=>p.makeCapsule(entries,pw,'otra confirmación')),await fail(()=>p.makeCapsule([entries[0],entries[0]],pw,pw)),await fail(()=>p.makeCapsule([{id:'p63-demasiado-grande',raw:'X'.repeat(p.limits.maxRaw+1)}],pw,pw))]
  };
 });
 expect(result).toEqual({classes:[['p63-valido','eligible-fixture',null],['p63-discrepante','quarantine','signature'],['p63-inutilizable','quarantine','signature'],['p63-desconocido','quarantine','data-url'],['p63-no-canonico','quarantine','base64']],exact:true,rechecked:true,hashes:[true,true,true,true,true],noPlain:true,rejected:[true,true,true,true,true]});
});
test('M2 P6.3.4 JSON/PDOC V2 auténticos: diagnóstico histórico conservador sin aplicar restauración',async({page})=>{
 const password='P63 origen ficticio independiente',backup='P63 respaldo ficticio independiente',f=await e02Seed(page,password);await p63Load(page);
 const source=await page.evaluate(async p=>{
  const id='e02-sac-fixture',data=await photoRead(id);
  await photoWrite(id,{items:[...data.items,{id:'p63-foto-legada-invalida',kind:photoKinds[0],data:'data:image/png;base64,AA=='}],removed:data.removed},data.stored);
  return {json:await makeBackup(p),pdoc:await (await blockEncode(p)).text()};
 },backup);
 const baseline=await e01Inventory(page);
 const result=await page.evaluate(async({source,backup})=>{
  const a=await readBackup(source.json,backup),b=await blockRead(new Blob([source.pdoc]),backup),list=x=>x.photos[0].items.map((item,i)=>({id:'p63-historical-'+i,raw:item.data}));
  const pw='P63 cápsula fotográfica ficticia',json=await P63PhotoLab.makeCapsule(list(a),pw,pw),pdoc=await P63PhotoLab.makeCapsule(list(b),pw,pw);
  const x=await P63PhotoLab.readCapsule(json,pw),y=await P63PhotoLab.readCapsule(pdoc,pw);
  return {same:JSON.stringify(x)===JSON.stringify(y),exact:JSON.stringify(x.map(({id,raw})=>({id,raw})))===JSON.stringify(list(a)),classes:x.map(z=>z.disposition),values:x.map(z=>z.raw),rows:a.rows,config:a.config};
 },{source,backup});
 expect(result).toEqual({same:true,exact:true,classes:['eligible-fixture','eligible-fixture','quarantine'],values:[...f.images,'data:image/png;base64,AA=='],rows:f.rows,config:f.config});
 expect(await e01Inventory(page)).toEqual(baseline);
});
test('M2 P6.3.5 miniatura experimental vinculada a inventario actual: replay y alteración rechazados',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');await p63Load(page);
 const result=await page.evaluate(async()=>{
  const p=P63PhotoLab,c=document.createElement('canvas');c.width=8;c.height=8;const ctx=c.getContext('2d');
  ctx.fillStyle='#145abe';ctx.fillRect(0,0,8,8);const a=c.toDataURL('image/png');ctx.fillStyle='#dc5c42';ctx.fillRect(0,0,8,8);const b=c.toDataURL('image/png');
  const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  const old=[{id:'p63-img-a',raw:a},{id:'p63-img-b',raw:b}],current=[{id:'p63-img-a',raw:b}],record='p63-record-a';
  const stale=await p.makeThumb(record,old,a,key),now=await p.makeThumb(record,current,b,key);
  const corrupted=structuredClone(now),ct=bytes(corrupted.ciphertext);ct[0]^=1;corrupted.ciphertext=b64(ct);
  const fail=async fn=>{try{await fn();return false}catch{return true}};
  return {old:await p.readThumb(record,old,stale,key)===a,now:await p.readThumb(record,current,now,key)===b,
   denied:[await fail(()=>p.readThumb(record,current,stale,key)),await fail(()=>p.readThumb(record,old.slice().reverse(),stale,key)),await fail(()=>p.readThumb('p63-record-b',old,stale,key)),await fail(()=>p.readThumb(record,current,corrupted,key))],cipherOnly:!JSON.stringify(stale).includes(a)&&!JSON.stringify(now).includes(b)};
 });
 expect(result).toEqual({old:true,now:true,denied:[true,true,true,true],cipherOnly:true});
});


/* P6.4 — four sacramental models in a disposable profile. No issuance or actual parish records. */
const p64Rows=[
 {sacrament:'baptism',person:'P64 Bautismo Ficticio Águila',volume:'VII-B',folio:'003',record:'0007',act:'P64 Bautismo Ficticio Águila — literal B64\nSegunda línea  con espacio doble; e\u0301. <i data-p64="literal">B64</i>',margin:'Margen B64: observación ficticia.'},
 {sacrament:'confirmation',person:'P64 Confirmación Ficticia Ñube',volume:'VIII-C',folio:'019',record:'0081',act:'P64 Confirmación Ficticia Ñube recibió el SACRAMENTO DE LA CONFIRMACIÓN. Literal C64\nContinuación ficticia.',margin:'Margen C64: observación ficticia.'},
 {sacrament:'marriage',person:'P64 Esposo Ficticio M64',spouse:'P64 Esposa Ficticia N64',volume:'IX-M',folio:'',record:'0012',act:'P64 Esposo Ficticio M64 y P64 Esposa Ficticia N64. Literal M64\nContinuación ficticia.',margin:'Margen M64: observación ficticia.'},
 {sacrament:'communion',person:'P64 Comunión Ficticia U64',volume:'X-U',folio:'042',record:'0099',act:'Literal U64: referencia ficticia conservada.',margin:'Margen U64: observación ficticia conservada.',evidence:'register',communionYear:'2019',communionMonth:'3',communionDay:'12'}
];
const p64Password='P64 acceso ficticio independiente',p64Backup='P64 respaldo ficticio independiente';
const p64Institution={parish:'P64 parroquia ficticia',place:'P64 lugar ficticio',priest:'P64 ministro ficticio'};
const p64Date='2026-01-01';
const p64Nav=(page,view)=>page.locator('#nav button[data-view="'+view+'"]').click();
const p64Click=(page,id)=>page.locator('#'+id).click();
async function p64Start(page){
 await page.goto('http://127.0.0.1:8765/');await e01Unlock(page,p64Password,true);
 await p64Nav(page,'settings');
 for(const [k,v] of Object.entries(p64Institution))await page.locator('#'+k).fill(v);
 await p64Click(page,'saveInstitution');await expect.poll(()=>page.evaluate(()=>backupConfig()?.parish)).toBe(p64Institution.parish);
 await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 await p64Nav(page,'sac');
}
function p64Fields(row){const {sacrament,...fields}=row;return fields}
async function p64Fill(page,row,outer=false){
 await page.locator('#sacrament').selectOption(row.sacrament);
 for(const [k,v] of Object.entries(p64Fields(row))){
  const field=page.locator('#'+k);
  if(k==='evidence')await field.selectOption(v);
  else await field.fill(outer&&['act','margin'].includes(k)?'  '+v+'  ':v);
 }
 await page.locator('#date').fill(p64Date);
}
const p64Card=(page,id)=>page.locator('#archiveList [data-photo-record="'+id+'"]');
const p64Persistent=page=>page.evaluate(async()=>unseal(await storageGet(),vaultKey));
test('M2 P6.4.1 cuatro modelos: alta, reapertura, recuperación y vista previa literal diferenciada',async({page})=>{
 const auth=d=>d.type()==='prompt'?d.accept(p64Password):d.accept();page.on('dialog',auth);
 try{
  await p64Start(page);
  for(const [i,row] of p64Rows.entries()){
   if(i)await p64Click(page,'archiveNew');
   await p64Fill(page,row,true);
   await p64Click(page,'archiveSave');
   await expect.poll(()=>page.evaluate(()=>({count:vaultRows.length,busy}))).toEqual({count:i+1,busy:false});
  }
  const before=await p64Persistent(page);
  expect(before).toHaveLength(4);expect(new Set(before.map(r=>r.id)).size).toBe(4);
  for(const [i,r] of before.entries()){
   expect(r).toMatchObject(p64Rows[i]);expect(r.expeditions).toBeUndefined();expect(r.revisions).toBeUndefined();
   if(r.sacrament!=='marriage')expect(r.spouse||'').toBe('');
   if(r.sacrament!=='communion')expect(r.communionYear||'').toBe('');
  }
  const raw=await page.evaluate(()=>storageGet());for(const r of p64Rows)for(const field of ['person','act','margin'])expect(raw).not.toContain(r[field]);
  await page.reload();await e01Unlock(page,p64Password);expect(await p64Persistent(page)).toEqual(before);
  for(const [i,row] of p64Rows.entries()){
   await p64Nav(page,'archive');
   await p64Card(page,before[i].id).getByRole('button',{name:'Recuperar partida',exact:true}).click();
   await expect(page.locator('#sacrament')).toHaveValue(row.sacrament);
   for(const [k,v] of Object.entries(p64Fields(row)))await expect(page.locator('#'+k)).toHaveValue(v);
   if(row.sacrament!=='marriage')await expect(page.locator('#spouse')).toHaveValue('');
   await page.locator('#date').fill(p64Date);await p64Click(page,'preview');await expect(page.locator('#paper')).toBeVisible();
   const preview=await page.locator('#paper').evaluate(p=>({text:p.textContent,markup:p.querySelector('[data-p64]')!==null}));
   const titles={baptism:'Constancia de Bautismo.',confirmation:'Constancia de Confirmación.',marriage:'Constancia de Matrimonio.',communion:'CONSTANCIA DE PRIMERA COMUNIÓN.'};
   expect(preview.text).toContain(titles[row.sacrament]);expect(preview.markup).toBe(false);
   if(row.sacrament!=='communion'){
    expect(preview.text).toContain(row.act);expect(preview.text).toContain(row.margin);expect(preview.text).toContain(row.volume);
    if(row.folio)expect(preview.text).toContain(row.folio);
    if(row.sacrament==='marriage'){expect(preview.text).toContain(row.spouse);expect(preview.text).toContain(row.record)}
   }else{
    expect(preview.text).toContain(row.person);expect(preview.text).toContain('Según el registro parroquial consultado');
    expect(preview.text).toContain('doce del mes de marzo del año dos mil diecinueve');
    // The optional transcription/margin persist but are not rendered by the existing Communion model.
    expect(preview.text).not.toContain(row.act);expect(preview.text).not.toContain(row.margin);
   }
   for(const other of p64Rows.filter(x=>x!==row))for(const field of ['person','act','margin'])expect(preview.text).not.toContain(other[field]);
  }
  expect(await p64Persistent(page)).toEqual(before);
  console.log('P64_LITERAL_CHARACTERIZATION '+JSON.stringify({models:4,outerWhitespaceTrimmed:true,internalWhitespaceAndCodepointsPreserved:true,markupLiteral:true,communionOptionalStoredNotRendered:true,issued:false}));
 }finally{page.off('dialog',auth)}
});

test('M2 P6.4.2 cuatro correcciones autenticadas conservan original, identidad y demás registros; JSON/PDOC exactos',async({page})=>{
 const auth=d=>d.type()==='prompt'?d.accept(p64Password):d.accept();page.on('dialog',auth);
 try{
  await p64Start(page);
  const initial=p64Rows.map((r,i)=>({...r,id:'p64-correction-'+i,created:'2026-01-01T12:00:00.000Z'}));
  // Only here, use prevalidated synthetic rows so the four UI alta operations are not repeated.
  await page.evaluate(rows=>persistRows(rows),initial);
  let expectedRows=structuredClone(initial);
  for(const [i,row] of initial.entries()){
   await p64Nav(page,'archive');await p64Card(page,row.id).getByRole('button',{name:'Corregir',exact:true}).click();
   await expect(page.locator('#sacrament')).toBeDisabled();
   const changes={person:row.person+' CORREGIDO',act:row.act+'\nCorrección ficticia '+i,margin:row.margin+' Adición ficticia '+i,...(row.sacrament==='marriage'?{spouse:row.spouse+' CORREGIDA'}:{}),...(row.sacrament==='communion'?{communionDay:'13',evidence:'photo'}:{})};
   for(const [k,v] of Object.entries(changes))if(k==='evidence')await page.locator('#'+k).selectOption(v);else await page.locator('#'+k).fill(v);
   await page.locator('#date').fill(p64Date);
   const reason='P64 motivo ficticio '+i;
   await page.locator('#revReason').fill(reason);await page.locator('#revKind').selectOption('Transcripción');
   const raw=await page.evaluate(()=>storageGet());
   await p64Click(page,'archiveSave');await expect(page.locator('#revDialog')).toBeVisible();
   if(i===0){
    await p64Click(page,'revClose');expect(await page.evaluate(()=>storageGet())).toBe(raw);
    await p64Click(page,'archiveSave');await page.locator('#revPassword').fill('P64 incorrecta');await p64Click(page,'revConfirm');
    await expect(page.locator('#revMessage')).toContainText('Contraseña incorrecta');
    expect(await page.evaluate(()=>storageGet())).toBe(raw);
   }
   await page.locator('#revPassword').fill(p64Password);await p64Click(page,'revConfirm');
   await expect.poll(()=>page.evaluate(id=>({busy,person:vaultRows.find(r=>r.id===id)?.person}),row.id)).toEqual({busy:false,person:changes.person});
   const now=await p64Persistent(page),updated=now.find(r=>r.id===row.id);
   expect(updated).toMatchObject({...row,...changes});
   expect(updated.revisions).toHaveLength(1);expect(updated.revisions[0]).toMatchObject({kind:'Transcripción',reason,before:row});
   expect(updated.revisions[0].before).toEqual(row);expect(updated.expeditions).toBeUndefined();
   expectedRows[i]=updated;expect(now).toEqual(expectedRows);
  }
  // A single pair of backup readers covers all four actual correction histories, with no restore.
  const baseline=await e01Inventory(page);
  const evidence=await page.evaluate(async p=>{
   const json=await makeBackup(p),blob=await blockEncode(p),pdoc=await blob.text(),a=await readBackup(json,p),b=await blockRead(blob,p);
   return {a:a.rows,b:b.rows,configSame:JSON.stringify(a.config)===JSON.stringify(b.config),ciphertextOnly:vaultRows.every(r=>[r.person,r.act,r.margin,r.revisions[0].before.person].every(m=>!json.includes(m)&&!pdoc.includes(m))),photos:[a.photos,b.photos]};
  },p64Backup);
  expect(evidence).toEqual({a:expectedRows,b:expectedRows,configSame:true,ciphertextOnly:true,photos:[[],[]]});
  expect(await e01Inventory(page)).toEqual(baseline);
  await page.reload();await e01Unlock(page,p64Password);expect(await p64Persistent(page)).toEqual(expectedRows);
  await p64Nav(page,'archive');await p64Card(page,initial[3].id).getByRole('button',{name:'Historial · v2',exact:true}).click();
  const history=page.locator('#revDetails');await expect(history).toContainText(initial[3].person);await expect(history).toContainText(expectedRows[3].person);await expect(history).toContainText(initial[3].margin);
 }finally{page.off('dialog',auth)}
});

test('M2 P6.4.3 caracterización de respaldo sacramental autenticado: estructura no equivale a validez del registro',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');await e01Unlock(page,p64Password,true);
 const baseline=await e01Inventory(page);
 const outcome=await page.evaluate(async({rows,p})=>{
  const source=rows.map((r,i)=>({...r,id:'p64-historical-'+i,created:'2026-01-01T12:00:00.000Z'}));
  const variants=[
   ['baptism-empty-person',{...source[0],person:''}],
   ['confirmation-empty-reference',{...source[1],folio:''}],
   ['marriage-missing-spouse',Object.fromEntries(Object.entries(source[2]).filter(([k])=>k!=='spouse'))],
   ['communion-impossible-date',{...source[3],communionYear:'2019',communionMonth:'2',communionDay:'30'}],
   ['communion-unknown-evidence',{...source[3],evidence:'desconocida-ficticia'}],
   ['marriage-history-invalid-spouse',{...source[2],revisions:[{at:'2026-01-02T12:00:00.000Z',kind:'Transcripción',reason:'P64 motivo ficticio',before:{...source[2],spouse:123}}]}],
   ['bad-type',{...source[0],sacrament:'desconocido-ficticio'}],
   ['bad-field-type',{...source[0],person:123}]
  ];
  const salt=crypto.getRandomValues(new Uint8Array(16)),key=await derive(p,salt),created='2026-01-01T12:00:00.000Z';
  const encoded=async row=>{
   const payload={version:1,created,config:null,rows:[row],photos:[]},iv=crypto.getRandomValues(new Uint8Array(12));
   const ct=await m2EncryptJSON({name:'AES-GCM',iv,additionalData:enc.encode(backupFormat)},key,payload);
   const json=JSON.stringify({format:backupFormat,salt:b64(salt),iv:b64(iv),ciphertext:b64(new Uint8Array(ct))});
   const id=crypto.randomUUID(),parts=[JSON.stringify({format:blockFormat,salt:b64(salt),id})+'\n'];
   const blocks=[{type:'meta',data:{version:1,created,config:null}},{type:'row',data:row},{type:'end',data:2}];
   for(const [n,block] of blocks.entries()){
    const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await m2EncryptJSON({name:'AES-GCM',iv,additionalData:enc.encode(id+':'+n)},key,block);
    parts.push(JSON.stringify({iv:b64(iv),ct:b64(new Uint8Array(ct))})+'\n');
   }
   return {json,pdoc:new Blob(parts)};
  };
  const run=async (reader,row)=>{let result;try{result=await reader()}catch{return 'rejected'}return JSON.stringify(result.rows)===JSON.stringify([row])?'accepted-exact':'changed'};
  const answers={};
  for(const [name,row] of variants){const a=await encoded(row);answers[name]=[await run(()=>readBackup(a.json,p),row),await run(()=>blockRead(a.pdoc,p),row)]}
  return answers;
 },{rows:p64Rows,p:p64Backup});
 // Characterization only: these six string/semantic or historical-field anomalies are currently accepted.
 const accepts=['baptism-empty-person','confirmation-empty-reference','marriage-missing-spouse','communion-impossible-date','communion-unknown-evidence','marriage-history-invalid-spouse'];
 for(const name of accepts)expect(outcome[name]).toEqual(['accepted-exact','accepted-exact']);
 for(const name of ['bad-type','bad-field-type'])expect(outcome[name]).toEqual(['rejected','rejected']);
 expect(await e01Inventory(page)).toEqual(baseline);
 console.log('P64_SACRAMENT_BACKUP_CHARACTERIZATION '+JSON.stringify(outcome));
});


/* P6.5 — real consultation routes, controlled asynchronous races, diagnostics.
   All markers and documentary snapshots are synthetic; no issuance, restore or real profile. */
const p65Password='P65 clave ficticia independiente';
async function p65Seed(page){
 await page.goto('http://127.0.0.1:8765/');await e01Unlock(page,p65Password,true);
 return page.evaluate(async template=>{
  const at='2026-01-01T12:00:00.000Z';
  const cfg={parish:'P65 parroquia ficticia',place:'P65 lugar ficticio',priest:'P65 firmante ficticio',diocese:'',contact:'',locality:'',logo:'',letterhead:true};
  localStorage.setItem(configId,JSON.stringify(cfg));reloadInstitution();
  const rows=template.map((r,i)=>{
   const old={...r,person:'P65 HISTORICO FICTICIO '+i+' '+r.person,id:'p65-fixture-'+i,created:at};
   const now={...old,person:'P65 ACTUAL FICTICIO '+i+' '+r.person,act:'P65 LITERAL FICTICIO '+i+' '+r.act,margin:'P65 MARGEN FICTICIO '+i+' '+r.margin};
   now.revisions=[{kind:'Transcripción',reason:'P65 MOTIVO FICTICIO '+i,at,before:old}];
   now.expeditions=[{id:old.id+'-issue',recordId:old.id,model:r.sacrament,version:1,date:'2026-01-01',at,status:'issued',data:old,institution:cfg,format:'letter-v1',tree:['P65 COPIA HISTORICA FICTICIA '+i]}];
   return now;
  });
  await persistRows(rows);markClean();showView('home');
  return {rows,config:cfg,markers:rows.flatMap(r=>[r.person,r.act,r.margin,r.revisions[0].before.person,r.revisions[0].reason,r.expeditions[0].tree[0],...(r.spouse?[r.spouse]:[])])};
 },p64Rows);
}
async function p65LockedSnapshot(page,markers){
 return page.evaluate(markers=>{
  const samples=[document.body.textContent,...Array.from(document.querySelectorAll('input,textarea,select')).map(x=>x.value)];
  return {locked:vaultKey===null,rows:vaultRows.length,raw:vaultRaw===null,hidden:$('form').hidden,dialogs:document.querySelectorAll('dialog[open]').length,leaks:markers.filter(m=>samples.some(x=>x.includes(m))).length,cleared:['globalResults','recentDocs','igTitle','igBody','histScope','histList','histDetail','histPaper','revHeading','revDetails','archiveList','storageReport'].every(id=>!$(id).textContent)};
 },markers);
}
const p65FullyLocked={locked:true,rows:0,raw:true,hidden:true,dialogs:0,leaks:0,cleared:true};

test('M2 P6.5.1 consulta sacramental actual e histórica: revocación completa, DOM y reapertura intacta',async({page})=>{
 const f=await p65Seed(page),r=f.rows[2],previous=r.revisions[0].before.person,events=[];
 const report=m=>events.push(m.text());const error=e=>events.push(e.message);
 page.on('console',report);page.on('pageerror',error);
 try{
  const before=await e01Inventory(page);
  await page.locator('#igKind').selectOption('revision');
  await page.locator('#globalQuery').fill(previous);
  const result=page.locator('#globalResults');
  await expect(result).toContainText(r.person);await expect(result).toContainText(r.revisions[0].reason);
  for(const other of f.rows.filter(x=>x!==r))await expect(result).not.toContainText(other.person);
  await result.getByRole('button',{name:'Ficha integral',exact:true}).click();
  await expect(page.locator('#igDialog')).toBeVisible();
  await expect(page.locator('#igTitle')).toContainText(r.person);
  await expect(page.locator('#igBody')).toContainText(r.spouse);
  await expect(page.locator('#igBody')).toContainText(r.act);
  await expect(page.locator('#igBody')).toContainText(r.margin);
  await page.locator('#igClose').click();
  await page.evaluate(id=>histOpen(id),r.id);
  await expect(page.locator('#histScope')).toContainText(r.person);
  await expect(page.locator('#histList')).toContainText(previous);
  await page.locator('#histList').getByRole('button',{name:'Consultar expedición',exact:true}).click();
  await expect(page.locator('#histDialog')).toBeVisible();
  await expect(page.locator('#histDetail')).toContainText(previous);
  await expect(page.locator('#histPaper')).toContainText(r.expeditions[0].tree[0]);
  await page.evaluate(()=>lockVault());
  await expect(page.locator('#form')).toBeHidden();
  expect(await p65LockedSnapshot(page,f.markers)).toEqual(p65FullyLocked);
  // Invoke the real read routes after completed revocation, without supplying an old key.
  const denied=await page.evaluate(async id=>{
   let archiveDenied=false;try{archiveRead()}catch{archiveDenied=true}
   globalRender();archiveRender();histOpen(id);await histView(id+'-issue');await igOpen(id);await storageRefresh();
   return {archiveDenied,lists:['globalResults','archiveList','histList','histDetail','histPaper','igBody','storageReport'].every(k=>!$(k).textContent),dialogs:document.querySelectorAll('dialog[open]').length};
  },r.id);
  expect(denied).toEqual({archiveDenied:true,lists:true,dialogs:0});
  expect(f.markers.every(m=>!events.join('\n').includes(m))).toBe(true);
  expect(await e01Inventory(page)).toEqual(before);
  await e01Unlock(page,p65Password);expect(await p64Persistent(page)).toEqual(f.rows);
 }finally{page.off('console',report);page.off('pageerror',error)}
});

test('M2 P6.5.2 R02.1 bloqueo pendiente en corrección real: revoca consulta, limpia filtros y deniega escritura',async({page})=>{
 const f=await p65Seed(page),r=f.rows[0];
 await page.locator('#globalQuery').fill(r.person);
 await p64Nav(page,'archive');
 await page.locator('#archiveQuery').fill(r.person);await page.locator('#filterVolume').fill(r.volume);
 await p64Card(page,r.id).getByRole('button',{name:'Corregir',exact:true}).click();
 await page.locator('#margin').fill(r.margin+' BORRADOR FICTICIO NO GUARDADO');
 await page.locator('#revReason').fill('P65 cambio ficticio no autorizado');await page.locator('#date').fill(p64Date);
 await p64Click(page,'archiveSave');await expect(page.locator('#revDialog')).toBeVisible();
 await page.locator('#revPassword').fill(p65Password);
 const before=await e01Inventory(page);
 const outcome=await page.evaluate(async r=>{
  const original=derive;let enter,release;const entered=new Promise(resolve=>enter=resolve);
  derive=async(...args)=>{const key=await original(...args);enter();await new Promise(resolve=>release=resolve);return key};
  try{
   const task=$('revConfirm').onclick();await entered;
   lockVault();
   const immediately={pending:pendingLock,keyRetained:!!vaultKey,hidden:$('form').hidden,
    editorCleared:!$('person').value&&!$('act').value&&!$('margin').value&&!$('revPassword').value,
    queriesRetained:!!$('globalQuery').value||!!$('archiveQuery').value||!!$('filterVolume').value,
    initialResultsCleared:!$('globalResults').textContent,dialogs:document.querySelectorAll('dialog[open]').length};
   let sessionDenied=false;try{m2SessionCheck(vaultKey)}catch{sessionDenied=true}
   let internalReadAccepted=false;try{internalReadAccepted=archiveRead().some(x=>x.id===r.id&&x.person===r.person)}catch{}
   // Reintroduce a synthetic query after revocation to exercise handlers, not only cleared input.
   $('globalQuery').value=r.person;$('globalQuery').dispatchEvent(new Event('input'));
   $('archiveQuery').value=r.person;archiveRender();adminRender();dashboardRender();
   await histRender();await rpRender();await anRender();await daRender();await storageRefresh();
   const liveReadersDenied=!revRow(r.id)&&!adminRows().length&&!adminIndex().length&&!histEntries().length&&!rpEntries().length;
   const derivedViewsClear=['archiveList','adminList','globalResults','recentDocs','dashCounts','histList','rpList','anList','daList','storageReport'].every(id=>!$(id).textContent.includes(r.person));
   const freshnessDenied=!await histFresh()&&!await daFresh();
   $('globalQuery').value='';$('archiveQuery').value='';
   const hiddenResultsRepopulated=$('globalResults').textContent.includes(r.person)&&$('form').hidden;
   release();await task;
   return {immediately,sessionDenied,internalReadAccepted,hiddenResultsRepopulated,liveReadersDenied,derivedViewsClear,freshnessDenied,done:{locked:!vaultKey,pending:pendingLock,rows:vaultRows.length}};
  }finally{derive=original;if(release)release()}
 },r);
 expect(outcome).toEqual({immediately:{pending:true,keyRetained:true,hidden:true,editorCleared:true,queriesRetained:false,initialResultsCleared:true,dialogs:0},sessionDenied:true,internalReadAccepted:false,hiddenResultsRepopulated:false,liveReadersDenied:true,derivedViewsClear:true,freshnessDenied:true,done:{locked:true,pending:false,rows:0}});
 expect(await p65LockedSnapshot(page,f.markers)).toEqual(p65FullyLocked);
 expect(await e01Inventory(page)).toEqual(before);
 await e01Unlock(page,p65Password);expect(await p64Persistent(page)).toEqual(f.rows);
 console.log('R02_1_PENDING_LOCK_REVOCATION '+JSON.stringify(outcome));
});

test('M2 P6.5.3 consultas y diagnóstico tardíos no muestran datos tras revocación; mensajes sin marcadores',async({page})=>{
 const f=await p65Seed(page),r=f.rows[1],marker='P65 EXCEPCION PRIVADA FICTICIA 71325',events=[];
 const report=m=>events.push(m.text()),error=e=>events.push(e.message),dialog=d=>{events.push(d.message());return d.accept()};
 page.on('console',report);page.on('pageerror',error);page.on('dialog',dialog);
 try{
  await p64Nav(page,'settings');
  await expect(page.locator('#storageReport')).toContainText('Partidas sacramentales: 4');
  const normal=await page.locator('#storageReport').textContent();
  expect([...f.markers,p65Password].every(m=>!normal.includes(m))).toBe(true);
  // Actual storage report and historical freshness route, with private exception injected at the source.
  const failures=await page.evaluate(async marker=>{
   let original=storageAnalyze;storageAnalyze=async()=>{throw Error(marker)};
   let storageMessage;try{await storageRefresh();storageMessage=$('storageReport').textContent}finally{storageAnalyze=original}
   showView('issues');await histRender();
   const get=storageGet;storageGet=async()=>{throw Error(marker)};
   try{await histRender();return {storageMessage,histMessage:$('histWarning').textContent}}finally{storageGet=get}
  },marker);
  expect(failures.storageMessage).toContain('No se pudo verificar');
  expect(failures.histMessage).toContain('No se pudo verificar');
  expect(JSON.stringify(failures)).not.toContain(marker);
  await page.evaluate(()=>histRender());
  await expect(page.locator('#histList')).toContainText(r.revisions[0].before.person);
  const before=await e01Inventory(page);
  const result=await page.evaluate(async id=>{
   const analyze=storageAnalyze,get=storageGet;
   let startReport,releaseReport,startReads,releaseReads,reads=0;
   const reportEntered=new Promise(r=>startReport=r),readsEntered=new Promise(r=>startReads=r),readGate=new Promise(r=>releaseReads=r);
   storageAnalyze=async()=>{const data=await analyze();startReport();await new Promise(r=>releaseReport=r);return data};
   try{
    const report=storageRefresh();await reportEntered; // capture actual completed analysis before applying the artificial delay
    storageGet=async()=>{const raw=await get();if(++reads===2)startReads();await readGate;return raw};
    const historical=histView(id+'-issue'),integral=igOpen(id);await readsEntered;
    lockVault();releaseReads();releaseReport();await Promise.all([historical,integral,report]);
    return {locked:!vaultKey,readCount:reads,reportEmpty:!$('storageReport').textContent,histEmpty:!$('histDetail').textContent&&!$('histPaper').textContent,integralEmpty:!$('igBody').textContent&&!$('igTitle').textContent,dialogs:document.querySelectorAll('dialog[open]').length};
   }finally{storageAnalyze=analyze;storageGet=get;releaseReads();if(releaseReport)releaseReport()}
  },r.id);
  expect(result).toMatchObject({locked:true,reportEmpty:true,histEmpty:true,integralEmpty:true,dialogs:0});expect(result.readCount).toBeGreaterThanOrEqual(2);
  expect(await p65LockedSnapshot(page,f.markers)).toEqual(p65FullyLocked);
  expect([...f.markers,p65Password,marker].every(m=>!events.join('\n').includes(m))).toBe(true);
  expect(await e01Inventory(page)).toEqual(before);
  await e01Unlock(page,p65Password);expect(await p64Persistent(page)).toEqual(f.rows);
 }finally{page.off('console',report);page.off('pageerror',error);page.off('dialog',dialog)}
});


/* P7.1 — full matrix of the 20 administrative models, three disposable profiles,
   actual UI archiving/recovery/preview with fictional markers. No issuance or external export. */
const p71Letters=['Carta oficial','Carta de recomendación','Carta de solicitud','Carta de invitación','Carta de agradecimiento','Circular parroquial','Oficio administrativo','Redacción libre'];
const p71Certificates=['sponsor','catechesis','premarital','service','membership','funeral','free'];
const p71Types=['prebaptism','delegation','permission:baptism','permission:confirmation','permission:marriage',...p71Letters.map(t=>'letter:'+t),...p71Certificates.map(t=>'certificate:'+t)];
const p71Date='2026-01-01',p71Password='P71 credencial ficticia independiente',p71Backup='P71 respaldo ficticio independiente';
function p71Fixture(type,i){
 const prefix='P71-FICTICIO-M'+String(i+1).padStart(2,'0'),m=x=>prefix+' '+x;
 const [sacrament,subtype]=type.split(':');
 const fields={person:m('PERSONA'),date:p71Date};
 let preview=[fields.person],markers=[prefix];
 if(type==='prebaptism'){
  Object.assign(fields,{talkIdType:'Otro',talkId:m('IDENTIFICACION NO REAL'),talkRole:'madrina',talkChildren:'niñas',talkTitle:'Hna.',talkTeacher:m('FORMADOR'),talkDate:'2025-12-30',talkPlace:m('LUGAR')});
  preview.push(fields.talkId,fields.talkTeacher);
 }else if(type==='delegation'){
  Object.assign(fields,{spouse:m('CONTRAYENTE'),delegateType:'diácono',delegateName:m('MINISTRO'),delegatePlace:m('LUGAR'),delegateDate:'2026-01-02',witnessOne:m('TESTIGO UNO'),witnessTwo:m('TESTIGO DOS')});
  preview.push(fields.spouse,fields.delegateName,fields.witnessOne,fields.witnessTwo);
 }else if(sacrament==='permission'){
  Object.assign(fields,{permitType:subtype,permitParish:m('PARROQUIA DESTINO'),permitDiocese:m('DIOCESIS DESTINO'),permitPlace:m('LUGAR')});
  if(subtype==='baptism'){fields.permitParents=m('RESPONSABLES');preview.push(fields.permitParents)}
  if(subtype==='confirmation')fields.permitPrep=true;
  if(subtype==='marriage'){fields.spouse=m('CONTRAYENTE');preview.push(fields.spouse)}
  preview.push(fields.permitParish,fields.permitDiocese);
 }else if(sacrament==='letter'){
  const mail='contacto-ficticio-m'+String(i+1).padStart(2,'0')+'@example.invalid';markers.push(mail);
  Object.assign(fields,{letterType:subtype,letterInstitution:m('INSTITUCION CONTACTO'),letterSubject:m('ASUNTO'),letterGreeting:m('SALUDO'),letterBody:m('TEXTO LIBRE e\u0301\nSegunda línea con  espacios <em data-p71="ficticio">literal</em> · '+mail),letterClosing:m('DESPEDIDA'),letterPlace:m('LUGAR')});
  preview.push(fields.letterInstitution,fields.letterSubject,fields.letterBody,fields.letterClosing);
 }else if(sacrament==='certificate'){
  Object.assign(fields,{certType:subtype,certPlace:m('LUGAR')});
  if(subtype==='sponsor')Object.assign(fields,{certSacrament:'Confirmación',certVerified:true});
  if(subtype==='catechesis')Object.assign(fields,{certDetail:m('ITINERARIO'),certPeriod:m('PERIODO'),certCompletion:'completed'});
  if(subtype==='premarital')Object.assign(fields,{spouse:m('CONTRAYENTE'),certCommunity:m('COMUNIDAD'),certPeriod:m('PERIODO')});
  if(subtype==='service')Object.assign(fields,{certDetail:m('SERVICIO'),certCommunity:m('COMUNIDAD'),certPeriod:m('PERIODO')});
  if(subtype==='membership')Object.assign(fields,{certCommunity:m('COMUNIDAD'),certDetail:m('VINCULACION')});
  if(subtype==='funeral')Object.assign(fields,{certCommunity:m('LUGAR EXEQUIAS'),certFuneralDate:'2025-12-31'});
  if(subtype==='free')Object.assign(fields,{certTitle:m('TITULO'),certBody:m('OBSERVACION e\u0301\nSegunda línea <em data-p71="ficticio">literal</em>')});
  for(const k of ['spouse','certDetail','certPeriod','certCommunity','certTitle','certBody'])if(fields[k])preview.push(fields[k]);
 }
 return {type,sacrament,prefix,fields,preview,markers};
}
const p71Selectors=new Set(['talkIdType','talkRole','talkChildren','delegateType','permitType','letterType','certType','certSacrament','certCompletion']);
async function p71Start(page){
 await page.goto('http://127.0.0.1:8765/');await e01Unlock(page,p71Password,true);
 await page.evaluate(()=>{
  const cfg={parish:'Parroquia de ensayo P71',place:'Lugar de ensayo P71',priest:'Ministro de ensayo P71',diocese:'',contact:'',locality:'',logo:'',letterhead:true};
  localStorage.setItem(configId,JSON.stringify(cfg));reloadInstitution();markClean();showView('home');
 });
 expect(await page.evaluate(()=>adminTypes.map(t=>t[1]))).toEqual(p71Types);
 await p64Nav(page,'adm');
}
async function p71Fill(page,f){
 await page.locator('#sacrament').selectOption(f.sacrament);
 // Changing a subtype can reset the full form. Choose it before entering confidential markers.
 for(const k of ['permitType','letterType','certType'])if(Object.hasOwn(f.fields,k))await page.locator('#'+k).selectOption(f.fields[k]);
 for(const [k,v] of Object.entries(f.fields)){
  if(['permitType','letterType','certType'].includes(k))continue;
  const el=page.locator('#'+k);
  if(typeof v==='boolean')await el.setChecked(v);
  else if(p71Selectors.has(k))await el.selectOption(v);
  else await el.fill(v);
 }
}
function p71Expected(f){
 const fields={...f.fields,issueDate:f.fields.date,sacrament:f.sacrament};delete fields.date;
 if(f.sacrament==='permission')fields.permitPrep=f.fields.permitPrep?'yes':'no';
 if(f.sacrament==='certificate')fields.certVerified=f.fields.certVerified?'yes':'';
 return fields;
}
for(const [group,from,to] of [['charlas, delegación y permisos',0,5],['ocho correspondencias',5,13],['siete constancias',13,20]])
test('M2 P7.1 matriz administrativa: '+group+' — alta, confidencialidad individual, recuperación y respaldo',async({page})=>{
 test.setTimeout(90000);
 const fixtures=p71Types.map(p71Fixture).slice(from,to),events=[];
 const auth=d=>d.type()==='prompt'?d.accept(p71Password):d.accept(),report=m=>events.push(m.text()),err=e=>events.push(e.message);
 page.on('dialog',auth);page.on('console',report);page.on('pageerror',err);
 try{
  await p71Start(page);
  for(const [i,f] of fixtures.entries()){
   if(i)await p64Click(page,'archiveNew');
   await p71Fill(page,f);
   // generalValid delegates to permitValid, whose successful marriage path returns the nonempty spouse string.
   expect(await page.evaluate(()=>Boolean(generalValid()))).toBe(true);
   await p64Click(page,'archiveSave');
   await expect.poll(()=>page.evaluate(()=>({count:vaultRows.length,busy}))).toEqual({count:i+1,busy:false});
  }
  const stored=await p64Persistent(page);
  expect(stored).toHaveLength(fixtures.length);expect(new Set(stored.map(x=>x.id)).size).toBe(fixtures.length);
  for(const [i,r] of stored.entries()){
   const f=fixtures[i];expect(r).toMatchObject(p71Expected(f));
   if(!f.fields.spouse)expect(r.spouse||'').toBe('');
   for(const k of ['volume','folio','record','act','margin'])expect(r[k]).toBe('');
   expect(r.revisions).toBeUndefined();expect(r.expeditions).toBeUndefined();
   for(const other of fixtures.filter(x=>x!==f))expect(JSON.stringify(r)).not.toContain(other.prefix);
  }
  expect(await page.evaluate(()=>vaultRows.map(r=>adminMeta(r)?.[1]))).toEqual(fixtures.map(f=>f.type));
  const inventory=await e01Inventory(page),markers=fixtures.flatMap(f=>f.markers);
  const cryptoProof=await page.evaluate(async({password,backup,markers})=>{
   const raw=await storageGet(),salt=bytes(JSON.parse(raw).salt);
   let wrongDenied=false;try{await unseal(raw,await derive(password+' distinta',salt))}catch{wrongDenied=true}
   const json=await makeBackup(backup),pdoc=await blockEncode(backup),pdocText=await pdoc.text(),a=await readBackup(json,backup),b=await blockRead(pdoc,backup);
   const cacheText=[];for(const name of await caches.keys()){const cache=await caches.open(name);for(const req of await cache.keys())cacheText.push(await (await cache.match(req)).text())}
   return {wrongDenied,a:a.rows,b:b.rows,absence:markers.map(m=>!raw.includes(m)&&!json.includes(m)&&!pdocText.includes(m)&&cacheText.every(x=>!x.includes(m)))};
  },{password:p71Password,backup:p71Backup,markers});
  expect(cryptoProof).toEqual({wrongDenied:true,a:stored,b:stored,absence:markers.map(()=>true)});
  expect(markers.every(m=>!JSON.stringify(inventory).includes(m))).toBe(true);
  expect(await e01Inventory(page)).toEqual(inventory);
  await page.reload();await e01Unlock(page,p71Password);
  expect(await p64Persistent(page)).toEqual(stored);
  for(const [i,f] of fixtures.entries()){
   await p64Nav(page,'admin');
   await page.locator('#adminQuery').fill(f.fields.person);
   const list=page.locator('#adminList');
   await expect(list).toContainText(f.fields.person);
   for(const other of fixtures.filter(x=>x!==f))await expect(list).not.toContainText(other.prefix);
   await list.getByRole('button',{name:'Recuperar',exact:true}).click();
   expect(await page.evaluate(()=>currentRecord)).toBe(stored[i].id);
   await expect(page.locator('#sacrament')).toHaveValue(f.sacrament);
   for(const [k,v] of Object.entries(f.fields)){
    const el=page.locator('#'+k);
    if(typeof v==='boolean'){if(v)await expect(el).toBeChecked();else await expect(el).not.toBeChecked()}
    else await expect(el).toHaveValue(v);
   }
   await p64Click(page,'preview');await expect(page.locator('#paper')).toBeVisible();
   const preview=await page.locator('#paper').evaluate(p=>({text:p.textContent,markup:p.querySelector('[data-p71]')!==null}));
   for(const v of f.preview)expect(preview.text.toLocaleLowerCase('es')).toContain(v.toLocaleLowerCase('es'));
   expect(preview.markup).toBe(false);
   for(const other of fixtures.filter(x=>x!==f))expect(preview.text).not.toContain(other.prefix);
  }
  expect(await p64Persistent(page)).toEqual(stored);
  await page.evaluate(()=>lockVault());
  const locked=await page.evaluate(markers=>{
   const values=[document.body.textContent,...Array.from(document.querySelectorAll('input,textarea,select')).map(x=>x.value)];
   adminRender();globalRender();
   return {key:vaultKey===null,rows:vaultRows.length,form:$('form').hidden,query:!$('adminQuery').value,lists:!$('adminList').textContent&&!$('globalResults').textContent,read:adminRows().length,leaks:markers.filter(m=>values.some(v=>v.includes(m))).length};
  },markers);
  expect(locked).toEqual({key:true,rows:0,form:true,query:true,lists:true,read:0,leaks:0});
  expect(markers.every(m=>!events.join('\n').includes(m))).toBe(true);
  expect(await e01Inventory(page)).toEqual(inventory);
  await e01Unlock(page,p71Password);expect(await p64Persistent(page)).toEqual(stored);
  console.log('P71_ADMIN_MODEL_EVIDENCE '+JSON.stringify({group,models:fixtures.map(f=>f.type),count:fixtures.length,storedExact:true,backupExact:true,lockedClean:true,issued:false}));
 }finally{page.off('dialog',auth);page.off('console',report);page.off('pageerror',err)}
});


/* P7.2 — diagnostics over authenticated synthetic backups; no restore/activation. */
const p72AsOf='2026-12-22';
function p72Fixtures(){
 const base={person:'',volume:'',folio:'',record:'',act:'',margin:''};
 return [...p64Rows.map((r,i)=>({...base,...r,id:'p72-sac-'+i,created:'2026-01-01T12:00:00.000Z'})),
  ...p71Types.map(p71Fixture).map((f,i)=>({...base,...p71Expected(f),id:'p72-admin-'+i,created:'2026-01-01T12:00:00.000Z'}))];
}
function p72BadRows(){
 const rows=p72Fixtures(),get=t=>structuredClone(rows.find(r=>(r.sacrament==='permission'?'permission:'+r.permitType:r.sacrament==='letter'?'letter:'+r.letterType:r.sacrament==='certificate'?'certificate:'+r.certType:r.sacrament)===t));
 const cases=[
  ['talk-invalid-id','prebaptism',{talkIdType:'DUI',talkId:'P72 NO IDENTIFICACION REAL'},'current:talkId:format'],
  ['talk-unknown-role','prebaptism',{talkRole:'rol-ficticio-desconocido'},'current:talkRole:choice'],
  ['delegation-date','delegation',{delegateDate:'2025-12-31'},'current:issueDate:after-delegateDate'],
  ['delegation-witness','delegation',{witnessTwo:''},'current:witnessTwo:required'],
  ['baptism-missing-parents','permission:baptism',{permitParents:''},'current:permitParents:required'],
  ['confirmation-bad-prep','permission:confirmation',{permitPrep:'desconocido-ficticio'},'current:permitPrep:choice'],
  ['marriage-missing-spouse','permission:marriage',{spouse:''},'current:spouse:required'],
  ['letter-empty-body','letter:Carta oficial',{letterBody:''},'current:letterBody:required'],
  ['letter-missing-date','letter:Carta de solicitud',{issueDate:''},'current:issueDate:date'],
  ['sponsor-unconfirmed','certificate:sponsor',{certVerified:''},'current:certVerified:choice'],
  ['catechesis-unknown-completion','certificate:catechesis',{certCompletion:'desconocido-ficticio'},'current:certCompletion:choice'],
  ['funeral-after-issue','certificate:funeral',{certFuneralDate:'2026-02-01'},'current:certFuneralDate:after-issueDate'],
  ['free-empty-text','certificate:free',{certBody:''},'current:certBody:required'],
  ['sac-empty-name','baptism',{person:''},'current:person:required'],
  ['sac-empty-folio','confirmation',{folio:''},'current:folio:required'],
  ['sac-missing-spouse','marriage',{spouse:''},'current:spouse:required'],
  ['sac-impossible-communion','communion',{communionYear:'2019',communionMonth:'2',communionDay:'30'},'current:communionDay:calendar-or-future']
 ].map(([name,type,change,code],i)=>({name,code,row:{...get(type),...change,id:'p72-bad-'+i}}));
 const history={...get('letter:Carta oficial'),id:'p72-bad-history'};
 history.revisions=[{kind:'Corrección de contenido',reason:'P72 motivo ficticio de revisión',at:'2026-01-02T12:00:00.000Z',before:{...history,letterBody:123}}];
 cases.push({name:'history-invalid-field-type',code:'revision[0].before:letterBody:type',row:history});
 return cases;
}

test('M2 P7.2.1 lectores V2 auténticos: anomalías administrativas semánticas e históricas sin restauración',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');await e01Unlock(page,'P72 clave ficticia independiente',true);
 const variants=p72BadRows().filter(x=>!x.name.startsWith('sac-')),valid=p72Fixtures();
 const baseline=await e01Inventory(page);
 const results=await page.evaluate(async({valid,variants})=>{
  const p='P72 respaldo ficticio independiente',salt=crypto.getRandomValues(new Uint8Array(16)),key=await derive(p,salt),created='2026-01-01T12:00:00.000Z';
  const encoded=async rows=>{
   const payload={version:1,created,config:null,rows,photos:[]},iv=crypto.getRandomValues(new Uint8Array(12));
   const ct=await m2EncryptJSON({name:'AES-GCM',iv,additionalData:enc.encode(backupFormat)},key,payload);
   const json=JSON.stringify({format:backupFormat,salt:b64(salt),iv:b64(iv),ciphertext:b64(new Uint8Array(ct))});
   const id=crypto.randomUUID(),parts=[JSON.stringify({format:blockFormat,salt:b64(salt),id})+'\n'];
   const blocks=[{type:'meta',data:{version:1,created,config:null}},...rows.map(data=>({type:'row',data})),{type:'end',data:rows.length+1}];
   for(const [n,block] of blocks.entries()){
    const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await m2EncryptJSON({name:'AES-GCM',iv,additionalData:enc.encode(id+':'+n)},key,block);
    parts.push(JSON.stringify({iv:b64(iv),ct:b64(new Uint8Array(ct))})+'\n');
   }
   return {json,pdoc:new Blob(parts)};
  };
  const read=async(fn,rows)=>{let data;try{data=await fn()}catch{return 'rejected'}return JSON.stringify(data.rows)===JSON.stringify(rows)?'accepted-exact':'changed'};
  const inspect=async rows=>{const a=await encoded(rows);return [await read(()=>readBackup(a.json,p),rows),await read(()=>blockRead(a.pdoc,p),rows)]};
  return {valid:await inspect(valid),anomalies:await inspect(variants.map(x=>x.row)),wrongSubtype:await inspect([{...valid[9],permitType:'desconocido-ficticio',sacrament:'permission'}]),wrongCurrentField:await inspect([{...valid[4],talkId:123}])};
 },{valid,variants});
 expect(results).toEqual({valid:['accepted-exact','accepted-exact'],anomalies:['accepted-exact','accepted-exact'],wrongSubtype:['rejected','rejected'],wrongCurrentField:['rejected','rejected']});
 expect(await e01Inventory(page)).toEqual(baseline);
 console.log('P72_DOCUMENT_BACKUP_CHARACTERIZATION '+JSON.stringify({valid:valid.length,anomalyCount:variants.length,names:variants.map(x=>x.name),outcomes:results,restore:false}));
});

async function p72Load(page){
 await page.addScriptTag({content:require('node:fs').readFileSync(require('node:path').join(__dirname,'diagnostico-documental-p72.js'),'utf8')});
 await expect.poll(()=>page.evaluate(()=>typeof globalThis.P72DocumentLab?.diagnose)).toBe('function');
}
test('M2 P7.2.2 diagnóstico experimental no destructivo de 24 modelos y versiones históricas, sin valores en informe',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');await p72Load(page);
 const valid=p72Fixtures(),cases=p72BadRows();
 const outcome=await page.evaluate(({valid,cases,asOf})=>{
  const lab=globalThis.P72DocumentLab,freeze=o=>{if(o&&typeof o==='object'){for(const v of Object.values(o))freeze(v);Object.freeze(o)}return o};
  const goodHistory={...structuredClone(valid.find(r=>r.sacrament==='letter')),id:'p72-good-history'};
  const previous={...goodHistory,person:'P72 PERSONA HISTORICA FICTICIA'};
  goodHistory.revisions=[{kind:'Corrección de contenido',at:'2026-01-02T12:00:00.000Z',reason:'P72 MOTIVO RESERVADO FICTICIO',before:previous}];
  goodHistory.expeditions=[{id:'p72-issue',recordId:goodHistory.id,model:'letter:'+goodHistory.letterType,version:1,date:'2026-01-01',at:'2026-01-01T12:00:00.000Z',status:'issued',data:previous}];
  const incorrectAssociation=structuredClone(goodHistory);incorrectAssociation.id='p72-other-id';
  const inputs=freeze([...valid,goodHistory,...cases.map(c=>c.row),incorrectAssociation]);
  const original=JSON.stringify(inputs),diagnostic=lab.diagnose(inputs,asOf),out=JSON.stringify(diagnostic);
  const good=diagnostic.slice(0,valid.length+1),bad=diagnostic.slice(valid.length+1,-1),association=diagnostic.at(-1);
  const duplicates=lab.diagnose([valid[0],valid[0]],asOf).map(x=>x.issues.includes('current:id:duplicate'));
  const bound=lab.diagnose([{...valid[0],revisions:Array(lab.limits.history+1).fill(null)}],asOf)[0].issues.includes('revisions:limit-or-shape');
  let rowsBound=false;try{lab.diagnose(Array(lab.limits.rows+1).fill(valid[0]),asOf)}catch(e){rowsBound=e.message==='P72-LIMIT-OR-INPUT'}
  return {models:lab.models,good:good.map(x=>x.classification),bad:bad.map((x,i)=>({class:x.classification,expected:x.issues.includes(cases[i].code)})),
   association:association.issues.includes('revision[0]:association')&&association.issues.includes('expedition[0]:association'),
   unchanged:original===JSON.stringify(inputs),safe:!inputs.some(r=>r.id&&out.includes(r.id)||r.person&&out.includes(r.person))&&!out.includes('P71-FICTICIO')&&!out.includes('example.invalid')&&!out.includes('P72 MOTIVO RESERVADO'),duplicates,bound,rowsBound};
 },{valid,cases,asOf:p72AsOf});
 expect(outcome.models).toEqual(['baptism','confirmation','marriage','communion',...p71Types]);
 expect(outcome.good).toEqual(Array(25).fill('eligible-fixture'));
 expect(outcome.bad).toEqual(cases.map(()=>({class:'needs-review',expected:true})));
 expect(outcome).toMatchObject({association:true,unchanged:true,safe:true,duplicates:[true,true],bound:true,rowsBound:true});
 console.log('P72_EXPERIMENTAL_DIAGNOSTIC '+JSON.stringify({models:24,validRows:25,reviewRows:cases.length+1,exactSource:true,safeCodes:true}));
});

test('M2 P7.2.3 R02.1 frontera administrativa: filtro limpiado, consulta y exportaciones denegadas',async({page})=>{
 const row=p72Fixtures().find(r=>r.sacrament==='letter'),auth=d=>d.accept(),downloads=[];
 page.on('dialog',auth);page.on('download',d=>downloads.push(d.suggestedFilename()));
 try{
  await p71Start(page);await page.evaluate(r=>persistRows([r]),row);
  await p64Nav(page,'admin');await page.locator('#adminQuery').fill(row.person);
  await page.locator('#adminList').getByRole('button',{name:'Corregir',exact:true}).click();
  await page.locator('#letterBody').fill(row.letterBody+' P72 borrador ficticio NO GUARDADO');
  await page.locator('#revReason').fill('P72 motivo ficticio');await p64Click(page,'archiveSave');
  await expect(page.locator('#revDialog')).toBeVisible();await page.locator('#revPassword').fill(p71Password);
  const before=await e01Inventory(page);
  const outcome=await page.evaluate(async row=>{
   const original=derive;let start,release;const entered=new Promise(r=>start=r);
   derive=async(...args)=>{const key=await original(...args);start();await new Promise(r=>release=r);return key};
   try{
    const task=$('revConfirm').onclick();await entered;lockVault();
    const pending=!!pendingLock&&$('form').hidden,filterRetained=!!$('adminQuery').value;
    let cryptoDenied=false;try{m2SessionCheck(vaultKey)}catch{cryptoDenied=true}
    const listBefore=!$('adminList').textContent,internalIndex=adminIndex().some(r=>r.includes(row.person));
    $('adminQuery').value=row.person;$('adminQuery').dispatchEvent(new Event('input'));
    const hiddenResult=$('adminList').textContent.includes(row.person)&&$('form').hidden;
    await $('adminCSV').onclick();await $('adminPDF').onclick();
    const printEmpty=$('paper').hidden&&!$('paper').textContent;
    release();await task;
    return {pending,filterRetained,cryptoDenied,listBefore,internalIndex,hiddenResult,printEmpty,finished:!vaultKey&&!pendingLock&&!$('adminQuery').value&&!$('adminList').textContent};
   }finally{derive=original;if(release)release()}
  },row);
  expect(outcome).toEqual({pending:true,filterRetained:false,cryptoDenied:true,listBefore:true,internalIndex:false,hiddenResult:false,printEmpty:true,finished:true});
  expect(downloads).toEqual([]);expect(await e01Inventory(page)).toEqual(before);
  await e01Unlock(page,p71Password);expect(await p64Persistent(page)).toEqual([row]);
  console.log('R02_1_PENDING_ADMIN_REVOCATION '+JSON.stringify(outcome));
 }finally{page.off('dialog',auth)}
});


/* P7.3 — actual synthetic administrative editions and independent historical copies.
   Five representative data branches, reusing validated P7.1/P7.2 fixtures. */
const p73Cases=[
 {index:4,model:'prebaptism',field:'talkId'},
 {index:5,model:'delegation',field:'witnessOne'},
 {index:6,model:'permission:baptism',field:'permitParents'},
 {index:9,model:'letter:Carta oficial',field:'letterBody'},
 {index:23,model:'certificate:free',field:'certBody'}
];
const p73WithoutHistory=r=>{const {revisions,expeditions,...data}=r;return data};
async function p73Recover(page,row,action){
 await p64Nav(page,'admin');await page.locator('#adminQuery').fill(row.person);
 const list=page.locator('#adminList');await expect(list).toContainText(row.person);
 await list.getByRole('button',{name:action,exact:true}).click();
 expect(await page.evaluate(()=>currentRecord)).toBe(row.id);
}
async function p73Issue(page,row,version){
 const count=(row.expeditions||[]).length;
 await p73Recover(page,row,'Recuperar');
 await page.locator('#date').fill(row.issueDate);
 await p64Click(page,'preview');await expect(page.locator('#paper')).toBeVisible();
 await expect(page.locator('#issueCommit')).toBeVisible();
 const preview=await page.locator('#paper').evaluate(el=>[...el.childNodes].map(issueTree));
 await p64Click(page,'issueCommit');
 await expect.poll(()=>page.evaluate(id=>({busy,count:vaultRows.find(r=>r.id===id)?.expeditions?.length}),row.id)).toEqual({busy:false,count:count+1});
 const rows=await p64Persistent(page),updated=rows.find(r=>r.id===row.id),e=updated.expeditions[count];
 expect(e).toMatchObject({recordId:row.id,version,date:row.issueDate,status:'issued',format:'letter-v1'});
 expect(e.data).toEqual(p73WithoutHistory(row));expect(e.tree).toEqual(preview);
 expect(e.data.revisions).toBeUndefined();expect(e.data.expeditions).toBeUndefined();
 expect(updated.expeditions.slice(0,count)).toEqual(row.expeditions||[]);
 expect(p73WithoutHistory(updated)).toEqual(p73WithoutHistory(row));
 return updated;
}
async function p73Correct(page,row,field,suffix,negative=false){
 await p73Recover(page,row,'Corregir');
 for(const id of ['sacrament','permitType','letterType','certType'])expect(await page.locator('#'+id).isDisabled()).toBe(true);
 const changes={person:row.person+' '+suffix,[field]:row[field]+' '+suffix},reason='P73 MOTIVO CONFIDENCIAL FICTICIO '+suffix;
 for(const [k,v] of Object.entries(changes))await page.locator('#'+k).fill(v);
 await page.locator('#revReason').fill(reason);await page.locator('#revKind').selectOption('Corrección de contenido');
 const raw=await page.evaluate(()=>storageGet());
 await p64Click(page,'archiveSave');await expect(page.locator('#revDialog')).toBeVisible();
 await expect(page.locator('#revDetails')).toContainText(reason);
 if(negative){
  await p64Click(page,'revClose');expect(await page.evaluate(()=>storageGet())).toBe(raw);
  await p64Click(page,'archiveSave');await page.locator('#revPassword').fill('P73 clave ficticia incorrecta');
  await p64Click(page,'revConfirm');await expect(page.locator('#revMessage')).toContainText('Contraseña incorrecta');
  expect(await page.evaluate(()=>storageGet())).toBe(raw);
 }
 await page.locator('#revPassword').fill(p71Password);await p64Click(page,'revConfirm');
 await expect.poll(()=>page.evaluate(id=>({busy,person:vaultRows.find(r=>r.id===id)?.person}),row.id)).toEqual({busy:false,person:changes.person});
 const updated=(await p64Persistent(page)).find(r=>r.id===row.id);
 expect(updated).toMatchObject({...p73WithoutHistory(row),...changes});
 expect(updated.revisions).toHaveLength((row.revisions||[]).length+1);
 expect(updated.revisions.slice(0,-1)).toEqual(row.revisions||[]);
 expect(updated.revisions.at(-1)).toMatchObject({kind:'Corrección de contenido',reason});
 expect(updated.revisions.at(-1).before).toEqual(p73WithoutHistory(row));
 expect(updated.expeditions).toEqual(row.expeditions);
 return updated;
}
test('M2 P7.3 cinco rutas administrativas: expedición ficticia, corrección autenticada y copias históricas exactas',async({page})=>{
 test.setTimeout(120000);
 await page.addInitScript(()=>{window.__p73Print=0;window.print=()=>{window.__p73Print++}});
 const auth=d=>d.type()==='prompt'?d.accept(p71Password):d.accept(),downloads=[],events=[];
 const download=d=>downloads.push(d.suggestedFilename()),message=m=>events.push(m.text()),error=e=>events.push(e.message);
 page.on('dialog',auth);page.on('download',download);page.on('console',message);page.on('pageerror',error);
 try{
  await p71Start(page);
  const initial=p73Cases.map(c=>p72Fixtures()[c.index]);await page.evaluate(rows=>persistRows(rows),initial);
  let expected=structuredClone(initial);
  for(const [i,c] of p73Cases.entries()){
   const row=expected[i],issued=await p73Issue(page,row,1);
   expect(issued.expeditions[0].model).toBe(c.model);
   expected[i]=issued;expect(await p64Persistent(page)).toEqual(expected);
   const revised=await p73Correct(page,issued,c.field,'P73 V2 FICTICIA M'+i,i===0);
   expected[i]=revised;expect(await p64Persistent(page)).toEqual(expected);
  }
  // A second real expedition and correction of a single synthetic letter:
  // no repetition of the other modes. The second copy uses a distinct declared signer.
  const i=3,before=expected[i],signer='P73 NUEVO FIRMANTE FICTICIO';
  await p64Nav(page,'settings');await page.locator('#priest').fill(signer);await p64Click(page,'saveInstitution');
  await expect.poll(()=>page.evaluate(()=>backupConfig()?.priest)).toBe(signer);
  const issued2=await p73Issue(page,before,2);
  expect(issued2.expeditions[0]).toEqual(before.expeditions[0]);
  expect(issued2.expeditions[1].institution.priest).toBe(signer);
  expect(issued2.expeditions[0].institution.priest).not.toBe(signer);
  expected[i]=issued2;expect(await p64Persistent(page)).toEqual(expected);
  const current=await p73Correct(page,issued2,'letterBody','P73 V3 FICTICIA');
  expected[i]=current;expect(await p64Persistent(page)).toEqual(expected);
  expect(current.expeditions.map(e=>e.version)).toEqual([1,2]);
  expect(current.revisions.map(h=>h.before.person)).toEqual([initial[i].person,before.person]);
  expect(current.expeditions.map(e=>e.data.person)).toEqual([initial[i].person,before.person]);
  expect(current.expeditions[0].tree).not.toEqual(current.expeditions[1].tree);

  const baseline=await e01Inventory(page);
  const markers=expected.flatMap(r=>[r.person,...r.revisions.flatMap(h=>[h.reason,h.before.person]),...r.expeditions.map(e=>e.data.person)]);
  const proof=await page.evaluate(async({markers,backup})=>{
   const raw=await storageGet(),json=await makeBackup(backup),blob=await blockEncode(backup),pdoc=await blob.text();
   const a=await readBackup(json,backup),b=await blockRead(blob,backup);
   return {a:a.rows,b:b.rows,absence:markers.every(m=>!raw.includes(m)&&!json.includes(m)&&!pdoc.includes(m)),photos:[a.photos,b.photos]};
  },{markers,backup:p71Backup});
  expect(proof).toEqual({a:expected,b:expected,absence:true,photos:[[],[]]});
  expect(markers.every(m=>!JSON.stringify(baseline).includes(m))).toBe(true);
  expect(await e01Inventory(page)).toEqual(baseline);
  expect(await page.evaluate(()=>window.__p73Print)).toBe(0);expect(downloads).toEqual([]);
  await page.reload();await e01Unlock(page,p71Password);expect(await p64Persistent(page)).toEqual(expected);
  // View the revisions through the ordinary UI, then independently view both saved expedition trees.
  await p64Nav(page,'admin');await page.locator('#adminQuery').fill(current.person);
  await page.locator('#adminList').getByRole('button',{name:'Historial · v3',exact:true}).click();
  for(const value of [initial[i].person,before.person,current.person,...current.revisions.map(h=>h.reason)])await expect(page.locator('#revDetails')).toContainText(value);
  await p64Click(page,'revClose');
  for(const e of current.expeditions){
   await page.evaluate(id=>histView(id),e.id);await expect(page.locator('#histDialog')).toBeVisible();
   await expect(page.locator('#histDetail')).toContainText(e.data.person);
   await expect(page.locator('#histDetail')).toContainText(e.institution.priest);
   expect(await page.locator('#histPaper').evaluate(el=>[...el.childNodes].map(issueTree))).toEqual(e.tree);
   await p64Click(page,'histClose');
  }
  expect(await p64Persistent(page)).toEqual(expected);
  expect(await page.evaluate(()=>window.__p73Print)).toBe(0);expect(downloads).toEqual([]);
  expect(markers.every(m=>!events.join('\n').includes(m))).toBe(true);
  await page.evaluate(()=>lockVault());
  const locked=await page.evaluate(markers=>{
   const values=[document.body.textContent,...Array.from(document.querySelectorAll('input,textarea,select')).map(x=>x.value)];
   return {locked:!vaultKey&&vaultRows.length===0,clean:markers.every(m=>values.every(v=>!v.includes(m))),history:['revDetails','histPaper','histDetail','histList'].every(k=>!$(k).textContent)};
  },markers);
  expect(locked).toEqual({locked:true,clean:true,history:true});
  expect(await e01Inventory(page)).toEqual(baseline);
  await e01Unlock(page,p71Password);expect(await p64Persistent(page)).toEqual(expected);
  console.log('P73_ADMIN_HISTORY_EVIDENCE '+JSON.stringify({models:p73Cases.map(c=>c.model),revisions:6,expeditions:6,negativeUnchanged:true,backupExact:true,independentTrees:true,lockedClean:true,printed:false,downloaded:false}));
 }finally{page.off('dialog',auth);page.off('download',download);page.off('console',message);page.off('pageerror',error)}
});


/* P7.4 — synthetic historical operations, no physical print or PDF download. */
function p74Fixtures(){
 const [letter,cert]=[p72Fixtures()[9],p72Fixtures()[23]];
 const old={...letter,person:'P74 DESTINATARIO HISTORICO FICTICIO'};
 const now={...old,person:'P74 DESTINATARIO VIGENTE FICTICIO'};
 const cfg={parish:'P74 PARROQUIA FICTICIA',place:'P74 LUGAR FICTICIO',priest:'P74 FIRMANTE HISTORICO FICTICIO',diocese:'',contact:'',locality:'',logo:'',letterhead:true};
 const at='2026-01-02T12:00:00.000Z';
 const issue=(row,model,version,tag)=>({id:row.id+'-issue-'+version,recordId:row.id,model,version,date:row.issueDate,at,status:'issued',data:structuredClone(row),institution:cfg,format:'letter-v1',tree:['P74 COPIA FICTICIA '+tag+' '+row.person]});
 return [{...now,revisions:[{kind:'Corrección de contenido',reason:'P74 MOTIVO REVISION FICTICIO',at,before:old}],expeditions:[issue(old,'letter:Carta oficial',1,'ANTERIOR'),issue(now,'letter:Carta oficial',2,'VIGENTE')]},{...cert,expeditions:[issue(cert,'certificate:free',1,'CONSTANCIA')]}];
}
const p74RpOther='P74 JUSTIFICACION DE SOLICITUD FICTICIA',p74Notes1='P74 OBSERVACIONES IMPRESION FICTICIA',p74Notes2='P74 OBSERVACIONES PDF FICTICIO',p74Why='P74 JUSTIFICACION ANULACION FICTICIA',p74Who='P74 RESPONSABLE DECLARADO FICTICIO';
const p74Reason='Error en los datos documentales';
test('M2 P7.4.1 solicitudes administrativas de impresión/PDF y anulación autenticada conservan copia y responsable declarado',async({page,context})=>{
 test.setTimeout(90000);
 await page.addInitScript(()=>{window.__p74Printed=[];window.print=()=>{window.__p74Printed.push({tree:[...document.getElementById('rpPrint').childNodes].map(issueTree),visible:!document.getElementById('rpPrint').hidden})}});
 const prompts=[],downloads=[],events=[];
 const auth=d=>{if(d.type()==='prompt'){prompts.push(d.message());return d.accept(p71Password)}return d.accept()};
 const download=d=>downloads.push(d.suggestedFilename()),log=m=>events.push(m.text()),error=e=>events.push(e.message);
 page.on('dialog',auth);page.on('download',download);page.on('console',log);page.on('pageerror',error);
 try{
  await p71Start(page);const initial=p74Fixtures(),original=initial[0].expeditions[0];
  await page.evaluate(rows=>persistRows(rows),initial);
  await e01Inventory(page);await context.setOffline(true);expect(await page.evaluate(()=>navigator.onLine)).toBe(false);
  await p64Click(page,'histNav');
  const card=page.locator('#histList article').filter({hasText:original.data.person});
  const open=async label=>{await card.getByRole('button',{name:label,exact:true}).click();await expect(page.locator('#rpDialog')).toBeVisible()};
  const raw=()=>page.evaluate(()=>storageGet());
  const before=await raw();
  await open('Reimprimir documento');await page.locator('#rpNotes').fill('P74 BORRADOR DESCARTADO FICTICIO');await p64Click(page,'rpCancel');
  expect(await raw()).toBe(before);
  await open('Reimprimir documento');await page.locator('#rpReason').selectOption('Otro motivo');await p64Click(page,'rpConfirm');
  await expect(page.locator('#rpStatus')).toContainText('Indica el motivo');expect(await raw()).toBe(before);
  await page.locator('#rpOther').fill(p74RpOther);await page.locator('#rpNotes').fill(p74Notes1);await p64Click(page,'rpConfirm');
  await expect.poll(()=>page.evaluate(()=>({busy,count:vaultRows[0].expeditions[0].reprints?.length}))).toEqual({busy:false,count:1});
  let rows=await p64Persistent(page);
  const first=rows[0].expeditions[0].reprints[0];
  expect(first).toMatchObject({issueId:original.id,recordId:original.recordId,mode:'print',reason:'Otro motivo',other:p74RpOther,notes:p74Notes1});
  let expected=structuredClone(initial);expected[0].expeditions[0].reprints=[first];expect(rows).toEqual(expected);
  await open('Guardar PDF');await expect(page.locator('#rpMode')).toHaveValue('pdf');await page.locator('#rpReason').selectOption('Envío digital');await page.locator('#rpNotes').fill(p74Notes2);await p64Click(page,'rpConfirm');
  await expect.poll(()=>page.evaluate(()=>({busy,count:vaultRows[0].expeditions[0].reprints?.length}))).toEqual({busy:false,count:2});
  rows=await p64Persistent(page);const second=rows[0].expeditions[0].reprints[1];
  expect(second).toMatchObject({issueId:original.id,recordId:original.recordId,mode:'pdf',reason:'Envío digital',other:'',notes:p74Notes2});
  expect(first.id).not.toBe(second.id);expected[0].expeditions[0].reprints.push(second);expect(rows).toEqual(expected);
  expect(await page.evaluate(()=>window.__p74Printed)).toEqual([{tree:original.tree,visible:true},{tree:original.tree,visible:true}]);
  expect(prompts).toEqual([]);expect(downloads).toEqual([]);
  const afterRp=await raw();
  const openAn=async()=>{await card.getByRole('button',{name:'Anular expedición',exact:true}).click();await expect(page.locator('#anDialog')).toBeVisible()};
  await openAn();await p64Click(page,'anCancel');expect(await raw()).toBe(afterRp);
  await openAn();await page.locator('#anReason').selectOption(p74Reason);await page.locator('#anWhy').fill(p74Why);await page.locator('#anWho').fill(p74Who);
  await page.locator('#anPass').fill(p71Password);await p64Click(page,'anConfirm');await expect(page.locator('#anStatus')).toContainText('Completa todos los campos');expect(await raw()).toBe(afterRp);
  await page.locator('#anAccept').check();await page.locator('#anPass').fill('P74 clave incorrecta ficticia');await p64Click(page,'anConfirm');
  await expect(page.locator('#anStatus')).toContainText('Contraseña incorrecta');expect(await raw()).toBe(afterRp);
  await page.locator('#anPass').fill(p71Password);await p64Click(page,'anConfirm');
  await expect.poll(()=>page.evaluate(()=>({busy,status:vaultRows[0].expeditions[0].status}))).toEqual({busy:false,status:'void'});
  rows=await p64Persistent(page);const annulment=rows[0].expeditions[0].annulment;
  expect(annulment).toMatchObject({issueId:original.id,recordId:original.recordId,reason:p74Reason,why:p74Why,responsible:p74Who});
  expected[0].expeditions[0].status='void';expected[0].expeditions[0].annulment=annulment;expect(rows).toEqual(expected);
  await expect(card).toContainText('Impresión y reimpresión deshabilitadas');
  for(const label of ['Reimprimir documento','Guardar PDF','Anular expedición'])await expect(card.getByRole('button',{name:label,exact:true})).toHaveCount(0);
  await card.getByRole('button',{name:'Consultar expedición',exact:true}).click();
  await expect(page.locator('#histDialog')).toBeVisible();await expect(page.locator('#rpHistory')).toContainText(p74Notes1);await expect(page.locator('#rpHistory')).toContainText(p74Notes2);
  await expect(page.locator('#rpActions')).toContainText(p74Who);await expect(page.locator('#rpActions')).toContainText(p74Why);
  await expect(page.locator('#histPaper')).toContainText(original.tree[0]);await p64Click(page,'histClose');
  const finalRaw=await raw();
  const denied=await page.evaluate(async e=>{
   await rpOpen(e.id,'print');await $('rpConfirm').onclick();await anOpen(e.id);await $('anConfirm').onclick();
   return {rp:!$('rpDialog').open,an:!$('anDialog').open,printed:window.__p74Printed.length};
  },original);
  expect(denied).toEqual({rp:true,an:true,printed:2});expect(await raw()).toBe(finalRaw);
  await p64Click(page,'rpAll');await page.locator('#rpCat').selectOption('adm');
  await expect(page.locator('#rpList')).toContainText(p74Notes1);await expect(page.locator('#rpList')).toContainText(p74Notes2);
  await page.locator('#rpFilterMode').selectOption('pdf');await expect(page.locator('#rpList')).toContainText(p74Notes2);await expect(page.locator('#rpList')).not.toContainText(p74Notes1);
  await p64Click(page,'rpBack');await p64Click(page,'anAll');await page.locator('#anQuery').fill(p74Who);
  await expect(page.locator('#anList')).toContainText(p74Who);await expect(page.locator('#anList')).toContainText(p74Why);await expect(page.locator('#anList')).not.toContainText(initial[1].person);
  const markers=[p74RpOther,p74Notes1,p74Notes2,p74Why,p74Who,original.data.person,original.tree[0]];
  const inventory=await e01Inventory(page);
  const proof=await page.evaluate(async({markers,backup})=>{
   const raw=await storageGet(),json=await makeBackup(backup),blob=await blockEncode(backup),pdoc=await blob.text(),a=await readBackup(json,backup),b=await blockRead(blob,backup);
   return {a:a.rows,b:b.rows,absent:markers.every(m=>!raw.includes(m)&&!json.includes(m)&&!pdoc.includes(m)),reprintCleanup:$('rpPrint').hidden&&!$('rpPrint').textContent};
  },{markers,backup:p71Backup});
  expect(proof).toEqual({a:expected,b:expected,absent:true,reprintCleanup:true});
  expect(markers.every(m=>!JSON.stringify(inventory).includes(m)&&!events.join('\n').includes(m))).toBe(true);
  // The local print stub holds a deliberately captured copy for assertions only; it is not V2 state.
  expect(await page.evaluate(()=>window.__p74Printed.length)).toBe(2);await page.evaluate(()=>{window.__p74Printed=[];lockVault()});
  expect(await page.evaluate(markers=>{
   const values=[document.body.textContent,...Array.from(document.querySelectorAll('input,textarea,select')).map(x=>x.value)];
   return {locked:!vaultKey&&vaultRows.length===0,leaks:markers.filter(m=>values.some(v=>v.includes(m))).length,cleared:['rpList','rpHistory','rpActions','rpPrint','anList','anQuery','histPaper','histDetail','anWho','anWhy','rpOther','rpNotes'].every(k=>!$(k).textContent&&!($(k).value||''))};
  },markers)).toEqual({locked:true,leaks:0,cleared:true});
  expect(await e01Inventory(page)).toEqual(inventory);
  await e01Unlock(page,p71Password);expect(await p64Persistent(page)).toEqual(expected);
  expect(downloads).toEqual([]);
  console.log('P74_ADMIN_OPERATIONS_EVIDENCE '+JSON.stringify({requests:2,annulments:1,oldCopyExact:true,othersExact:true,cancelDenied:true,missingDenied:true,wrongPasswordDenied:true,voidActionsDenied:true,backupExact:true,lockedClean:true,offline:true,physicalPrint:false,pdfDownloaded:false,identity:'declared-only'}));
 }finally{page.off('dialog',auth);page.off('download',download);page.off('console',log);page.off('pageerror',error);await context.setOffline(false)}
});

test('M2 P7.4.2 lectores de historial autenticado: asociaciones y límites de cronología e identidad declarada',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');await e01Unlock(page,'P74 clave ficticia de lector',true);
 const rows=p74Fixtures(),e=rows[0].expeditions[0],at='2026-01-04T12:00:00.000Z';
 e.reprints=[{id:'p74-rp-fixture',issueId:e.id,recordId:e.recordId,at,mode:'pdf',reason:'Otro motivo',other:p74RpOther,notes:p74Notes2}];
 e.status='void';e.annulment={id:'p74-an-fixture',issueId:e.id,recordId:e.recordId,at:'2026-01-05T12:00:00.000Z',reason:p74Reason,why:p74Why,responsible:p74Who};
 const cases=[{name:'valid',expected:'accepted-exact',rows}];
 const variant=(name,expected,change)=>{const copy=structuredClone(rows);change(copy[0].expeditions[0],copy);cases.push({name,expected,rows:copy})};
 variant('rp-wrong-issue','rejected',x=>{x.reprints[0].issueId='p74-otro'});
 variant('rp-wrong-record','rejected',x=>{x.reprints[0].recordId='p74-otro'});
 variant('rp-duplicate','rejected',x=>{x.reprints.push(structuredClone(x.reprints[0]))});
 variant('rp-unknown-mode','rejected',x=>{x.reprints[0].mode='desconocido'});
 variant('rp-missing-other','rejected',x=>{x.reprints[0].other=''});
 variant('rp-notes-bound','rejected',x=>{x.reprints[0].notes='x'.repeat(2001)});
 variant('annulment-wrong-record','rejected',x=>{x.annulment.recordId='p74-otro'});
 variant('annulment-missing-responsible','rejected',x=>{x.annulment.responsible=' '});
 variant('annulment-unjustified','rejected',x=>{x.annulment.why=''});
 variant('void-without-event','rejected',x=>{delete x.annulment});
 variant('active-with-annulment','rejected',x=>{x.status='issued'});
 variant('rp-after-annulment','accepted-exact',x=>{x.reprints[0].at='2026-01-06T12:00:00.000Z'});
 variant('annulment-before-issue','accepted-exact',x=>{x.annulment.at='2025-12-31T12:00:00.000Z'});
 variant('different-declared-responsible','accepted-exact',x=>{x.annulment.responsible='P74 OTRA IDENTIDAD DECLARADA FICTICIA'});
 const baseline=await e01Inventory(page);
 const outcomes=await page.evaluate(async cases=>{
  const p='P74 respaldo ficticio independiente',salt=crypto.getRandomValues(new Uint8Array(16)),key=await derive(p,salt),created='2026-01-06T12:00:00.000Z';
  const encode=async rows=>{
   const payload={version:1,created,config:null,rows,photos:[]},iv=crypto.getRandomValues(new Uint8Array(12));
   const ct=await m2EncryptJSON({name:'AES-GCM',iv,additionalData:enc.encode(backupFormat)},key,payload),json=JSON.stringify({format:backupFormat,salt:b64(salt),iv:b64(iv),ciphertext:b64(new Uint8Array(ct))});
   const id=crypto.randomUUID(),parts=[JSON.stringify({format:blockFormat,salt:b64(salt),id})+'\n'],blocks=[{type:'meta',data:{version:1,created,config:null}},...rows.map(data=>({type:'row',data})),{type:'end',data:rows.length+1}];
   for(const [n,block] of blocks.entries()){
    const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await m2EncryptJSON({name:'AES-GCM',iv,additionalData:enc.encode(id+':'+n)},key,block);
    parts.push(JSON.stringify({iv:b64(iv),ct:b64(new Uint8Array(ct))})+'\n');
   }
   return {json,pdoc:new Blob(parts)};
  };
  const check=async(fn,rows)=>{let d;try{d=await fn()}catch{return 'rejected'}return JSON.stringify(d.rows)===JSON.stringify(rows)?'accepted-exact':'changed'};
  const results=[];for(const c of cases){const a=await encode(c.rows);results.push({name:c.name,json:await check(()=>readBackup(a.json,p),c.rows),pdoc:await check(()=>blockRead(a.pdoc,p),c.rows)})}
  return results;
 },cases);
 expect(outcomes).toEqual(cases.map(c=>({name:c.name,json:c.expected,pdoc:c.expected})));
 expect(await e01Inventory(page)).toEqual(baseline);
 console.log('P74_HISTORICAL_READER_CHARACTERIZATION '+JSON.stringify({cases:cases.length,rejected:cases.filter(c=>c.expected==='rejected').length,accepted:cases.filter(c=>c.expected==='accepted-exact').map(c=>c.name),restore:false}));
});


/* P7.5 — historical integrity in disposable, synthetic browser profiles only.
   Neither the original application nor the production storage protocol is modified. */
function p75History(){
 const latest=p74Fixtures(),e=latest[0].expeditions[0];
 const old=[{...structuredClone(latest[0].revisions[0].before),expeditions:[structuredClone(e)]},structuredClone(latest[1])];
 e.reprints=[{id:'p75-rp-ficticio',issueId:e.id,recordId:e.recordId,at:'2026-01-04T12:00:00.000Z',mode:'pdf',reason:'Otro motivo',other:p74RpOther,notes:p74Notes2}];
 e.status='void';e.annulment={id:'p75-an-ficticio',issueId:e.id,recordId:e.recordId,at:'2026-01-05T12:00:00.000Z',reason:p74Reason,why:p74Why,responsible:p74Who};
 return {old,latest};
}
test('M2 P7.5.1 interfaz histórica de solo lectura: apertura del origen no modifica las copias ni permite expedir cambios sin archivar',async({page})=>{
 const {latest}=p75History(),row=latest[0],old=row.expeditions[0],auth=d=>d.type()==='prompt'?d.accept(p71Password):d.accept();
 page.on('dialog',auth);
 try{
  await p71Start(page);await page.evaluate(rows=>persistRows(rows),latest);
  const baseline=await e01Inventory(page);
  await p64Click(page,'histNav');
  const card=page.locator('#histList article').filter({hasText:old.data.person});
  await card.getByRole('button',{name:'Consultar expedición',exact:true}).click();
  await expect(page.locator('#histDialog')).toBeVisible();
  expect(await page.locator('#histDialog').evaluate(el=>[...el.querySelectorAll('input,textarea,select,[contenteditable]')].filter(x=>!x.disabled&&x.getClientRects().length).length)).toBe(0);
  for(const label of ['Reimprimir documento','Guardar PDF','Anular expedición'])await expect(page.locator('#histDialog').getByRole('button',{name:label,exact:true})).toHaveCount(0);
  expect(await page.locator('#histPaper').evaluate(el=>[...el.childNodes].map(issueTree))).toEqual(old.tree);
  await expect(page.locator('#rpActions')).toContainText(p74Who);
  await p64Click(page,'histOrigin');
  await expect(page.locator('#editor')).toBeVisible();await expect(page.locator('#person')).toHaveValue(row.person);
  expect(await page.evaluate(()=>currentRecord)).toBe(row.id);
  // A normal attempted edit from the historical origin must not overwrite the current record or its history.
  await page.locator('#letterBody').fill(row.letterBody+' P75 BORRADOR FICTICIO NO ARCHIVADO');
  await p64Click(page,'archiveSave');
  await expect(page.locator('#archiveStatus')).toContainText('La edición de documentos archivados');
  expect(await e01Inventory(page)).toEqual(baseline);
  await p64Click(page,'preview');await expect(page.locator('#paper')).toBeVisible();
  await expect(page.locator('#issueCommit')).toBeHidden();await expect(page.locator('#issueStatus')).toContainText('Hay datos sin confirmar');
  expect(await p64Persistent(page)).toEqual(latest);
  await p64Click(page,'daNav');await page.locator('#daQuery').fill(old.data.person);
  await page.locator('#daList article').filter({hasText:old.data.person}).getByRole('button',{name:'Consultar documento',exact:true}).click();
  await expect(page.locator('#histDialog')).toBeVisible();expect(await page.locator('#histPaper').evaluate(el=>[...el.childNodes].map(issueTree))).toEqual(old.tree);
  await expect(page.locator('#histDetail')).toContainText(old.data.person);await expect(page.locator('#histDetail')).toContainText(old.institution.priest);
  await p64Click(page,'histClose');
  await p64Nav(page,'admin');await page.locator('#adminQuery').fill(row.person);
  await page.locator('#adminList').getByRole('button',{name:'Historial · v2',exact:true}).click();
  await expect(page.locator('#revDialog')).toBeVisible();await expect(page.locator('#revAuth')).toBeHidden();
  await expect(page.locator('#revDetails')).toContainText(row.revisions[0].before.person);await expect(page.locator('#revDetails')).toContainText(row.person);
  expect(await page.locator('#revDetails').evaluate(el=>el.querySelectorAll('input,textarea,select,[contenteditable]').length)).toBe(0);
  await p64Click(page,'revClose');
  expect(await p64Persistent(page)).toEqual(latest);expect(await e01Inventory(page)).toEqual(baseline);
  await page.evaluate(()=>lockVault());await e01Unlock(page,p71Password);expect(await p64Persistent(page)).toEqual(latest);
  console.log('P75_READONLY_HISTORY_EVIDENCE '+JSON.stringify({historicReadOnly:true,ordinaryEditDenied:true,draftIssueDenied:true,currentOrigin:true,archiveExact:true,copyExact:true,voidActionsDenied:true}));
 }finally{page.off('dialog',auth)}
});

// This helper is exclusively for the disposable fixture to model external replacement of bytes.
// The application's ordinary write route is NOT bypassed in any real/operational archive.
async function p75ExternalRaw(page,raw){
 await page.evaluate(async raw=>{
  const db=await photoDB();await new Promise((resolve,reject)=>{const tx=db.transaction('encrypted','readwrite');tx.objectStore('encrypted').put(raw,storageKey);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error)});
 },raw);
}
test('M2 P7.5.2 archivo histórico cifrado: alteración rechazada, cambio concurrente detectado y rollback auténtico caracterizado',async({page})=>{
 const {old,latest}=p75History();await p71Start(page);
 await page.evaluate(rows=>persistRows(rows),old);
 const previous=await page.evaluate(()=>storageGet());
 await page.evaluate(rows=>persistRows(rows),latest);
 const current=await page.evaluate(()=>storageGet()),baseline=await e01Inventory(page);
 expect(previous).not.toBe(current);
 const evidence=await page.evaluate(async({previous,current})=>{
  const flip=s=>{const a=bytes(s);a[0]^=1;return b64(a)},env=JSON.parse(current),bad=JSON.stringify({...env,ciphertext:flip(env.ciphertext)});
  const hash=async raw=>b64(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(raw))));
  // A witness supplied independently of the fixture's replaced database, not a new V2 field.
  const witness=await hash(current);
  let denied=false;try{await unseal(bad,vaultKey)}catch{denied=true}
  return {bad,denied,oldValid:JSON.stringify(await unseal(previous,vaultKey))!==JSON.stringify(await unseal(current,vaultKey)),
   latestMatches:await hash(current)===witness,olderDiffers:await hash(previous)!==witness,alteredDiffers:await hash(bad)!==witness};
 },{previous,current});
 const {bad,...checks}=evidence;
 expect(checks).toEqual({denied:true,oldValid:true,latestMatches:true,olderDiffers:true,alteredDiffers:true});
 // Active session remembers the latest exact bytes; an older authentic replacement is a change.
 await page.evaluate(id=>histView(id),latest[0].expeditions[0].id);await expect(page.locator('#histDialog')).toBeVisible();
 await p75ExternalRaw(page,previous);
 const stale=await page.evaluate(async()=>({history:await histFresh(),archive:await daFresh(),visible:$('histDialog').open,unchangedSession:vaultRows[0].expeditions[0].status==='void'}));
 expect(stale).toEqual({history:false,archive:false,visible:false,unchangedSession:true});
 // After full session revocation and a new page, mutated authenticated bytes cannot unlock.
 await page.evaluate(()=>lockVault());await p75ExternalRaw(page,bad);await page.reload();
 await expect(page.locator('#unlock')).toBeEnabled();
 await page.locator('#secret').fill(p71Password);await p64Click(page,'unlock');
 await expect(page.locator('#gateStatus')).toContainText('No se pudo completar la operación criptográfica');
 await expect(page.locator('#form')).toBeHidden();
 expect(await page.evaluate(async()=>({locked:!vaultKey&&vaultRows.length===0,raw:await storageGet(),secret:$('secret').value}))).toEqual({locked:true,raw:bad,secret:''});
 // Replaying previous genuine bytes on a fresh session does not fail the current V2 authentication.
 await p75ExternalRaw(page,previous);await page.reload();await e01Unlock(page,p71Password);
 expect(await p64Persistent(page)).toEqual(old);
 expect(await page.evaluate(()=>vaultRows[0].expeditions[0].status)).toBe('issued');
 await page.evaluate(()=>lockVault());await p75ExternalRaw(page,current);await page.reload();await e01Unlock(page,p71Password);
 expect(await p64Persistent(page)).toEqual(latest);expect(await e01Inventory(page)).toEqual(baseline);
 console.log('P75_HISTORY_ROLLBACK_CHARACTERIZATION '+JSON.stringify({ciphertextRejected:true,activeSessionChangeDetected:true,freshOldAuthenticAccepted:true,annulmentMissingInOld:true,independentWitnessDetects:true,latestFixtureRecovered:true}));
});

test('M2 P7.5.3 JSON y PDOC históricos: alteración y truncamiento rechazados, copia anterior auténtica verificable sin restauración',async({page})=>{
 const {old,latest}=p75History();await p71Start(page);
 await page.evaluate(rows=>persistRows(rows),old);
 // Opaque, in-memory synthetic backups; no actual export/download/restore operation.
 const oldCopies=await page.evaluate(async p=>({json:await makeBackup(p),pdoc:await (await blockEncode(p)).text()}),p71Backup);
 await page.evaluate(rows=>persistRows(rows),latest);
 const baseline=await e01Inventory(page);
 const proof=await page.evaluate(async({p,oldCopies})=>{
  const json=await makeBackup(p),blob=await blockEncode(p),pdoc=await blob.text(),flip=s=>{const a=bytes(s);a[0]^=1;return b64(a)};
  const parts=pdoc.trimEnd().split('\n').map(JSON.parse),j=JSON.parse(json),bad=JSON.stringify({...j,ciphertext:flip(j.ciphertext)});
  const pack=rows=>new Blob([rows.map(x=>JSON.stringify(x)).join('\n')+'\n']);
  const damaged=structuredClone(parts);damaged[2].ct=flip(damaged[2].ct);
  const reordered=structuredClone(parts);[reordered[2],reordered[3]]=[reordered[3],reordered[2]];
  const swapped=structuredClone(parts);swapped[2]=oldCopies.pdoc.trimEnd().split('\n').map(JSON.parse)[2];
  const reject=async fn=>{try{await fn();return false}catch{return true}};
  return {latest:[(await readBackup(json,p)).rows,(await blockRead(blob,p)).rows],
   older:[(await readBackup(oldCopies.json,p)).rows,(await blockRead(new Blob([oldCopies.pdoc]),p)).rows],
   rejected:[
    await reject(()=>readBackup(bad,p)),await reject(()=>readBackup(JSON.stringify({...j,ciphertext:j.ciphertext.slice(0,-20)}),p)),
    await reject(()=>blockRead(pack(damaged),p)),await reject(()=>blockRead(pack(reordered),p)),
    await reject(()=>blockRead(pack(parts.slice(0,-1)),p)),await reject(()=>blockRead(pack([...parts,parts.at(-1)]),p)),
    await reject(()=>blockRead(pack(swapped),p))
   ]};
 },{p:p71Backup,oldCopies});
 expect(proof).toEqual({latest:[latest,latest],older:[old,old],rejected:Array(7).fill(true)});
 expect(await p64Persistent(page)).toEqual(latest);expect(await e01Inventory(page)).toEqual(baseline);
 console.log('P75_HISTORICAL_BACKUP_INTEGRITY '+JSON.stringify({jsonRejected:2,pdocRejected:5,oldExact:true,latestExact:true,restore:false,inventoryExact:true}));
});

/* P8.1 — characterize the existing V2 backup contract, never apply an imported archive. */
test('M2 P8.1.1 copia mixta de 24 modelos: JSON y PDOC exactos, originales e historiales, sin miniaturas derivadas',async({page})=>{
 test.setTimeout(90000);
 const latest=p75History().latest,rows=p72Fixtures().map(r=>latest.find(x=>x.id===r.id)||r);
 await p71Start(page);
 const fixture=await page.evaluate(async rows=>{
  const png=(w,h,color)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,w,h);return c.toDataURL('image/png')};
  const config={...Object.fromEntries(configKeys.map(k=>[k,'P81 INSTITUCION VIGENTE FICTICIA '+k])),logo:png(8,8,'#17655a'),letterhead:false};
  const past={...Object.fromEntries(configKeys.map(k=>[k,'P81 INSTITUCION HISTORICA FICTICIA '+k])),logo:png(9,9,'#661755'),letterhead:true};
  const row=rows.find(r=>r.sacrament==='baptism'),old={...row,person:'P81 FICTICIO BAUTISMO ANTERIOR'},at='2026-01-02T12:00:00.000Z';
  row.revisions=[{kind:sacRevKinds[0],reason:'P81 MOTIVO SACRAMENTAL FICTICIO',at,before:old}];
  row.expeditions=[{id:'p81-exp-sac',recordId:row.id,model:'baptism',version:1,date:'2026-01-01',at,status:'issued',data:{...old,issueDate:'2026-01-01'},institution:past,format:'letter-v1',tree:['P81 COPIA SACRAMENTAL FICTICIA '+old.person]}];
  localStorage.setItem(configId,JSON.stringify(config));reloadInstitution();await persistRows(rows);
  const item=(id,kind,data)=>({id,kind,data,created:at}),removed=(id)=>({id,kind:photoKinds[0],reason:'P81 RETIRO FOTOGRAFICO FICTICIO '+id,date:at});
  const photos=[
   {recordId:row.id,items:[item('p81-p1',photoKinds[0],png(12,12,'#d14430')),item('p81-p2',photoKinds[1],png(13,13,'#3044d1'))],removed:[removed('p81-r1')]},
   {recordId:rows.find(r=>r.sacrament==='confirmation').id,items:[],removed:[removed('p81-r2')]},
   {recordId:rows.find(r=>r.sacrament==='communion').id,items:[item('p81-p3',photoKinds[2],png(14,14,'#44d130'))],removed:[]}
  ];
  for(const x of photos)await photoWrite(x.recordId,x,null);
  const mini=await miniRead(row.id);
  return {rows,config,photos,mini,photoExported:await photoExport()};
 },rows);
 expect(fixture.rows).toHaveLength(24);expect(fixture.photoExported).toEqual(fixture.photos);expect(fixture.mini.count).toBe(2);
 expect(fixture.mini.items[0].data).toMatch(/^data:image\/jpeg;base64,/);
 const baseline=await e01Inventory(page);
 expect(baseline.entries.some(([k])=>String(k).startsWith('thumb:'))).toBe(true);
 const proof=await page.evaluate(async p=>{
  const json=await makeBackup(p),blob=await blockEncode(p),pdoc=await blob.text(),j=JSON.parse(json),[header,...blocks]=pdoc.trimEnd().split('\n').map(JSON.parse),key=await derive(p,bytes(header.salt)),decoded=[];
  for(const [n,o] of blocks.entries())decoded.push(await m2DecryptJSON({name:'AES-GCM',iv:bytes(o.iv),additionalData:enc.encode(header.id+':'+n)},key,bytes(o.ct)));
  return {raw:[json,pdoc],jsonKeys:Object.keys(j).sort(),headerKeys:Object.keys(header).sort(),blockKeys:blocks.map(o=>Object.keys(o).sort()),decoded,values:[await readBackup(json,p),await readBackupFile(new Blob([json]),p),await blockRead(blob,p),await readBackupFile(blob,p)]};
 },p71Backup);
 expect(proof.jsonKeys).toEqual(['ciphertext','format','iv','salt']);expect(proof.headerKeys).toEqual(['format','id','salt']);
 expect(proof.blockKeys).toEqual(Array.from({length:29},()=>['ct','iv']));
 for(const data of proof.values){expect(Object.keys(data).sort()).toEqual(['config','created','photos','rows','version']);expect(Number.isFinite(Date.parse(data.created))).toBe(true);expect(data).toEqual({version:1,created:data.created,rows:fixture.rows,config:fixture.config,photos:fixture.photos})}
 const blocks=[{type:'meta',data:{version:1,created:proof.values[2].created,config:fixture.config}}];
 for(const row of fixture.rows){blocks.push({type:'row',data:row});const photo=fixture.photos.find(x=>x.recordId===row.id);if(photo)blocks.push({type:'photo',data:photo})}
 blocks.push({type:'end',data:blocks.length});expect(proof.decoded).toEqual(blocks);
 const markers=[p71Password,p71Backup,...fixture.rows.map(r=>r.person),...Object.values(fixture.config).filter(v=>typeof v==='string'),...fixture.photos.flatMap(x=>[...x.items.map(i=>i.data),...x.removed.map(i=>i.reason)]),'P81 INSTITUCION HISTORICA FICTICIA','P81 FICTICIO BAUTISMO ANTERIOR','P81 MOTIVO SACRAMENTAL FICTICIO','P74 COPIA FICTICIA',p74Who,p74Notes2].filter(Boolean);
 for(const raw of proof.raw)for(const marker of markers)expect(raw).not.toContain(marker);
 for(const data of proof.values)expect(JSON.stringify(data)).not.toContain(fixture.mini.items[0].data);
 expect(await e01Inventory(page)).toEqual(baseline);expect(await p64Persistent(page)).toEqual(fixture.rows);
 console.log('P81_MIXED_BACKUP_EVIDENCE '+JSON.stringify({models:24,sacramental:4,administrative:20,photoAssociations:3,originals:3,removalEntries:2,encryptedBlocks:29,revisions:2,expeditions:4,derivedThumbnailExcluded:true,readers:4,inventoryExact:true,restore:false}));
});

test('M2 P8.1.2 envolturas públicas y detección por contenido: extras ignorados y sensibilidad del despachador PDOC',async({page})=>{
 await p71Start(page);await page.evaluate(rows=>persistRows(rows),[p72Fixtures()[9]]);
 const baseline=await e01Inventory(page);
 const proof=await page.evaluate(async p=>{
  const json=await makeBackup(p),pdoc=await (await blockEncode(p)).text(),j=JSON.parse(json),parts=pdoc.trimEnd().split('\n').map(JSON.parse),pack=a=>new Blob([a.map(x=>JSON.stringify(x)).join('\n')+'\n']);
  const validJ=await readBackup(json,p),validP=await blockRead(new Blob([pdoc]),p),marker='P81 EXTRA PUBLICO FICTICIO',extra=structuredClone(parts);
  extra[0].extra=marker;extra[1].extra=marker;
  const spaced=new Blob([JSON.stringify(parts[0]).replace('"format":','"format": ')+'\n'+parts.slice(1).map(x=>JSON.stringify(x)).join('\n')+'\n']);
  const attempt=async(fn,expected)=>{try{return JSON.stringify(await fn())===JSON.stringify(expected)?'accepted-exact':'changed'}catch{return 'rejected'}};
  return {jsonOtherSuffix:await attempt(()=>readBackupFile(new File([json],'fiction.pdoc'),p),validJ),pdocOtherSuffix:await attempt(()=>readBackupFile(new File([pdoc],'fiction.json'),p),validP),jsonExtra:await attempt(()=>readBackup(JSON.stringify({...j,extra:marker}),p),validJ),pdocExtra:await attempt(()=>blockRead(pack(extra),p),validP),pdocWhitespaceDirect:await attempt(()=>blockRead(spaced,p),validP),pdocWhitespaceDispatch:await attempt(()=>readBackupFile(spaced,p),validP)};
 },p71Backup);
 expect(proof).toEqual({jsonOtherSuffix:'accepted-exact',pdocOtherSuffix:'accepted-exact',jsonExtra:'accepted-exact',pdocExtra:'accepted-exact',pdocWhitespaceDirect:'accepted-exact',pdocWhitespaceDispatch:'rejected'});
 expect(await e01Inventory(page)).toEqual(baseline);
 console.log('P81_ENVELOPE_CHARACTERIZATION '+JSON.stringify({...proof,restore:false,inventoryExact:true}));
});

test('M2 P8.1.3 metadatos autenticados y esquema de configuración: diferencias caracterizadas sin restaurar',async({page})=>{
 test.setTimeout(90000);
 await p71Start(page);
 const baseline=await e01Inventory(page);
 const proof=await page.evaluate(async({p,row})=>{
  const created='2026-01-01T12:00:00.000Z',config={...Object.fromEntries(configKeys.map(k=>[k,'P81 FICTICIO '+k])),logo:'',letterhead:true},base={version:1,created,rows:[row],config,photos:[]};
  const absent=(o,k)=>{const v={...o};delete v[k];return v},A='accepted-exact',R='rejected',E='accepted-empty-photos';
  const cases=[
   ['valid',base,A,A],
   ['version-other',{...base,version:2},R,R],
   ['created-invalid',{...base,created:'fecha-ficticia-invalida'},A,R],
   ['created-absent',absent(base,'created'),A,R],
   ['photos-absent',absent(base,'photos'),A,E],
   ['extra-root',{...base,extra:'P81 FICTICIO'},A,R,{extra:'P81 FICTICIO'}],
   ['extra-row',{...base,rows:[{...row,extra:'P81 FICTICIO'}]},A,A],
   ['config-null',{...base,config:null},A,A],
   ['config-partial',{...base,config:{logo:'',letterhead:true}},A,A],
   ['config-type',{...base,config:{...config,parish:123}},R,R],
   ['logo-absent',{...base,config:absent(config,'logo')},R,R],
   ['logo-external',{...base,config:{...config,logo:'https://invalid.example/ficticio.png'}},R,R],
   ['logo-undecodable',{...base,config:{...config,logo:'data:image/png;base64,AA=='}},A,A],
   ['letterhead-type',{...base,config:{...config,letterhead:'P81 FICTICIO'}},A,A],
   ['config-extra',{...base,config:{...config,extra:'P81 FICTICIO'}},A,A]
  ];
  const canonical=o=>JSON.stringify(o,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
  const result=[];
  for(const [name,d,expectJ,expectP,extra] of cases){
   const salt=crypto.getRandomValues(new Uint8Array(16)),key=await derive(p,salt),iv=crypto.getRandomValues(new Uint8Array(12)),ct=await m2EncryptJSON({name:'AES-GCM',iv,additionalData:enc.encode(backupFormat)},key,d);
   const j=JSON.stringify({format:backupFormat,salt:b64(salt),iv:b64(iv),ciphertext:b64(new Uint8Array(ct))});
   const id=crypto.randomUUID(),parts=[JSON.stringify({format:blockFormat,salt:b64(salt),id})+'\n'];
   const list=[{type:'meta',data:{version:d.version,created:d.created,config:d.config,...extra}},...d.rows.map(data=>({type:'row',data})),...(d.photos||[]).map(data=>({type:'photo',data}))];list.push({type:'end',data:list.length});
   for(const [n,b] of list.entries()){const v=crypto.getRandomValues(new Uint8Array(12)),c=await m2EncryptJSON({name:'AES-GCM',iv:v,additionalData:enc.encode(id+':'+n)},key,b);parts.push(JSON.stringify({iv:b64(v),ct:b64(new Uint8Array(c))})+'\n')}
   const attempt=async(fn,expected,tag=A)=>{try{return canonical(await fn())===canonical(expected)?tag:'changed'}catch{return R}};
   result.push({name,json:await attempt(()=>readBackup(j,p),d),pdoc:await attempt(()=>blockRead(new Blob(parts),p),{...d,photos:d.photos||[]},d.photos===undefined?E:A),expected:[expectJ,expectP]});
  }
  return result;
 },{p:p71Backup,row:p72Fixtures()[9]});
 expect(proof).toHaveLength(15);for(const c of proof)expect([c.json,c.pdoc],c.name).toEqual(c.expected);
 expect(await e01Inventory(page)).toEqual(baseline);
 console.log('P81_AUTHENTICATED_SCHEMA_CHARACTERIZATION '+JSON.stringify({cases:proof.map(({name,json,pdoc})=>({name,json,pdoc})),inventoryExact:true,restore:false}));
});

/* P8.2 — real creation/verification routes in disposable profiles only. Never apply a backup. */
test('M2 P8.2.1 credenciales originales JSON/PDOC tras cambiar contraseña maestra y verificar sin aplicar',async({page})=>{
 test.setTimeout(90000);
 const next='P82 NUEVA CREDENCIAL FICTICIA MAESTRA',preventive='P82 CREDENCIAL FICTICIA PREVENTIVA',independent='P82 CREDENCIAL FICTICIA DE COPIAS';
 await p71Start(page);
 const rows=[p72Fixtures()[9]];await page.evaluate(rows=>persistRows(rows),rows);
 const original=await page.evaluate(()=>({rows:archiveRead(),config:backupConfig(),photos:[]}));
 await e01Inventory(page);await p64Nav(page,'settings');
 let rotation=false;
 const auth=d=>{if(d.type()!=='prompt')return d.accept();const m=d.message();return d.accept(!rotation||m.includes('Confirma la contraseña de acceso')?p71Password:m.includes('respaldo preventivo')?preventive:next)};
 page.on('dialog',auth);
 try{
  const copies=[];
  // Explicitly enter the then-valid master credential as the copy password in both ordinary creation routes.
  for(const [format,id] of [['json','backupCreate'],['pdoc','blockBackup']]){
   await page.locator('#backupPass').fill(p71Password);await page.locator('#backupRepeat').fill(p71Password);
   const dl=page.waitForEvent('download');await p64Click(page,id);const file=await dl;
   expect(await file.failure()).toBeNull();await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
   expect(file.suggestedFilename()).toMatch(new RegExp('\\.'+format+'$'));
   copies.push({format,password:p71Password,raw:require('node:fs').readFileSync(await file.path(),'utf8')});
   for(const id of ['backupPass','backupRepeat','restorePass'])await expect(page.locator('#'+id)).toHaveValue('');
  }
  // E02 already exercises independent-password generation; retain authenticated independent copies in memory for the rotation comparison.
  const independentCopies=await page.evaluate(async p=>({json:await makeBackup(p),pdoc:await (await blockEncode(p)).text()}),independent);
  for(const format of ['json','pdoc'])copies.push({format,password:independent,raw:independentCopies[format]});
  rotation=true;const dl=page.waitForEvent('download');await page.evaluate(()=>$('m2ChangePassword').onclick());const file=await dl;
  expect(await file.failure()).toBeNull();await expect(page.locator('#gate')).toBeVisible();rotation=false;
  await e01Unlock(page,next);await p64Nav(page,'settings');
  expect(await p64Persistent(page)).toEqual(rows);
  const baseline=await e01Inventory(page),outcomes=[];
  const verify=async value=>{
   await page.locator('#restorePass').fill(value);await page.evaluate(()=>$('backupVerify').onclick());
   await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
   const result=await page.evaluate(()=>verified?{rows:verified.data.rows,photos:verified.data.photos,config:verified.data.config}:null);
   await expect(page.locator('#restorePass')).toHaveValue('');return result
  };
  for(const [i,copy] of copies.entries()){
   const input={name:'p82-ficticio-'+i+'.'+copy.format,mimeType:'application/octet-stream',buffer:Buffer.from(copy.raw)};
   await page.locator('#backupFile').setInputFiles(input);
   expect(await verify(next)).toBeNull();await expect(page.locator('#backupRestore')).toBeDisabled();
   expect(await verify(copy.password)).toEqual(original);await expect(page.locator('#backupRestore')).toBeEnabled();
   // Changing password or choosing another file must discard the verification grant without applying anything.
   if(i%2===0)await page.locator('#restorePass').fill('P82 ENTRADA FICTICIA NUEVA');
   else await page.locator('#backupFile').setInputFiles({...input,name:'p82-otra-seleccion.'+copy.format});
   expect(await page.evaluate(()=>verified)).toBeNull();await expect(page.locator('#backupRestore')).toBeDisabled();
   outcomes.push({format:copy.format,credential:i<2?'original-master':'independent',newMasterRejected:true,originalAccepted:true,changedInputsInvalidate:true});
  }
  await page.locator('#backupFile').setInputFiles([]);await page.locator('#restorePass').fill('');
  expect(await e01Inventory(page)).toEqual(baseline);expect(await p64Persistent(page)).toEqual(rows);
  console.log('P82_ORIGINAL_CREDENTIALS '+JSON.stringify({cases:outcomes,activeMasterRotated:true,inventoryExact:true,restore:false}));
 }finally{page.off('dialog',auth)}
});

test('M2 P8.2.2 recordatorio y fecha de generación no prueban guardado físico; límites ordinarios de contraseña',async({page})=>{
 test.setTimeout(90000);
 await p71Start(page);await page.evaluate(rows=>persistRows(rows),[p72Fixtures()[9]]);
 await e01Inventory(page);await p64Nav(page,'home');
 const reminder=await page.evaluate(async()=>{
  const k='parrodoc.lastBackup',now=Date.now(),day=86400000,out=[];
  for(const [name,value] of [['missing',null],['older',new Date(now-8*day).toISOString()],['recent',new Date(now-6*day).toISOString()],['future',new Date(now+day).toISOString()],['invalid','P82 fecha ficticia invalida']]){
   if(value===null)localStorage.removeItem(k);else localStorage.setItem(k,value);
   dashboardRender();const home=$('homeBackup').textContent,storage=(await storageAnalyze()).report;
   out.push({name,homeReminder:home.includes('Genera un respaldo externo.'),storageReminder:storage.includes('Aviso: genera un respaldo externo.'),homeMissing:home.includes('Sin respaldo registrado'),storageGenerated:storage.includes('Último respaldo generado:')});
  }
  return out;
 });
 expect(reminder).toEqual(['missing','older','recent','future','invalid'].map((name,i)=>({name,homeReminder:i<2,storageReminder:i<2,homeMissing:i===0,storageGenerated:true})));
 await p64Nav(page,'settings');
 await page.evaluate(()=>{
  window.__p82Interceptions=[];window.__p82OriginalAnchorClick=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){if(this.download&&/^ParroDoc-(respaldo|bloques)-/.test(this.download)){window.__p82Interceptions.push(this.download.endsWith('.pdoc')?'pdoc':'json');return}return window.__p82OriginalAnchorClick.call(this)};
 });
 const baseline=await e01Inventory(page),fixed='2020-01-01T00:00:00.000Z';
 let cancel=false,downloads=0;const onDownload=()=>downloads++;const auth=d=>d.type()==='prompt'?(cancel?d.dismiss():d.accept(p71Password)):d.accept();
 page.on('dialog',auth);page.on('download',onDownload);
 try{
  const attempt=async(id,password,confirmation)=>{
   await page.evaluate(fixed=>localStorage.setItem('parrodoc.lastBackup',fixed),fixed);
   await page.locator('#backupPass').fill(password);await page.locator('#backupRepeat').fill(confirmation);
   await page.evaluate(id=>$(id).onclick(),id);
   await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
   for(const k of ['backupPass','backupRepeat','restorePass'])await expect(page.locator('#'+k)).toHaveValue('');
   return page.evaluate(()=>({date:localStorage.getItem('parrodoc.lastBackup'),status:$('backupStatus').textContent,intercepted:window.__p82Interceptions.slice()}));
  };
  for(const id of ['backupCreate','blockBackup']){
   expect((await attempt(id,'corta','corta')).date).toBe(fixed);
   expect((await attempt(id,'P82 FICTICIA VALIDA','P82 FICTICIA DIFERENTE')).date).toBe(fixed);
   cancel=true;expect((await attempt(id,'P82 FICTICIA VALIDA','P82 FICTICIA VALIDA')).date).toBe(fixed);cancel=false;
   expect(await page.evaluate(()=>window.__p82Interceptions)).toEqual([]);
  }
  const shortUnicode='🔑'.repeat(6),long='P82 '+ 'a'.repeat(125);
  expect(await page.evaluate(({shortUnicode,long})=>[m2PasswordValid(shortUnicode),m2PasswordValid(long)],{shortUnicode,long})).toEqual([false,false]);
  // These two boundary cases characterize the existing ordinary backup handlers; do not endorse their weaker policy.
  for(const [id,password,expected] of [['backupCreate',shortUnicode,['json']],['blockBackup',long,['json','pdoc']]]){
   const result=await attempt(id,password,password);
   expect(result.intercepted).toEqual(expected);expect(result.date).not.toBe(fixed);expect(Number.isFinite(Date.parse(result.date))).toBe(true);
   expect(result.status).toMatch(/generado y verificado/i);expect(result.status).toMatch(/Comprueba/i);
  }
  expect(downloads).toBe(0);
  const after=await e01Inventory(page),omitLast=x=>({...x,local:x.local.filter(([k])=>k!=='parrodoc.lastBackup')});
  expect(omitLast(after)).toEqual(omitLast(baseline));
  console.log('P82_GENERATION_CUSTODY '+JSON.stringify({reminder,failedAttempts:6,simulatedAnchorWithoutDownload:2,successfulGenerationRecords:2,physicalDownloadEvents:downloads,ordinaryUnicodeShortAccepted:true,ordinaryOver128Accepted:true,inventoryExceptGenerationDateExact:true,restore:false}));
 }finally{await page.evaluate(()=>{HTMLAnchorElement.prototype.click=window.__p82OriginalAnchorClick;delete window.__p82OriginalAnchorClick;delete window.__p82Interceptions});page.off('dialog',auth);page.off('download',onDownload)}
});

/* P8.3 — ordinary verification/preflight routes only; isolated diagnostics, no applied restore. */
async function p83Fixture(page,rows,tag){
 return page.evaluate(({rows,tag})=>{
  const c=document.createElement('canvas');c.width=tag==='vigente'?12:13;c.height=9;const ctx=c.getContext('2d');
  ctx.fillStyle=tag==='vigente'?'#17655a':'#a13d58';ctx.fillRect(0,0,c.width,c.height);const logo=c.toDataURL('image/png');
  ctx.fillStyle='#355198';ctx.fillRect(0,0,c.width,c.height);const image=c.toDataURL('image/png');
  const config={...Object.fromEntries(configKeys.map(k=>[k,'P83 INSTITUCION FICTICIA '+tag+' '+k])),logo,letterhead:true};
  const photo={recordId:rows.find(r=>Object.hasOwn(sacramentNames,r.sacrament)).id,items:[{id:'p83-foto-'+tag,kind:photoKinds[0],data:image,created:'2026-01-01T12:00:00.000Z'}],removed:[{id:'p83-baja-'+tag,kind:photoKinds[1],reason:'P83 MOTIVO FICTICIO '+tag,date:'2026-01-02T12:00:00.000Z'}]};
  return {version:1,created:'2026-01-03T12:00:00.000Z',rows,config,photos:[photo]};
 },{rows,tag});
}
async function p83Encode(page,cases,p){
 return page.evaluate(async({cases,p})=>{
  const out=[];
  for(const {name,data} of cases){
   const salt=crypto.getRandomValues(new Uint8Array(16)),key=await derive(p,salt),iv=crypto.getRandomValues(new Uint8Array(12));
   const ct=await m2EncryptJSON({name:'AES-GCM',iv,additionalData:enc.encode(backupFormat)},key,data);
   const json=JSON.stringify({format:backupFormat,salt:b64(salt),iv:b64(iv),ciphertext:b64(new Uint8Array(ct))});
   const id=crypto.randomUUID(),parts=[JSON.stringify({format:blockFormat,salt:b64(salt),id})+'\n'];
   const blocks=[{type:'meta',data:{version:data.version,created:data.created,config:data.config}},...data.rows.map(data=>({type:'row',data})),...data.photos.map(data=>({type:'photo',data}))];blocks.push({type:'end',data:blocks.length});
   for(const [n,block] of blocks.entries()){
    const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await m2EncryptJSON({name:'AES-GCM',iv,additionalData:enc.encode(id+':'+n)},key,block);
    parts.push(JSON.stringify({iv:b64(iv),ct:b64(new Uint8Array(ct))})+'\n');
   }
   out.push({name,json,pdoc:parts.join('')});
  }
  return out;
 },{cases,p});
}
test('M2 P8.3.1 verificación UI JSON/PDOC: rechazos estructurales y autenticación, diagnóstico de anomalías aceptadas sin aplicar',async({page})=>{
 test.setTimeout(90000);
 await p71Start(page);await page.evaluate(rows=>persistRows(rows),[p72Fixtures()[23]]);
 await p63Load(page);await p72Load(page);await p64Nav(page,'settings');
 const payload=await p83Fixture(page,[p72Fixtures()[0],p75History().latest[0]],'entrante'),cases=[{name:'valid',data:payload}];
 const variant=(name,change)=>{const data=structuredClone(payload);change(data);cases.push({name,data})};
 variant('version',d=>d.version=2);
 variant('duplicate-row',d=>d.rows.push(structuredClone(d.rows[0])));
 variant('unknown-model',d=>d.rows[0].sacrament='p83-desconocido');
 variant('orphan-photo',d=>d.photos[0].recordId='p83-otro');
 variant('admin-photo',d=>d.photos[0].recordId=d.rows[1].id);
 variant('duplicate-photo-id',d=>d.photos[0].items.push(structuredClone(d.photos[0].items[0])));
 variant('revision-association',d=>d.rows[1].revisions[0].before.id='p83-otro');
 variant('expedition-association',d=>d.rows[1].expeditions[0].recordId='p83-otro');
 variant('institution-type',d=>d.config.parish=123);
 variant('authenticated-anomalies',d=>{
  d.rows[0].person='';
  d.rows[1].revisions[0].before.letterBody=123;
  d.photos[0].items[0].data='data:image/png;base64,AA==';
  d.config.logo='data:image/png;base64,AA==';d.config.letterhead='P83 TIPO INSTITUCIONAL FICTICIO';
 });
 const files=await p83Encode(page,cases,p71Backup),flip=s=>{const b=Buffer.from(s,'base64');b[0]^=1;return b.toString('base64')};
 const j=JSON.parse(files[0].json);j.ciphertext=flip(j.ciphertext);
 const blocks=files[0].pdoc.trimEnd().split('\n').map(JSON.parse);blocks[1].ct=flip(blocks[1].ct);
 files.splice(1,0,{name:'ciphertext-changed',json:JSON.stringify(j),pdoc:blocks.map(x=>JSON.stringify(x)).join('\n')+'\n'});
 const baseline=await e01Inventory(page),result=[];
 let dialogs=0,downloads=0;const auth=d=>{dialogs++;return d.dismiss()},download=()=>downloads++;
 page.on('dialog',auth);page.on('download',download);
 try{
  for(const f of files)for(const format of ['json','pdoc']){
   await page.locator('#backupFile').setInputFiles({name:'p83-ficticio.'+format,mimeType:'application/octet-stream',buffer:Buffer.from(f[format])});
   await expect(page.locator('#backupRestore')).toBeDisabled();
   await page.locator('#restorePass').fill(p71Backup);await page.evaluate(()=>$('backupVerify').onclick());
   const shouldAccept=['valid','authenticated-anomalies'].includes(f.name);
   const state=await page.evaluate(()=>({accepted:!!verified,disabled:$('backupRestore').disabled,message:$('backupStatus').textContent}));
   expect({accepted:state.accepted,disabled:state.disabled},f.name+'/'+format).toEqual({accepted:shouldAccept,disabled:!shouldAccept});
   if(!shouldAccept){
    expect(state.message).not.toContain('Respaldo válido');
    expect(state.message).not.toContain('P83 INSTITUCION FICTICIA');
    if(f.name==='ciphertext-changed'){
     // The ordinary handler must also refuse direct invocation without a verification object.
     await page.evaluate(()=>$('backupRestore').onclick());expect(await page.evaluate(()=>verified)).toBeNull();await expect(page.locator('#backupRestore')).toBeDisabled();
    }
   }else{
    expect(state.message).toContain('Respaldo válido');
    expect(await page.evaluate(()=>verified.data)).toEqual(cases.find(c=>c.name===f.name).data);
    if(f.name==='authenticated-anomalies'){
     const diagnostic=await page.evaluate(async asOf=>{
      const d=verified.data,original=JSON.stringify(d),rowCodes=P72DocumentLab.diagnose(d.rows,asOf);
      const imageCode=async raw=>{try{await P63PhotoLab.inspect(raw);return 'eligible-fixture'}catch(e){return e.message}};
      const report={docRequired:rowCodes[0].issues.includes('current:person:required'),historicalType:rowCodes[1].issues.includes('revision[0].before:letterBody:type'),photo:await imageCode(d.photos[0].items[0].data),logo:await imageCode(d.config.logo),letterheadType:typeof d.config.letterhead==='boolean',exact:original===JSON.stringify(d)};
      return report;
     },p72AsOf);
     expect(diagnostic).toEqual({docRequired:true,historicalType:true,photo:'signature',logo:'signature',letterheadType:false,exact:true});
    }
   }
   await expect(page.locator('#restorePass')).toHaveValue('');
   result.push({case:f.name,format,accepted:state.accepted});
  }
  await page.locator('#backupFile').setInputFiles([]);await expect(page.locator('#backupRestore')).toBeDisabled();
  expect(dialogs).toBe(0);expect(downloads).toBe(0);expect(await e01Inventory(page)).toEqual(baseline);
  console.log('P83_VERIFICATION_GATE '+JSON.stringify({cases:result,accepted:result.filter(x=>x.accepted).length,rejected:result.filter(x=>!x.accepted).length,isolatedDiagnostics:['required-field','historical-type','photo-signature','logo-signature','letterhead-type'],unchanged:true,restore:false}));
 }finally{page.off('dialog',auth);page.off('download',download)}
});

test('M2 P8.3.2 preflight de restauración PDOC: maestra vigente, cancelación preventiva y copia JSON exacta del origen antes de confirmar',async({page})=>{
 test.setTimeout(90000);
 await p71Start(page);
 const current=await p83Fixture(page,[p72Fixtures()[0],p75History().latest[0]],'vigente');
 const incoming=await p83Fixture(page,[p72Fixtures()[1],p72Fixtures()[23]],'entrante');
 const activeMaster=p71Password,copyPassword='P83 RESPALDO FICTICIO ENTRANTE',preventivePassword='P83 RESPALDO FICTICIO PREVENTIVO';
 await page.evaluate(async d=>{localStorage.setItem(configId,JSON.stringify(d.config));reloadInstitution();await persistRows(d.rows);for(const x of d.photos)await photoWrite(x.recordId,x,null)},current);
 const [source]=await p83Encode(page,[{name:'incoming',data:incoming}],copyPassword);
 await e01Inventory(page);await p64Nav(page,'settings');
 await page.locator('#backupFile').setInputFiles({name:'p83-entrante.pdoc',mimeType:'application/octet-stream',buffer:Buffer.from(source.pdoc)});
 await page.locator('#restorePass').fill(copyPassword);await page.evaluate(()=>$('backupVerify').onclick());await expect(page.locator('#backupRestore')).toBeEnabled();
 expect(await page.evaluate(()=>verified.data)).toEqual(incoming);
 const baseline=await e01Inventory(page);
 // Safety sentinels only in this isolated browser: never allow the destructive stage to run.
 await page.evaluate(()=>{
  window.__p83Calls={seal:0,photo:0,commit:0};
  window.__p83Originals={seal,photoStageRestore,storagePut};
  seal=async()=>{window.__p83Calls.seal++;throw Error('P83 STAGING PROHIBITED')};
  photoStageRestore=async()=>{window.__p83Calls.photo++;throw Error('P83 PHOTO STAGING PROHIBITED')};
  storagePut=async()=>{window.__p83Calls.commit++;throw Error('P83 COMMIT PROHIBITED')};
 });
 let mode='wrong-active',events=[],downloads=0;
 const handler=d=>{
  const m=d.message();
  if(d.type()==='confirm'){if(m.includes('Comprueba que guardaste')){events.push('final');return d.dismiss()}events.push('initial');return d.accept()}
  if(m.includes('Confirma la contraseña de acceso')){events.push('active');return d.accept(mode==='wrong-active'?copyPassword:activeMaster)}
  if(m.includes('Repite la contraseña preventiva')){events.push('repeat');return d.accept(mode==='mismatch'?'P83 OTRA CONTRASEÑA FICTICIA':preventivePassword)}
  if(m.includes('respaldo preventivo')){events.push('preventive');return mode==='cancel-preventive'?d.dismiss():d.accept(mode==='short'?'corta':preventivePassword)}
  events.push('unexpected');return d.dismiss();
 };
 const onDownload=()=>downloads++;
 page.on('dialog',handler);page.on('download',onDownload);
 try{
  const run=async()=>{events=[];await page.evaluate(()=>$('backupRestore').onclick());await expect.poll(()=>page.evaluate(()=>busy)).toBe(false)};
  for(const [scenario,expected] of [
   ['wrong-active',['initial','active']],
   ['cancel-preventive',['initial','active','preventive']],
   ['short',['initial','active','preventive']],
   ['mismatch',['initial','active','preventive','repeat']]
  ]){
   mode=scenario;await run();expect(events).toEqual(expected);expect(downloads).toBe(0);
   expect(await e01Inventory(page)).toEqual(baseline);await expect(page.locator('#backupRestore')).toBeEnabled();
   expect(await page.evaluate(()=>window.__p83Calls)).toEqual({seal:0,photo:0,commit:0});
  }
  mode='final-cancel';const pending=page.waitForEvent('download');await run();const file=await pending;
  expect(events).toEqual(['initial','active','preventive','repeat','final']);expect(downloads).toBe(1);
  expect(await file.failure()).toBeNull();expect(file.suggestedFilename()).toMatch(/^ParroDoc-respaldo-.*\.json$/);
  const raw=require('node:fs').readFileSync(await file.path(),'utf8');
  const proof=await page.evaluate(async({raw,copyPassword,preventivePassword,activeMaster})=>{
   const d=await readBackup(raw,preventivePassword),denied=async p=>{try{await readBackup(raw,p);return false}catch{return true}};
   return {rows:d.rows,photos:d.photos,config:d.config,rejectIncoming:await denied(copyPassword),rejectMaster:await denied(activeMaster)};
  },{raw,copyPassword,preventivePassword,activeMaster});
  expect(proof).toEqual({rows:current.rows,photos:current.photos,config:current.config,rejectIncoming:true,rejectMaster:true});
  expect(await page.evaluate(()=>verified.data)).toEqual(incoming);
  expect(await page.evaluate(()=>window.__p83Calls)).toEqual({seal:0,photo:0,commit:0});expect(await e01Inventory(page)).toEqual(baseline);
  console.log('P83_PREVENTIVE_GATE '+JSON.stringify({wrongActiveCredentialDenied:true,preventiveCancelled:true,shortDenied:true,mismatchDenied:true,confirmedPreventiveDownloadInCI:true,preventiveExactCurrent:true,distinctIncoming:true,wrongCredentialsRejected:2,finalConfirmationDeclined:true,stagingCalls:0,commitCalls:0,inventoryExact:true,restore:false}));
 }finally{page.off('dialog',handler);page.off('download',onDownload);await page.evaluate(()=>{({seal,photoStageRestore,storagePut}=window.__p83Originals);delete window.__p83Originals;delete window.__p83Calls})}
});

/* P8.4 — cross-store recovery and conservative marker diagnosis with disposable fixtures. */
test('M2 P8.4.1 R02.2c1 aborto tras configurar: autenticación, conservación y rechazo de divergencia',async({page})=>{
 test.setTimeout(90000);
 const password='P84 CREDENCIAL FICTICIA TRANSACCION',fixture=await e02Seed(page,password);
 const prepared=await page.evaluate(async()=>{
  const old=await storageGet(),env=JSON.parse(old),before=localStorage.getItem(configId),rows=archiveRead();
  rows[0].person='P84 NUEVO REGISTRO FICTICIO';const afterConfig={...backupConfig(),parish:'P84 CONFIGURACION FICTICIA COMPROMETIDA'};
  const after=JSON.stringify(afterConfig),next=await seal(rows,vaultKey,bytes(env.salt),env.photoSet);
  await storagePut(next,old,await rcPhotoRevision(),{before,after});return {old,next:(await rcPendingRestore()).raw,before,after,rows,afterConfig};
 });
 const pending=await e01Inventory(page),entries=Object.fromEntries(pending.entries);
 expect(JSON.parse(entries['@vault-v2'])).toBe(prepared.next);expect(JSON.parse(entries['@restore-config']).kind).toBe('restore-config-v2');expect(await r022c3PendingSource(page,password,'restore-config-v2')).toEqual({source:prepared.old,pending:'restore-config-v2',targetMatchesSource:false});
 expect(Object.fromEntries(pending.local)['parrodoc.institution.v1']).toBe(prepared.before);
 await page.addInitScript(()=>{
  if(sessionStorage.getItem('p84-fault-fixture')!=='1')return;
  sessionStorage.removeItem('p84-fault-fixture');window.__p84Aborted=0;
  const original=IDBObjectStore.prototype.delete;
  // One-shot fault: the subsequent marker-suppression experiment must run in a real, unmodified transaction.
  IDBObjectStore.prototype.delete=function(...args){const request=original.apply(this,args);if(this.name==='encrypted'&&args[0]==='@restore-config'){IDBObjectStore.prototype.delete=original;window.__p84Aborted++;this.transaction.abort()}return request};
 });
 await page.evaluate(()=>sessionStorage.setItem('p84-fault-fixture','1'));await page.reload();await expect(page.locator('#unlock')).toBeEnabled();expect(await e01Inventory(page)).toEqual(pending);
 await page.locator('#secret').fill(password);await page.locator('#unlock').click();await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
 await expect(page.locator('#gateStatus')).toContainText('no se ha confirmado');await expect(page.locator('#gate')).toBeVisible();
 expect(await page.evaluate(()=>({aborts:window.__p84Aborted,locked:!vaultKey,rows:vaultRows.length}))).toEqual({aborts:1,locked:true,rows:0});
 const afterAbort=await e01Inventory(page);expect(afterAbort.entries).toEqual(pending.entries);
 expect(Object.fromEntries(afterAbort.local)['parrodoc.institution.v1']).toBe(prepared.after);
 expect(afterAbort.local.filter(([k])=>k!=='parrodoc.institution.v1')).toEqual(pending.local.filter(([k])=>k!=='parrodoc.institution.v1'));
 await e03Marker(page,null);const suppressed=await e01Inventory(page);
 expect(await page.evaluate(()=>window.__p84Aborted)).toBe(1);
 expect(suppressed.entries).toEqual(afterAbort.entries.filter(([k])=>k!=='@restore-config'));expect(suppressed.local).toEqual(afterAbort.local);
 await page.reload();await expect(page.locator('#unlock')).toBeDisabled();await expect(page.locator('#gateStatus')).toContainText('El acceso está detenido');expect(await e01Inventory(page)).toEqual(suppressed);
 await e03Marker(page,JSON.parse(entries['@restore-config']));expect(await e01Inventory(page)).toEqual(afterAbort);
 await page.evaluate(()=>localStorage.setItem(configId,JSON.stringify({parish:'P84 CONFIGURACION FICTICIA DIVERGENTE',logo:'',letterhead:true})));
 const divergent=await e01Inventory(page);await page.reload();await expect(page.locator('#unlock')).toBeEnabled();
 await page.locator('#secret').fill(password);await page.locator('#unlock').click();await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);await expect(page.locator('#gate')).toBeVisible();expect(await e01Inventory(page)).toEqual(divergent);
 // Restore only this deliberately injected fixture to the previously authenticated configuration.
 await page.evaluate(after=>localStorage.setItem(configId,after),prepared.after);await page.reload();await e01Unlock(page,password);
 const recovered=await e01Inventory(page);expect(recovered.entries.filter(([k])=>k!=='@vault-v2')).toEqual(pending.entries.filter(([k])=>!['@restore-config','@vault-v2'].includes(k)));
 expect(JSON.parse(Object.fromEntries(recovered.entries)['@vault-v2'])).not.toBe(prepared.next);
 expect(Object.fromEntries(recovered.local)['parrodoc.institution.v1']).toBe(prepared.after);
 expect(await page.evaluate(async()=>({rows:archiveRead(),photos:await photoExport(),config:backupConfig()}))).toEqual({rows:prepared.rows,photos:fixture.photos,config:prepared.afterConfig});
 console.log('R022C1_CROSS_STORE_RETRY_OK configAppliedDespiteAbort:true, markerRetained:true, divergentDenied:true, authenticatedRetry:true, noRealData:true');
});

test('M2 P8.4.2 R02.2b marcadores legados inválidos: presencia real, rechazo y conservación al iniciar y escribir',async({page})=>{
 test.setTimeout(90000);
 await p71Start(page);const rows=[p72Fixtures()[9]];await page.evaluate(rows=>persistRows(rows),rows);
 const baseline=await e01Inventory(page),raw=JSON.parse(Object.fromEntries(baseline.entries)['@vault-v2']),outcomes=[];
 const malformed='P84 CADENA FICTICIA QUE NO ES JSON';
 const invalid=[['well-formed-restore',{raw,config:null}],['false',false],['zero',0],['empty',''],['null',null],['undefined',undefined],['true',true],['array',[]],['extra',{raw,config:null,extra:1}],['wrong-raw',{raw:'P84 referencia incompatible',config:null}],['delete-flag',{raw,config:null,deleteArchive:false}],['delete-conflict',{raw,config:null,deleteArchive:true}],['bad-config',{raw,config:malformed}],['config-array',{raw,config:'[]'}],['config-null-string',{raw,config:'null'}],['config-extra',{raw,config:'{"logo":"","extra":"P84"}'}],['config-type',{raw,config:'{"letterhead":"P84"}'}]];
 // Direct insertion/removal is restricted to intentionally constructed markers in this disposable browser.
 for(const [name,marker] of invalid){
  await page.evaluate(async marker=>{
   const db=await photoDB();await new Promise((resolve,reject)=>{const tx=db.transaction('encrypted','readwrite');tx.objectStore('encrypted').put(marker,'@restore-config');tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)});
  },marker);
  const injected=await e01Inventory(page),actual=await page.evaluate(async raw=>{
   const attempt=async fn=>{try{await fn();return 'accepted'}catch{return 'rejected'}};
   const read=await attempt(async()=>{if(await storageGet()!==raw)throw Error('P84 different canonical')});
   const sameStateWrite=await attempt(()=>storagePut(raw,raw));
   const photo=await attempt(()=>photoWrite('P84-ficticia-denegada',{items:[],removed:[]},null));
   return {read,sameStateWrite,photo,markerRetained:(await storageKeys()).includes('@restore-config')};
  },raw);
  expect(actual,name).toEqual({read:'rejected',sameStateWrite:'rejected',photo:'rejected',markerRetained:true});
  expect(await e01Inventory(page)).toEqual(injected);outcomes.push({name,...actual});
  await e03Marker(page,null);expect(await e01Inventory(page)).toEqual(baseline);
 }
 // Invalid destination config must be rejected before a new canonical archive/marker is committed.
 const denied=await page.evaluate(async malformed=>{
  const raw=await storageGet(),o=JSON.parse(raw),next=await seal(archiveRead(),vaultKey,bytes(o.salt),o.photoSet);
  try{await storagePut(next,raw,await rcPhotoRevision(),{before:localStorage.getItem(configId),after:malformed});return false}catch{return true}
 },malformed);
 expect(denied).toBe(true);expect(await e01Inventory(page)).toEqual(baseline);
 // A structurally plausible deletion marker must not clear local data while residual keys exist.
 // Temporarily replace only synthetic fixture entries; restore exact original before proceeding.
 await page.evaluate(async()=>{
  const db=await photoDB();await new Promise((resolve,reject)=>{const tx=db.transaction('encrypted','readwrite'),s=tx.objectStore('encrypted');
   s.delete(storageKey);s.put('R022b sintético','r022b-synthetic-residual');s.put({raw:null,config:null,deleteArchive:true},'@restore-config');
   tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)});
 });
 const ambiguous=await e01Inventory(page);expect(await page.evaluate(async()=>{try{await storageGet();return false}catch{return true}})).toBe(true);
 expect(await e01Inventory(page)).toEqual(ambiguous);
 await page.evaluate(async raw=>{
  const db=await photoDB();await new Promise((resolve,reject)=>{const tx=db.transaction('encrypted','readwrite'),s=tx.objectStore('encrypted');
   s.put(raw,storageKey);s.delete('r022b-synthetic-residual');s.delete('@restore-config');tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)});
 },raw);
 expect(await e01Inventory(page)).toEqual(baseline);
 // A real reload must stop before applying an invalid stored candidate.
 await e03Marker(page,{raw,config:malformed});const pending=await e01Inventory(page);
 await page.reload();await expect(page.locator('#gateStatus')).toContainText('no se ha confirmado el estado de los datos');
 await expect(page.locator('#unlock')).toBeDisabled();await expect(page.locator('#gate')).toBeVisible();
 expect(await page.evaluate(()=>!vaultKey&&vaultRows.length===0)).toBe(true);
 expect(await e01Inventory(page)).toEqual(pending);
 expect(await page.evaluate(async()=>{try{await storageGet();return false}catch{return true}})).toBe(true);
 expect(await e01Inventory(page)).toEqual(pending);
 // Remove ONLY the deliberately injected fixture to prove ordinary absence still works.
 await e03Marker(page,null);await page.reload();await expect(page.locator('#unlock')).toBeEnabled();
 await e01Unlock(page,p71Password);expect(await p64Persistent(page)).toEqual(rows);expect(await e01Inventory(page)).toEqual(baseline);
 console.log('R022B_LEGACY_MARKER_GUARD '+JSON.stringify({outcomes,invalidTargetDenied:true,ambiguousDeletionDenied:true,startupBlocked:true,markerAndConfigPreserved:true,normalAbsenceReopened:true,wellFormedLegacyRestoreDenied:true,realData:false}));
});

test('M2 P8.4.3 diagnóstico aislado conservador: presencia real, forma, referencias y falta de autenticación sin mutar origen',async()=>{
 const lab=require('./diagnostico-marcador-p84.js'),raw='P84 CONTENEDOR FICTICIO NO AUTENTICADO',cfg=JSON.stringify({parish:'P84 CONFIGURACION PRIVADA FICTICIA',logo:'',letterhead:true});
 const valid={raw,config:cfg},reject='reject',review='needs-review';
 const cases=[
  ['absent',false,raw,undefined,'no-pending-marker','absent'],
  ['false',true,raw,false,reject,'marker-shape'],['zero',true,raw,0,reject,'marker-shape'],
  ['empty',true,raw,'',reject,'marker-shape'],['null',true,raw,null,reject,'marker-shape'],
  ['true',true,raw,true,reject,'marker-shape'],['array',true,raw,[],reject,'marker-shape'],
  ['extra',true,raw,{...valid,extra:'P84 EXTRA FICTICIO'},reject,'marker-keys'],
  ['wrong-raw',true,raw,{...valid,raw:'P84 OTRA REFERENCIA FICTICIA'},reject,'raw-mismatch'],
  ['delete-conflict',true,raw,{raw,config:null,deleteArchive:true},reject,'delete-shape'],
  ['delete-extra',true,null,{raw:null,config:null,deleteArchive:true,extra:1},reject,'marker-keys'],
  ['delete-flag',true,null,{raw:null,config:null,deleteArchive:false},reject,'delete-shape'],
  ['restore-absent-canonical',true,null,{raw:null,config:cfg},reject,'restore-without-canonical'],
  ['malformed-json',true,raw,{raw,config:'P84 NO JSON'},reject,'config-json'],
  ['config-type',true,raw,{raw,config:{parish:'P84 FICTICIO'}},reject,'config-type'],
  ['config-field',true,raw,{raw,config:'{"letterhead":"P84 FICTICIO"}'},reject,'config-field'],
  ['known-shape',true,raw,valid,review,'unauthenticated-restore-marker'],
  ['changed-config',true,raw,{raw,config:'{"parish":"P84 ALTERADA FICTICIA","logo":"","letterhead":true}'},review,'unauthenticated-restore-marker'],
  ['null-config',true,raw,{raw,config:null},review,'unauthenticated-restore-marker'],
  ['delete-consistent',true,null,{raw:null,config:null,deleteArchive:true},review,'unauthenticated-delete-marker'],
  ['config-extra',true,raw,{raw,config:'{"logo":"","extra":"P84 FICTICIO"}'},review,'config-extra-field'],
  ['size-limit',true,raw,{raw,config:'x'.repeat(lab.limits.configChars+1)},review,'diagnostic-limit']
 ];
 const before=JSON.stringify(cases),reports=cases.map(([name,present,r,marker,classification,code])=>{
  const result=lab.classify(present,r,marker);expect(result).toEqual({classification,code,applyAllowed:false});return {name,...result};
 });
 expect(JSON.stringify(cases)).toBe(before);
 expect(JSON.stringify(reports)).not.toContain('P84 CONFIGURACION PRIVADA FICTICIA');expect(JSON.stringify(reports)).not.toContain(raw);
 console.log('P84_ISOLATED_MARKER_DIAGNOSTIC '+JSON.stringify({cases:reports.length,rejected:reports.filter(x=>x.classification===reject).length,needsReview:reports.filter(x=>x.classification===review).length,absent:1,applyAllowed:0,unchanged:true}));
});

/* P8.5 — ordinary restore handlers, only on disposable fictional profiles. */
const p85Copy='P85 RESPALDO FICTICIO ENTRANTE',p85Preventive='P85 RESPALDO FICTICIO PREVENTIVO';
const p85Payload=d=>({rows:d.rows,photos:d.photos,config:d.config});
const p85Read=page=>page.evaluate(async()=>({rows:await unseal(await storageGet(),vaultKey),photos:await photoExport(),config:backupConfig()}));
async function p85Seed(page){
 await p71Start(page);
 const data=await p83Fixture(page,[p72Fixtures()[0],p75History().latest[0]],'vigente');
 await page.evaluate(async d=>{localStorage.setItem(configId,JSON.stringify(d.config));reloadInstitution();await persistRows(d.rows);for(const x of d.photos)await photoWrite(x.recordId,x,null);await miniRead(d.photos[0].recordId)},data);
 return data;
}
async function p85Verify(page,source,format,data){
 await p64Nav(page,'settings');
 await page.locator('#backupFile').setInputFiles({name:'p85-ficticio.'+format,mimeType:'application/octet-stream',buffer:Buffer.from(source[format])});
 await page.locator('#restorePass').fill(p85Copy);await page.evaluate(()=>$('backupVerify').onclick());
 await expect(page.locator('#backupRestore')).toBeEnabled();expect(await page.evaluate(()=>verified.data)).toEqual(data);
}
const p85Authorize=d=>d.type()==='prompt'?d.accept(d.message().includes('Confirma la contraseña de acceso')?p71Password:p85Preventive):d.accept();
async function p85Download(file,page,expected){
 expect(await file.failure()).toBeNull();expect(file.suggestedFilename()).toMatch(/^ParroDoc-respaldo-.*\.json$/);
 const raw=require('node:fs').readFileSync(await file.path(),'utf8');
 await p85CheckCopy(page,raw,expected);return raw;
}
async function p85CheckCopy(page,raw,expected){
 expect(await page.evaluate(async({raw,p})=>{const d=await readBackup(raw,p);return {rows:d.rows,photos:d.photos,config:d.config}},{raw,p:p85Preventive})).toEqual(p85Payload(expected));
}
test('M2 P8.5.1 fallo durante restauración: staging parcial cifrado, copia preventiva, reinicio y reintento exacto',async({page})=>{
 test.setTimeout(90000);
 const current=await p85Seed(page);
 const incoming=await p83Fixture(page,[p72Fixtures()[1],p72Fixtures()[3],p72Fixtures()[23]],'entrante');
 incoming.photos.push(await page.evaluate(id=>{const c=document.createElement('canvas');c.width=11;c.height=10;c.getContext('2d').fillRect(0,0,c.width,c.height);return {recordId:id,items:[{id:'p85-ficticio-segundo',kind:photoKinds[0],data:c.toDataURL('image/png'),created:'2026-01-01T12:00:00.000Z'}],removed:[]}},incoming.rows[1].id));
 const [source]=await p83Encode(page,[{name:'incoming',data:incoming}],p85Copy);
 await p85Verify(page,source,'pdoc',incoming);
 const before=await e01Inventory(page),oldSet=await page.evaluate(()=>photoSet()),oldObject=Object.fromEntries(before.entries);
 expect((await page.evaluate(()=>storageAnalyze())).orphans).toEqual([]);
 await page.evaluate(()=>{
  const original=photoWrite;window.__p85Calls=0;window.__p85Set=null;
  photoWrite=async(id,data,expected,set)=>{if(set&&set!==photoSet()){window.__p85Set=set;if(++window.__p85Calls===2)throw Error('P85 PRIVADO FICTICIO FALLO DE STAGING')}return original(id,data,expected,set)};
 });
 const diagnostics=[];const capture=m=>diagnostics.push(m.text()),captureError=e=>diagnostics.push(e.message);
 page.on('console',capture);page.on('pageerror',captureError);page.on('dialog',p85Authorize);
 try{
  const pending=page.waitForEvent('download');await page.evaluate(()=>$('backupRestore').onclick());const copy=await pending;
  const preventiveRaw=await p85Download(copy,page,current);
  await expect(page.locator('#backupStatus')).toContainText('Operación no completada');await expect(page.locator('#backupStatus')).not.toContainText('P85 PRIVADO FICTICIO');
  const fault=await page.evaluate(()=>({calls:window.__p85Calls,set:window.__p85Set,active:photoSet()}));
  expect(fault.calls).toBe(2);expect(fault.set).not.toBe(oldSet);expect(fault.active).toBe(oldSet);
  const abandoned=fault.set+'|'+incoming.photos[0].recordId,after=await e01Inventory(page),objects=Object.fromEntries(after.entries);
  expect(after.entries.filter(([k])=>k!==abandoned)).toEqual(before.entries);
  expect(after.entries.length).toBe(before.entries.length+1);expect(after.local).toEqual(before.local);
  expect(objects['@restore-config']).toBeUndefined();expect(objects[abandoned]).toBeDefined();
  expect(objects[abandoned]).not.toContain(incoming.photos[0].items[0].data);expect(objects[abandoned]).not.toContain(incoming.photos[0].removed[0].reason);
  expect(await page.evaluate(async({id,set})=>{const d=await photoRead(id,set);return {items:d.items,removed:d.removed}},{id:incoming.photos[0].recordId,set:fault.set})).toEqual({items:incoming.photos[0].items,removed:incoming.photos[0].removed});
  expect(await p85Read(page)).toEqual(p85Payload(current));expect((await page.evaluate(()=>storageAnalyze())).orphans).toEqual([abandoned]);
  await page.reload();await e01Unlock(page,p71Password);expect(await p85Read(page)).toEqual(p85Payload(current));
  expect((await e01Inventory(page)).entries).toEqual(after.entries);
  await p85Verify(page,source,'pdoc',incoming);
  const pendingRetry=page.waitForEvent('download');await page.evaluate(()=>$('backupRestore').onclick());const retryCopy=await pendingRetry;
  await expect(page.locator('#gateStatus')).toContainText('configuración pendiente de recuperación autenticada');await expect(page.locator('#form')).toBeHidden();
  await e01Unlock(page,p71Password);await p85Download(retryCopy,page,current);
  expect(await p85Read(page)).toEqual(p85Payload(incoming));
  const finalSet=await page.evaluate(()=>photoSet());expect(finalSet).not.toBe(oldSet);expect(finalSet).not.toBe(fault.set);
  const end=Object.fromEntries((await e01Inventory(page)).entries);
  expect(end['@restore-config']).toBeUndefined();expect(end[abandoned]).toBe(objects[abandoned]);
  for(const [k,v] of Object.entries(oldObject))if(k.includes('|'))expect(end[k]).toBe(v);
  expect((await page.evaluate(()=>storageAnalyze())).orphans).toEqual(expect.arrayContaining([abandoned,oldSet+'|'+current.photos[0].recordId,'thumb:'+oldSet+'|'+current.photos[0].recordId]));
  await p85CheckCopy(page,preventiveRaw,current);
  expect(diagnostics.join('\n')).not.toContain('P85 PRIVADO FICTICIO FALLO DE STAGING');
  console.log('P85_FAILED_RESTORE_RETRY '+JSON.stringify({firstPhotoStaged:true,secondPhotoFailed:true,canonicalConfigAndPreviousPhotosExact:true,stagedCiphertextNotPlainPhotoOrReason:true,genericFailure:true,reopenedOriginalExact:true,preventiveCopies:2,preventiveExactCurrent:true,retryRestoredExact:true,oldAndAbandonedResidueRetained:true,markerAbsent:true,realData:false}));
 }finally{page.off('console',capture);page.off('pageerror',captureError);page.off('dialog',p85Authorize)}
});
test('M2 P8.5.2 restauración concurrente JSON/PDOC: exclusión crítica, cambio legítimo, verificación caducada y reintento',async({page,context})=>{
 test.setTimeout(90000);
 const current=await p85Seed(page);
 const aData=await p83Fixture(page,[p72Fixtures()[1],p72Fixtures()[23]],'entrante-a'),bData=await p83Fixture(page,[p72Fixtures()[3],p72Fixtures()[9]],'entrante-b');
 const [aSource,bSource]=await p83Encode(page,[{name:'a',data:aData},{name:'b',data:bData}],p85Copy);
 await p85Verify(page,aSource,'json',aData);
 const b=await context.newPage();await b.goto('http://127.0.0.1:8765/');await e01Unlock(b,p71Password);await p85Verify(b,bSource,'pdoc',bData);
 const before=await e01Inventory(b),oldSet=await b.evaluate(()=>photoSet()),oldObject=Object.fromEntries(before.entries);
 await page.evaluate(()=>{
  const original=photoStageRestore;window.__p85StageSet=null;window.__p85Release=null;
  photoStageRestore=async(...args)=>{await original(...args);window.__p85StageSet=args[1];await new Promise(r=>window.__p85Release=r)};
 });
 let bPrompts=0,bDownloads=0,allowB=false;
 const bAuth=d=>{bPrompts++;return allowB?p85Authorize(d):d.dismiss()},bDownload=()=>bDownloads++;
 page.on('dialog',p85Authorize);b.on('dialog',bAuth);b.on('download',bDownload);
 let aRun=null,staged=null;
 try{
  const aPending=page.waitForEvent('download');
  aRun=page.evaluate(()=>$('backupRestore').onclick());
  await expect.poll(()=>page.evaluate(()=>!!window.__p85Release)).toBe(true);
  staged=await page.evaluate(()=>window.__p85StageSet);const aCopy=await aPending;await p85Download(aCopy,b,current);
  const abandoned=staged+'|'+aData.photos[0].recordId,mid=await e01Inventory(b);
  expect(mid.entries.filter(([k])=>k!==abandoned)).toEqual(before.entries);expect(mid.entries.length).toBe(before.entries.length+1);expect(mid.local).toEqual(before.local);
  await b.evaluate(()=>$('backupRestore').onclick());await expect(b.locator('#backupStatus')).toContainText('Otra operación crítica está en curso.');
  expect(bPrompts).toBe(0);expect(bDownloads).toBe(0);expect(await e01Inventory(b)).toEqual(mid);
  // Valid ordinary archival revision via the real persistence function, not another critical operation.
  const changed=structuredClone(current);changed.rows[0].person='P85 CAMBIO CONCURRENTE FICTICIO';
  await b.evaluate(rows=>persistRows(rows),changed.rows);const winner=await e01Inventory(b);
  expect(Object.fromEntries(winner.entries)['@vault-v2']).not.toBe(oldObject['@vault-v2']);expect(winner.entries.filter(([k])=>k!=='@vault-v2')).toEqual(mid.entries.filter(([k])=>k!=='@vault-v2'));
  await page.evaluate(()=>window.__p85Release());await aRun;aRun=null;
  await expect(page.locator('#backupStatus')).toContainText('Los registros, fotografías o configuración cambiaron');
  expect(await e01Inventory(b)).toEqual(winner);expect(await p85Read(b)).toEqual(p85Payload(changed));
  await b.evaluate(()=>$('backupRestore').onclick());await expect(b.locator('#backupStatus')).toContainText('Verifica nuevamente el respaldo');
  expect(bPrompts).toBe(0);expect(bDownloads).toBe(0);expect(await e01Inventory(b)).toEqual(winner);
  await p85Verify(b,bSource,'pdoc',bData);allowB=true;
  const bPending=b.waitForEvent('download');await b.evaluate(()=>$('backupRestore').onclick());const bCopy=await bPending;
  await expect(b.locator('#gateStatus')).toContainText('configuración pendiente de recuperación autenticada');await expect(page.locator('#form')).toBeHidden();
  expect(bPrompts).toBe(5);expect(bDownloads).toBe(1);
  await e01Unlock(b,p71Password);await p85Download(bCopy,b,changed);expect(await p85Read(b)).toEqual(p85Payload(bData));
  const end=Object.fromEntries((await e01Inventory(b)).entries);
  expect(end['@restore-config']).toBeUndefined();expect(end[abandoned]).toBe(Object.fromEntries(winner.entries)[abandoned]);
  for(const [k,v] of Object.entries(oldObject))if(k.includes('|'))expect(end[k]).toBe(v);
  expect(await b.evaluate(()=>photoSet())).not.toBe(staged);expect(await b.evaluate(()=>photoSet())).not.toBe(oldSet);
  expect((await b.evaluate(()=>storageAnalyze())).orphans).toEqual(expect.arrayContaining([abandoned,oldSet+'|'+current.photos[0].recordId]));
  console.log('P85_CONCURRENT_RESTORE '+JSON.stringify({criticalSecondRejectedBeforePrompts:true,ordinaryConcurrentRevisionWon:true,firstRestoreRejectedAfterStage:true,staleVerifiedRejectedBeforePrompts:true,preventiveExactConcurrentWinner:true,reverifiedSecondRestoreExact:true,otherTabLocked:true,oldAndAbandonedResidueRetained:true,markerAbsent:true,realData:false}));
 }finally{if(aRun){await page.evaluate(()=>window.__p85Release?.()).catch(()=>{});await aRun.catch(()=>{})}page.off('dialog',p85Authorize);b.off('dialog',bAuth);b.off('download',bDownload)}
});

/* P9.2 — inert synthetic probes in disposable Chromium profiles only.
 * No real backup import, external requests, printing or execution of user-supplied code.
 * The sole tripwire merely increments a local test variable if a regression interprets text as markup.
 */
const p92Trip='globalThis.__p92Tripwire++';
const p92Literal='P92 TEXTO FICTICIO & &amp; < > " \' ñ e\u0301 🔐\u00a0interior  doble\n'+
 '<span data-p92-probe="tag">P92 ETIQUETA</span> '+
 '<img data-p92-probe="event" src="data:image/png;base64,AA==" onerror="'+p92Trip+'"> '+
 '<script data-p92-probe="script">'+p92Trip+'</script> '+
 '<svg data-p92-probe="svg" onload="'+p92Trip+'"></svg>';
async function p92Paper(page,values){
 await p64Click(page,'preview');await expect(page.locator('#paper')).toBeVisible();
 const proof=await page.locator('#paper').evaluate(async p=>{
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  return {text:p.textContent,injected:p.querySelectorAll('[data-p92-probe],script,svg,iframe,object,embed,[onerror],[onload],[onclick]').length,tripwire:globalThis.__p92Tripwire};
 });
 for(const value of values)expect(proof.text).toContain(value);
 expect(proof.injected).toBe(0);expect(proof.tripwire).toBe(0);
}
test('M2 P9.2.1 entradas UI: caracteres exactos y markup/eventos/script ficticios inertes en carta y partida',async({page})=>{
 test.setTimeout(90000);
 await page.addInitScript(()=>{globalThis.__p92Tripwire=0});
 const auth=d=>d.type()==='prompt'?d.accept(p71Password):d.accept();page.on('dialog',auth);
 let downloads=0;const onDownload=()=>downloads++;page.on('download',onDownload);
 try{
  await p71Start(page);
  const letter=p71Fixture(p71Types.find(t=>t.startsWith('letter:')),0);
  letter.fields.person='P92 DESTINATARIO FICTICIO';letter.fields.letterSubject='P92 ASUNTO & < > " \' ñ e\u0301';
  letter.fields.letterBody=p92Literal;
  await p71Fill(page,letter);await p64Click(page,'archiveSave');
  await expect.poll(()=>page.evaluate(()=>({rows:vaultRows.length,busy}))).toEqual({rows:1,busy:false});
  const initial=await p64Persistent(page);expect(initial[0]).toMatchObject(p71Expected(letter));
  await p92Paper(page,[letter.fields.letterSubject,p92Literal]);
  expect(await p64Persistent(page)).toEqual(initial);
  await p64Nav(page,'sac');
  const sac={...p64Rows[0],person:'P92 BAUTISMO FICTICIO',act:'P92 BAUTISMO FICTICIO — '+p92Literal,margin:'P92 MARGEN &amp; < > " \' ñ e\u0301'};
  await p64Fill(page,sac);await p64Click(page,'archiveSave');
  await expect.poll(()=>page.evaluate(()=>({rows:vaultRows.length,busy}))).toEqual({rows:2,busy:false});
  const active=await p64Persistent(page);expect(active[0]).toEqual(initial[0]);expect(active[1]).toMatchObject(sac);
  await p92Paper(page,[sac.act,sac.margin]);
  expect(await p64Persistent(page)).toEqual(active);
  expect(active.every(r=>!r.expeditions?.length)).toBe(true);expect(downloads).toBe(0);
  console.log('P92_LITERAL_UI '+JSON.stringify({models:2,exactPersisted:true,exactPreviewSubstring:true,markupNodes:0,tripwire:0,issued:false,downloads,realData:false}));
 }finally{page.off('dialog',auth);page.off('download',onDownload)}
});
test('M2 P9.2.2 árbol histórico desconectado: etiquetas, atributos y propiedades URL/CSS no autorizados',async({page})=>{
 await p71Start(page);const baseline=await e01Inventory(page);
 const result=await page.evaluate(({literal,trip})=>{
  globalThis.__p92Tripwire=0;
  const make=(tag,more={})=>({tag,style:{},children:[],...more}),attempt=fn=>{try{fn();return 'accepted'}catch(e){return e.message}};
  const tags=['SCRIPT','SVG','IFRAME','OBJECT','EMBED','STYLE','FORM','A','VIDEO','img','CUSTOM-P92'];
  const rejectedTags=tags.map(tag=>[tag,attempt(()=>issueNode(make(tag)))]);
  const extra={onclick:trip,onload:trip,onerror:trip,attributes:{onclick:trip},href:'javascript:void(0)',srcdoc:'P92 FICTICIO',id:'p92-probe-extra'};
  const node=issueNode(make('DIV',{...extra,children:[literal]}));
  node.click();node.dispatchEvent(new Event('load'));node.dispatchEvent(new Event('error'));
  const extrasIgnored=['onclick','onload','onerror','href','srcdoc','id'].every(k=>!node.hasAttribute(k));
  const inert={tag:node.tagName,exact:node.textContent===literal,children:node.childNodes.length,nodeType:node.firstChild.nodeType,markup:node.querySelectorAll('[data-p92-probe],script,svg,img').length,extrasIgnored,connected:node.isConnected};
  const styles=[
   ['unknown-property',{'background-image':'none'}],
   ['url-token',{color:'url(data:text/plain,P92)'}],
   ['expression-token',{width:'expression(P92)'}],
   ['import-token',{color:'@import P92'}],
   ['non-string',{color:123}]
  ].map(([name,style])=>[name,attempt(()=>issueNode(make('DIV',{style})))]);
  const allowedStyle=issueNode(make('DIV',{style:{color:'rgb(1, 2, 3)'},children:['P92 FICTICIO']}));
  const canvas=document.createElement('canvas');canvas.width=3;canvas.height=2;canvas.getContext('2d').fillRect(0,0,3,2);
  const valid=canvas.toDataURL('image/png');
  const urls=['javascript:void(0)','data:text/html;base64,UA==','data:image/svg+xml;base64,PHN2Zy8+','https://p92.invalid/ficticio','http://p92.invalid/ficticio','blob:http://127.0.0.1:8765/p92-ficticio','file:///P92-no-existe','//p92.invalid/ficticio',' data:image/png;base64,AA=='];
  // Passive sentinel: record unexpected assignments but suppress their network side effects.
  // The application itself must reject; a suppressed assignment never throws.
  const descriptor=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src'),assignments=[];
  let urlResults,positive;
  Object.defineProperty(HTMLImageElement.prototype,'src',{...descriptor,set(value){assignments.push(value===valid?'valid':'unexpected');if(value===valid)descriptor.set.call(this,value)}});
  try{
   urlResults=urls.map(raw=>attempt(()=>issueNode(make('IMG',{src:raw}))));
   const im=issueNode(make('IMG',{src:valid,onerror:trip,attributes:{onerror:trip}}));
   positive={tag:im.tagName,srcExact:im.getAttribute('src')===valid,eventIgnored:!im.hasAttribute('onerror'),connected:im.isConnected};
  }finally{Object.defineProperty(HTMLImageElement.prototype,'src',descriptor)}
  return {rejectedTags,inert,styles,allowedStyle:allowedStyle.style.color,urlResults,positive,assignments,tripwire:globalThis.__p92Tripwire};
 },{literal:p92Literal,trip:p92Trip});
 expect(result.rejectedTags).toEqual(['SCRIPT','SVG','IFRAME','OBJECT','EMBED','STYLE','FORM','A','VIDEO','img','CUSTOM-P92'].map(t=>[t,'Copia de expedición inválida']));
 expect(result.inert).toEqual({tag:'DIV',exact:true,children:1,nodeType:3,markup:0,extrasIgnored:true,connected:false});
 expect(result.styles).toEqual(['unknown-property','url-token','expression-token','import-token','non-string'].map(t=>[t,'Estilo inválido']));
 expect(result.allowedStyle).toBe('rgb(1, 2, 3)');
 expect(result.urlResults).toEqual(Array(9).fill('Logotipo inválido'));expect(result.assignments).toEqual(['valid']);
 expect(result.positive).toEqual({tag:'IMG',srcExact:true,eventIgnored:true,connected:false});expect(result.tripwire).toBe(0);
 expect(await e01Inventory(page)).toEqual(baseline);
 console.log('P92_DETACHED_TREE '+JSON.stringify({tagsRejected:11,stylesRejected:5,protocolsRejected:9,extraAttributesIgnored:true,textNodeExact:true,positiveRasterAndStyle:true,unexpectedSrcAssignments:0,tripwire:0,inventoryExact:true,realData:false}));
});
test('M2 P9.2.3 validación estructural directa de foto y logo: protocolos denegados, límite del prefijo raster',async({page})=>{
 await p71Start(page);
 const data=await p83Fixture(page,[p72Fixtures()[0]],'vigente'),baseline=await e01Inventory(page);
 const result=await page.evaluate(data=>{
  const source=JSON.stringify(data),attempt=d=>{const before=JSON.stringify(d);let status;try{validateBackup(d);status='accepted'}catch(e){status=e.message}return {status,unchanged:JSON.stringify(d)===before}};
  const urls=['javascript:void(0)','data:text/html;base64,UA==','data:image/svg+xml;base64,PHN2Zy8+','https://p92.invalid/ficticio','http://p92.invalid/ficticio','blob:http://127.0.0.1:8765/p92-ficticio','file:///P92-no-existe','//p92.invalid/ficticio',' data:image/png;base64,AA=='];
  const check=raw=>{const logo=structuredClone(data),photo=structuredClone(data);logo.config.logo=raw;photo.photos[0].items[0].data=raw;return {logo:attempt(logo),photo:attempt(photo)}};
  return {valid:attempt(data),protocols:urls.map(check),invalidBase64:check('data:image/png;base64,%%%'),nonDecodableRaster:check('data:image/png;base64,AA=='),sourceExact:JSON.stringify(data)===source};
 },data);
 const accept={status:'accepted',unchanged:true},rejectLogo={status:'Configuración inválida',unchanged:true},rejectPhoto={status:'Fotografía o vínculo inválido',unchanged:true};
 expect(result).toEqual({valid:accept,protocols:Array(9).fill({logo:rejectLogo,photo:rejectPhoto}),invalidBase64:{logo:accept,photo:rejectPhoto},nonDecodableRaster:{logo:accept,photo:accept},sourceExact:true});
 expect(await e01Inventory(page)).toEqual(baseline);
 console.log('P92_PROTOCOL_SCHEMA '+JSON.stringify({protocolPairsRejected:9,positiveRaster:true,logoMalformedBase64Accepted:true,photoMalformedBase64Rejected:true,nonDecodableRasterAcceptedByBoth:true,sourceAndInventoryExact:true,restore:false,realData:false}));
});


// P9.3 — real authenticated readers and UI, separate disposable profiles only.
// The local tripwire never sends requests or accesses real data.
const p93Name=(name)=>'<span data-p92-probe="name">P93-'+name+'-FICTICIO</span>';
async function p93Fixture(page){
 const sac={...p72Fixtures()[0],person:p93Name('SAC'),act:'P93 ACTA FICTICIA '+p92Literal,margin:'P93 MARGEN &amp; '+p93Name('MARGEN')};
 const admin=p75History().latest[0];
 admin.person=p93Name('ADMIN');admin.letterSubject='P93 ASUNTO '+p93Name('ASUNTO');admin.letterBody='P93 CUERPO FICTICIO '+p92Literal;
 const historical=admin.expeditions[0];historical.data.person=p93Name('HIST');
 historical.data.letterSubject='P93 HISTORIA '+p93Name('ASUNTO-HIST');
 historical.tree=[{tag:'DIV',style:{'white-space':'pre-wrap'},children:['P93 HISTORICO FICTICIO '+p92Literal],onclick:p92Trip,onload:p92Trip,attrs:{'data-p92-probe':'extra',onclick:p92Trip},srcdoc:p92Literal,href:'javascript:void(0)'}];
 return p83Fixture(page,[sac,admin],'entrante');
}
async function p93Scope(page,id,values){
 const locator=page.locator('#'+id);await expect(locator).toBeVisible();
 for(const value of values)await expect.poll(()=>locator.textContent()).toContain(value);
 const proof=await locator.evaluate(async el=>{
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  return {text:el.textContent,injected:el.querySelectorAll('[data-p92-probe],script,svg,iframe,object,embed,[onerror],[onload],[onclick]').length,tripwire:globalThis.__p92Tripwire};
 });
 for(const value of values)expect(proof.text).toContain(value);
 expect(proof.injected).toBe(0);expect(proof.tripwire).toBe(0);
}
// Measure the reader's DOM directly; issueTree is a separate (potentially lossy) capture path.
async function p93RenderedTree(page,expected){
 const proof=await page.locator('#histPaper').evaluate(el=>{
  const n=el.firstElementChild;
  return {roots:el.childNodes.length,tag:n.tagName,children:[...n.childNodes].map(x=>({type:x.nodeType,text:x.textContent})),
   attrs:n.getAttributeNames().sort(),declared:n.style.getPropertyValue('white-space'),computed:getComputedStyle(n).whiteSpace,
   cssomKeys:[...n.style],capture:issueTree(n)};
 });
 expect(proof).toMatchObject({roots:1,tag:expected.tag,children:expected.children.map(text=>({type:3,text})),attrs:['style'],
  declared:expected.style['white-space'],computed:expected.style['white-space']});
 expect(proof.capture.tag).toBe(expected.tag);expect(proof.capture.children).toEqual(expected.children);
 const style=proof.capture.style;
 if(Object.hasOwn(style,'white-space')){
  expect(style).toEqual(expected.style);expect(proof.cssomKeys).toContain('white-space');
 }else{
  // If the browser enumerates shorthand as longhands, issueTree can omit it; record separately, never claim capture fidelity.
  expect(style).toEqual({});expect(proof.cssomKeys).not.toContain('white-space');
  expect(proof.cssomKeys.length).toBeGreaterThan(0);
 }
 return {renderedWhiteSpace:proof.computed,declaredWhiteSpace:proof.declared,cssomKeys:proof.cssomKeys,captureWhiteSpace:style['white-space']??null,captureExact:Object.hasOwn(style,'white-space')};
}
test('M2 P9.3.1 JSON y PDOC autenticados: rechazo de árbol histórico prohibido y aceptación exacta de texto literal sin aplicar',async({page})=>{
 test.setTimeout(90000);
 await page.addInitScript(()=>{globalThis.__p92Tripwire=0});
 const current=await p85Seed(page),incoming=await p93Fixture(page);
 const cases=[{name:'literal',data:incoming}];
 for(const [name,tree] of [
  ['script',{tag:'SCRIPT',style:{},children:[p92Trip]}],
  ['iframe',{tag:'IFRAME',style:{},children:[],srcdoc:p92Literal}],
  ['style',{tag:'DIV',style:{color:'url(data:text/plain,fixture)'},children:[]}],
  ['protocol',{tag:'IMG',style:{},children:[],src:'javascript:void(0)'}]
 ]){
  const d=structuredClone(incoming);d.rows[1].expeditions[0].tree=[tree];cases.push({name,data:d});
 }
 const files=await p83Encode(page,cases,p85Copy);
 let downloads=0;const download=()=>downloads++;page.on('download',download);
 try{
  await p64Nav(page,'settings');const baseline=await e01Inventory(page);
  for(const f of files)for(const format of ['json','pdoc']){
   await page.locator('#backupFile').setInputFiles({name:'p93-ficticio.'+format,mimeType:'application/octet-stream',buffer:Buffer.from(f[format])});
   await expect(page.locator('#backupRestore')).toBeDisabled();
   await page.locator('#restorePass').fill(p85Copy);await page.evaluate(()=>$('backupVerify').onclick());
   const accept=f.name==='literal';
   const proof=await page.evaluate(()=>({accepted:!!verified,disabled:$('backupRestore').disabled,message:$('backupStatus').textContent,tripwire:globalThis.__p92Tripwire}));
   expect({accepted:proof.accepted,disabled:proof.disabled,tripwire:proof.tripwire},f.name+'/'+format).toEqual({accepted:accept,disabled:!accept,tripwire:0});
   if(accept){expect(proof.message).toContain('Respaldo válido');expect(await page.evaluate(()=>verified.data)).toEqual(incoming);}
   else{expect(proof.message).toContain('Operación no completada');expect(proof.message).not.toContain('P93 HISTORICO FICTICIO');}
   expect(await p85Read(page)).toEqual(p85Payload(current));
   expect(await e01Inventory(page)).toEqual(baseline);
  }
  expect(downloads).toBe(0);
  console.log('P93_AUTHENTICATED_READERS '+JSON.stringify({formats:2,acceptedExact:2,rejected:8,restoreDisabledForRejections:true,currentExact:true,inventoryExact:true,tripwire:0,downloads,realData:false}));
 }finally{page.off('download',download)}
});
for(const format of ['json','pdoc'])test('M2 P9.3.2 '+format+': restauración ficticia autorizada, búsqueda y representaciones actuales e históricas inertes',async({page})=>{
 test.setTimeout(90000);
 await page.addInitScript(()=>{globalThis.__p92Tripwire=0;globalThis.__p93Prints=0;window.print=()=>{globalThis.__p93Prints++}});
 const current=await p85Seed(page),incoming=await p93Fixture(page),[sac,admin]=incoming.rows,hist=admin.expeditions[0];
 const [source]=await p83Encode(page,[{name:'literal',data:incoming}],p85Copy);
 await p85Verify(page,source,format,incoming);
 let downloads=0;const download=()=>downloads++;page.on('download',download);page.on('dialog',p85Authorize);
 try{
  const pending=page.waitForEvent('download');await page.evaluate(()=>$('backupRestore').onclick());const copy=await pending;
  await expect(page.locator('#gateStatus')).toContainText('configuración pendiente de recuperación autenticada');
  await expect(page.locator('#form')).toBeHidden();await e01Unlock(page,p71Password);
  await p85Download(copy,page,current);expect(await p85Read(page)).toEqual(p85Payload(incoming));
  // Real search and recovery; no new issuance, printing or data edits.
  for(const [row,term,values] of [[sac,'P93-SAC-FICTICIO',[sac.act,sac.margin]],[admin,'P93-ADMIN-FICTICIO',[admin.person,admin.letterSubject,admin.letterBody]]]){
   await p64Nav(page,'home');await page.locator('#igKind').selectOption('record');await page.locator('#globalQuery').fill(term);
   await p93Scope(page,'globalResults',[row.person]);const card=page.locator('#globalResults article');await expect(card).toHaveCount(1);
   await card.getByRole('button',{name:'Ficha integral',exact:true}).click({timeout:10000});await expect(page.locator('#igDialog')).toBeVisible();
   await p93Scope(page,'igTitle',[row.person]);await p93Scope(page,'igBody',values);
   await page.locator('#igBody').getByRole('button',{name:'Recuperar registro',exact:true}).click({timeout:10000});await expect(page.locator('#person')).toHaveValue(row.person);
   if(row===sac)await page.locator('#date').fill(p64Date);
   await p92Paper(page,values);
  }
  await p64Click(page,'histNav');await page.locator('#histQuery').fill('P93-HIST-FICTICIO');
  await p93Scope(page,'histList',[hist.data.person]);
  const card=page.locator('#histList article');await expect(card).toHaveCount(1);
  await card.getByRole('button',{name:'Consultar expedición',exact:true}).click();await expect(page.locator('#histDialog')).toBeVisible();
  await p93Scope(page,'histDetail',[hist.data.person,hist.data.letterSubject]);
  await p93Scope(page,'histPaper',[hist.tree[0].children[0]]);
  const historicalRender=await p93RenderedTree(page,hist.tree[0]);
  await p64Click(page,'histClose');
  await p64Click(page,'daNav');await page.locator('#daView').selectOption('list');await page.locator('#daQuery').fill('P93-HIST-FICTICIO');
  await p93Scope(page,'daList',[hist.data.person]);await expect(page.locator('#daList article')).toHaveCount(1);
  await page.locator('#daList article').getByRole('button',{name:'Consultar documento',exact:true}).click({timeout:10000});
  await p93Scope(page,'histPaper',[hist.tree[0].children[0]]);
  expect(await p93RenderedTree(page,hist.tree[0])).toEqual(historicalRender);
  await p64Click(page,'histClose');
  expect(await p85Read(page)).toEqual(p85Payload(incoming));
  expect(await page.evaluate(()=>({tripwire:globalThis.__p92Tripwire,prints:globalThis.__p93Prints}))).toEqual({tripwire:0,prints:0});
  expect(downloads).toBe(1); // mandatory preventive copy of the disposable original only
  console.log('P93_RESTORED_VIEWS '+JSON.stringify({format,restoredExact:true,preventiveExact:true,globalSearch:2,currentPreviews:2,historicalSearch:true,historicalView:true,documentArchive:true,treeExtraFieldsIgnored:true,historicalRender,tripwire:0,prints:0,downloads,realData:false}));
 }finally{page.off('download',download);page.off('dialog',p85Authorize)}
});


// P9.4 — strict experimental HTTP policy, isolated from V2 and real data.
const {POLICY:p94Policy,createP94Lab}=require('./politica-csp-p94.cjs');
async function p94Inspect(page){
 await page.addInitScript(()=>{
  globalThis.p94Violations=[];
  document.addEventListener('securitypolicyviolation',e=>p94Violations.push({directive:e.effectiveDirective,disposition:e.disposition}));
 });
}
async function p94Directives(page,directives){
 for(const directive of directives)await expect.poll(()=>page.evaluate(()=>p94Violations.filter(v=>v.disposition==='enforce').map(v=>v.directive))).toContain(directive);
}
test('M2 P9.4.1 CSP cabecera: script y CSS local frente a orígenes ajenos, inline y evaluación dinámica',async({page})=>{
 const lab=await createP94Lab();
 try{
  await p94Inspect(page);const response=await page.goto(lab.main+'/fixture');
  expect(response.headers()['content-security-policy']).toBe(p94Policy);
  await expect.poll(()=>page.evaluate(()=>!!globalThis.p94Local)).toBe(true);
  await page.locator('#ok').click();await page.locator('#bad').click();
  await p94Directives(page,['script-src-elem','script-src-attr','script-src','style-src-elem','style-src-attr','base-uri']);
  const result=await page.evaluate(()=>{
   const color=id=>getComputedStyle(document.querySelector('#'+id)).color;
   return {local:!!globalThis.p94Local,callback:!!globalThis.p94Click,foreign:!!globalThis.p94Foreign,inline:!!globalThis.p94Inline,handler:!!globalThis.p94Handler,eval:globalThis.p94Eval,externalStyle:color('externalStyle'),inlineBlock:color('inlineBlock'),inlineAttr:color('inlineAttr'),property:color('property'),cssText:color('cssText'),base:document.baseURI===location.href};
  });
  expect(result).toMatchObject({local:true,callback:true,foreign:false,inline:false,handler:false,eval:'EvalError',externalStyle:'rgb(2, 34, 56)',inlineBlock:'rgb(0, 0, 0)',inlineAttr:'rgb(0, 0, 0)',property:'rgb(10, 20, 30)',base:true});
  expect(lab.requests.some(x=>x.label==='peer'&&x.path==='/foreign.js')).toBe(false);
  // Control without policy: the second origin exists, the script/inline and CSS probes work.
  await page.goto(lab.main+'/control');await expect.poll(()=>page.evaluate(()=>!!globalThis.p94Foreign)).toBe(true);
  await page.locator('#bad').click();
  expect(await page.evaluate(()=>({inline:!!globalThis.p94Inline,handler:!!globalThis.p94Handler,eval:globalThis.p94Eval,inlineBlock:getComputedStyle(document.querySelector('#inlineBlock')).color,inlineAttr:getComputedStyle(document.querySelector('#inlineAttr')).color}))).toEqual({inline:true,handler:true,eval:17,inlineBlock:'rgb(3, 45, 67)',inlineAttr:'rgb(4, 56, 78)'});
  expect(lab.requests.some(x=>x.label==='peer'&&x.path==='/foreign.js')).toBe(true);
  console.log('P94_SCRIPT_STYLE '+JSON.stringify({...result,headerExact:true,positiveControl:true,realData:false}));
 }finally{await lab.close()}
});
test('M2 P9.4.2 CSP cabecera: conexiones, objetos, marcos internos, formularios y destinos',async({page,context})=>{
 test.setTimeout(60000);
 const lab=await createP94Lab();
 try{
  await p94Inspect(page);await page.goto(lab.main+'/fixture');
  await expect.poll(()=>page.evaluate(()=>!!globalThis.p94Connect)).toBe(true);
  const fetches=await page.evaluate(()=>p94Connect());expect(fetches).toEqual({local:'fixture-main',peer:'TypeError'});
  await page.evaluate(()=>p94Embed());
  await p94Directives(page,['connect-src','frame-src','object-src']);
  expect(lab.requests.filter(x=>['/nested','/object','/submit'].includes(x.path))).toEqual([]);
  expect(lab.requests.filter(x=>x.label==='peer'&&x.path==='/ping')).toEqual([]);
  expect(page.url()).toBe(lab.main+'/fixture');
  // A blocked native submission can replace a document with a browser error page.
  // Use an independent page per destination; require a specific CSP signal and zero server requests.
  const formProofs=[];
  for(const [label,id] of [['main','localForm'],['peer','peerForm']]){
   const formPage=await context.newPage(),signals=[];const con=m=>{if(m.text().includes('form-action'))signals.push('console')};
   formPage.on('console',con);
   try{
    await p94Inspect(formPage);await formPage.goto(lab.main+'/fixture');
    await expect(formPage.locator('#'+id)).toBeVisible();
    expect(await formPage.locator('#'+id).evaluate(n=>n.form.action)).toBe(lab[label]+'/submit');
    // lab.main/peer match the real form destination. This is a real native submit, no mocked control.
    await formPage.locator('#'+id).click({timeout:5000,noWaitAfter:true});
    await expect.poll(async()=>{
     if(signals.length)return true;
     return formPage.evaluate(()=>p94Violations.some(v=>v.directive==='form-action'&&v.disposition==='enforce')).catch(()=>false);
    },{timeout:10000}).toBe(true);
    expect(lab.requests.filter(x=>x.path==='/submit')).toEqual([]);
    formProofs.push(label);
   }finally{formPage.off('console',con);await formPage.close()}
  }
  // Unprotected controls: prove both destinations and the cross-origin fetch actually work.
  await page.goto(lab.main+'/control');expect(await page.evaluate(()=>p94Connect())).toEqual({local:'fixture-main',peer:'fixture-peer'});
  for(const [label,id] of [['main','localForm'],['peer','peerForm']]){
   await page.goto(lab.main+'/control');
   await Promise.all([page.waitForURL(lab[label]+'/submit',{timeout:10000}),page.locator('#'+id).click({timeout:5000,noWaitAfter:true})]);
   expect(lab.requests).toContainEqual({label,method:'POST',path:'/submit'});
  }
  console.log('P94_DESTINATIONS '+JSON.stringify({localFetch:true,peerFetchBlocked:true,frameObjectRequests:0,formRequestsUnderPolicy:0,formProofs,positiveControls:2,realData:false}));
 }finally{await lab.close()}
});
test('M2 P9.4.3 CSP cabecera: frame-ancestors impide inclusión externa y permite acceso directo',async({page})=>{
 const lab=await createP94Lab(),logs=[];const consoleListener=m=>logs.push(m.text());
 page.on('console',consoleListener);
 try{
  await page.goto(lab.main+'/child-protected');await expect(page.locator('#child')).toHaveText('P94 child ready');
  await page.goto(lab.peer+'/parent-control');
  await expect.poll(()=>page.evaluate(()=>p94Messages)).toEqual(['p94-fictitious-child']);
  await page.goto(lab.peer+'/parent-protected');
  await expect.poll(()=>logs.some(m=>m.includes('frame-ancestors'))||page.frames().some(f=>f.url().startsWith('chrome-error://'))).toBe(true);
  expect(await page.evaluate(()=>p94Messages)).toEqual([]);
  // Unlike frame-src, frame-ancestors is checked on the child's response: a request can reach the server.
  expect(lab.requests).toContainEqual({label:'main',method:'GET',path:'/child-protected'});
  console.log('P94_FRAME_ANCESTORS '+JSON.stringify({directAccess:true,controlEmbedded:true,crossOriginEmbedBlocked:true,requestCanReachServer:true,realData:false}));
 }finally{page.off('console',consoleListener);await lab.close()}
});


// P9.5 — header over exact reviewed R02.2c4b1 response bytes in a fresh synthetic browser context.
const {createP95Lab,PAGE_STYLES:p95PageStyles}=require('../remediacion/compatibilidad-csp-r022c4b1.cjs');
const {canonicalPageSize}=require('../remediacion/page-size-r01.cjs');
async function p95Start(page,lab){
 await p94Inspect(page);const response=await page.goto(lab.origin+'/');
 expect(response.headers()['content-security-policy']).toBe(lab.policy);
 await expect.poll(()=>page.evaluate(()=>typeof storageGet==='function'&&typeof issueNode==='function')).toBe(true);
 expect(await page.evaluate(()=>!!document.querySelector('style').sheet)).toBe(true);
 await e01Unlock(page,p71Password,true);
 const data=await p83Fixture(page,[p72Fixtures()[0],p75History().latest[0]],'vigente');
 await page.evaluate(async d=>{localStorage.setItem(configId,JSON.stringify(d.config));reloadInstitution();await persistRows(d.rows);for(const x of d.photos)await photoWrite(x.recordId,x,null);await miniRead(d.photos[0].recordId)},data);
 expect(await p85Read(page)).toEqual(p85Payload(data));return data;
}
async function p95Raster(locator,src){
 await expect(locator).toHaveAttribute('src',src);
 await expect.poll(()=>locator.evaluate(el=>[el.complete,el.naturalWidth,el.naturalHeight])).toEqual([true,12,9]);
}
test('M2 P9.5.1 R02.1 CSP hashes candidato exacto: logo/foto, reapertura offline con cabecera en caché y dos descargas cifradas',async({page,context})=>{
 test.setTimeout(90000);const lab=await createP95Lab('static-hashes');
 const auth=d=>d.type()==='prompt'?d.accept(p71Password):d.accept();page.on('dialog',auth);
 try{
  const data=await p95Start(page,lab),row=data.rows[0],photo=data.photos[0].items[0];
  await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller),{timeout:15000}).toBe(true);
  await expect.poll(()=>page.evaluate(async()=>{const c=await caches.open('parrodoc-rc1-m2-v2');return (await c.keys()).map(x=>new URL(x.url).pathname).sort()}),{timeout:10000}).toEqual(['/','/icon.svg','/index.html','/manifest.webmanifest']);
  expect(await page.evaluate(async()=>{const c=await caches.open('parrodoc-rc1-m2-v2'),r=await c.match(location.origin+'/index.html');return r.headers.get('content-security-policy')})).toBe(lab.policy);
  for(const name of ['/','/index.html','/manifest.webmanifest','/icon.svg','/sw.js'])expect(lab.requests).toContain(name);
  await context.setOffline(true);expect(await page.evaluate(()=>navigator.onLine)).toBe(false);
  const cached=await page.reload();expect(cached.fromServiceWorker()).toBe(true);expect(cached.headers()['content-security-policy']).toBe(lab.policy);
  await e01Unlock(page,p71Password);expect(await p85Read(page)).toEqual(p85Payload(data));
  await p64Nav(page,'archive');
  await page.locator('#archiveList').getByRole('button',{name:'Recuperar partida',exact:true}).click({timeout:10000});
  await expect(page.locator('#person')).toHaveValue(row.person);
  await expect(page.locator('#photoList img')).toHaveCount(1);await p95Raster(page.locator('#photoList img'),photo.data);
  await page.locator('#photoList img').click();await expect(page.locator('#photoViewer')).toBeVisible();
  await p95Raster(page.locator('#photoImage'),photo.data);await p64Click(page,'photoClose');
  await page.locator('#date').fill(p64Date);await p64Click(page,'preview');
  await expect(page.locator('#paper')).toBeVisible();await expect(page.locator('#paper')).toContainText(row.person);
  await expect(page.locator('#paper img')).toHaveCount(1);await p95Raster(page.locator('#paper img'),data.config.logo);
  await p64Nav(page,'settings');
  const backup='P95 respaldo exclusivamente ficticio';
  for(const [format,id,prefix] of [['json','backupCreate','ParroDoc-respaldo-'],['pdoc','blockBackup','ParroDoc-bloques-']]){
   await page.locator('#backupPass').fill(backup);await page.locator('#backupRepeat').fill(backup);
   const pending=page.waitForEvent('download',{timeout:15000});await p64Click(page,id);const download=await pending;
   expect(await download.failure()).toBeNull();expect(download.suggestedFilename().startsWith(prefix)).toBe(true);expect(download.suggestedFilename().endsWith('.'+format)).toBe(true);
   const raw=require('node:fs').readFileSync(await download.path(),'utf8');
   await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
   const decoded=await page.evaluate(async({raw,format,backup})=>{
    const d=format==='json'?await readBackup(raw,backup):await blockRead(new Blob([raw]),backup);
    return {rows:d.rows,photos:d.photos||[],config:d.config};
   },{raw,format,backup});
   expect(decoded).toEqual(p85Payload(data));
  }
  expect(await p85Read(page)).toEqual(p85Payload(data));
  // Strict style-attr still blocks static attributes; do not equate functional success with visual equivalence.
  await p94Directives(page,['style-src-attr']);
  const violations=await page.evaluate(()=>p94Violations.filter(v=>v.disposition==='enforce').map(v=>v.directive));
  expect(violations).not.toContain('script-src-elem');expect(violations).not.toContain('img-src');expect(violations).not.toContain('connect-src');expect(violations).not.toContain('worker-src');
  console.log('P95_OFFLINE_RASTERS_BACKUPS '+JSON.stringify({reviewedR022bResources:4,cachedHeaderExact:true,offlineReload:true,reopenedExact:true,logoDecoded:true,photoDecoded:true,jsonDownloadExact:true,pdocDownloadExact:true,unchangedPayload:true,styleAttrBlocked:true,violations:[...new Set(violations)],realData:false}));
 }finally{page.off('dialog',auth);await context.setOffline(false);await lab.close()}
});
for(const mode of ['static-hashes','page-hashes'])test('M2 P9.5.2 '+mode+': índice e informe de R02.1, regla @page bloqueada o autorizada por huella exacta',async({page})=>{
 test.setTimeout(60000);const lab=await createP95Lab(mode),auth=d=>d.type()==='prompt'?d.accept(p71Password):d.accept();page.on('dialog',auth);
 try{
  // Stub physical printing only; the original authorized data and CSSOM path still runs.
  await page.addInitScript(()=>{globalThis.p95Prints=[];window.print=()=>{
   const node=document.getElementById('daPageStyle'),area=document.getElementById('daPrintArea'),sheet=node?.sheet;
   const rules=sheet?[...sheet.cssRules].map(r=>({text:r.cssText,size:r.style?.getPropertyValue('size')||''})):[];
   globalThis.p95Prints.push({style:node?.textContent||'',rules,area:area.textContent,visible:!area.hidden,printing:document.body.classList.contains('daPrinting')});
  }});
  const data=await p95Start(page,lab);
  await p64Click(page,'daNav');await expect(page.locator('#daPanel')).toBeVisible();
  await expect(page.locator('#daList')).toContainText(data.rows[1].expeditions[0].data.person);
  for(const [i,id,title,orientation] of [[0,'daIndex','Índice de documentos expedidos','landscape'],[1,'daReport','Informe de actividad documental','portrait']]){
   await p64Click(page,id);await expect(page.locator('#daDialog')).toBeVisible();
   await expect(page.locator('#daPreview')).toContainText(title);await expect(page.locator('#daPreview table').first()).toBeVisible();
   await p64Click(page,'daPrint');await expect.poll(()=>page.evaluate(()=>p95Prints.length)).toBe(i+1);
   await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
   const proof=await page.evaluate(i=>p95Prints[i],i);
   expect(proof).toMatchObject({style:p95PageStyles[i],visible:true,printing:true});expect(proof.area).toContain(title);
   if(mode==='static-hashes')expect(proof.rules).toEqual([]);
   else{expect(proof.rules).toHaveLength(1);expect(canonicalPageSize(proof.rules[0].size)).toEqual(['letter',orientation].sort());}
   await expect(page.locator('#daPageStyle')).toHaveCount(0);await expect(page.locator('#daPrintArea')).toBeHidden();expect(await page.locator('#daPrintArea').textContent()).toBe('');
  }
  if(mode==='static-hashes')await p94Directives(page,['style-src-elem']);
  const proofs=await page.evaluate(()=>p95Prints.map(x=>({pageRule:x.rules.length===1,size:x.rules[0]?.size||null})));
  expect(await p85Read(page)).toEqual(p85Payload(data));
  console.log('P95_PRINT_STYLES '+JSON.stringify({mode,index:proofs[0],report:proofs[1],authorizedPreviews:2,printStubCalls:2,physicalPrint:false,actualPDF:false,cleanup:true,unchangedPayload:true,realData:false}));
 }finally{page.off('dialog',auth);await lab.close()}
});

// P10.4 R02.1 — differential SW characterization of reviewed R02.2c4b1 candidate, no real data.
const {createP104Lab}=require('../remediacion/diagnostico-sw-r022c4b1.cjs');
async function p104Ready(page,lab){
 await page.evaluate(()=>navigator.serviceWorker.ready);
 await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller),{timeout:15000}).toBe(true);
 expect(await page.evaluate(async()=>({scope:(await navigator.serviceWorker.ready).scope,script:navigator.serviceWorker.controller.scriptURL}))).toEqual({scope:lab.base,script:lab.base+'sw.js'});
}
async function p104Cache(page,lab){
 return page.evaluate(async name=>{
  const cache=await caches.open(name),items=[];
  for(const req of await cache.keys()){
   const response=await cache.match(req),hash=new Uint8Array(await crypto.subtle.digest('SHA-256',await response.arrayBuffer()));
   items.push({path:new URL(req.url).pathname,status:response.status,sha256:[...hash].map(b=>b.toString(16).padStart(2,'0')).join('')});
  }
  return items.sort((a,b)=>a.path.localeCompare(b.path));
 },lab.cache);
}
async function p104Revision(page){
 return page.evaluate(()=>document.querySelector('meta[name="p104-lab-revision"]')?.content||'A');
}
async function p104Snapshot(page){
 const {dbs,stores,entries,local}=await e01Inventory(page);
 return require('node:crypto').createHash('sha256').update(JSON.stringify({dbs,stores,entries,local})).digest('hex');
}
async function p104Update(page,target){
 // The listener is installed before update() to observe the new install even if fast.
 return page.evaluate(async target=>{
  const reg=await navigator.serviceWorker.ready;
  return new Promise((resolve,reject)=>{
   let finished=false,worker;
   const done=(err,state)=>{if(finished)return;finished=true;clearTimeout(timer);reg.removeEventListener('updatefound',watch);if(worker)worker.removeEventListener('statechange',check);if(err)reject(err);else resolve(state)};
   const check=()=>{if(worker?.state===target)done(null,worker.state);else if(target==='activated'&&worker?.state==='redundant')done(Error('P104 update unexpectedly redundant'))};
   const watch=()=>{if(reg.installing){worker=reg.installing;worker.addEventListener('statechange',check);check()}};
   const timer=setTimeout(()=>done(Error('P104 update lifecycle timeout')),20000);
   reg.addEventListener('updatefound',watch);watch();reg.update().catch(()=>done(Error('P104 registration update failed')));
  });
 },target);
}

test('M2 P10.4.1 R02.1 SW exacto: ámbito de subdirectorio, inventario de bytes y rutas no precacheadas',async({page,context})=>{
 test.setTimeout(60000);
 const lab=await createP104Lab();
 let peer;
 try{
  await page.goto(lab.base);await p104Ready(page,lab);
  expect(await p104Cache(page,lab)).toEqual(lab.inventory('A'));
  expect(await page.evaluate(()=>caches.keys())).toEqual([lab.cache]);
  const probes=await page.evaluate(async base=>{
   const results=[];
   for(const [url,method] of [[base+'probe','GET'],[base+'probe','POST'],[new URL('/outside/probe',base).href,'GET'],[base+'missing.txt','GET']]){
    const response=await fetch(url,{method});
    results.push([response.status,await response.text()]);
   }
   return results;
  },lab.base);
  expect(probes).toEqual([[200,'P104 probe GET'],[200,'P104 probe POST'],[200,'P104 outside probe'],[404,'not found']]);
  expect(lab.requests.some(x=>x.method==='POST'&&x.path==='/p104/probe')).toBe(true);
  // Non-navigation misses are not written into the cache; navigation 404 is masked by the existing shell fallback.
  expect(await p104Cache(page,lab)).toEqual(lab.inventory('A'));
  const missing=await page.goto(lab.base+'missing');expect(missing.fromServiceWorker()).toBe(true);expect(missing.status()).toBe(200);
  await expect(page.locator('#gate')).toBeVisible();await p104Ready(page,lab);
  expect(lab.requests.some(x=>x.method==='GET'&&x.path==='/p104/missing')).toBe(true);
  expect(await p104Cache(page,lab)).toEqual(lab.inventory('A'));
  peer=await context.newPage();const outside=await peer.goto(lab.origin+'/outside/page');
  expect(outside.fromServiceWorker()).toBe(false);
  expect(await peer.evaluate(()=>navigator.serviceWorker.controller===null)).toBe(true);
  // Scope bounds control, not same-origin storage: the outside page can enumerate the cache namespace.
  expect(await peer.evaluate(()=>caches.keys())).toContain(lab.cache);
  console.log('P104_SCOPE '+JSON.stringify({reviewedR022bResources:4,sha256Exact:true,scope:'/p104/',nonAssetGetPostNetworkOnly:true,nonNavigation404:true,navigation404ShellFallback:true,outsideUncontrolled:true,sameOriginCacheVisible:true,noDynamicCache:true,realData:false}));
 }finally{if(peer)await peer.close();await lab.close()}
});

test('M2 P10.4.2 R02.1 SW actualización: recursos sin cambio de worker, instalación fallida, cachés y pestañas mixtas',async({page,context})=>{
 test.setTimeout(90000);
 const lab=await createP104Lab(),password='P104 contraseña exclusivamente ficticia 123';
 let second;
 try{
  await page.goto(lab.base);await p104Ready(page,lab);await e01Unlock(page,password,true);
  const fixture=await page.evaluate(async()=>{
   const marker='P104 PARTIDA FICTICIA CONSERVACION',id='p104-ficticio';
   const canvas=document.createElement('canvas');canvas.width=3;canvas.height=2;const ctx=canvas.getContext('2d');ctx.fillStyle='#527a48';ctx.fillRect(0,0,3,2);const image=canvas.toDataURL('image/png');
   const row={id,sacrament:'baptism',...Object.fromEntries(recordKeys.map(k=>[k,marker]))};
   await persistRows([row]);await photoWrite(id,{items:[{id:'p104-foto-ficticia',kind:photoKinds[0],data:image}],removed:[]},null);await miniRead(id);
   return {marker,id,image};
  });
  const initial=await p104Snapshot(page);
  expect(await p104Revision(page)).toBe('A');expect(await p104Cache(page,lab)).toEqual(lab.inventory('A'));
  await page.evaluate(()=>{globalThis.p104OldController=navigator.serviceWorker.controller});
  // Seed cache names only in this disposable origin, including a same-prefix cache representing a different scope.
  const cacheNames=['parrodoc-p104-obsolete','parrodoc-p104-other-scope','p104-unrelated'];
  await page.evaluate(async names=>{for(const name of names)await (await caches.open(name)).put(location.origin+'/p104-sentinel',new Response('P104 synthetic sentinel'))},cacheNames);
  const withSentinels=[lab.cache,...cacheNames].sort();
  expect(await page.evaluate(async()=>(await caches.keys()).sort())).toEqual(withSentinels);
  lab.setStage('assets');second=await context.newPage();
  await second.goto(lab.base);await p104Ready(second,lab);expect(await p104Revision(second)).toBe('B');
  // A document can be B online while the unchanged worker/cache still returns A.
  expect(await p104Cache(second,lab)).toEqual(lab.inventory('A'));
  expect(await page.evaluate(()=>navigator.serviceWorker.controller===p104OldController)).toBe(true);
  // Browser-level offline is not sufficient proof of failed SW transport (CI 442).
  // Cut all HTTP responses in the private origin as well and verify from Node.
  lab.setDisconnected(true);
  expect(await lab.proveDisconnected()).toBe(true);
  await context.setOffline(true);expect(await second.evaluate(()=>navigator.onLine)).toBe(false);
  const offlineA=await second.reload();
  expect(offlineA.fromServiceWorker()).toBe(true);expect(await p104Revision(second)).toBe('A');
  expect(await p104Cache(second,lab)).toEqual(lab.inventory('A'));
  lab.setDisconnected(false);await context.setOffline(false);
  expect(await p104Snapshot(page)).toBe(initial);
  lab.setStage('bad');expect(await p104Update(page,'redundant')).toBe('redundant');
  expect(lab.requests.some(x=>x.stage==='bad'&&x.path==='/p104/icon.svg')).toBe(true);
  expect(await page.evaluate(()=>navigator.serviceWorker.controller===p104OldController)).toBe(true);
  expect(await p104Cache(page,lab)).toEqual(lab.inventory('A'));
  expect(await page.evaluate(async()=>(await caches.keys()).sort())).toEqual(withSentinels);
  expect(await p104Snapshot(page)).toBe(initial);
  lab.setStage('B');expect(await p104Update(page,'activated')).toBe('activated');
  await expect.poll(()=>page.evaluate(()=>navigator.serviceWorker.controller!==p104OldController),{timeout:15000}).toBe(true);
  expect(await p104Revision(page)).toBe('A'); // old document still loaded with new controlling worker.
  expect(await p104Cache(page,lab)).toEqual(lab.inventory('B'));
  expect(await page.evaluate(async()=>(await caches.keys()).sort())).toEqual([lab.cache,'p104-unrelated'].sort());
  expect(await page.evaluate(async()=>await (await (await caches.open('p104-unrelated')).match(location.origin+'/p104-sentinel')).text())).toBe('P104 synthetic sentinel');
  expect(await p104Snapshot(page)).toBe(initial);
  // Reload of second tab while offline uses B from the refreshed, same-name cache. No real data used.
  lab.setDisconnected(true);
  expect(await lab.proveDisconnected()).toBe(true);
  await context.setOffline(true);expect(await second.evaluate(()=>navigator.onLine)).toBe(false);
  const offlineB=await second.reload();expect(offlineB.fromServiceWorker()).toBe(true);
  await p104Ready(second,lab);expect(await p104Revision(second)).toBe('B');
  await e01Unlock(second,password);
  const intact=await second.evaluate(async f=>({row:vaultRows.some(r=>r.id===f.id&&r.person===f.marker),photo:(await photoRead(f.id)).items.some(x=>x.data===f.image)}),fixture);
  expect(intact).toEqual({row:true,photo:true});expect(await p104Snapshot(second)).toBe(initial);
  console.log('P104_UPDATE '+JSON.stringify({assetsOnlyOnlineBOfflineA:true,serverTransportCutVerified:true,failedInstallOldCacheExact:true,failedInstallOldController:true,successfulRefreshSameCache:true,oldDocumentNewController:true,obsoleteRemoved:true,samePrefixOtherScopeRemoved:true,unrelatedPreserved:true,offlineNewB:true,encryptedStorageExact:true,rowAndPhotoExact:true,realData:false}));
 }finally{lab.setDisconnected(false);await context.setOffline(false);if(second)await second.close();await lab.close()}
});


// P10.5 — hard transport cut plus egress observation. Reuse P104's tested
// origin and transport control; no duplicate backups, issuances or update simulations.
test('M2 P10.5 R02.1: bloqueo y reapertura con transporte interrumpido, escritura local y reconexión sin sincronización',async({page,context})=>{
 test.setTimeout(90000);
 const lab=await createP104Lab(),pass='P105 acceso exclusivamente ficticio 123',marker='P105 PERSONA FICTICIA SIN SINCRONIZACION',draft='P105 BORRADOR FICTICIO NO ARCHIVADO';
 const institution={parish:'P105 parroquia ficticia',place:'P105 lugar ficticio',priest:'P105 ministro ficticio',diocese:'P105 diócesis ficticia',locality:'P105 localidad ficticia',contact:'P105 contacto ficticio'};
 const literalAct='P105 transcripción de ensayo';
 const paths=new Set(['/p104/','/p104/index.html','/p104/manifest.webmanifest','/p104/icon.svg','/p104/sw.js','/favicon.ico','/p104/favicon.ico']);
 let phase='startup',httpObserved=0,workerObserved=0,probeObserved=0,pageProbeObserved=0,workerProbeObserved=0,pageProbeRouted=0,workerProbeRouted=0,blocked=0,unexpected=0,webSockets=0;
 const previousWorkerNetwork=process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS;
 const isHttp=req=>/^https?:/i.test(req.url());
 const permitted=req=>{
  const u=new URL(req.url());
  return u.origin===lab.origin&&req.method()==='GET'&&!req.postData()&&!u.search&&(paths.has(u.pathname)||(phase==='control'&&u.pathname==='/p104/probe'));
 };
 const observe=req=>{
  if(!isHttp(req))return;
  httpObserved++;if(req.serviceWorker())workerObserved++;
  if(permitted(req)){if(new URL(req.url()).pathname==='/p104/probe'){probeObserved++;if(req.serviceWorker())workerProbeObserved++;else pageProbeObserved++}}
  else unexpected++;
 };
 const guard=async route=>{
  const req=route.request();
  if(isHttp(req)){
   if(!permitted(req)){blocked++;return route.abort('blockedbyclient')}
   if(new URL(req.url()).pathname==='/p104/probe'){if(req.serviceWorker())workerProbeRouted++;else pageProbeRouted++}
  }
  return route.continue();
 };
 const checkProbes=async()=>{
  phase='control';
  const counts=()=>[pageProbeObserved,workerProbeObserved,pageProbeRouted,workerProbeRouted];
  const before=counts(),serverStart=lab.requests.length;
  const probe=lab.base+'probe';
  // Distinguish page-originated traffic from a real worker-originated request.
  expect(await page.evaluate(async url=>await (await fetch(url,{cache:'no-store',credentials:'omit'})).text(),probe)).toBe('P104 probe GET');
  expect(counts().map((n,i)=>n-before[i])).toEqual([1,0,1,0]);
  const worker=context.serviceWorkers().find(w=>w.url()===lab.base+'sw.js');
  expect(worker,'active reviewed R02.2c4b1 Service Worker for positive control').toBeTruthy();
  expect(await worker.evaluate(async url=>await (await fetch(url,{cache:'no-store',credentials:'omit'})).text(),probe)).toBe('P104 probe GET');
  expect(counts().map((n,i)=>n-before[i])).toEqual([1,1,1,1]);
  expect(lab.requests.slice(serverStart).filter(r=>r.path==='/p104/probe')).toEqual([
   {stage:'A',method:'GET',path:'/p104/probe',disconnected:false},
   {stage:'A',method:'GET',path:'/p104/probe',disconnected:false}
  ]);
 };
 const dialog=d=>d.type()==='prompt'?d.accept(pass):d.accept();
 const locked=async()=>{
  await expect(page.locator('#gate')).toBeVisible();
  await expect(page.locator('#form')).toBeHidden();
  await expect(page.locator('#person')).toHaveValue('');
  expect(await page.evaluate(()=>vaultKey===null&&vaultRaw===null&&vaultRows.length===0&&Array.from(document.querySelectorAll('input[type=password]')).every(x=>x.value===''))).toBe(true);
 };
 try{
  // Playwright 1.56.1 constructs CRServiceWorker's network manager only with this opt-in.
  // Set it before this context creates its worker; restore it after this test.
  process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS='1';
  context.on('request',observe);await context.route('**/*',guard);
  await context.routeWebSocket('**/*',ws=>{webSockets++;ws.close()});
  page.on('dialog',dialog);
  // Positive controls for both origins, before any fictitious archive exists.
  await page.goto(lab.base);await p104Ready(page,lab);
  await checkProbes();
  expect(probeObserved).toBe(2);expect(workerObserved).toBeGreaterThan(0);
  phase='online';await e01Unlock(page,pass,true);
  await p64Nav(page,'settings');
  for(const [k,v] of Object.entries(institution))await page.locator('#'+k).fill(v);
  await p64Click(page,'saveInstitution');await expect.poll(()=>page.evaluate(()=>backupConfig())).toMatchObject(institution);
  await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
  // Ensure browser requests cannot obtain the HTML from the network during this phase.
  phase='offline';lab.setDisconnected(true);expect(await lab.proveDisconnected()).toBe(true);
  await context.setOffline(true);expect(await page.evaluate(()=>navigator.onLine)).toBe(false);
  const cached=await page.reload();expect(cached.fromServiceWorker()).toBe(true);await p104Ready(page,lab);
  await e01Unlock(page,pass);
  // A single real UI write and photo exercises the local data flow under monitoring.
  await p64Nav(page,'sac');await p64Click(page,'archiveNew');
  for(const [k,v] of Object.entries({person:marker,volume:'VII',folio:'023',record:'0042',act:literalAct,date:'2026-01-01'}))await page.locator('#'+k).fill(v);
  await p64Click(page,'archiveSave');await expect.poll(()=>page.evaluate(()=>vaultRows.length)).toBe(1);
  await expect(page.locator('#photoAdd')).toBeEnabled();
  await page.locator('#photoFiles').setInputFiles({name:'p105-foto-ficticia.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64')});
  await p64Click(page,'photoAdd');await expect(page.locator('#photoList img')).toHaveCount(1);
  await expect.poll(()=>page.evaluate(()=>busy)).toBe(false);
  await page.evaluate(async()=>{await miniRead(vaultRows[0].id)});
  const original=await page.evaluate(async()=>({rows:await unseal(await storageGet(),vaultKey),photos:await photoExport(),config:backupConfig()}));
  expect(original.rows).toHaveLength(1);expect(original.rows[0]).toMatchObject({sacrament:'baptism',person:marker,act:literalAct,volume:'VII',folio:'023',record:'0042'});
  expect(original.photos).toHaveLength(1);expect(original.config).toMatchObject(institution);
  const before=await p104Snapshot(page);
  // Manual lock and wrong/right credential, all under the verified transport cut.
  await page.locator('#lockNow').click();await locked();expect(await p104Snapshot(page)).toBe(before);
  await page.locator('#secret').fill(pass+' incorrecta');await page.locator('#unlock').click();
  // Fresh V2 is canonical IndexedDB: the generic crypto diagnostic is the expected rejection.
  await expect(page.locator('#gateStatus')).toHaveText('No se pudo completar la operación criptográfica');
  await expect.poll(()=>page.evaluate(()=>({failures,busy}))).toEqual({failures:1,busy:false});
  await locked();expect(await p104Snapshot(page)).toBe(before);await e01Unlock(page,pass);
  // Trigger the actual inactivity guard at its configured boundary, not a physical stopwatch measurement.
  await p64Nav(page,'sac');await p64Click(page,'archiveNew');await page.locator('#person').fill(draft);
  await page.evaluate(()=>{lastActivity=Date.now()-m2IdleLimit;idleCheck()});
  await locked();await expect(page.locator('#gateStatus')).toContainText('cambios sin guardar');
  expect(await p104Snapshot(page)).toBe(before);await e01Unlock(page,pass);
  expect(await page.evaluate(async()=>({rows:await unseal(await storageGet(),vaultKey),photos:await photoExport(),config:backupConfig()}))).toEqual(original);
  // Reconnections may make the app run its online listener; observe all requests before/during/after.
  phase='reconnected';lab.setDisconnected(false);await context.setOffline(false);
  await expect.poll(()=>page.evaluate(()=>navigator.onLine)).toBe(true);
  await p64Nav(page,'archive');await page.locator('#archiveQuery').fill(marker);
  await expect(page.locator('#archiveList')).toContainText(marker);
  await page.locator('#archiveList').getByRole('button',{name:'Recuperar partida',exact:true}).click();
  await expect(page.locator('#person')).toHaveValue(marker);await expect(page.locator('#photoList img')).toHaveCount(1);
  // The baptism template reproduces the literal act, not the separate search/index name.
  await expect(page.locator('#act')).toHaveValue(literalAct);
  await page.locator('#date').fill('2026-01-01');await p64Click(page,'preview');
  const paper=page.locator('#paper');
  await expect(paper).toBeVisible();
  await expect(paper).toContainText('Constancia de Bautismo.');
  await expect(paper).toContainText('tomo VII, folio 023');
  await expect(paper).toContainText('«'+literalAct+'»');
  await expect(paper).toContainText(institution.parish);
  await expect(paper).toContainText(institution.priest);
  await expect(paper).not.toContainText(marker);
  expect(await page.evaluate(async()=>({rows:await unseal(await storageGet(),vaultKey),photos:await photoExport(),config:backupConfig()}))).toEqual(original);
  expect(await p104Snapshot(page)).toBe(before);
  expect(await p104Cache(page,lab)).toEqual(lab.inventory('A'));
  // Prove observation remains operative after reconnection. This is an explicit synthetic probe, not app sync.
  await checkProbes();
  expect(probeObserved).toBe(4);phase='done';
  // The loopback server independently reports only route/method metadata, no bodies or identifiers.
  expect(lab.requests.every(r=>r.method==='GET'&&(paths.has(r.path)||r.path==='/p104/probe'))).toBe(true);
  expect({unexpected,blocked,webSockets}).toEqual({unexpected:0,blocked:0,webSockets:0});
  console.log('P105_OFFLINE_ISOLATION '+JSON.stringify({transportCutVerified:true,cachedReload:true,wrongCredentialDenied:true,manualLock:true,idleBoundaryLock:true,draftDiscarded:true,offlineWritePhoto:true,reconnected:true,previewPreserved:true,encryptedStateExact:true,cacheBytesExact:true,httpObserved,workerObserved,probeObserved,pageProbeObserved,workerProbeObserved,pageProbeRouted,workerProbeRouted,unexpected,blocked,webSockets,realData:false}));
 }finally{
  try{
   page.off('dialog',dialog);lab.setDisconnected(false);await context.setOffline(false);
   context.off('request',observe);await context.unroute('**/*',guard);
  }finally{
   if(previousWorkerNetwork===undefined)delete process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS;
   else process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS=previousWorkerNetwork;
   await lab.close();
  }
 }
});


/* P11.2 — two differential controls. No real records, spreadsheet formula execution,
   printer/OS spool, workflow/dependency or production changes. */
function p112CSVFixtures(){
 const base=p72Fixtures().find(r=>r.sacrament==='letter'&&r.letterType==='Carta oficial');
 const people=['=1+2','\u200b+2','＠1','\tP112 TEXTO','P112 NOMBRE "LITERAL",;\nsegunda línea'];
 const institution={parish:'P112 PARROQUIA FICTICIA',place:'P112 LUGAR FICTICIO',priest:'-2',diocese:'',locality:'',contact:'',logo:'',letterhead:true};
 const subject='=2,"LITERAL";\r\nsegunda línea';
 return {people,subject,rows:people.map((person,i)=>{
  const row={...structuredClone(base),id:'p112-registro-ficticio-'+i,person,spouse:'',letterInstitution:'+1',letterSubject:subject};
  const expedition={id:'p112-expedicion-ficticia-'+i,recordId:row.id,model:'letter:Carta oficial',version:1,date:row.issueDate,at:'2026-01-02T12:00:00.000Z',status:'issued',data:structuredClone(row),institution:structuredClone(institution),format:'letter-v1',tree:['P112 COPIA FICTICIA '+i]};
  return {...row,expeditions:[expedition]};
 })};
}
function p112ReadCSV(bytes){
 // Python 3 is already required by the CI static server; use the independent standard parser.
 return JSON.parse(require('node:child_process').execFileSync('python3',['-c',
  'import csv,io,json,sys; f=io.TextIOWrapper(sys.stdin.buffer,encoding="utf-8-sig",newline=""); print(json.dumps(list(csv.reader(f,strict=True)),ensure_ascii=True))'
 ],{input:bytes,encoding:'utf8',maxBuffer:1024*1024}));
}
test('M2 P11.2.1 CSV reales ficticios: estructura, neutralización y avisos de ambas rutas',async({page})=>{
 test.setTimeout(60000);
 const f=p112CSVFixtures(),messages=[],prompts=[];
 const auth=d=>{if(d.type()==='prompt'){prompts.push(d.message());return d.accept(p71Password)}messages.push(d.message());return d.accept()};
 page.on('dialog',auth);
 try{
  await p71Start(page);await page.evaluate(rows=>persistRows(rows),f.rows);
  const before=await page.evaluate(()=>storageGet());
  const samples=[['=1+2',true],['+1',true],['-1',true],['@1',true],['＝1',true],['＋1',true],['－1',true],['＠1',true],['\ttexto',true],['\rtexto',true],['\ntexto',true],['  =1',true],['\u00a0-1',true],['\ufeff+1',true],['\u200b=1',true],['\u200f@1',true],['\u202e=1',true],['\u2060+1',true],['\u0000=1',true],['\u007f-1',true],['=1,";=2',true],['Nombre "literal",;\nsegunda línea',false],['Año 2026',false],['texto =1',false],['',false],['0042',false]];
  const wire=await page.evaluate(values=>values.map(rcCsvCell).join('\r\n'),samples.map(x=>x[0]));
  expect(p112ReadCSV(Buffer.from(wire))).toEqual(samples.map(([s,protect])=>[(protect?"'":"")+s]));
  const expectedPeople=f.people.map((p,i)=>i===4?p:"'"+p).sort();
  const routes=[
   {view:'admin',button:'adminCSV',filename:'ParroDoc-indice-administrativo.csv',headers:['Categoría','Tipo','Interesado o destinatario','Segundo interesado','Institución','Asunto','Expedición']},
   {view:'docarchive',button:'daCSV',filename:'ParroDoc-indice.csv',headers:['Fecha documental','Modelo','Interesado / destinatario','Estado','Firmante','Tomo','Folio','Partida','Reimpresiones']}
  ];
  for(const route of routes){
   if(route.view==='admin')await p64Nav(page,'admin');else await p64Click(page,'daNav');
   await expect.poll(()=>page.evaluate(()=>activeView)).toBe(route.view);
   const downloadPromise=page.waitForEvent('download',{timeout:10000});
   await page.evaluate(id=>$(id).onclick(),route.button);
   const d=await downloadPromise;
   try{
    expect(d.suggestedFilename()).toBe(route.filename);
    const bytes=require('node:fs').readFileSync(await d.path());
    expect([...bytes.subarray(0,3)]).toEqual([239,187,191]);
    const rows=p112ReadCSV(bytes);
    expect(rows[0]).toEqual(route.headers);expect(rows).toHaveLength(f.rows.length+1);
    expect(rows.every(r=>r.length===route.headers.length)).toBe(true);
    expect(rows.slice(1).map(r=>r[2]).sort()).toEqual(expectedPeople);
    for(const row of rows.slice(1)){
     if(route.view==='admin'){expect(row[4]).toBe("'+1");expect(row[5]).toBe("'"+f.subject)}
     else expect(row[4]).toBe("'-2");
     expect(row.join('|')).not.toMatch(/p112-(?:registro|expedicion)-ficticio-/);
    }
   }finally{await d.delete()}
  }
  expect(prompts).toHaveLength(2);
  expect(messages.some(m=>m.includes('CSV no estará cifrado'))).toBe(true);
  expect(messages.some(m=>m.includes('no quedan cifrados automáticamente'))).toBe(true);
  expect(await page.evaluate(()=>storageGet())).toBe(before);
  expect(await p64Persistent(page)).toEqual(f.rows);
  console.log('P112_CSV_BYTES '+JSON.stringify({routes:2,rowsPerRoute:5,isolatedCases:26,widths:[7,9],bom:true,exactParsedCells:true,formulaPrefixesNeutralized:true,warnings:2,reauthPrompts:2,payloadUnchanged:true,spreadsheetExecuted:false,realData:false}));
 }finally{page.off('dialog',auth)}
});

test('M2 P11.2.2 PDF expedido, caracterización de índice oculto y limpieza ante fallo de impresión',async({page})=>{
 test.setTimeout(90000);
 const act='P112 TRANSCRIPCION FICTICIA',person='P112 INDICE FICTICIO';
 const auth=d=>d.type()==='prompt'?d.accept(p71Password):d.accept();
 page.on('dialog',auth);
 try{
  await p71Start(page);await p64Nav(page,'sac');await p64Click(page,'archiveNew');
  for(const [k,v] of Object.entries({person,volume:'VII',folio:'023',record:'0042',act,date:'2026-01-01'}))await page.locator('#'+k).fill(v);
  await p64Click(page,'archiveSave');await expect.poll(()=>page.evaluate(()=>({count:vaultRows.length,busy}))).toEqual({count:1,busy:false});
  await page.locator('#date').fill('2026-01-01');await p64Click(page,'preview');
  const paper=page.locator('#paper');await expect(paper).toBeVisible();await expect(paper).toContainText(act);
  await expect(page.locator('#issueCommit')).toBeVisible();
  await page.emulateMedia({media:'print'});await expect(paper).toBeHidden();
  await page.emulateMedia({media:'screen'});await p64Click(page,'issueCommit');
  await expect.poll(()=>page.evaluate(()=>({count:vaultRows[0].expeditions?.length,busy}))).toEqual({count:1,busy:false});
  const rows=await p64Persistent(page),row=rows[0],issued=row.expeditions[0];
  expect(issued.status).toBe('issued');
  await page.emulateMedia({media:'print'});await expect(paper).toBeVisible();
  await expect(paper).toContainText(act);await expect(paper).toContainText('tomo VII, folio 023');
  const printable=await paper.innerText();
  for(const id of [row.id,issued.id])expect(printable).not.toContain(id);
  expect(printable).not.toMatch(/correlativo|código QR|código de barras/i);
  expect(await paper.locator('svg,canvas').count()).toBe(0);
  // Chromium generates an in-memory PDF from an actually issued, visible document.
  const pdf=await page.pdf({format:'Letter',printBackground:true,displayHeaderFooter:false});
  expect(pdf.subarray(0,5).toString()).toBe('%PDF-');
  let pdfText='unavailable';
  const extraction=require('node:child_process').spawnSync('pdftotext',['-enc','UTF-8','-','-'],{input:pdf,encoding:'utf8',timeout:10000,maxBuffer:1024*1024});
  if(extraction.error?.code!=='ENOENT'){
   expect(extraction.error).toBeUndefined();expect(extraction.status).toBe(0);
   const t=extraction.stdout.replace(/\s+/gu,' ').trim();
   expect(t).toContain(act);expect(t).toContain('tomo VII, folio 023');
   for(const id of [row.id,issued.id])expect(t).not.toContain(id);
   expect(t).not.toMatch(/correlativo|código QR|código de barras/i);pdfText='verified';
  }
  await page.emulateMedia({media:'screen'});
  // Ordinary history is visible on screen, but not in print media.
  await p64Click(page,'histNav');await page.evaluate(id=>histView(id),issued.id);
  await expect(page.locator('#histDialog')).toBeVisible();
  await expect(page.locator('#histPaper')).toContainText(act);
  await page.emulateMedia({media:'print'});await expect(page.locator('#histDialog')).toBeHidden();
  await page.emulateMedia({media:'screen'});await page.evaluate(()=>histClose());
  // Force only the print sink to fail, after actual authorized preparation.
  await page.evaluate(()=>{
   globalThis.p112Prints=[];
   window.print=()=>{
    const rp=document.body.classList.contains('rpPrinting'),area=$(rp?'rpPrint':'daPrintArea');
    p112Prints.push({rp,area:area.textContent,visible:!area.hidden&&area.getClientRects().length>0,
     classActive:document.body.classList.contains(rp?'rpPrinting':'daPrinting'),pageStyle:!!$('daPageStyle'),
     areaHidden:area.hidden,areaDisplay:getComputedStyle(area).display,rects:area.getClientRects().length,
     parentId:area.parentElement?.id||'',formContains:$('form').contains(area),formHidden:$('form').hidden,formDisplay:getComputedStyle($('form')).display});
    throw Error('P112 fallo de impresión ficticio');
   };
  });
  await page.evaluate(id=>rpOpen(id,'pdf'),issued.id);await expect(page.locator('#rpDialog')).toBeVisible();
  await page.locator('#rpReason').selectOption('Envío digital');
  await page.emulateMedia({media:'print'});await page.evaluate(()=>$('rpConfirm').onclick());
  const rp=await page.evaluate(()=>p112Prints[0]);
  expect(rp).toMatchObject({rp:true,visible:true,classActive:true,pageStyle:false});expect(rp.area).toContain(act);
  for(const id of [row.id,issued.id])expect(rp.area).not.toContain(id);
  expect(await page.evaluate(()=>!busy&&$('rpPrint').hidden&&!$('rpPrint').textContent&&!document.body.classList.contains('rpPrinting'))).toBe(true);
  const afterRequest=await p64Persistent(page);
  expect(afterRequest[0].expeditions[0].reprints).toHaveLength(1);
  const {reprints,...copy}=afterRequest[0].expeditions[0];expect(copy).toEqual(issued);
  await page.emulateMedia({media:'screen'});await p64Click(page,'daNav');await p64Click(page,'daIndex');
  await expect(page.locator('#daDialog')).toBeVisible();await expect(page.locator('#daPreview')).toContainText('Índice de documentos expedidos');
  await page.emulateMedia({media:'print'});await page.evaluate(()=>$('daPrint').onclick());
  const da=await page.evaluate(()=>p112Prints[1]);
  // Known defect demonstrated by run #449: print CSS hides the ancestor #form.
  // This is a characterization, NOT a successful print-visibility assertion.
  // Require the computed cause, not merely the original false boolean.
  expect(da).toMatchObject({rp:false,visible:false,classActive:true,pageStyle:true,
   areaHidden:false,areaDisplay:'block',rects:0,parentId:'form',formContains:true,formHidden:false,formDisplay:'none'});
  console.log('P112_DA_PRINT_LIMITATION '+JSON.stringify({ancestor:'form',ancestorDisplay:da.formDisplay,areaDisplay:da.areaDisplay,rects:da.rects,visible:da.visible,functionalDefect:true,realData:false}));
  expect(da.area).toContain(person);expect(da.area).toContain('VII');expect(da.area).toContain('023');expect(da.area).toContain('0042');
  for(const id of [row.id,issued.id,reprints[0].id])expect(da.area).not.toContain(id);
  expect(await page.evaluate(()=>!busy&&!daAuthorizedPreview&&$('daPrintArea').hidden&&!$('daPrintArea').textContent&&!$('daPreview').textContent&&!$('daPageStyle')&&!document.body.classList.contains('daPrinting'))).toBe(true);
  await page.emulateMedia({media:'screen'});await p64Click(page,'daIndex');await expect(page.locator('#daDialog')).toBeVisible();
  const raw=await page.evaluate(()=>storageGet());await page.evaluate(()=>lockVault());
  await page.emulateMedia({media:'print'});await page.evaluate(async()=>{await $('issuePrint').onclick();await $('rpConfirm').onclick();await $('daPrint').onclick()});
  expect(await page.evaluate(()=>({locked:!vaultKey,approved:!!daAuthorizedPreview,clean:['paper','histPaper','daPreview','rpPrint','daPrintArea'].every(id=>!$(id).textContent),printing:document.body.classList.contains('rpPrinting')||document.body.classList.contains('daPrinting'),style:!!$('daPageStyle'),calls:p112Prints.length}))).toEqual({locked:true,approved:false,clean:true,printing:false,style:false,calls:2});
  expect(await page.evaluate(()=>storageGet())).toBe(raw);
  await page.evaluate(()=>{p112Prints=[]}); // discard intentionally retained synthetic stub observations
  await page.emulateMedia({media:'screen'});await e01Unlock(page,p71Password);
  expect(await p64Persistent(page)).toEqual(afterRequest);
  console.log('P112_PRINT_BOUNDARY '+JSON.stringify({draftHidden:true,issuedVisible:true,historicHidden:true,pdfGenerated:true,pdfText,technicalIDsAbsent:true,documentIndexPrintable:false,documentIndexHiddenByForm:true,printErrorsSimulated:2,tempCleanup:true,lockedPreviewRevoked:true,noPrintAfterLock:true,requestPersisted:true,payloadExact:true,physicalPrint:false,realData:false}));
 }finally{page.off('dialog',auth);await page.emulateMedia({media:'screen'})}
});
