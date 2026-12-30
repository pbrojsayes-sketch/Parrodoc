'use strict';
// Retain all historical R05.2 P95/P104 assertions against exactly the reviewed bytes.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process'),kit=require('./compatibilidad-csp-r052.cjs');
const root=path.resolve(__dirname,'../..'),commit='c4308b735bfe2df819e5ca04d5c1c67eaff5600c';
async function snapshot(fn){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'parrodoc-r052-historical-'));
 try{
  for(const file of Object.keys(kit.FILES))fs.writeFileSync(path.join(dir,file),execFileSync('git',['show',commit+':'+file],{cwd:root,maxBuffer:8*1024*1024}));
  return await fn(dir);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
}
const createP95Lab=mode=>snapshot(dir=>kit.createP95Lab(mode,dir));
const verifyHistoricalR052=()=>snapshot(dir=>kit.verifyP95Resources(dir));
module.exports={createP95Lab,verifyHistoricalR052,PAGE_STYLES:kit.PAGE_STYLES};
