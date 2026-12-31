'use strict';
const catalog=require('./public/data/portus-catalog.json');
const API='https://portus.puertos.es/portussvr/api/',POEM='https://poem.puertos.es/portus/ForecastData/';
function observation(raw,variable,now=Date.now()){
 if(!raw||!Array.isArray(raw.datos)||!(raw.fecha==null||typeof raw.fecha==='string'))throw Error('Metadatos de medición no reconocidos');
 const match=/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2})(?:\.\d+)?$/.exec(raw.fecha||''),t=match?Date.parse(match[1]+'T'+match[2]+'Z'):NaN,hasData=raw.datos.some(d=>d.variable===variable&&!d.averia&&(typeof d.valor==='number'||typeof d.valor==='string'&&d.valor.trim()!=='')&&Number.isFinite(Number(d.valor)));
 return {referenceAt:hasData&&Number.isFinite(t)&&new Date(t).toISOString().slice(0,19)===match[1]+'T'+match[2]&&t<=now+120000?new Date(t).toISOString():null,hasData};
}
function forecast(raw,now=Date.now()){if(!Array.isArray(raw)||!raw.length||raw.some((r,i)=>!Array.isArray(r)||r.length<2||!Number.isFinite(r[0])||r[0]<=0||r[0]*1000>now+1209600000||i>0&&r[0]<=raw[i-1][0]))throw Error('Periodo de previsión no reconocido');const rows=raw.filter(r=>r.slice(1).some(v=>typeof v==='number'&&Number.isFinite(v)));return {referenceAt:rows.length?new Date(rows[0][0]*1000).toISOString():null,validUntilAt:rows.length?new Date(rows.at(-1)[0]*1000).toISOString():null,hasData:!!rows.length};}
function retain(previous,error,now=Date.now()){return {referenceAt:previous?.referenceAt||null,validUntilAt:previous?.validUntilAt||null,hasData:previous?.hasData??false,checkedAt:previous?.checkedAt||null,attemptedAt:new Date(now).toISOString(),error:String(error?.message||error)};}
function register({sources,loaders,getRemote,load,pool}){
 sources.portus={name:'Costa · gráficas oficiales de Portus',url:'https://portus.puertos.es/',ttl:300000,schemaVersion:2,official:true,nature:'catálogo de gráficas oficiales y fechas de medición o validez prevista; consulta separada',coverage:'36 ubicaciones costeras de Bizkaia y Gipuzkoa y nueve estaciones próximas. Disponibilidad por parámetro.',units:'Gráficas con sus unidades y fechas en UTC/GMT; referencias de fecha del visor en hora local',license:'Gráficas originales de Puertos del Estado insertadas según su documentación, con sus controles y atribuciones. No se redistribuyen series descargadas.'};
 loaders.portus=async()=>{
  const previous=load('portus').data?.metadata||{},metadata={},requests=new Map();
  for(const s of catalog.stations)for(const c of s.charts)requests.set('measurement:'+s.id+':'+c.variable,{kind:'measurement',station:s.id,variable:c.variable});
  for(const s of catalog.forecasts)for(const c of s.charts)for(const scheme of c.schemes)requests.set('prediction:'+s.model.id+':'+scheme,{kind:'prediction',model:s.model.id,scheme,fields:new URL(c.url).searchParams.get('var')});
  await pool([...requests],4,async([key,r])=>{try{let parsed;if(r.kind==='measurement'){const raw=JSON.parse((await getRemote(API+'lastData/station/'+r.station+'?locale=es',{method:'POST',body:JSON.stringify([r.variable]),contentType:'application/json',maxBytes:200000})).text);parsed=observation(raw,r.variable);}else parsed=forecast(JSON.parse((await getRemote(POEM+encodeURIComponent(r.scheme)+'/forecast?'+new URLSearchParams({code:r.model,fields:'Datetime,'+r.fields}),{maxBytes:200000})).text));const now=new Date().toISOString();metadata[key]={...parsed,checkedAt:now,attemptedAt:now,error:null};}catch(e){metadata[key]=retain(previous[key],e);}});
  const values=Object.values(metadata);if(!values.some(v=>!v.error))throw Error('No se han podido renovar las fechas de Portus');
  return {schemaVersion:2,catalog,metadata,warnings:values.some(v=>v.error)?['Hay fechas de Portus que no se han podido renovar; se conserva su última referencia válida.']:[],scope:'Las gráficas se cargan directamente desde Puertos del Estado. Una respuesta del catálogo no confirma la carga o actualidad de cada serie. Los puntos de predicción no representan el detalle de una playa.'};
 };
}
module.exports={observation,forecast,retain,register};
