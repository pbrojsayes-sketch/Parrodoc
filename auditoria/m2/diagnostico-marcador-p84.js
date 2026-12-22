/* P8.4: diagnóstico experimental de observaciones V2.
 * No lee ni escribe almacenamiento, no recupera transacciones, no autentica marcadores
 * legados. Toda observación de marcador presente requiere detener la aplicación automática.
 * Los límites de ensayo no son una política de producción.
 */
(function(root){
 'use strict';
 const limit=1024*1024,known=['parish','place','priest','diocese','contact','locality'];
 const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
 const sameKeys=(o,keys)=>JSON.stringify(Object.keys(o).sort())===JSON.stringify(keys.slice().sort());
 const out=(classification,code)=>Object.freeze({classification,code,applyAllowed:false});
 function classify(present,raw,marker){
  if(typeof present!=='boolean')return out('reject','observation');
  if(!(raw===null||typeof raw==='string'&&raw.length>0))return out('reject','canonical-shape');
  if(!present)return out('no-pending-marker','absent');
  if(!plain(marker))return out('reject','marker-shape');
  const deletion=Object.hasOwn(marker,'deleteArchive');
  if(!sameKeys(marker,deletion?['raw','config','deleteArchive']:['raw','config']))return out('reject','marker-keys');
  if(marker.raw!==raw)return out('reject','raw-mismatch');
  if(deletion){
   if(marker.deleteArchive!==true||raw!==null||marker.config!==null)return out('reject','delete-shape');
   return out('needs-review','unauthenticated-delete-marker');
  }
  if(raw===null)return out('reject','restore-without-canonical');
  if(marker.config!==null){
   if(typeof marker.config!=='string')return out('reject','config-type');
   if(marker.config.length>limit)return out('needs-review','diagnostic-limit');
   let config;try{config=JSON.parse(marker.config)}catch{return out('reject','config-json')}
   if(!plain(config))return out('reject','config-shape');
   if(known.some(k=>Object.hasOwn(config,k)&&typeof config[k]!=='string')||Object.hasOwn(config,'letterhead')&&typeof config.letterhead!=='boolean'||Object.hasOwn(config,'logo')&&(typeof config.logo!=='string'||config.logo!==''&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(config.logo)))return out('reject','config-field');
   if(Object.keys(config).some(k=>![...known,'logo','letterhead'].includes(k)))return out('needs-review','config-extra-field');
  }
  // Structural consistency does not prove authenticity, authority, provenance, freshness,
  // or the correctness of a particular institutional configuration.
  return out('needs-review','unauthenticated-restore-marker');
 }
 const api=Object.freeze({classify,limits:Object.freeze({configChars:limit})});
 if(typeof module==='object'&&module.exports)module.exports=api;else root.P84MarkerLab=api;
})(globalThis);
