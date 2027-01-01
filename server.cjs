'use strict';
const http=require('node:http'), fs=require('node:fs'),fsp=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const core=require('./core.cjs');
const providers=require('./providers.cjs');
const ROOT=__dirname,PUBLIC=path.join(ROOT,'public'),CACHE=process.env.EUSKADI_CACHE_DIR||path.resolve(ROOT,'../../work/mapa-cache');
const PORT=Number(process.env.EUSKADI_MAP_PORT||8765),HOST='127.0.0.1';
const boundary=JSON.parse(fs.readFileSync(path.join(PUBLIC,'data/euskadi.geojson'),'utf8'));
fs.mkdirSync(CACHE,{recursive:true});
const resources=new Map(),pending=new Map(),photos=new Map();
const sources={
 traffic:{ttl:300000,schemaVersion:4,name:'Tráfico · Gobierno Vasco',url:'https://apps.trafikoa.euskadi.eus/servicios/IncidenciasTDT/IncidenciasTrafikoTDTGeo'},
 stations:{ttl:86400000,name:'Estaciones · Euskalmet',url:'https://www.euskalmet.euskadi.eus/vamet/stations/stationList/webmet00-stationList.json'},
 gateways:{ttl:600000,name:'Pasarelas · Packet Broker / TTN',url:'https://mapper.packetbroker.net/api/v2/gateways?distanceWithin%5Blatitude%5D=42.95&distanceWithin%5Blongitude%5D=-2.55&distanceWithin%5Bdistance%5D=100000&limit=1000&offset=0'},
 cameras:{ttl:300000,schemaVersion:2,name:'Cámaras · fuentes públicas',url:'https://opendata.euskadi.eus/catalogo/-/camaras-de-trafico-de-las-administraciones-publicas-de-euskadi/'},
 radio:{ttl:3600000,minAttempt:3600000,name:'Radio · HamQSL / N0NBH',url:'https://www.hamqsl.com/solarxml.php'},
 radar:{ttl:300000,name:'Radar · RainViewer',url:'https://api.rainviewer.com/public/weather-maps.json'},
 fire:{ttl:300000,minAttempt:300000,name:'Salidas · Bomberos de Bizkaia',url:'https://www.bizkaia.eus/es/bomberas-bomberos-bizkaia#salidas'},
 sea:{ttl:300000,name:'Estado de la mar · Euskalmet',url:'https://www.euskalmet.euskadi.eus/la-mar/informacion-oceano-meteorologica/'},
 tides:{ttl:300000,name:'Mareas · Puertos del Estado / EUSKOOS',url:'https://portus.puertos.es/'},
 sdr:{ttl:1800000,name:'Receptores SDR · Radio Club Foronda',url:'https://www.ea2rcf.org/RXonline/receptores.html'},
 alerts:{ttl:300000,schemaVersion:2,name:'Avisos meteorológicos · Euskalmet',url:'https://www.euskalmet.euskadi.eus/vamet/meteoadversa/es/webmet00-latest.html'},
 flood:{ttl:86400000,name:'Zonas inundables · URA / geoEuskadi',url:'https://www.geo.euskadi.eus/geoeuskadi/rest/services/V06GIS/URA_CAS_EUS/MapServer/190?f=pjson'},
 air:{ttl:86400000,name:'Calidad del aire · Gobierno Vasco',url:'https://api.euskadi.eus/air-quality/stations'},
 quakes:{ttl:300000,name:'Sismos · SismoLive / IGN',url:'https://sismolive-api.saulcastillo.es/api/areas'},
 space:{ttl:300000,name:'Actividad geomagnética y auroras · NOAA SWPC',url:'https://www.swpc.noaa.gov/products/aurora-30-minute-forecast'}
};
function load(key) { if(resources.has(key))return resources.get(key);let v={};try{v=JSON.parse(fs.readFileSync(path.join(CACHE,key+'.json'),'utf8'));}catch{try{const published=JSON.parse(fs.readFileSync(path.join(PUBLIC,'data/live',key+'.json'),'utf8'));if(published.data&&published.fetchedAt)v=published;}catch{}}resources.set(key,v);return v; }
async function save(key,e){await fsp.writeFile(path.join(CACHE,key+'.json'),JSON.stringify(e),'utf8');}
const jplQueue=require('./jpl-queue.cjs').createQueue();
async function getRemote(url,options={}){return new URL(url).hostname==='ssd-api.jpl.nasa.gov'?jplQueue(()=>fetchRemote(url,options)):fetchRemote(url,options);}
async function fetchRemote(url,{binary=false,timeout=16000,maxBytes=6000000,accept,userAgent,method='GET',body,contentType}={}) {
 const response=await fetch(url,{method,body,headers:{'User-Agent':userAgent|| (new URL(url).hostname==='ssd-api.jpl.nasa.gov'?'Euskadi-Observa/'+require('./public/release.js').version+' (mailto:sendoa.ballesteros@ehu.eus)':'Euskadi-Observa/'+require('./public/release.js').version),'Accept':accept||(binary?'image/*':'*/*'),...(contentType?{'Content-Type':contentType}:{})},signal:AbortSignal.timeout(timeout)});
 if(!response.ok){const e=new Error('El proveedor devolvió HTTP '+response.status);e.code=response.status;throw e;}
 if(Number(response.headers.get('content-length'))>maxBytes)throw new Error('Respuesta demasiado grande');
 const chunks=[];let size=0;if(response.body)for await(const chunk of response.body){size+=chunk.length;if(size>maxBytes){await response.body.cancel().catch(()=>{});throw new Error('Respuesta demasiado grande');}chunks.push(chunk);}
 const buffer=Buffer.concat(chunks),type=response.headers.get('content-type')||'';
 let charset=/charset\s*=\s*([^;]+)/i.exec(type)?.[1]?.replace(/["']/g,'')||'utf-8';
 // The traffic endpoint sends UTF-8 bytes but declares ISO-8859-1 inside XML.
 if(url.includes('IncidenciasTrafiko'))charset='utf-8';
 return {buffer,text:binary?null:new TextDecoder(charset).decode(buffer),type,lastModified:response.headers.get('last-modified'),finalUrl:response.url};
}
function normalizeStations(raw){if(!Array.isArray(raw))throw new Error('Catálogo de estaciones no reconocido');return {items:raw.map(s=>({id:s.id,name:s.name,province:s.province,type:s.stationType,lat:core.number(s.y),lon:core.number(s.x)})).filter(s=>core.insideBoundary(s.lat,s.lon,boundary))};}
async function pool(items,limit,fn){const output=new Array(items.length);let next=0;await Promise.all(Array.from({length:Math.min(limit,items.length)},async()=>{while(next<items.length){const i=next++;output[i]=await fn(items[i],i);}}));return output;}
function govCamera(c){return {id:'gv-'+c.cameraId,name:c.cameraName,provider:'Gobierno Vasco',lat:core.number(c.latitude),lon:core.number(c.longitude),road:c.road||'',imageUrl:c.urlImage?c.urlImage.replace(/^https?:\/\/www\.trafikoa\.(?:eus|net)/,'https://apps.trafikoa.euskadi.eus'):null};}
async function fetchCameras(){
 const warnings=[],items=[];
 await Promise.all([
  (async()=>{try{const first=JSON.parse((await getRemote('https://api.euskadi.eus/traffic/v1.0/cameras/bySource/1')).text);if(!Array.isArray(first.cameras)||!Number.isInteger(first.totalPages)||first.totalPages<0||first.totalPages>100)throw Error('Inventario de Trafikoa no reconocido');const pages=[first,...await pool(Array.from({length:Math.max(0,(first.totalPages||1)-1)},(_,i)=>i+2),3,async p=>JSON.parse((await getRemote('https://api.euskadi.eus/traffic/v1.0/cameras/bySource/1?_page='+p)).text))];if(pages.some(p=>!Array.isArray(p.cameras)||p.totalPages!==first.totalPages))throw Error('Inventario de Trafikoa incompleto');items.push(...pages.flatMap(p=>p.cameras).map(govCamera));}catch(e){warnings.push('Trafikoa: '+e.message);}})(),
  (async()=>{try{const d=JSON.parse((await getRemote('https://www.opendatabizkaia.eus/es/dump/a0222f71-1b4a-4285-924d-b62f888eabe1/camaras-trafico?format=json')).text);const names=d.fields.map(f=>f.id);for(const row of d.records){const o=Object.fromEntries(names.map((n,i)=>[n,row[i]]));const lat=core.number(o['KOORD_GEOGRAFIKOAK_LATITUDEA/COORD_GEOGRAFICAS_LATITUD']),lon=core.number(o['KOORD_GEOGRAFIKOAK_LONGITUDEA/COORD_GEOGRAFICAS_LONGITUD']);const u=/^https?:\/\//.test(o.URL||'')?o.URL.replace(/^https?:\/\/www\.bizkaimove\.(com|eus)/,'https://www.bizkaimove.eus'):null;items.push({id:'bi-'+o._id,name:o['IZENA/NOMBRE'],provider:'Diputación de Bizkaia',lat,lon,road:o['ERREPIDEA/CARRETERA']||'',imageUrl:u});}}catch(e){warnings.push('Bizkaia: '+e.message);}})(),
  (async()=>{try{const d=JSON.parse((await getRemote('https://www.vitoria-gasteiz.org/c11-01w/cameras?action=list&format=GEOJSON')).text);if(!Array.isArray(d.features))throw Error('Inventario de Vitoria no reconocido');for(const f of d.features){items.push({id:'vg-'+f.id,name:(f.properties.nombre||f.id).split('#')[0],provider:'Ayuntamiento de Vitoria-Gasteiz',lon:core.number(f.geometry?.coordinates?.[0]),lat:core.number(f.geometry?.coordinates?.[1]),road:'',imageUrl:f.properties.imagen});}}catch(e){warnings.push('Vitoria: '+e.message);}})()
 ]);
 if(!items.length)throw new Error('No se pudo obtener ningún catálogo de cámaras');
 const valid=items.filter(c=>core.insideBoundary(c.lat,c.lon,boundary));
 let seed=null;try{seed=JSON.parse(fs.readFileSync(path.join(PUBLIC,'data/live/cameras.json'),'utf8'));}catch{}return require('./camera-catalog.cjs').combine(valid,warnings,[load('cameras'),seed]);
}
const loaders={
 traffic:async()=>require('./active-traffic.cjs').load(getRemote,boundary,load('traffic').data||{}),
 stations:async()=>normalizeStations(JSON.parse((await getRemote(sources.stations.url)).text)),
 gateways:async()=>{let raw=[];for(let offset=0;offset<5000;offset+=1000){const page=JSON.parse((await getRemote(sources.gateways.url.replace('offset=0','offset='+offset))).text);if(!Array.isArray(page))throw new Error('Pasarelas no reconocidas');raw.push(...page);if(page.length<1000)break;if(offset===4000)throw new Error('Inventario de pasarelas incompleto');}return core.normalizeGateways(raw,boundary);},
 cameras:fetchCameras,
 radio:async()=>core.parseSolar((await getRemote(sources.radio.url)).text),
 radar:async()=>providers.parseRadar(JSON.parse((await getRemote(sources.radar.url)).text)),
 fire:async()=>providers.parseFire((await getRemote(sources.fire.url)).text),
 sea:fetchSea,
 tides:fetchTides,
 sdr:fetchSdr,
 alerts:async()=>{const r=await getRemote(sources.alerts.url);return providers.parseAlerts(r.text,r.lastModified);},
 flood:async()=>{const raw=JSON.parse((await getRemote(sources.flood.url)).text);if(raw.id!==190||!raw.fields?.some(f=>f.name==='CODIGO'))throw new Error('Capa de inundabilidad no reconocida');return {name:raw.name,description:raw.description,service:'https://www.geo.euskadi.eus/geoeuskadi/rest/services/V06GIS/URA_CAS_EUS/MapServer',layer:190,codes:{10:'Q0010',100:'Q0100',500:'Q0500'},scope:'Peligrosidad potencial de inundación. Escenarios de periodos de retorno; sin información sobre una inundación en curso.'};},
 air:async()=>providers.parseAirStations(JSON.parse((await getRemote(sources.air.url)).text),boundary),
 quakes:async()=>providers.parseQuakes(JSON.parse((await getRemote(sources.quakes.url+'?m='+Math.floor(Date.now()/60000))).text),boundary,Date.now(),300),
 space:async()=>{const r=await Promise.allSettled(['https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json','https://services.swpc.noaa.gov/json/ovation_aurora_latest.json'].map(async url=>JSON.parse((await getRemote(url)).text)));const data=providers.parseSpace(r[0].status==='fulfilled'?r[0].value:null,r[1].status==='fulfilled'?r[1].value:null);return {...data,warnings:r.some(x=>x.status==='rejected')?['Falta uno de los productos de NOAA.']:[]};}
};
async function fetchSea(){
 const catalog=normalizeSeaStations(JSON.parse((await getRemote(sources.stations.url)).text)).filter(s=>['B090','B096'].includes(s.id)),p=madridParts(),date=`${p.year}-${p.month}-${p.day}`;
 const items=await pool(catalog,3,async s=>{const url=`https://www.euskalmet.euskadi.eus/vamet/stations/readings/${s.id}/${p.year}/${p.month}/${p.day}/webmet00-readingsData.json`;try{const r=await getRemote(url);return {...s,...core.parseReadings(JSON.parse(r.text),date),lastModified:r.lastModified,url,error:null};}catch(e){return {...s,date,measurements:[],url,error:e.message};}});
 return {items,warnings:items.some(s=>s.error)?['Hay plataformas sin lecturas disponibles.']:[],scope:'Plataformas de la costa vasca; las mediciones no describen todas las playas.'};
}
function normalizeSeaStations(raw){if(!Array.isArray(raw))throw new Error('Catálogo marítimo no reconocido');return raw.filter(s=>s.stationType==='BUOY'&&core.validPoint(core.number(s.y),core.number(s.x))).map(s=>({id:s.id,name:s.name,province:s.province,lat:core.number(s.y),lon:core.number(s.x)}));}
async function fetchTides(){
 const items=await Promise.all([
  (async()=>{try{return {id:'bilbao',name:'Puerto de Bilbao',lat:43.35153,lon:-3.04513,...await fetchBilbaoTide(),error:null};}catch(e){return {id:'bilbao',name:'Puerto de Bilbao',lat:43.35153,lon:-3.04513,error:e.message};}})(),
  (async()=>{const url='https://www.euskoos.eus/erddap/tabledap/Pasaia_Tidal_Gauge.json?time,a_sT_15&time%3E=now-3hours&orderByClosest(%22time/10minutes%22)';try{return {id:'pasaia',name:'Pasaia · cerca de Donostia',lat:43.3370283,lon:-1.92752,...providers.parseErddap(JSON.parse((await getRemote(url)).text)),provider:'DAEM–AZTI / EUSKOOS',url,error:null};}catch(e){return {id:'pasaia',name:'Pasaia · cerca de Donostia',lat:43.3370283,lon:-1.92752,url,error:e.message};}})()
 ]);
 return {items,warnings:items.some(s=>s.error||s.outdated)?['Hay estaciones sin un estado de marea actual.']:[]};
}
async function fetchBilbaoTide(){
 const now=new Date(),year=now.getUTCFullYear(),month=String(now.getUTCMonth()+1).padStart(2,'0'),day=String(now.getUTCDate()).padStart(2,'0');
 const dataset=`tidegauge_bil3/${year}/${month}/MIR2Z_Bilbao_Bil3_3114_${year}${month}${day}.nc4`;
 const url='https://opendap.puertos.es/thredds/dodsC/'+dataset+'.ascii?TIME%5B0:1200:172799%5D,SLEV%5B0:1200:172799%5D%5B0:1:0%5D,SLEV_QC%5B0:1200:172799%5D%5B0:1:0%5D';
 return {...providers.parsePuertosAscii((await getRemote(url)).text),provider:'Puertos del Estado · REDMAR 3114',url:'https://portus.puertos.es/?station=3114',dataUrl:url};
}
const SDR_RECEIVERS=[{id:'foronda',name:'Radio Club Foronda',place:'Vitoria-Gasteiz',url:'http://kiwi.ea2rcf.org:8073/',range:'Onda corta · 0–30 MHz',description:'Receptor KiwiSDR con antena de la asociación. Escucha radioaficionados y emisoras de onda corta.'},{id:'ea2cia',name:'EA2CIA · OpenWebRX',place:'Vitoria-Gasteiz · enlazado por Foronda',url:'http://ea2cia.ddns.net:8073/',range:'Bandas disponibles en el receptor',description:'Otro receptor de la zona. La disponibilidad y las bandas dependen de su responsable.'}];
async function fetchSdr(){const items=await pool(SDR_RECEIVERS.filter(s=>s.id==='foronda'),1,async s=>{try{const r=await getRemote(s.url,{timeout:5000,maxBytes:500000});if(!/kiwi|openwebrx/i.test(r.text))throw new Error('Respuesta no reconocida');return {...s,state:'available',checkedAt:new Date().toISOString(),message:'La web responde; no se ha comprobado el audio ni si hay plazas libres.'};}catch(e){return {...s,state:'unavailable',checkedAt:new Date().toISOString(),message:'No se ha podido contactar con la web del receptor.'};}});return {items,warnings:items.some(i=>i.state!=='available')?['Algún receptor no responde.']:[]};}
async function airStation(id){
 await resource('air');const s=load('air').data?.items.find(s=>s.id===id);if(!s)throw Object.assign(new Error('Estación de aire no encontrada'),{code:404});
 const now=new Date(),date=now.toISOString().slice(0,10),from=new Date(now-86400000).toISOString().slice(0,10)+'T00:00',to=date+'T23:59';
 const url=`https://api.euskadi.eus/air-quality/measurements/hourly/stations/${id}/from/${from}/to/${to}`;
 const r=await resource('air-station-'+id+'-'+date+'-verified',{spec:{ttl:300000,name:'Calidad del aire · '+s.name,url},loader:async()=>providers.parseAirReadings(JSON.parse((await getRemote(url)).text),id)});return {...r,station:s};
}
async function resource(key,options={}){
 const spec=options.spec||sources[key];if(!spec)throw new Error('Fuente desconocida');
 const e=load(key),now=Date.now();
 if(pending.has(key)){await pending.get(key);return envelope(key,spec,load(key));}
 const sinceSuccess=now-Date.parse(e.fetchedAt||0),sinceAttempt=now-Date.parse(e.attemptedAt||0);
 const retry=spec.minAttempt||Math.min(spec.ttl,60000);
 if(e.data&&sinceSuccess<spec.ttl&&!e.error&&(spec.schemaVersion==null||e.data.schemaVersion===spec.schemaVersion))return envelope(key,spec,e);
 if(sinceAttempt<retry)return envelope(key,spec,e);
 const job=(async()=>{
   e.attemptedAt=new Date().toISOString();e.refreshing=true;await save(key,{...e,refreshing:false});
   try{e.data=await(options.loader||loaders[key])();e.fetchedAt=new Date().toISOString();e.error=null;}
   catch(error){e.error={message:error.message,code:error.cause?.code||error.code||null,attempts:error.attempts||null,at:new Date().toISOString()};}
   finally{e.refreshing=false;await save(key,e);}
 })();pending.set(key,job);try{await job;}finally{pending.delete(key);}return envelope(key,spec,e);
}
function envelope(key,spec,e){let data=e.data;if(data&&key==='stations')data={...data,items:data.items.filter(i=>!['C039','C001','C003'].includes(i.id))};if(data&&['cameras','sdr','sea'].includes(key)){const items=(data.items||[]).filter(i=>key==='cameras'?!!i.imageUrl:key==='sdr'?i.state==='available':!i.error&&i.measurements?.length);data={...data,items,total:items.length,warnings:key==='sdr'?[]:data.warnings};}let state=core.resourceState(e,spec.ttl);if(state.state==='available'&&data?.warnings?.length)state={state:'partial',label:'Información parcial'};const result={key,source:data?.mode==='active-mixed'?'Tráfico · fuentes oficiales de Euskadi':data?.mode==='recent-reports'?'Tráfico · Open Data Euskadi':spec.name,url:data?.mode==='active-mixed'?'https://www.bizkaimove.eus/bm/inicio.html':data?.queriedUrl||spec.url,expectedIntervalMs:spec.ttl,units:spec.units||'Consultar ficha',nature:spec.nature||'observación o catálogo',official:spec.official??null,coverage:spec.coverage||'Consultar descripción de la fuente',license:spec.license||'Consultar condiciones del proveedor',fetchedAt:e.fetchedAt||null,attemptedAt:e.attemptedAt||null,nextCheckAt:new Date(Math.max(Date.parse(e.fetchedAt||0)+spec.ttl,Date.parse(e.attemptedAt||0)+(spec.minAttempt||0))).toISOString(),...state,error:e.error||null,data:data||null};return key==='alerts'?require('./public/weather-alerts.js').assess(result):result;}
function madridParts(){return Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));}
async function station(id){
 await resource('stations');const item=load('stations').data?.items.find(s=>s.id===id);if(!item)throw Object.assign(new Error('Estación no encontrada'),{code:404});
 const p=madridParts(),date=`${p.year}-${p.month}-${p.day}`,url=`https://www.euskalmet.euskadi.eus/vamet/stations/readings/${id}/${p.year}/${p.month}/${p.day}/webmet00-readingsData.json`;
 const result=await resource('station-'+id+'-'+date,{spec:{ttl:300000,name:'Euskalmet · '+item.name,url},loader:async()=>{const r=await getRemote(url);return {...core.parseReadings(JSON.parse(r.text),date),lastModified:r.lastModified};}});
 return {...result,station:item};
}
async function photo(id){
 const cached=photos.get(id);if(cached&&Date.now()-cached.checked<180000)return cached;
 await resource('cameras');const c=load('cameras').data?.items.find(c=>c.id===id);if(!c)throw Object.assign(new Error('Cámara no encontrada'),{code:404});
 if(!c.imageUrl)return {state:'unavailable',message:'La fuente no publica una dirección de imagen',checked:Date.now()};
 const allow=new Set(['apps.trafikoa.euskadi.eus','www.bizkaimove.eus','www.vitoria-gasteiz.org']);if(!allow.has(new URL(c.imageUrl).hostname))throw new Error('Proveedor de imagen no admitido');
 let value;
 try{const r=await getRemote(c.imageUrl,{binary:true,maxBytes:5000000});if(!/^image\/(jpeg|png|gif|webp)/.test(r.type))throw new Error('El proveedor no devolvió una imagen');const hash=crypto.createHash('sha256').update(r.buffer).digest('hex');if(/nosignal|actualizando/i.test(r.finalUrl)||PLACEHOLDERS.has(hash))throw new Error('La cámara muestra una imagen de sin señal');value={state:'available',buffer:r.buffer,type:r.type,lastModified:r.lastModified,checked:Date.now(),source:c.provider};}
 catch(e){value={state:'unavailable',message:e.message,checked:Date.now()};}
 if(photos.size>40)photos.delete(photos.keys().next().value);photos.set(id,value);return value;
}
const PLACEHOLDERS=new Set();
try{const old=JSON.parse(fs.readFileSync(path.resolve(ROOT,'../../work/evidence/access_results.json'),'utf8'));const item=old.find(x=>x.id==='camera_vitoria');if(item)PLACEHOLDERS.add(item.sha256);}catch{}
const mime={'.mjs':'text/javascript; charset=utf-8','.mseed':'application/vnd.fdsn.mseed','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.geojson':'application/geo+json; charset=utf-8','.txt':'text/plain; charset=utf-8'};
function sendJson(res,code,value){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value));}
async function handle(req,res){
 if(!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host||''))return sendJson(res,403,{error:'Acceso limitado al equipo local'});
 const url=new URL(req.url,'http://127.0.0.1');
 if(req.method!=='GET'&&req.method!=='HEAD')return sendJson(res,405,{error:'Método no admitido'});
 try{
  if(url.pathname==='/api/health')return sendJson(res,200,{ok:true,app:'euskadi-observa',version:'1.0.0',time:new Date().toISOString()});
  if(url.pathname==='/api/data'){const key=url.searchParams.get('source');if(!sources[key])return sendJson(res,404,{error:'Fuente desconocida'});return sendJson(res,200,await resource(key));}
  if(url.pathname==='/api/airport-board'){const direction=url.searchParams.get('direction');if(!['dep','arr'].includes(direction))return sendJson(res,400,{error:'Dirección de vuelos no válida'});return sendJson(res,200,await airportBoard(direction));}
  if(url.pathname==='/api/forecast-locality')return sendJson(res,200,await localWeather.forecast(url.searchParams));
  if(url.pathname==='/api/personal/forecast')return sendJson(res,200,await personalApi.forecast(url.searchParams));
  if(url.pathname==='/api/personal/search')return sendJson(res,200,await personalApi.search(url.searchParams.get('q')));
  if(url.pathname==='/api/locality-search')return sendJson(res,200,await localWeather.search(url.searchParams.get('q')));
  if(/^\/api\/air\/\d{1,5}$/.test(url.pathname))return sendJson(res,200,await airStation(url.pathname.split('/')[3]));
  if(url.pathname.startsWith('/api/station/')){const id=decodeURIComponent(url.pathname.split('/')[3]);if(!/^[A-Z][A-Z0-9]{3}$/.test(id))return sendJson(res,400,{error:'Identificador no válido'});return sendJson(res,200,await station(id));}
  const cam=/^\/api\/(camera|landscape-camera)\/([A-Za-z0-9_-]+)\/(info|image)$/.exec(url.pathname);
  if(cam){const p=await (cam[1]==='camera'?photo(cam[2]):landscapeCameras.photo(cam[2]));if(cam[3]==='info'){const {buffer,...info}=p;return sendJson(res,200,{...info,checkedAt:new Date(info.checked).toISOString()});}if(p.state!=='available')return sendJson(res,503,{error:p.message});res.writeHead(200,{'Content-Type':p.type,'Cache-Control':'private, max-age=60','X-Content-Type-Options':'nosniff'});return res.end(p.buffer);}
  if(url.pathname==='/api/seismic/waveform'){const w=await seismic.waveform(url.searchParams);res.writeHead(200,{'Content-Type':w.type,'Cache-Control':'private, max-age=60','X-Last-Sample':new Date(w.info.last).toISOString(),'X-Content-Type-Options':'nosniff'});return res.end(w.buffer);}
  if(url.pathname.startsWith('/api/'))return sendJson(res,404,{error:'Ruta no encontrada'});
  let rel;try{rel=decodeURIComponent(url.pathname);}catch{return sendJson(res,400,{error:'Ruta no válida'});}
  const file=path.resolve(PUBLIC,'.'+(rel==='/'?'/index.html':rel));if(file!==PUBLIC&&!file.startsWith(PUBLIC+path.sep))return sendJson(res,403,{error:'Acceso no permitido'});
  const contents=await fsp.readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':file.includes(path.sep+'vendor'+path.sep)?'public, max-age=86400':'no-cache','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; img-src 'self' data: https://gorbeiakoaterpea.eus https://www.valdezcaray.es https://cantur.com https://alberguesyrefugios.com https://www.geo.euskadi.eus https://tilecache.rainviewer.com https://basemaps.cartocdn.com https://tms-relieve.idee.es https://tile.openstreetmap.org https://www.ign.es https://www.euskalmet.euskadi.eus https://view.eumetsat.int https://staticcdn.flightera.net; frame-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors "+(path.basename(file)==='seismic-widget.html'?"'self'":"'none'"),'Referrer-Policy':'strict-origin-when-cross-origin'});res.end(contents);
 }catch(error){sendJson(res,error.code===404?404:500,{error:error.code===404?error.message:'No se pudo obtener la información',detail:error.message});}
}
require('./connectors.cjs').register({sources,loaders,resource,getRemote,pool,core,providers,boundary});
require('./mobility.cjs').register({sources,loaders,getRemote});
const airportBoard=require('./airport.cjs').create({resource,getRemote});
for(const key of ['fire','esalert','segments','radiation']){delete sources[key];delete loaders[key];}
require('./radiation.cjs').register({sources,loaders,getRemote,boundary});
require('./rar.cjs').register({sources,loaders,getRemote,boundary});
require('./storms.cjs').register({sources,loaders,getRemote});
require('./official-warnings.cjs').register({sources,loaders,getRemote,pool});
const seismic=require('./seismic.cjs').register({sources,loaders,resource,load,getRemote,pool,boundary});
require('./coastal.cjs').register({sources,loaders,getRemote});
require('./portus.cjs').register({sources,loaders,getRemote,load,pool});
const localWeather=require('./local-weather.cjs').register({resource,getRemote,boundary});
const personalApi=require('./personal-api.cjs').register({resource,getRemote,boundary,localWeather});
require('./hydrology.cjs').register({sources,loaders,resource,load,station,pool});
require('./air-summary.cjs').register({sources,loaders,resource,load,airStation,pool});
require('./pollen.cjs').register({sources,loaders,resource,getRemote});
require('./sentry.cjs').register({sources,loaders,getRemote});
require('./mountain.cjs').register({sources,loaders,getRemote});
const landscapeCameras=require('./landscape-cameras.cjs').register({sources,loaders,getRemote,resource,load});
for(const[key,metadata]of Object.entries(require('./source-catalog.cjs')))if(sources[key])Object.assign(sources[key],metadata);
if(require.main===module){http.createServer(handle).listen(PORT,HOST,()=>{console.log('Visor Interactivo de Riesgos y Emergencias de Euskadi: http://'+HOST+':'+PORT);for(const key of Object.keys(sources))resource(key).catch(e=>console.error(key,e.message));});}
module.exports={seismicWaveform:seismic.waveform,resource,station,airStation,handle,sources,normalizeStations,fetchCameras,getRemote,load,pool,loaders,boundary};
