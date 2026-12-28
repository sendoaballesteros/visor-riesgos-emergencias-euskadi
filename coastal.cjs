'use strict';
const zones=[
 ['bilbao','Bilbao / Getxo',43.40,-3.08],['plentzia','Plentzia / Gorliz',43.45,-2.95],['bakio','Bakio',43.47,-2.81],['bermeo','Bermeo / Mundaka',43.45,-2.68],['lekeitio','Lekeitio',43.39,-2.50],['ondarroa','Ondarroa / Mutriku',43.35,-2.39],['deba','Deba',43.33,-2.35],['getaria','Zumaia / Getaria',43.34,-2.23],['zarautz','Zarautz / Orio',43.32,-2.10],['pasaia','Donostia / Pasaia',43.36,-1.96],['hondarribia','Hondarribia',43.40,-1.79]
].map(([id,name,lat,lon])=>({id,name,lat,lon}));
const marineVars={wave_height:'m',wave_direction:'°',wave_period:'s',sea_surface_temperature:'°C',swell_wave_height:'m',swell_wave_period:'s',swell_wave_direction:'°'};
const weatherVars={wind_speed_10m:'km/h',wind_gusts_10m:'km/h',wind_direction_10m:'°',temperature_2m:'°C',pressure_msl:'hPa',precipitation:'mm',visibility:'m'};
function urls(){const shared={latitude:zones.map(z=>z.lat).join(','),longitude:zones.map(z=>z.lon).join(','),timezone:'GMT',forecast_days:'3',cell_selection:'sea'};return {marine:'https://marine-api.open-meteo.com/v1/marine?'+new URLSearchParams({...shared,hourly:Object.keys(marineVars).join(',')}),weather:'https://api.open-meteo.com/v1/forecast?'+new URLSearchParams({...shared,hourly:Object.keys(weatherVars).join(','),wind_speed_unit:'kmh'})};}
function valid(key,v){return typeof v==='number'&&Number.isFinite(v)&&(key.endsWith('direction')||key==='wind_direction_10m'?v>=0&&v<=360:key==='sea_surface_temperature'?v>=-3&&v<=50:key==='temperature_2m'?v>=-70&&v<=60:v>=0);}
function parsePart(raw,vars){
 if(!Array.isArray(raw)||raw.length!==zones.length)throw new Error('Número de zonas costeras no reconocido');
 return raw.map((r,i)=>{
  if(r.location_id!=null&&r.location_id!==i)throw new Error('Orden de zonas costeras no reconocido');
  if(!Number.isFinite(r.latitude)||!Number.isFinite(r.longitude)||Math.abs(r.latitude-zones[i].lat)>.6||Math.abs(r.longitude-zones[i].lon)>.6||r.utc_offset_seconds!==0||!Array.isArray(r.hourly?.time))throw new Error('Celda o calendario costero no reconocido');
  const times=r.hourly.time.map(t=>/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(t)?Date.parse(t+'Z'):NaN);
  if(!times.length||times.some((t,j)=>!Number.isFinite(t)||j>0&&t<=times[j-1]))throw new Error('Serie costera no reconocida');
  const hourly={time:times.map(t=>new Date(t).toISOString())};
  for(const [key,unit]of Object.entries(vars)){const values=r.hourly[key],ok=Array.isArray(values)&&values.length===times.length&&r.hourly_units?.[key]===unit;hourly[key]=times.map((_,j)=>ok&&valid(key,values[j])?values[j]:null);}
  return {latitude:r.latitude,longitude:r.longitude,hourly,units:vars,modelRunAt:null};
 });
}
function combine(marine,weather){return zones.map((zone,i)=>({...zone,marine:marine?.[i]||null,weather:weather?.[i]||null})).filter(z=>[z.marine,z.weather].some(p=>p&&Object.entries(p.hourly).some(([k,vs])=>k!=='time'&&vs.some(Number.isFinite))));}
function register({sources,loaders,getRemote}){
 sources.coastal={name:'Costa por zonas · Open-Meteo',url:'https://open-meteo.com/en/docs/marine-weather-api',ttl:3600000,nature:'predicción horaria de modelos marinos y atmosféricos; no medición',official:false,coverage:'Once sectores de la costa de Bizkaia y Gipuzkoa; celda del modelo indicada por variable',units:'Olas en m; periodos en s; temperatura en °C; viento en km/h; direcciones de procedencia en grados',license:'Datos CC BY 4.0, atribución Open-Meteo y proveedores; API gratuita de uso no comercial'};
 loaders.coastal=async()=>{const request=urls(),results=await Promise.allSettled(Object.entries(request).map(async([key,url])=>parsePart(JSON.parse((await getRemote(url)).text),key==='marine'?marineVars:weatherVars)));const items=combine(results[0].status==='fulfilled'?results[0].value:null,results[1].status==='fulfilled'?results[1].value:null);if(!items.length)throw new Error('Sin predicciones costeras válidas');return {items,scope:'Sectores orientativos frente a la costa, sin resolución de playa o puerto. Predicción de modelos; no apta para navegación. Hora de validez y consulta separadas. La API no indica la hora de ejecución del modelo.',warnings:results.flatMap((r,i)=>r.status==='rejected'?['No se ha podido obtener la predicción '+(i?'atmosférica':'marina')+'.']:[])};};
}
module.exports={zones,urls,parsePart,combine,register,marineVars,weatherVars};
