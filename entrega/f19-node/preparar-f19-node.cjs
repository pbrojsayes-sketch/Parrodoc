'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const repo=path.resolve(__dirname,'../..'),candidate='d581a3ef288b9a121491c483fa6659dbbdd15e6b',raw=(r,p)=>execFileSync('git',['show',r+':'+p],{cwd:repo,maxBuffer:16*1024*1024});
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const {EXPECTED}=require('../servidor-r062.cjs'),kit=new Map;
for(const [p,[,sha]] of Object.entries(EXPECTED)){const b=raw(candidate,p);assert.equal(hash(b),sha);assert(raw('HEAD',p).equals(b));kit.set(p,b)}
for(const p of ['iniciar-f19.cjs','LEEME_F19_NODE.txt'])kit.set(p,raw('HEAD','entrega/f19-node/'+p));
for(const p of ['FOTO_FICTICIA.png','RESULTADO_F19.txt'])kit.set(p,raw('HEAD','entrega/f19/'+p));
const server='entrega/servidor-r062.cjs';assert(raw('HEAD',server).equals(raw(candidate,server)));kit.set(server,raw(candidate,server));
kit.set('SHA256SUMS.txt',Buffer.from([...kit].map(([p,b])=>hash(b)+'  '+p).join('\n')+'\n'));
const out=path.resolve(process.argv[2]);fs.mkdirSync(out,{recursive:false});fs.mkdirSync(path.join(out,'entrega'));
for(const [p,b] of kit){const dest=path.join(out,p);fs.writeFileSync(dest,b,{flag:'wx'});assert(fs.readFileSync(dest).equals(b))}
assert.equal(kit.size,10);console.log('R063A_KIT_OK 10 files; no CMD, PowerShell, profile, secret, data or release');
