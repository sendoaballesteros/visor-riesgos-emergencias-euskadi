'use strict';
const core=require('./core.cjs'),{geoDistance}=require('./connectors.cjs');
const URL='https://www.euskadi.eus/web01-a2indust/es/ad31aVigilanciaWar?locale=es';
function calendar(value){const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value||'');if(!m)return null;const iso=`${m[3]}-${m[2]}-${m[1]}`,t=Date.parse(iso);return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===iso?iso:null;}
function jsonArray(html,name){const m=new RegExp('\\bvar\\s+'+name+'\\s*=\\s*(\\[[^\\n\\r]*\\])\\s*;').exec(html);if(!m)throw new Error('Publicación radiológica no reconocida');let raw;try{raw=JSON.parse(m[1]);}catch{throw new Error('Datos radiológicos no reconocidos');}if(!Array.isArray(raw))throw new Error('Listado radiológico no reconocido');return raw;}
function parse(html,boundary,now=Date.now()){
 const raw=jsonArray(html,'ultimasTasasDosis'),today=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(now),items=[],warnings=[];
 for(const r of raw){const s=r.estacion,lat=core.number(s?.latitud),lon=core.number(s?.longitud),measuredDate=calendar(r.fecha),updatedDate=calendar(r.fechaModif),value=core.number(r.valorTasa);
  if(!s?.id||!core.validPoint(lat,lon)||!measuredDate||measuredDate>=today||!updatedDate||updatedDate>today||updatedDate<measuredDate||r.estado!=='A'||s.estado!=='A'){warnings.push('Se omite un registro sin ubicación o fechas válidas.');continue;}
  const inside=core.insideBoundary(lat,lon,boundary),distance=inside?0:geoDistance(lat,lon,boundary);if(distance>50)continue;
  const valid=value!==null&&Number.isFinite(value)&&value>=0,old=Date.parse(today)-Date.parse(measuredDate)>172800000;
  items.push({id:'gv-rad-'+s.id,stationId:String(s.id),name:s.nombreEs,location:/^Desc_/.test(s.descEs)?null:s.descEs,lat,lon,value:valid?value:null,unit:'nSv/h',measuredDate,updatedDate,timePrecision:'day',aggregation:'media diaria',outdated:old,inside,distanceKm:Math.round(distance),source:'Gobierno Vasco · Red de Vigilancia Radiológica Ambiental',url:URL,historyUrl:'https://www.euskadi.eus/ad31aVigilanciaWar/evolucion?stationIdParam='+encodeURIComponent(s.id)});
 }
 if(!items.length)throw new Error('No hay mediciones radiológicas con fecha verificable');
 if(items.some(i=>i.value===null))warnings.push('Hay estaciones sin un valor de tasa válido.');if(items.some(i=>i.outdated))warnings.push('Hay medias de más de dos días; no se consideran la última jornada publicada.');
 return {items,total:items.length,measurementDate:items.every(i=>i.measuredDate===items[0].measuredDate)?items[0].measuredDate:null,updatedDate:items.map(i=>i.updatedDate).sort().at(-1),unit:'nSv/h',timePrecision:'day',aggregation:'media diaria',warnings:[...new Set(warnings)],scope:'Red radiológica del Gobierno Vasco. Medias diarias del día anterior; fechas de medición y modificación sin hora publicada. No son valores instantáneos ni un diagnóstico de emergencia.'};
}
function register({sources,loaders,getRemote,boundary}){
 sources.radiation={name:'Radiación ambiental diaria · Gobierno Vasco',url:URL,ttl:3600000,official:true,nature:'media diaria de tasa de dosis equivalente ambiental H*(10)',coverage:'Estaciones publicadas por la red vasca; incluye un punto próximo en Cerroja',license:'Gobierno Vasco · datos numéricos de consulta pública y atribución; sin licencia específica declarada en la aplicación',units:'nSv/h; media diaria. Fecha de medida y modificación con precisión de día'};
 loaders.radiation=async()=>parse((await getRemote(URL)).text,boundary);
 const historyUrl='https://www.euskadi.eus/ad31aVigilanciaWar/evolucion';
 sources.radiationHistory={...sources.radiation,name:'Histórico radiológico diario · Gobierno Vasco',url:historyUrl,nature:'serie de medias diarias de tasa de dosis H*(10)',coverage:'Histórico publicado de las ocho estaciones, aproximadamente un mes',units:'nSv/h; una media por fecha de calendario, sin hora de medida'};
 loaders.radiationHistory=async()=>parseHistory((await getRemote(historyUrl)).text,boundary);
}
function parseHistory(html,boundary,now=Date.now()){
 const raw=jsonArray(html,'resumenTasas'),today=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(now),items=[],warnings=[];
 for(const group of raw){const s=group.estacion,lat=core.number(s?.latitud),lon=core.number(s?.longitud);if(!s?.id||s.estado!=='A'||!core.validPoint(lat,lon)||!Array.isArray(group.lTasasDosis))continue;const inside=core.insideBoundary(lat,lon,boundary),distance=inside?0:geoDistance(lat,lon,boundary);if(distance>50)continue;const dates=new Map();
  for(const r of group.lTasasDosis){const date=calendar(r.fecha),updatedDate=calendar(r.fechaModif),value=core.number(r.valorTasa);if(String(r.estacion?.id)!==String(s.id)||r.estado!=='A'||!date||date>=today||!updatedDate||updatedDate>today||updatedDate<date){warnings.push('Se han omitido puntos con fechas o estación incoherentes.');continue;}const point={date,updatedDate,value:Number.isFinite(value)&&value>=0?value:null};if(!dates.has(date)||dates.get(date).updatedDate<=updatedDate)dates.set(date,point);}
  const series=[...dates.values()].sort((a,b)=>a.date.localeCompare(b.date)).slice(-45),latest=series.at(-1),outdated=!latest||Date.parse(today)-Date.parse(latest.date)>172800000;
  items.push({id:'gv-rad-'+s.id,stationId:String(s.id),name:s.nombreEs,lat,lon,inside,distanceKm:Math.round(distance),unit:'nSv/h',series,firstDate:series[0]?.date||null,lastDate:latest?.date||null,updatedDate:series.map(p=>p.updatedDate).sort().at(-1)||null,outdated});if(!series.some(p=>p.value!==null))warnings.push('Falta el histórico de alguna estación.');if(outdated)warnings.push('Algún histórico termina hace más de dos días.');
 }
 if(!items.some(i=>i.series.some(p=>p.value!==null)))throw new Error('No hay medias históricas con fechas verificables');return {items,warnings:[...new Set(warnings)],timePrecision:'day',scope:'Medias diarias originales de la red vasca. La resolución diaria permite comparar jornadas y puede ocultar cambios breves. Las fechas sin datos no se completan.'};
}
module.exports={calendar,jsonArray,parse,parseHistory,register};
