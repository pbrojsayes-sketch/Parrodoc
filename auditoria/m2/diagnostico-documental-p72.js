/* P7.2: diagnostic only for authenticated, already parsed synthetic V2 row snapshots.
   No access to storage, HTML, credentials, UI, file import, migration, or deletion.
   Codes are fixed and contain no row IDs, values, or free-text key names. */
(function(){
 'use strict';
 const letters=['Carta oficial','Carta de recomendación','Carta de solicitud','Carta de invitación','Carta de agradecimiento','Circular parroquial','Oficio administrativo','Redacción libre'];
 const certs=['sponsor','catechesis','premarital','service','membership','funeral','free'];
 const sac=['baptism','confirmation','marriage','communion'];
 const admin=['prebaptism','delegation','permission:baptism','permission:confirmation','permission:marriage',...letters.map(t=>'letter:'+t),...certs.map(t=>'certificate:'+t)];
 const models=Object.freeze([...sac,...admin]);
 const core=['person','volume','folio','record','act','margin'];
 const talk=['talkIdType','talkId','talkRole','talkChildren','talkTitle','talkTeacher','talkDate','talkPlace'];
 const delegate=['delegateType','delegateName','delegatePlace','delegateDate','witnessOne','witnessTwo'];
 const permit=['permitType','permitParents','permitParish','permitDiocese','permitPlace','permitPrep'];
 const letter=['letterType','letterInstitution','letterSubject','letterGreeting','letterBody','letterClosing','letterPlace'];
 const cert=['certType','certSacrament','certDetail','certPeriod','certCommunity','certCompletion','certFuneralDate','certTitle','certBody','certPlace','certVerified'];
 const communion=['evidence','communionYear','communionMonth','communionDay'];
 const fields=[...core,'id','sacrament','spouse','issueDate','created',...talk,...delegate,...permit,...letter,...cert,...communion];
 const safeKeys=new Set([...fields,'revisions','expeditions']);
 const revKinds={sac:['Digitación','Transcripción','Referencias','Actualización conforme al original'],admin:['Error de digitación','Corrección de datos personales','Corrección de fecha','Corrección de contenido','Actualización de información','Otro motivo justificado']};
 const limits=Object.freeze({rows:1000,history:100,fieldUnits:1024*1024});
 const plain=o=>!!o&&typeof o==='object'&&!Array.isArray(o)&&(Object.getPrototypeOf(o)===Object.prototype||Object.getPrototypeOf(o)===null);
 const val=(o,k)=>Object.hasOwn(o,k)?o[k]:undefined;
 const text=v=>typeof v==='string'&&v.trim().length>0;
 const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v+'T00:00:00.000Z').toISOString().slice(0,10)===v;
 const instant=v=>typeof v==='string'&&Number.isFinite(Date.parse(v));
 const model=o=>{
  if(!plain(o))return 'unknown';
  const s=val(o,'sacrament')===undefined?'baptism':val(o,'sacrament');
  const t=s==='permission'&&typeof o.permitType==='string'?'permission:'+o.permitType:s==='letter'&&typeof o.letterType==='string'?'letter:'+o.letterType:s==='certificate'&&typeof o.certType==='string'?'certificate:'+o.certType:s;
  return models.includes(t)?t:'unknown';
 };
 function check(o,asOf,scope,issues){
  const add=(field,rule)=>issues.push(scope+':'+field+':'+rule);
  if(!plain(o)){add('row','invalid-shape');return 'unknown'}
  const t=model(o),a=t.split(':')[0];
  if(t==='unknown')add('model','unknown');
  if(!Object.hasOwn(o,'sacrament'))add('model','legacy-default-needs-review');
  for(const k of fields)if(Object.hasOwn(o,k)){
   if(typeof o[k]!=='string')add(k,'type');
   else if(o[k].length>limits.fieldUnits)add(k,'limit');
  }
  if(Object.keys(o).some(k=>!safeKeys.has(k)))add('row','unknown-fields');
  const req=(...keys)=>{for(const k of keys)if(!text(val(o,k)))add(k,'required')};
  const choice=(k,values)=>{if(!values.includes(val(o,k)))add(k,'choice')};
  const requireDate=k=>{if(!date(val(o,k)))add(k,'date')};
  const notAfter=(a,b)=>{if(date(o[a])&&date(o[b])&&o[a]>o[b])add(a,'after-'+b)};
  req('id','person');
  // Core textual fields are part of the V2 format even when optional for the model.
  for(const k of core)if(typeof val(o,k)!=='string')add(k,'missing-or-type');
  if(admin.includes(t)){
   requireDate('issueDate');
   if(t==='prebaptism'){
    req('talkTeacher','talkPlace');choice('talkIdType',['DUI','Pasaporte','Otro','Sin identificación']);choice('talkRole',['padre','madre','padrino','madrina']);choice('talkChildren',['niño','niña','niños','niñas']);
    if(o.talkIdType!=='Sin identificación')req('talkId');
    if(o.talkIdType==='DUI'&&(typeof o.talkId!=='string'||!/^\d{8}-\d$/.test(o.talkId)))add('talkId','format');
    if(text(o.talkDate)){requireDate('talkDate');notAfter('talkDate','issueDate')}
   }else if(t==='delegation'){
    req('spouse','delegateName','delegatePlace','witnessOne','witnessTwo');choice('delegateType',['presbítero','diácono']);requireDate('delegateDate');notAfter('issueDate','delegateDate');
   }else if(a==='permission'){
    req('permitParish','permitDiocese','permitPlace');choice('permitPrep',['yes','no']);
    if(t==='permission:baptism')req('permitParents');
    if(t==='permission:marriage')req('spouse');
   }else if(a==='letter')req('letterBody','letterPlace');
   else if(a==='certificate'){
    req('certPlace');
    const subtype=t.split(':')[1];
    const required={sponsor:['certSacrament'],catechesis:['certDetail','certPeriod','certCompletion'],premarital:['spouse','certCommunity','certPeriod'],service:['certDetail','certCommunity','certPeriod'],membership:['certCommunity','certDetail'],funeral:['certCommunity','certFuneralDate'],free:['certTitle','certBody']};
    req(...required[subtype]);
    if(subtype==='sponsor'){choice('certSacrament',['Bautismo','Confirmación']);choice('certVerified',['yes'])}
    if(subtype==='catechesis')choice('certCompletion',['participated','completed']);
    if(subtype==='funeral'){requireDate('certFuneralDate');notAfter('certFuneralDate','issueDate')}
   }
  }else if(sac.includes(t)){
   if(t==='communion'){
    choice('evidence',['photo','register']);
    const integer=(k,lo,hi,optional=false)=>{
     const v=val(o,k);if(optional&&(v===undefined||v===''))return 0;
     if(typeof v!=='string'||!/^\d+$/.test(v)||Number(v)<lo||Number(v)>hi){add(k,'range');return null}return Number(v);
    };
    const y=integer('communionYear',1900,Number(asOf.slice(0,4))),m=integer('communionMonth',1,12,true),d=integer('communionDay',1,31,true);
    if(y!==null&&m!==null&&d!==null){
     if(d&&!m)add('communionDay','requires-month');
     if(m){const day=y+'-'+String(m).padStart(2,'0')+'-'+String(d||1).padStart(2,'0');if(!date(day)||day>asOf)add('communionDay','calendar-or-future')}
    }
   }else{req('volume','record','act');if(t==='marriage')req('spouse');else req('folio')}
  }
  return t;
 }
 function diagnose(rows,asOf){
  if(!Array.isArray(rows)||rows.length>limits.rows||!date(asOf))throw Error('P72-LIMIT-OR-INPUT');
  const ids=new Map();
  for(const row of rows)if(plain(row)&&text(row.id))ids.set(row.id,(ids.get(row.id)||0)+1);
  return rows.map((row,index)=>{
   const issues=[],t=check(row,asOf,'current',issues);
   if(plain(row)){
    if(text(row.id)&&ids.get(row.id)>1)issues.push('current:id:duplicate');
    const history=(name,handler)=>{
     if(!Object.hasOwn(row,name))return;
     if(!Array.isArray(row[name])||row[name].length>limits.history){issues.push(name+':limit-or-shape');return}
     row[name].forEach(handler);
    };
    history('revisions',(h,i)=>{
     const scope='revision['+i+']';
     if(!plain(h)){issues.push(scope+':invalid-shape');return}
     if(!(admin.includes(t)?revKinds.admin:revKinds.sac).includes(h.kind))issues.push(scope+':kind:choice');
     if(!text(h.reason)||h.reason.length>limits.fieldUnits)issues.push(scope+':reason:required-or-limit');
     if(!instant(h.at))issues.push(scope+':at:date');
     const mt=check(h.before,asOf,scope+'.before',issues);
     if(!plain(h.before)||h.before.id!==row.id||mt!==t)issues.push(scope+':association');
     if(plain(h.before)&&(Object.hasOwn(h.before,'revisions')||Object.hasOwn(h.before,'expeditions')))issues.push(scope+':nested-history');
    });
    history('expeditions',(e,i)=>{
     const scope='expedition['+i+']';
     if(!plain(e)){issues.push(scope+':invalid-shape');return}
     if(!date(e.date)||!instant(e.at))issues.push(scope+':date');
     if(!Number.isInteger(e.version)||e.version<1||e.version>1+(Array.isArray(row.revisions)?row.revisions.length:0))issues.push(scope+':version');
     if(!['issued','void'].includes(e.status))issues.push(scope+':status');
     const mt=check(e.data,asOf,scope+'.data',issues);
     if(!plain(e.data)||e.data.id!==row.id||e.recordId!==row.id||mt!==t||e.model!==t)issues.push(scope+':association');
     if(plain(e.data)&&(Object.hasOwn(e.data,'revisions')||Object.hasOwn(e.data,'expeditions')))issues.push(scope+':nested-history');
     // Trees, signing attribution, reprints and annulments are out of scope for this semantic check.
    });
   }
   return {index,model:t,classification:issues.length?'needs-review':'eligible-fixture',issues:[...new Set(issues)]};
  });
 }
 globalThis.P72DocumentLab=Object.freeze({models,limits,diagnose});
})();
