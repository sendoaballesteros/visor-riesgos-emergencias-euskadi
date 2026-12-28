'use strict';
const domain=require('./public/domain.js');
const DAY=86400000;
function geoDistance(lat,lon,boundary){
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return Infinity;
 let best=Infinity;const scale=Math.cos(lat*Math.PI/180),px=lon*scale,py=lat;
 for(const f of boundary.features){const polys=f.geometry.type==='MultiPolygon'?f.geometry.coordinates:[f.geometry.coordinates];for(const rings of polys)for(const ring of rings)for(let i=1;i<ring.length;i++){const a=ring[i-1],b=ring[i],ax=a[0]*scale,ay=a[1],dx=b[0]*scale-ax,dy=b[1]-ay,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1))),dist=Math.hypot(px-ax-t*dx,py-ay-t*dy)*111.195;if(dist<best)best=dist;}}
 return best;
}
function register(ctx){
 const {sources,loaders,getRemote,pool,core,boundary}=ctx;
 const spec=(name,url,ttl,nature,official,extra={})=>({name,url,ttl,nature,official,coverage:'Euskadi o ámbito señalado en la ficha',...extra});
 Object.assign(sources,{
  forecast:spec('Predicción meteorológica · Open-Meteo','https://open-meteo.com/en/docs',900000,'predicción por modelos; no observación de estación',false,{schemaVersion:3,license:'Datos CC BY 4.0; API gratuita para uso no comercial'}),
  marine:spec('Predicción de nivel y oleaje · Open-Meteo / Copernicus','https://open-meteo.com/en/docs/marine-weather-api',3600000,'predicción numérica costera; cero MSL',false,{license:'CC BY 4.0; precisión limitada junto a la costa'}),
  mesh:spec('Meshtastic · MeshMap','https://meshmap.net/nodes.json',600000,'ubicaciones públicas declaradas por nodos MQTT',false,{license:'Servicio público; condiciones de redistribución a confirmar antes de una publicación amplia'}),
  heat:spec('Focos térmicos · NASA FIRMS MODIS','https://firms.modaps.eosdis.nasa.gov/data/active_fire/modis-c6.1/csv/MODIS_C6_1_Europe_24h.csv',900000,'detección satelital; no incendio confirmado',true,{license:'NASA FIRMS; atribución NASA LANCE / FIRMS, MODIS'}),
  v16:spec('V16 · DGT NAP DATEX II 3.7','https://nap.dgt.es/datex2/v3/dgt/SituationPublication/datex2_v37.xml',300000,'avisos viarios publicados con referencia explícita V16',true),
  dea:spec('Registro de DEA · Gobierno Vasco / geoEuskadi','https://www.geo.euskadi.eus/geoeuskadi/rest/services/U11/SALUD_CAS/MapServer/122',86400000,'registro de instalaciones; disponibilidad técnica no verificada',true),
  radiation:spec('Radiación gamma ambiental · CSN REA','https://rea.csn.es/rea-api/V1.0/mapa/estaciones',600000,'medición oficial de tasa gamma; fecha en la serie',true),
  esalert:spec('ES-Alert · fuentes públicas de consulta','https://ran-vmap.proteccioncivil.es/',300000,'acceso al visor oficial; no receptor Cell Broadcast',true),
  segments:spec('Segmentos de tráfico · proveedor configurable','https://opendata.euskadi.eus/api-traffic/?api=traffic',300000,'velocidad y referencia por tramo cuando estén disponibles',false),
  spaceScales:spec('Escalas y avisos · NOAA SWPC','https://services.swpc.noaa.gov/products/noaa-scales.json',300000,'indicadores globales y avisos oficiales',true),
  approaches:spec('Asteroides próximos · NASA JPL CNEOS','https://ssd-api.jpl.nasa.gov/cad.api',86400000,'predicción orbital científica; no alerta automática de impacto',true)
 });
 sources.capitalObservations=spec('Observaciones de las capitales · Euskalmet','https://www.euskalmet.euskadi.eus/observacion/datos-de-estaciones/',300000,'medición de estaciones de referencia',true);
 loaders.capitalObservations=async()=>{
  const date=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),parts=date.split('-');
  const cities=await pool([['bilbao','C03A','Zorrotza'],['donostia','C007','Santa Clara'],['vitoria','C040','Gasteiz']],3,async([id,station,name])=>{const url=`https://www.euskalmet.euskadi.eus/vamet/stations/readings/${station}/${parts[0]}/${parts[1]}/${parts[2]}/webmet00-readingsData.json`;try{const r=await getRemote(url);return {id,station,name,...domain.readings(JSON.parse(r.text),date),lastModified:r.lastModified,error:null};}catch(e){return {id,station,name,measurements:[],error:e.message};}});
  return {cities,scope:'Estaciones de referencia próximas a las capitales, no medición uniforme de toda la ciudad. Horas originales sin zona explícita.',warnings:cities.some(c=>c.error)?['Falta alguna estación de referencia.']:[]};
 };
 loaders.forecast=async()=>{
  const q=new URLSearchParams({latitude:'43.263,43.318,42.85',longitude:'-2.935,-1.982,-2.672',current:'temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m',hourly:'temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation_probability,precipitation,rain,showers,snowfall,snow_depth,weather_code,pressure_msl,cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m,freezing_level_height,uv_index,uv_index_clear_sky,is_day',daily:'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,uv_index_clear_sky_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max',timezone:'GMT',forecast_days:'7',past_days:'1'});
  const raw=JSON.parse((await getRemote('https://api.open-meteo.com/v1/forecast?'+q)).text);if(!Array.isArray(raw)||raw.length!==3||raw.some(d=>!d.hourly?.time?.length))throw new Error('Predicción de capitales no reconocida');
  const cities=[['bilbao','Bilbao',43.263,-2.935],['donostia','Donostia / San Sebastián',43.318,-1.982],['vitoria','Vitoria-Gasteiz',42.85,-2.672]];
  return {schemaVersion:3,cities:raw.map((r,i)=>require('./public/weather-data.js').parse(r,{id:cities[i][0],name:cities[i][1],lat:cities[i][2],lon:cities[i][3]})),generatedAt:null,scope:'Tres capitales. La resolución efectiva depende de los modelos combinados por Open-Meteo. Los valores current también proceden de modelos.'};
 };
 loaders.marine=async()=>{
  const url='https://marine-api.open-meteo.com/v1/marine?latitude=43.4,43.34&longitude=-3.08,-1.93&hourly=sea_level_height_msl,wave_height,wave_direction,wave_period,sea_surface_temperature&current=sea_level_height_msl,wave_height,wave_direction,wave_period&timezone=GMT&forecast_days=7';
  const raw=JSON.parse((await getRemote(url)).text);if(!Array.isArray(raw)||raw.length!==2)throw new Error('Predicción marítima no reconocida');
  return {items:raw.map((r,i)=>({...r,id:i?'pasaia':'bilbao',name:i?'Entorno de Donostia / Pasaia':'Entorno del puerto de Bilbao',nature:'predicción de modelo',reference:'Nivel medio global del mar (MSL). No coincide necesariamente con el cero de los mareógrafos.',resolution:'Aproximadamente 8 km para nivel y mareas; precisión limitada en costa.'})),scope:'Predicción de nivel con mareas y otros procesos, no una tabla portuaria astronómica. No apta para navegación. No se calcula residuo frente a los mareógrafos por falta de un datum vertical común verificado.'};
 };
 loaders.mesh=async()=>{
  const raw=JSON.parse((await getRemote(sources.mesh.url,{maxBytes:8000000})).text),items=[];
  if(!raw||Array.isArray(raw)||typeof raw!=='object')throw new Error('Directorio Meshtastic no reconocido');
  for(const[id,s]of Object.entries(raw)){const lat=core.number(s.latitude)/1e7,lon=core.number(s.longitude)/1e7;if(lat<40.5||lat>45.5||lon<-6||lon>.5)continue;const inside=core.insideBoundary(lat,lon,boundary),distance=inside?0:geoDistance(lat,lon,boundary);if(distance>300)continue;const last=Math.max(...Object.values(s.seenBy||{}).filter(Number.isFinite),0);items.push({id,name:s.longName||s.shortName||id,shortName:s.shortName||null,lat,lon,role:s.role||null,hardware:s.hwModel||null,precision:s.precision??null,seenAt:last?new Date(last*1000).toISOString():null,region:s.region||null,modemPreset:s.modemPreset||null,inside,distanceKm:Math.round(distance)});}
  return {items,total:items.length,scope:'Solo nodos que aparecen en la publicación MQTT de MeshMap. No es un inventario completo ni certifica que un nodo esté conectado o disponible.'};
 };
 loaders.heat=async()=>{
  const r=await getRemote(sources.heat.url),parsed=parseCsv(r.text);if(!parsed.fields.includes('latitude')||!parsed.fields.includes('acq_date'))throw new Error('CSV FIRMS no reconocido');const now=Date.now(),items=[];
  for(const p of parsed.records){const lat=core.number(p.latitude),lon=core.number(p.longitude),t=String(p.acq_time||'').padStart(4,'0'),at=`${p.acq_date}T${t.slice(0,2)}:${t.slice(2)}:00Z`,ms=Date.parse(at);if(!Number.isFinite(ms)||ms<now-DAY||ms>now+60000||!Number.isFinite(lat)||!Number.isFinite(lon))continue;const inside=core.insideBoundary(lat,lon,boundary),distance=inside?0:geoDistance(lat,lon,boundary);if(distance>300)continue;items.push({id:core.idHash([lat,lon,at,p.satellite].join('|')),lat,lon,observedAt:at,frp:core.number(p.frp),confidence:p.confidence||null,satellite:p.satellite||null,source:'NASA FIRMS MODIS',nature:'anomalía térmica satelital',inside,distanceKm:Math.round(distance)});}
  return {items,total:items.length,lastModified:r.lastModified,scope:'Detecciones publicadas en las últimas 24 horas. MODIS tiene resolución nominal cercana a 1 km. Nubes, horario de paso y tratamiento pueden limitar las detecciones. Sin puntos no equivale a ausencia de incendios.',warnings:[]};
 };
 loaders.v16=async()=>parseV16((await getRemote(sources.v16.url,{maxBytes:15000000})).text,core,boundary);
 loaders.dea=async()=>{
  const items=[];for(let offset=0;offset<15000;offset+=1000){const url=sources.dea.url+'/query?'+new URLSearchParams({where:'1=1',outFields:'OBJECTID,ORGANISMO,MUNICIPIO,PROVINCIA,HORARIO,CODIGO_DEA,DIRECCION,UBICACION',outSR:'4326',orderByFields:'OBJECTID',resultOffset:String(offset),resultRecordCount:'1000',f:'geojson'});const raw=JSON.parse((await getRemote(url)).text);if(!Array.isArray(raw.features))throw new Error('Registro de DEA no reconocido');for(const f of raw.features){const p=f.properties||{},lat=core.number(f.geometry?.coordinates?.[1]),lon=core.number(f.geometry?.coordinates?.[0]);if(core.insideBoundary(lat,lon,boundary))items.push({id:String(p.CODIGO_DEA||p.OBJECTID),lat,lon,name:p.ORGANISMO||'DEA registrado',place:p.MUNICIPIO,province:p.PROVINCIA,address:p.DIRECCION,location:p.UBICACION,hours:p.HORARIO||null,access:'El registro no confirma acceso libre ni estado técnico actual.',technicalState:null,source:'Registro Gobierno Vasco / geoEuskadi'});}if(raw.features.length<1000)break;if(offset===14000)throw new Error('Registro de DEA incompleto');}
  return {items,total:items.length,hours24:items.filter(i=>domain.availability(i).code==='24h').length,scope:'Registro de DEA. El horario publicado no certifica que el dispositivo funcione ni que la instalación esté accesible en este momento.'};
 };
 loaders.radiation=async()=>{
  const raw=JSON.parse((await getRemote(sources.radiation.url)).text);if(!Array.isArray(raw.features))throw new Error('Red REA no reconocida');const items=[];
  for(const f of raw.features){const lat=f.geometry?.coordinates?.[1],lon=f.geometry?.coordinates?.[0];if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat<40.5||lat>45.5||lon<-6||lon>.5)continue;const inside=core.insideBoundary(lat,lon,boundary),distance=inside?0:geoDistance(lat,lon,boundary);if(distance>300)continue;const p=f.properties;items.push({id:String(f.id),lat,lon,name:p.name,value:Number.isFinite(p.tasagamma)?p.tasagamma:null,unit:'nSv/h',status:p.status||null,observedAt:null,inside,distanceKm:Math.round(distance)});}
  return {items,total:items.length,scope:'Tasa gamma de la red oficial CSN. El catálogo no aporta la hora de medida: consultar la serie. No se aplica un umbral de emergencia ni se confunde con UVI.',warnings:['La fecha de observación no figura en el catálogo de puntos.']};
 };
 loaders.esalert=async()=>{
  const archive=await getRemote('https://alerta.enerona.es/');const empty=/No hay alertas\. Todo sereno\./.test(archive.text);
  return {monitoring:'unavailable',status:'Monitorización oficial no disponible',items:[],archive:{url:'https://alerta.enerona.es/',checkedAt:new Date().toISOString(),emptyRecognized:empty,status:empty?'El archivo independiente no publica alertas en su bloque de 24 horas.':'El archivo puede contener novedades pendientes de comprobación en la fuente oficial.'},scope:'La web no recibe Cell Broadcast. El resumen público RAN revisado no proporciona un flujo documentado de activaciones ES-Alert y polígonos. No se confirma ausencia de alertas.',warnings:['No hay detección automática oficial de activaciones validada.']};
 };
 loaders.segments=async()=>{
  if(!process.env.TRAFFIC_SEGMENTS_URL)return {features:[],configured:false,scope:'Sin proveedor validado de velocidad actual y libre por tramo. No se colorean carreteras por conjetura.',warnings:['Se requiere un proveedor o una fuente autorizada con geometrías y velocidades comparables.']};
  const u=new URL(process.env.TRAFFIC_SEGMENTS_URL);if(u.protocol!=='https:')throw new Error('El proveedor de segmentos debe utilizar HTTPS');const raw=JSON.parse((await getRemote(u.href)).text);if(raw.type!=='FeatureCollection'||!Array.isArray(raw.features))throw new Error('Geometrías de tráfico no reconocidas');
  return {configured:true,features:raw.features.filter(f=>['LineString','MultiLineString'].includes(f.geometry?.type)).map(f=>({...f,properties:{...f.properties,classification:domain.traffic(f.properties||{})}})),scope:'Clasificación estimada por cociente de velocidad actual y libre; metodología publicada en la documentación.'};
 };
 loaders.spaceScales=async()=>{
  const values=await Promise.allSettled(['https://services.swpc.noaa.gov/products/noaa-scales.json','https://services.swpc.noaa.gov/products/alerts.json'].map(async url=>JSON.parse((await getRemote(url)).text)));
  if(values.every(r=>r.status==='rejected'))throw new Error('Productos NOAA no disponibles');return {scales:values[0].status==='fulfilled'?values[0].value:null,alerts:values[1].status==='fulfilled'?values[1].value:null,warnings:values.some(r=>r.status==='rejected')?['Falta uno de los productos.']:[]};
 };
 sources.approaches.schemaVersion=2;
 loaders.approaches=async()=>{
  const url='https://ssd-api.jpl.nasa.gov/cad.api?date-min=now&date-max=%2B7&dist-max=0.05&sort=date&diameter=true';const r=JSON.parse((await getRemote(url)).text);if(r.signature?.version!=='1.5')throw new Error('Versión CAD no reconocida');if(r.count===0)return {schemaVersion:2,items:[],signature:r.signature,scope:'Sin aproximaciones publicadas dentro del intervalo solicitado.'};if(!Array.isArray(r.fields)||!Array.isArray(r.data))throw new Error('Catálogo CNEOS no reconocido');return {schemaVersion:2,items:r.data.map(row=>Object.fromEntries(r.fields.map((k,i)=>[k,row[i]]))),scope:'Aproximaciones previstas a menos de 0,05 UA en siete días. La cercanía no implica probabilidad de impacto ni emergencia.',signature:r.signature};
 };
}
function parseCsv(text){const lines=text.trim().split(/\r?\n/),fields=lines.shift()?.split(',')||[];return {fields,records:lines.filter(Boolean).map(l=>Object.fromEntries(l.split(',').map((v,i)=>[fields[i],v])))};}
function parseV16(xml,core,boundary,now=Date.now()){
 if(!/<sit:situationRecord\b/.test(xml))throw new Error('DATEX II no reconocido');let totalFeed=0,future=0;const items=[];
 for(const m of xml.matchAll(/<sit:situationRecord\b([^>]*)>([\s\S]*?)<\/sit:situationRecord>/g)){const x=m[2],reference=core.tag(x,'sit:situationRecordCreationReference');if(!reference.startsWith('V16_'))continue;totalFeed++;const start=core.tag(x,'com:overallStartTime'),end=core.tag(x,'com:overallEndTime'),status=core.tag(x,'com:validityStatus');if(Date.parse(start)>now+60000){future++;continue;}if(!Number.isFinite(Date.parse(start))||end&&Date.parse(end)<now||status!=='active')continue;const lat=core.number(core.tag(x,'loc:latitude')),lon=core.number(core.tag(x,'loc:longitude'));if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat<40.5||lat>45.5||lon<-6||lon>.5)continue;const inside=core.insideBoundary(lat,lon,boundary),distance=inside?0:geoDistance(lat,lon,boundary);if(distance>300)continue;items.push({id:reference,lat,lon,road:core.tag(x,'loc:roadName'),place:core.tag(x,'lse:municipality'),province:core.tag(x,'lse:province'),startedAt:start,updatedAt:core.tag(x,'sit:situationRecordVersionTime')||start,direction:core.tag(x,'loc:tpegDirection'),inside,distanceKm:Math.round(distance)});}
 return {items,total:items.length,totalFeed,futureRecords:future,scope:'Solo registros activos con referencia V16 explícita publicados en el NAP. La cobertura de Euskadi no se considera completa. La ausencia de puntos no confirma que no haya balizas activadas.',warnings:future?[`${future} registros con hora futura descartados; comprobar la coherencia temporal del proveedor.`]:[]};
}
module.exports={register,geoDistance,parseCsv,parseV16};
