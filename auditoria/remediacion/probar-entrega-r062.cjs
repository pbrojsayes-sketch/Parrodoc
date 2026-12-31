'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {verifiedResources,createDelivery,DOC_POLICY,EXPECTED}=require('../../entrega/servidor-r062.cjs');
(async()=>{
 const root=path.resolve(__dirname,'../..'),resources=verifiedResources(root),worker=resources.get('sw.js').bytes.toString(),html=resources.get('index.html').bytes.toString();
 assert.equal(resources.size,4);for(const k of ['index.html','manifest.webmanifest','icon.svg'])assert(worker.includes(EXPECTED[k][1]));
 assert(!/<[^>]+\s(?:style|onclick)=["']/i.test(html.split('<script>')[0]));
 const contract=await createDelivery({prefix:'/fixture/'});
 try{
  for(const [name,{type,bytes}] of resources){
   const r=await fetch(contract.base+name);assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),type);assert(Buffer.from(await r.arrayBuffer()).equals(bytes));
   if(name==='index.html')assert.equal(r.headers.get('content-security-policy'),DOC_POLICY);
  }
  for(const url of [contract.base+'unknown',contract.base+'index.html?query=1',contract.origin+'/outside'])assert.equal((await fetch(url)).status,404);
  assert.equal((await fetch(contract.base,{method:'POST'})).status,404);
 }finally{await contract.close()}
 console.log('R062_DELIVERY_CONTRACT_OK exact sha256 resources and headers, closed paths, GET/HEAD only');
})().catch(e=>{console.error(e);process.exitCode=1});
