const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const path=require('node:path');const html=fs.readFileSync(path.resolve(__dirname,'../../index.html'),'utf8');const matches=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];assert.equal(matches.length,1);const s=matches[0][1];const cut=(a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i);return s.slice(i,j)};
const context=vm.createContext({crypto:require('node:crypto').webcrypto,TextEncoder,TextDecoder,Uint8Array,atob,btoa,assert,console});
const code=`const vaultId='parrodoc.vault.v1',configId='config',archiveKey='archive',m2IdlePreference='idle',storageKey='@vault-v2',enc=new TextEncoder(),dec=new TextDecoder(),recordKeys=['person'],configKeys=['parish'];const map=new Map(),localStorage={getItem:k=>map.get(k)??null};`+
cut('const b64=a=>','async function persistRows')+
cut('function rcLegacyConfigShape','async function rcPendingRestore')+
cut('function rcDeleteLocalKeys','async function rcDeleteInventory')+
cut('async function rcSealDelete','async function m2DeleteLocal')+
cut('function issueCheckRows','const issueValidate=validateBackup;')+
cut('const issueUnseal=unseal;','function issueRow()')+
`(async()=>{
const salt=crypto.getRandomValues(new Uint8Array(16)),k=await derive('fixture credential',salt),wrong=await derive('wrong fixture credential',salt),rows=[{id:'fixture',person:'source'}],source=await seal(rows,k,salt,'fixture'),target=await seal([{id:'fixture',person:'target'}],k,salt,'fixture');
assert.equal(rcPendingKind(source),null);assert.equal(JSON.stringify(await unseal(source,k)),JSON.stringify(rows));
for(const kind of ['restore-config-v2','delete-archive-v2']){
 const anchor=await rcAnchorPending(kind==='restore-config-v2'?target:source,k,kind);
 const marker=kind==='restore-config-v2'?await rcSealRestore(anchor,source,'rev',{before:null,after:'{"parish":"fiction"}'},k,()=>true):await rcSealDelete(anchor,source,'rev',['@vault-v2'],[null,null,null,null,null],k,()=>{});
 assert.equal(rcPendingKind(anchor),kind);assert.equal(marker.kind,kind);
 const aad=kind==='restore-config-v2'?rcRestoreAAD:rcDeleteAAD;
 const payload=await m2DecryptJSON({name:'AES-GCM',iv:bytes(marker.iv),additionalData:await aad(anchor)},k,bytes(marker.ct));assert.equal(payload.source,source);
 assert.equal(JSON.stringify(marker).includes(source),false);await assert.rejects(unseal(anchor,k));await assert.rejects(unseal(anchor,wrong,kind));
 assert.equal((await unseal(anchor,k,kind))[0].person,kind==='restore-config-v2'?'target':'source');
 const invalid=await seal([{id:'fixture',person:'invalid',expeditions:'not-an-array'}],k,salt,'fixture',kind);await assert.rejects(unseal(invalid,k,kind),/Expediciones inválidas/);
 const strip=JSON.parse(anchor);delete strip.pending;await assert.rejects(unseal(JSON.stringify(strip),k));
 const alter=JSON.parse(anchor);alter.pending.id='01234567-89ab-4def-8abc-0123456789ab';await assert.rejects(unseal(JSON.stringify(alter),k,kind));
 const other=kind==='restore-config-v2'?'delete-archive-v2':'restore-config-v2';const cross=JSON.parse(anchor);cross.pending.kind=other;await assert.rejects(unseal(JSON.stringify(cross),k,other));
 await assert.rejects(m2DecryptJSON({name:'AES-GCM',iv:bytes(marker.iv),additionalData:await aad(source)},k,bytes(marker.ct)));
 assert(!rcMarkerShape({...marker,kind:kind.replace(/v2$/,'v1')},kind));
}
console.log('R022C3F1_FINAL_WRAPPER_CRYPTO_OK validation of expeditions preserved, ordinary V2, both anchored kinds, encrypted exact source, ordinary open denied, stripped/id/kind modifications denied, wrong credential, marker bound to exact anchor');
})()`;
vm.runInContext(code,context).catch(e=>{console.error(e);process.exitCode=1});
