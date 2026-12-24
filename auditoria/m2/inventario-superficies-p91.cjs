/* P9.1 — inventario léxico reproducible del corte 5fd5216f1d424dab8e9e189bb7c7de0f311747a6.
 * Sólo abre los 40 recursos versionados y verifica sus blobs; no evalúa código,
 * usa navegador, accede a almacenamiento, importa respaldos ni modifica los recursos.
 * Columnas 1-based en unidades UTF-16. Coincidencias léxicas: pueden estar en
 * comentarios, cadenas, pruebas, código no alcanzable; no es un analizador AST.
 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const pinned=Object.freeze({
  ".github/workflows/rc1-audit.yml": "040f8cd33fd663b967ca70faa47917132fb0a9f3",
  ".github/workflows/rc1-m2-f17.yml": "c9e0112d9d5088295a2785fbb9e5c539c96396d8",
  ".github/workflows/rc1-m2-local-launcher.yml": "643b6de5b9a3a8a0ff054f1366803bfda3e005b8",
  "auditoria/ciclo-ui.spec.cjs": "52f1c776b026c31f9789489cc40c4ca867798ef4",
  "auditoria/cierre.spec.cjs": "c08b03127a2b7f0fc4896cde6a625440f206ffdf",
  "auditoria/documentos.spec.cjs": "1b2264fc43e454ed59c8afa633a8537ce27311a3",
  "auditoria/formularios.cjs": "2193f62a5ee9a314caf3e4af53acb85efdf40b72",
  "auditoria/integridad.spec.cjs": "36622aee9fc0de94869ecdae69e0a843413344b0",
  "auditoria/m2/compatibilidad-e06.js": "31d4dc6cb90c807dc50f60ec9dd0e4eabbb4b499",
  "auditoria/m2/custodia-experimental-d04.js": "5303741ae0096230cc5514f6303196dad05bb792",
  "auditoria/m2/diagnostico-documental-p72.js": "308c0a73cc5a96ccc2a89098aec152ee496711c3",
  "auditoria/m2/diagnostico-marcador-p84.js": "463f1e77c8bb8d9bd83afd76f236effa37d31b02",
  "auditoria/m2/f17-capacidad.py": "6abdf1ff839209e47158477a088efcb169fac1bb",
  "auditoria/m2/f17-ci-smoke.py": "eebbbdefb96e0d62544be6fcf1d4bc89b1d51543",
  "auditoria/m2/interfaz-e05.js": "1d4c00f0d96e2365047ae9cc663bafdfb80cac22",
  "auditoria/m2/interfaz-experimental-d07.js": "998d092ac07b54fbae07730728c425c1322f6051",
  "auditoria/m2/laboratorio-d07.html": "d347eda8720d0435ffc1ac3da68fc6a5eb9b2b77",
  "auditoria/m2/laboratorio-e05.css": "16ff92f295bee79baab466a1def0318486e0c672",
  "auditoria/m2/laboratorio-e05.html": "50a09482ef3e39fa276a8375b0d6db80966cc35a",
  "auditoria/m2/lanzador-d07.py": "666ad192105ca0d040311abbaa5427313a379b5c",
  "auditoria/m2/lanzador-e05.py": "7788de1a201b271a2fc377c344a8d478f1a6c536",
  "auditoria/m2/migracion-experimental-d03.js": "2e480a63e60614c8616fee6294d4ecd84b84d421",
  "auditoria/m2/nucleo-e05.js": "907a7931eafffbb8e9bee20f5e08bfe38305b735",
  "auditoria/m2/preparar-pruebas.ps1": "fea93e05f6709c195dfa25bbc912dcf24bfb5791",
  "auditoria/m2/prototipo-browser.js": "bdb066ec2afcd98a65e572eb5f424949679f8b8e",
  "auditoria/m2/prototipo-v3.cjs": "ed624aacb5222d152fe83769637a6af52e89107c",
  "auditoria/m2/prototipo-v3.spec.cjs": "ee30257242f6b9a3e9ad6ca0e6c1936c5ab5086d",
  "auditoria/m2/respaldo-experimental-d07.js": "67d3b8398a724dcb16afd4a2a272c92dc9c1fa02",
  "auditoria/m2/seguridad.spec.cjs": "1e4f2f004df84b83920c584a9afd361e53490ed1",
  "auditoria/m2/transaccion-e06.js": "7909aecd5dc9ea2a9094e478f1662f7fdd1b257a",
  "auditoria/m2/transaccion-v3.spec.cjs": "bcfb3ba18d22dcb3b30bd073d69abec6b416dc15",
  "auditoria/m2/validacion-foto-p63.js": "bf94bb0045fef53b51b03287ea105f9047db9bd7",
  "auditoria/m2/verificar-e07-capacidad.cjs": "eb513893859052f46fa776f54c4b7cf842bbd6fd",
  "auditoria/pruebas-rc1-m1.cjs": "e73466abcd0783cf6e19b05c8eadcff1764ab856",
  "auditoria/recuperacion-ui.spec.cjs": "381ff0d857ec2f93dff7085b3897db5fe9066511",
  "auditoria/restauracion.spec.cjs": "dbb1e8bad48773a953a3582c8d9fa55894201984",
  "icon.svg": "dc2784a2c0d850f92d5bdd69b926d15ecceb70cc",
  "index.html": "9dcab42825ad59fa7fa519b482cb986fb1cffd48",
  "manifest.webmanifest": "1ccd9a9e9ea138071c3aeda76606fd41a6438ff1",
  "sw.js": "877d02af265a08be00c037a1c9096d33be94bc1b"
});
const patterns=Object.freeze({
  innerHTML:/\binnerHTML\b/g,outerHTML:/\bouterHTML\b/g,insertAdjacentHTML:/\binsertAdjacentHTML\b/g,
  DOMParser:/\bDOMParser\b/g,parseFromString:/\bparseFromString\b/g,createContextualFragment:/\bcreateContextualFragment\b/g,
  documentWrite:/\bdocument\s*\.\s*write(?:ln)?\b/g,unsafeHTML:/\b(?:setHTMLUnsafe|parseHTMLUnsafe|setHTML)\b/g,
  eval:/\beval\b/g,Function:/\bFunction\b/g,execScript:/\bexecScript\b/g,
  dynamicImport:/\bimport\s*\(/g,importScripts:/\bimportScripts\b/g,workers:/\b(?:Worker|SharedWorker)\b/g,webAssembly:/\bWebAssembly\b/g,
  timers:/\b(?:setTimeout|setInterval)\b/g,
  createElement:/\bcreateElement(?:NS)?\b/g,createTextNode:/\bcreateTextNode\b/g,
  textContent:/\btextContent\b/g,innerText:/\binnerText\b/g,append:/\.\s*(?:append|appendChild|prepend|replaceChildren|replaceWith|insertAdjacentElement|insertAdjacentText)\s*\(/g,
  setAttribute:/\bsetAttribute(?:NS)?\b/g,styleProperty:/\bsetProperty\b/g,styleAssignment:/\.\s*style\s*\.\s*[\w$]+\s*=(?!=)/g,
  dataAttribute:/\.\s*dataset\s*\.\s*[\w$]+\s*=(?!=)/g,urlProperty:/\.\s*(?:src|href|srcdoc|action|formAction|poster)\s*=(?!=)/g,
  srcdoc:/\bsrcdoc\b/g,objectURL:/\bURL\s*\.\s*createObjectURL\b/g,newOption:/\bnew\s+Option\b/g,newImage:/\bnew\s+Image\b/g,
  eventProperty:/\.\s*on[a-zA-Z]+\s*=(?!=)/g,inlineEventCandidate:/\s(?:on[a-zA-Z]+)\s*=\s*["']/g
});
const inventoryDetail=new Set(['innerHTML','outerHTML','insertAdjacentHTML','DOMParser','parseFromString','createContextualFragment','documentWrite','unsafeHTML','eval','Function','execScript','dynamicImport','importScripts','workers','webAssembly','timers','createElement','setAttribute','styleProperty','styleAssignment','dataAttribute','urlProperty','srcdoc','objectURL','newOption','newImage','inlineEventCandidate']);
function area(p){if(!p.includes('/'))return 'V2';if(p.startsWith('.github/'))return 'CI';if(/\.cjs$/.test(p)||/\/(?:f17-[^/]+\.py|preparar-pruebas\.ps1)$/.test(p))return 'pruebas-utilidades';return 'laboratorio';}
function locate(source,index){const start=source.lastIndexOf('\n',index-1)+1;return {line:source.slice(0,start).split('\n').length,column:index-start+1};}
function scan(root){const files=[];for(const [p,expected] of Object.entries(pinned)){const raw=fs.readFileSync(path.join(root,p)),sha=crypto.createHash('sha1').update(Buffer.from('blob '+raw.length+'\0')).update(raw).digest('hex');if(sha!==expected)throw Error('Blob no coincide: '+p);const source=raw.toString('utf8'),counts={},locations={};for(const [name,re] of Object.entries(patterns)){const matches=[...source.matchAll(re)];counts[name]=matches.length;if(inventoryDetail.has(name)&&matches.length)locations[name]=matches.map(m=>locate(source,m.index));}files.push({path:p,area:area(p),blob:sha,counts,locations});}return {cut:'5fd5216f1d424dab8e9e189bb7c7de0f311747a6',method:'lexical only; exact blob; line and UTF-16 column 1-based',files};}
if(require.main===module){const root=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../..');process.stdout.write(JSON.stringify(scan(root),null,2)+'\n');}
module.exports={scan,pinned};
