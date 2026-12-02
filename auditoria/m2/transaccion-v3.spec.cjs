const {test,expect}=require('@playwright/test');
const fs=require('node:fs'),path=require('node:path');
test('Chromium V3: legado v1/v2, abortos, concurrencia y conservación',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 await page.addScriptTag({content:fs.readFileSync(path.join(__dirname,'prototipo-browser.js'),'utf8')});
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
 const put=(expected,value,abort=false)=>new Promise((res,rej)=>{const tx=db.transaction('state','readwrite'),store=tx.objectStore('state');let changed=false;const q=store.get('active');q.onsuccess=()=>{if(!equal(q.result,expected))return;store.put(value,'active');changed=true;if(abort)tx.abort()};tx.oncomplete=()=>res(changed);tx.onabort=()=>res(false);tx.onerror=()=>rej(tx.error)});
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
