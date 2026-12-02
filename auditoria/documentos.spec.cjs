// Ejecutar desde la raíz: npx playwright test auditoria/documentos.spec.cjs
const {test,expect}=require('@playwright/test');
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'formularios.cjs'),'utf8');
const fixtures=new Function(source.slice(source.indexOf('const base='),source.indexOf('let count=0;'))+'return {base,models}')();
for(const model of fixtures.models){
 test('Vista previa '+JSON.stringify(model),async({page})=>{
  await page.goto('http://127.0.0.1:8765/');
  const result=await page.evaluate(({base,model})=>{
   // Sesión simulada exclusivamente para probar renderizado; no persiste registros.
   vaultKey={};busy=false;
   const name='Ángela Ñúñez < & >';
   const fields={...base,...model,person:name,volume:'TOMO-XVII',folio:'FOLIO-42',record:'PARTIDA-73',act:'Partida de '+name+' PARTIDA-73. '+('Texto literal de prueba. '.repeat(180)),letterBody:'Texto de '+name,certBody:'Texto de '+name,talkRole:'madre',talkChildren:'niño',evidence:'photo'};
   for(const [k,val] of Object.entries(fields)){const e=document.getElementById(k);if(!e)continue;if(e.type==='checkbox')e.checked=!!val;else e.value=val;}
   document.getElementById('letterhead').checked=false;
   document.getElementById('preview').onclick();
   const p=document.getElementById('paper');
   return {visible:!p.hidden,text:p.textContent,html:p.innerHTML,unexpected:p.querySelectorAll('script,iframe,object,embed').length};
  },{base:fixtures.base,model});
  expect(result.visible).toBe(true);
  expect(result.text.length).toBeGreaterThan(40);
  expect(result.text.toLocaleLowerCase('es')).toContain('ángela ñúñez');
  expect(result.unexpected).toBe(0);
  if(['baptism','confirmation','marriage'].includes(model.sacrament)){for(const token of ['TOMO-XVII','FOLIO-42','PARTIDA-73','Texto literal de prueba.'])expect(result.text).toContain(token);}
  expect(result.text.toLowerCase()).not.toMatch(/correlativo|código qr/);
  await page.emulateMedia({media:'print'});
  const pdf=await page.pdf({format:'Letter',printBackground:true});
  expect(pdf.subarray(0,5).toString()).toBe('%PDF-');
 });
}
