(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./location-data.js'));else root.PortusData=factory(root.LocationData);})(typeof window!=='undefined'?window:globalThis,function(LocationData){
 'use strict';
 const fields=new Set(['Hm0','Hmax','Tp','Tm02','MeanDir','MeanDirPeak','MeanDir180','WindSpeed','WindSpeedMax','WindDir','WindDir180','AirPressure','AirTemp','WaterTemp','CurrentSpeed','CurrentDir','Salinity']);
 function url(chart,kind){try{const u=new URL(chart.url),value=u.searchParams.get(kind==='prediction'?'var':'params'),dir=u.searchParams.get(kind==='prediction'?'dirVar':'dirParams');if(u.protocol!=='https:'||u.hostname!=='portus.puertos.es'||u.username||u.password||u.hash||u.pathname!=='/PortusData/'+(kind==='prediction'?'predChart':'rtChart')||!/^\d+$/.test(u.searchParams.get(kind==='prediction'?'code':'station')||'')||!value||[...value.split(','),...(dir?dir.split(','):[])].some(v=>!fields.has(v)))return null;return u.href;}catch{return null;}}
 function sorted(items){return [...items].sort((a,b)=>(a.province==='Bizkaia'?0:1)-(b.province==='Bizkaia'?0:1)||a.name.localeCompare(b.name,'es')||(a.kind||'').localeCompare(b.kind||'','es'));}
 function selectZone(items,reference,selectedId,fallbackId){
  const manual=items.find(z=>z.id===selectedId);if(manual)return manual;
  const valid=p=>[p?.lat,p?.lon].every(Number.isFinite)&&Math.abs(p.lat)<=90&&Math.abs(p.lon)<=180;
  if(valid(reference)){let closest=null,best=Infinity;for(const zone of items){if(!valid(zone))continue;const km=LocationData.distance(reference,zone);if(km<best){closest=zone;best=km;}}if(closest)return closest;}
  return items.find(z=>z.id===fallbackId)||items[0]||null;
 }
 function references(data,zone,chart,kind){const keys=kind==='prediction'?(chart.schemes||[]).map(s=>'prediction:'+zone.model.id+':'+s):['measurement:'+zone.id+':'+chart.variable];return keys.map(k=>data?.metadata?.[k]||{referenceAt:null,checkedAt:null,error:'Fecha no disponible'});}
 function status(data,zone,chart,kind,source={},now=Date.now()){
  const rows=references(data,zone,chart,kind),valid=(t,future=120000)=>{const n=typeof t==='string'?Date.parse(t):NaN;return Number.isFinite(n)&&n<=now+future?n:null;},times=rows.map(r=>valid(r.referenceAt,kind==='prediction'?1209600000:120000)),ends=rows.map(r=>valid(r.validUntilAt,1209600000)),checks=rows.map(r=>valid(r.checkedAt)),referenceAt=times.length&&times.every(t=>t!==null)?new Date(Math.min(...times)).toISOString():null,validUntilAt=kind==='prediction'&&ends.length&&ends.every(t=>t!==null)?new Date(Math.min(...ends)).toISOString():null,checkedAt=checks.length&&checks.every(t=>t!==null)?new Date(Math.min(...checks)).toISOString():null,old=kind==='prediction'?validUntilAt&&now>Date.parse(validUntilAt):referenceAt&&now-Date.parse(referenceAt)>Math.max(5400000,Number(zone.cadenceMinutes||60)*180000),failed=source.error||source.state==='stale'||source.state==='unavailable'||rows.some(r=>r.error)||!checkedAt||now-Date.parse(checkedAt)>900000,missing=!referenceAt||kind==='prediction'&&!validUntilAt||rows.some(r=>r.hasData===false);
  return {referenceAt,validUntilAt,checkedAt,level:missing?'unknown':old?'old':failed?'unchecked':'available',label:missing?'Sin fecha o lectura verificable':old?'Datos antiguos':failed?'Actualización pendiente de verificar':kind==='prediction'?'Predicción · periodo publicado':'Medición · referencia publicada',incident:kind==='measurement'?zone.incident||null:null};
 }
 return {url,sorted,selectZone,references,status};
});
