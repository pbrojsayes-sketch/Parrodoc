// Node.js >= 18. Run: node auditoria/pruebas-rc1-m1.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const js=html.split('<script>')[1].split('</script>')[0];
let count=0;function test(name,fn){fn();count++;console.log('OK '+name)}
function extract(k){let i=js.indexOf(k);assert(i>=0);return js.slice(i,js.indexOf(';',i)+1)}
test('Sintaxis JS',()=>new Function(js));
test('Sintaxis SW',()=>new Function(fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8')));
test('Manifiesto JSON',()=>JSON.parse(fs.readFileSync(path.join(__dirname,'../manifest.webmanifest'),'utf8')));
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
test('IDs únicos',()=>assert.equal(new Set(ids).size,ids.length));
test('Referencias DOM literales',()=>assert.deepEqual([...js.matchAll(/\$\('([^']+)'\)/g)].map(x=>x[1]).filter(x=>!ids.includes(x)),[]));
const defs=['sacramentNames=','letterTemplates=','certNames=','adminTypes=','histModels='].map(k=>'const '+extract(k)).join('\n');
const models=new Function(defs+'return histModels')();
test('24 modelos',()=>assert.equal(models.length,24));
test('4 sacramentales',()=>assert.equal(models.filter(m=>m[0]==='sac').length,4));
test('20 administrativos',()=>assert.equal(models.filter(m=>m[0]==='adm').length,20));
test('Claves únicas',()=>assert.equal(new Set(models.map(m=>m[1])).size,24));
const expected=["baptism","confirmation","marriage","communion","prebaptism","delegation","permission:baptism","permission:confirmation","permission:marriage","letter:Carta oficial","letter:Carta de recomendación","letter:Carta de solicitud","letter:Carta de invitación","letter:Carta de agradecimiento","letter:Circular parroquial","letter:Oficio administrativo","letter:Redacción libre","certificate:sponsor","certificate:catechesis","certificate:premarital","certificate:service","certificate:membership","certificate:funeral","certificate:free"];
for(const k of expected)test('Modelo '+k,()=>assert.equal(models.filter(m=>m[1]===k).length,1));
const date=new Function(js.match(/function issueDateValid\(s\).*?(?=\n)/)[0]+';return issueDateValid')();
for(const [s,ok] of [['2028-02-29',true],['2027-02-29',false],['2027-13-01',false],['2027-2-01',false]])test('Fecha '+s,()=>assert.equal(date(s),ok));

const csv=new Function(js.match(/function rcCsvCell\(s\).*?(?=\n)/)[0]+';return rcCsvCell')();
for(const [s,want] of [['abc','"abc"'],['a"b','"a""b"'],['=1','"\'=1"'],[' +1','"\' +1"'],['@x','"\'@x"'],['-1','"\'-1"'],[null,'""']])test('CSV '+String(s),()=>assert.equal(csv(s),want));
const norm=new Function(js.match(/function adminNorm\(s\).*?(?=\n)/)[0]+';return adminNorm')();
for(const [s,want] of [['José','jose'],['MATRIMONIO','matrimonio'],['Confirmación','confirmacion'],[null,'']])test('Normalización '+String(s),()=>assert.equal(norm(s),want));
const validators=new Function(defs+js.match(/function adminMeta\(r\).*?(?=\n)/)[0]+';return adminMeta')();
for(const m of models.filter(m=>m[0]==='adm')){const [kind,sub]=m[1].split(':');test('Clasificación '+m[1],()=>assert.equal(validators({sacrament:kind,permitType:sub,letterType:sub,certType:sub})[1],m[1]));}

console.log(count+' pruebas satisfactorias');
