const {test,expect}=require('@playwright/test');
test('Crear archivo protegido desde interfaz y bloquear',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 await page.locator('#secret').fill('Clave ficticia de prueba 2026');
 await page.locator('#repeatSecret').fill('Clave ficticia de prueba 2026');
 await page.locator('#unlock').click();
 await expect(page.locator('#gate')).toBeHidden();
 await page.locator('#lockNow').click();
 await expect(page.locator('#gate')).toBeVisible();
 await page.locator('#secret').fill('Clave ficticia de prueba 2026');
 await page.locator('#unlock').click();
 await expect(page.locator('#gate')).toBeHidden();
});
test('Dos pestañas: escritura obsoleta rechazada',async({page,context})=>{
 await page.goto('http://127.0.0.1:8765/');
 const other=await context.newPage();await other.goto('http://127.0.0.1:8765/');
 const initial=await page.evaluate(()=>storageGet());
 await page.evaluate(async initial=>{await storagePut('fixture-A',initial)},initial);
 const result=await other.evaluate(async initial=>{try{await storagePut('fixture-B',initial);return false}catch{return true}},initial);
 expect(result).toBe(true);
 expect(await page.evaluate(()=>storageGet())).toBe('fixture-A');
});
test('Rendimiento de cifrado y recuperación de registros ficticios',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 const results=await page.evaluate(async()=>{
 const salt=crypto.getRandomValues(new Uint8Array(16)),key=await derive('Clave ficticia de prueba 2026',salt),out=[];
 for(const n of [1000,10000]){
 const rows=Array.from({length:n},(_,i)=>({...Object.fromEntries(recordKeys.map(k=>[k,'Ficticio '+k])),id:'fixture-'+i,sacrament:'baptism'}));
 const t=performance.now(),raw=await seal(rows,key,salt),restored=await unseal(raw,key);
 out.push({n,ms:Math.round(performance.now()-t),bytes:raw.length,equal:JSON.stringify(rows)===JSON.stringify(restored)});
 }return out;
 });
 for(const r of results){console.log(JSON.stringify(r));expect(r.equal).toBe(true);}
});
