'use strict';
const W=require('./public/weather-data.js'),core=require('./core.cjs');
function point(params,boundary){const lat=core.number(params.get('lat')),lon=core.number(params.get('lon')),id=params.get('id'),name=params.get('name');if(!/^(?:town-\d{2}-\d{3}|geo-\d+|bilbao|donostia|vitoria)$/.test(id||'')||!name||name.length>100||!core.insideBoundary(lat,lon,boundary))throw Object.assign(new Error('Localidad no válida de Euskadi'),{code:400});return {id,name,lat,lon};}
function register({resource,getRemote,boundary}){return {
 forecast:async params=>{const p=point(params,boundary),url=W.url(p);return resource('forecast-town-rain-v3-'+p.id+'-'+p.lat.toFixed(5)+'-'+p.lon.toFixed(5),{spec:{name:'Predicción · '+p.name,url:'https://open-meteo.com/en/docs',ttl:900000,nature:'predicción de modelos',license:'Open-Meteo · datos CC BY 4.0; API gratuita no comercial',coverage:'Celda del modelo para '+p.name},loader:async()=>({city:W.parse(JSON.parse((await getRemote(url)).text),p),scope:'Predicción por modelos; no observación de una estación.'})});},
 search:async query=>{const q=String(query||'').trim();if(q.length<3||q.length>80)throw Object.assign(new Error('Escribe entre 3 y 80 caracteres'),{code:400});const d=await getRemote('https://geocoding-api.open-meteo.com/v1/search?'+new URLSearchParams({name:q,count:'20',language:'es',format:'json',countryCode:'ES'}));return {items:W.searchResults(JSON.parse(d.text)).filter(p=>core.insideBoundary(p.lat,p.lon,boundary)),checkedAt:new Date().toISOString()};}
};}
module.exports={point,register};
