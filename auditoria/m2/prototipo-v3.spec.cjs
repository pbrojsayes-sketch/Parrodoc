const {test,expect}=require('@playwright/test');
const v3=require('./prototipo-v3.cjs');
const p='credencial ficticia anterior',q='credencial ficticia nueva';
const data={records:[{name:'Persona ficticia',tomo:'A',folio:'2',partida:'3'}],photos:['AAEC'],institution:{name:'Institución ficticia'},'security-history':[]};
test('V3 raíz independiente y cambio de envoltura',async()=>{
 const v=await v3.create(p,data),w=await v3.rewrap(v,p,q);
 expect(w.blocks).toEqual(v.blocks);expect(w.envelope.salt).not.toBe(v.envelope.salt);
 expect(await v3.recover(w,q)).toEqual(data);await expect(v3.recover(w,p)).rejects.toThrow();
 expect(await v3.recover(v,p)).toEqual(data);
});
test('V3 manipulación de envoltura y parámetros',async()=>{
 const v=await v3.create(p,data);
 for(const patch of [{v:2},{iterations:1},{iterations:999999999},{kdf:'other'},{salt:v3.b(v3.rand(16))},{iv:v3.b(v3.rand(12))},{id:v3.b(v3.rand(16))},{ct:v3.b(v3.rand(48))}]){
 await expect(v3.recover({...v,envelope:{...v.envelope,...patch}},p)).rejects.toThrow();
 }
});
test('V3 separación de dominios y archivos',async()=>{
 const v=await v3.create(p,data),w=await v3.create(p,data);
 await expect(v3.recover({...v,blocks:{...v.blocks,records:v.blocks.photos}},p)).rejects.toThrow();
 await expect(v3.recover({...v,blocks:{...v.blocks,records:w.blocks.records}},p)).rejects.toThrow();
 const root=await v3.unwrap(v.envelope,p,v.envelope.id);
 try{expect((await v3.subkey(root,v.envelope.id,'records')).extractable).toBe(false);await expect(v3.subkey(root,v.envelope.id,'unknown')).rejects.toThrow()}finally{root.fill(0)}
});
test('V3 migración simulada desde cifrado legado real sin escritura',async({page})=>{
 await page.goto('http://127.0.0.1:8765/');
 const legacy=await page.evaluate(async(rows)=>{
 const salt=crypto.getRandomValues(new Uint8Array(16)),key=await derive('ficticia legado 123',salt),valid=rows.map(r=>({...Object.fromEntries(recordKeys.map(k=>[k,''])),...r,id:'fixture'})),raw=await seal(valid,key,salt);
 return {raw,rows:await unseal(raw,key)};
 },data.records);
 const original=legacy.raw,source={...data,records:legacy.rows};
 let active=original;
 const candidate=await v3.create(p,source);
 await expect(v3.recover(candidate,q)).rejects.toThrow();expect(active).toBe(original);
 expect(await v3.recover(candidate,p)).toEqual(source);
 active=candidate;expect(await v3.recover(active,p)).toEqual(source);
 expect(legacy.raw).toBe(original);
});
