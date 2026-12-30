'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=fs.readFileSync(path.resolve(__dirname,'../../index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const logic=src.slice(src.indexOf('const rcSecurityCatalog='),src.indexOf('function rcSecurityClear()'));
assert(logic.length>2000);
const exact=src.match(/function rcAtomicExact\(o,keys\)\{[^\n]+\}/)[0];
const result=vm.runInNewContext(exact+'\nfunction rcAtomicEnvelope(raw){return JSON.parse(raw)}\n'+logic+`
 const raw=JSON.stringify({revision:'fixture-one'}),other=JSON.stringify({revision:'fixture-two'});let a={},b={},c={},d={};
 rcSecurityQueue(raw,'auth-denied');rcSecurityQueue(raw,'auth-denied');rcSecurityQueue(raw,'invalid-value');
 rcSecurityCarry(a,undefined,raw,'enabled');rcSecurityCarry(b,a.security,raw,'restore');rcSecurityCarry(c,b.security,other,'credential-rotated');
 for(let n=0;n<30;n++)rcSecurityQueue(raw,n%2?'lock':'session');
 rcSecurityCarry(d,c.security,raw,'restore');
 const limits={pending:rcSecurityPending.events.length,retention:rcSecurityLimit};
 rcSecurityForget(other);const preserved=!!rcSecurityPending;rcSecurityForget(raw);
 JSON.stringify({a:a.security,b:b.security,c:c.security,d:d.security,limits,preserved,forgotten:rcSecurityPending===null,valid:rcSecurityShape(d.security),rejectExtra:!rcSecurityShape({version:1,events:[{day:1,kind:'lock',result:'observed',count:1,secret:'ficticio'}]})})
 `,{structuredClone,Date,JSON,Object,Number,Array});
const x=JSON.parse(result);
assert.deepEqual(x.a.events.map(e=>e.kind),['enabled']);
assert.deepEqual(x.b.events.map(e=>e.kind),['enabled','auth-denied','restore']);assert.equal(x.b.events[1].count,2);
assert.deepEqual(x.c.events.map(e=>e.kind),['enabled','auth-denied','restore','credential-rotated']);assert.equal(x.d.events.length,25);
assert.deepEqual(x.limits,{pending:20,retention:100});assert(x.valid&&x.rejectExtra&&x.preserved&&x.forgotten);
console.log('R052_SCHEMA_OK closed schema, bounded pending queue and revision isolation; synthetic only');
