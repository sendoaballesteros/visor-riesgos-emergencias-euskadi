'use strict';
const D=require('./public/official-warnings-data.js');
async function collect(getRemote,pool,now=Date.now()){
 const response=await getRemote(D.FEED,{maxBytes:2500000,timeout:15000});
 if(response.finalUrl&&response.finalUrl!==D.FEED)throw Error('Redirección inesperada del canal de avisos');
 const feed=D.parseFeed(response.text,now),warnings=[...feed.warnings],urls=[...new Set(feed.entries.map(e=>e.url))];
 if(urls.length>60)throw Error('Demasiados mensajes CAP para las nueve zonas');
 const messages=await pool(urls,3,async url=>{
  try{const r=await getRemote(url,{maxBytes:350000,timeout:12000});if(r.finalUrl&&r.finalUrl!==url)throw Error('Redirección CAP inesperada');const message=D.parseCAP(r.text,now),expected=feed.entries.filter(e=>e.url===url);if(expected.some(e=>e.identifier&&e.identifier!==message.identifier))throw Error('Identificador CAP diferente al del canal');if(message.messageType!=='Cancel'&&expected.some(e=>!message.items.some(i=>i.zoneId===e.zoneId)))throw Error('El CAP no contiene la zona anunciada');return {...message,items:message.items.map(i=>({...i,capUrl:url}))};}
  catch(error){warnings.push('No se pudo leer un aviso: '+error.message);return null;}
 });
 if(urls.length&&messages.every(m=>!m))throw Error('No se ha podido confirmar ningún aviso CAP de Euskadi');
 const valid=messages.filter(Boolean),items=D.combine(valid);
 return {schemaVersion:1,items,feedUpdatedAt:feed.feedUpdatedAt,latestIssuedAt:valid.map(m=>m.issuedAt).sort().at(-1)||null,confirmedEmpty:items.length===0&&warnings.length===0,warnings,coverage:'Nueve zonas Meteoalerta de Euskadi: siete terrestres y dos costeras. Avisos emitidos por AEMET; distribución de Meteoalarm.',scope:'Avisos previstos, no observaciones de daños. Se distinguen vigentes y próximos (72 h). No sustituye a Euskalmet ni a las indicaciones del 112.',rights:'AEMET, vía EUMETNET – MeteoAlarm. CC BY 4.0 equivalente con condiciones adicionales.',terms:D.TERMS,disclaimer:D.DISCLAIMER};
}
function register({sources,loaders,getRemote,pool}){
 sources.meteoWarnings={name:'Avisos por zonas · AEMET / Meteoalarm',url:D.FEED,ttl:300000,schemaVersion:1,official:true,nature:'avisos oficiales previstos con periodo de vigencia; no observaciones',coverage:'Euskadi: siete zonas terrestres y dos costeras de AEMET',units:'Niveles amarillo, naranja y rojo; horas de Europe/Madrid',license:'AEMET, vía EUMETNET – MeteoAlarm. CC BY 4.0 equivalente y condiciones de Meteoalarm; cartografía © AEMET, uso con atribución. No es un servicio operativo de alertas.'};
 loaders.meteoWarnings=()=>collect(getRemote,pool);
}
module.exports={collect,register};
