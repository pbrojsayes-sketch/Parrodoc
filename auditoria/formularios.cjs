// Node >=18: node auditoria/formularios.cjs
const fs=require('node:fs'),assert=require('node:assert/strict');
const js=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const names=['generalValid','issueDateValid','talkValid','delegateValid','permitValid','letterValid','certValid','certActiveKeys','communionDate'];
function extract(n){let start=js.indexOf('function '+n+'(');assert(start>=0);let end=js.indexOf('}',start);while(end>=0){let s=js.slice(start,end+1);try{new Function(s);return s}catch{}end=js.indexOf('}',end+1)}throw Error(n)}
const defs=['sacramentNames=','letterTemplates=','certNames=','delegateKeys='].map(k=>{let i=js.indexOf(k);return 'const '+js.slice(i,js.indexOf(';',i)+1)}).join('\n');
const validate=new Function(defs+names.map(extract).join('\n')+`
let fields={};const v=k=>String(fields[k]??'').trim(),$=k=>({checked:!!fields[k]}),words=String,months=Array(12).fill('mes');
return f=>{fields=f;return !!generalValid()}`)();
const base={parish:'Parroquia ficticia',place:'Lugar',priest:'Sacerdote',person:'José Ñúñez',spouse:'María',date:'2026-01-01',volume:'1',record:'2',act:'3',folio:'4',communionYear:'2020',talkTeacher:'Docente',talkPlace:'Lugar',talkIdType:'Sin identificación',delegateType:'presbítero',delegateName:'Delegado',delegatePlace:'Lugar',delegateDate:'2026-02-01',witnessOne:'A',witnessTwo:'B',permitParish:'Parroquia',permitDiocese:'Diócesis',permitPlace:'Lugar',permitParents:'Padres',letterBody:'Texto',letterPlace:'Lugar',certPlace:'Lugar',certSacrament:'Bautismo',certVerified:true,certDetail:'Detalle',certPeriod:'Periodo',certCompletion:'participated',certCommunity:'Comunidad',certFuneralDate:'2025-12-01',certTitle:'Título',certBody:'Texto'};
const models=[...['baptism','confirmation','marriage','communion','prebaptism','delegation'].map(sacrament=>({sacrament})),...['baptism','confirmation','marriage'].map(permitType=>({sacrament:'permission',permitType})),...['Carta oficial','Carta de recomendación','Carta de solicitud','Carta de invitación','Carta de agradecimiento','Circular parroquial','Oficio administrativo','Redacción libre'].map(letterType=>({sacrament:'letter',letterType})),...['sponsor','catechesis','premarital','service','membership','funeral','free'].map(certType=>({sacrament:'certificate',certType}))];
let count=0;for(const model of models){let f={...base,...model};for(const [patch,want] of [[{},true],[{person:''},false],[{date:'2026-02-30'},false],[{parish:''},false]]){assert.equal(validate({...f,...patch}),want,JSON.stringify({model,patch}));count++}}
console.log(count+' pruebas de formularios satisfactorias');

// Requisitos particulares: un caso negativo por cada modelo.
for(const model of models){let f={...base,...model},k=model.sacrament;
let patch=k==='baptism'||k==='confirmation'?{folio:''}:k==='marriage'?{spouse:''}:k==='communion'?{communionYear:'2020',communionMonth:'2',communionDay:'30'}:k==='prebaptism'?{talkIdType:'DUI',talkId:'123'}:k==='delegation'?{delegateDate:'2025-01-01'}:k==='permission'?(model.permitType==='baptism'?{permitParents:''}:model.permitType==='marriage'?{spouse:''}:{permitDiocese:''}):k==='letter'?{letterBody:''}:({sponsor:{certVerified:false},catechesis:{certCompletion:''},premarital:{spouse:''},service:{certPeriod:''},membership:{certCommunity:''},funeral:{certFuneralDate:'2027-01-01'},free:{certTitle:''}}[model.certType]);
assert.equal(validate({...f,...patch}),false,JSON.stringify(model));count++;
assert.equal(validate({...f,person:'Ángela Ñúñez < & > “José”'}),true,JSON.stringify(model));count++;
}
console.log(count+' pruebas totales de formularios satisfactorias');
