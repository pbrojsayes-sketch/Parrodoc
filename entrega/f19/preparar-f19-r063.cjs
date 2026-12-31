'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),candidate='d581a3ef288b9a121491c483fa6659dbbdd15e6b';
const bytes=(rev,p)=>execFileSync('git',['show',rev+':'+p],{cwd:root,maxBuffer:16*1024*1024});
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const expected={
 'index.html':'b3b7d69a07a29b83e14a2bb58acb271995db68658a1e12a16bcd70defe67bd94',
 'sw.js':'6c964c5350bbd52bda14624819f7745cf54bd389e51231c6171eb96b571a30bd',
 'manifest.webmanifest':'8e98e04a56bd5842837f172fd6997ed25e6a5be4ecdbd9bd9e7ca4551ab30564',
 'icon.svg':'490322634ebe60fbd0c20fa60124e5b339551de9920bf145321a5249eed38699'
};
const kit=new Map;
for(const [p,h] of Object.entries(expected)){const b=bytes(candidate,p);assert.equal(sha(b),h);assert(bytes('HEAD',p).equals(b));kit.set(p,b)}
for(const p of ['ParroDoc-F19.ps1','INICIAR_F19.cmd','ABRIR_SIN_SERVIDOR.cmd','FOTO_FICTICIA.png','LEEME_F19.txt','RESULTADO_F19.txt'])kit.set(p,bytes('HEAD','entrega/f19/'+p));
assert.equal(kit.size,10);
const dest=process.argv[2];assert(dest,'Destination required');const out=path.resolve(dest);fs.mkdirSync(out,{recursive:false});
const manifest=[...kit].map(([p,b])=>sha(b)+'  '+p).join('\n')+'\n';
kit.set('SHA256SUMS.txt',Buffer.from(manifest,'utf8'));
for(const [p,b] of kit){const f=path.join(out,p);fs.writeFileSync(f,b,{flag:'wx'});assert(fs.readFileSync(f).equals(b))}
assert.deepEqual(fs.readdirSync(out).sort(),[...kit.keys()].sort());
console.log('R063_KIT_OK 11 exact files, no profile, no data, no deployment');
