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
