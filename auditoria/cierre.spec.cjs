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
 const other=await context.newPage();
 try{
  await other.goto('http://127.0.0.1:8765/');
  const initial=await page.evaluate(()=>storageGet()),otherInitial=await other.evaluate(()=>storageGet());
  expect(initial).toBeNull();expect(otherInitial).toBe(initial);
  // Both candidates must be valid, independently sealed V2 envelopes, not arbitrary strings.
  const fixture=async(tab,label,salt)=>tab.evaluate(async({label,salt})=>{
   const s=salt===null?crypto.getRandomValues(new Uint8Array(16)):bytes(salt);
   const key=await derive('Clave ficticia de prueba 2026',s);
   const rows=[{...Object.fromEntries(recordKeys.map(k=>[k,label+' '+k])),id:'fixture-'+label,sacrament:'baptism'}];
   const raw=await seal(rows,key,s);
   return {raw,salt:b64(s),rows,decoded:await unseal(raw,key),pending:rcPendingKind(raw)};
  },{label,salt});
  const a=await fixture(page,'A',null),b=await fixture(other,'B',a.salt);
  expect(a.decoded).toEqual(a.rows);expect(b.decoded).toEqual(b.rows);
  expect(a.pending).toBeNull();expect(b.pending).toBeNull();expect(a.raw).not.toBe(b.raw);
  expect(await page.evaluate(async initial=>{try{await storagePut('fixture-invalid',initial);return false}catch{return true}},initial)).toBe(true);
  expect(await page.evaluate(()=>storageGet())).toBe(initial);
  await page.evaluate(async({raw,initial})=>{await storagePut(raw,initial)},{raw:a.raw,initial});
  const result=await other.evaluate(async({raw,initial})=>{try{await storagePut(raw,initial);return 'accepted'}catch(e){return e.message}},{raw:b.raw,initial:otherInitial});
  expect(result).toBe('Archivo cambiado o espacio insuficiente');
  expect(await page.evaluate(()=>storageGet())).toBe(a.raw);
  expect(await other.evaluate(()=>storageGet())).toBe(a.raw);
  // A correct current revision is accepted; rejection above is a CAS conflict, not a malformed candidate.
  await other.evaluate(async({raw,expected})=>{await storagePut(raw,expected)},{raw:b.raw,expected:a.raw});
  expect(await page.evaluate(()=>storageGet())).toBe(b.raw);
  expect(await other.evaluate(async salt=>unseal(await storageGet(),await derive('Clave ficticia de prueba 2026',bytes(salt))),b.salt)).toEqual(b.rows);
  console.log('R022C3F3_VALID_ENVELOPE_CAS_OK malformed rejected, valid stale revision rejected, winner exact, refreshed valid write accepted');
 }finally{await other.close()}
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
