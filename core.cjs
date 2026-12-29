'use strict';
const crypto = require('node:crypto');

const number = v => v == null || String(v).trim() === '' || String(v).toUpperCase() === 'NULL' ? null : Number(String(v).trim().replace(',', '.'));
const validPoint = (lat, lon) => Number.isFinite(lat) && Number.isFinite(lon) && lat > 41.5 && lat < 44.1 && lon > -4 && lon < -1;
function inRing(point, ring) {
  let inside = false;
  for (let i=0,j=ring.length-1;i<ring.length;j=i++) {
    const [xi,yi]=ring[i], [xj,yj]=ring[j];
    if (((yi>point[1])!==(yj>point[1])) && point[0] < (xj-xi)*(point[1]-yi)/(yj-yi)+xi) inside=!inside;
  }
  return inside;
}
function inGeometry(point, geometry) {
  const polygons = geometry.type==='MultiPolygon' ? geometry.coordinates : [geometry.coordinates];
  return polygons.some(rings => inRing(point,rings[0]) && !rings.slice(1).some(ring=>inRing(point,ring)));
}
function insideBoundary(lat,lon,boundary) {
  return validPoint(lat,lon) && boundary.features.some(f=>inGeometry([lon,lat],f.geometry));
}
function entities(text) {
  return String(text??'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi,(m,k)=>{
    if(k[0]==='#') { const n=k[1].toLowerCase()==='x'?parseInt(k.slice(2),16):parseInt(k.slice(1),10);return n>0&&n<=0x10ffff?String.fromCodePoint(n):''; }
    return {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[k.toLowerCase()]??m;
  }).trim();
}
function tag(xml,name) { return entities(xml.match(new RegExp('<'+name+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+name+'>','i'))?.[1]??''); }
const idHash = value => crypto.createHash('sha256').update(value).digest('hex').slice(0,20);
function parseTraffic(xml,boundary) {
  if(!/<raiz(?:\s[^>]*)?>[\s\S]*<\/raiz>\s*$/.test(xml)&&!/<raiz\s*\/\s*>\s*$/.test(xml)) throw new Error('Formato de tráfico no reconocido o incompleto');
  const items=[];
  for(const match of xml.matchAll(/<incidenciaGeolocalizada>([\s\S]*?)<\/incidenciaGeolocalizada>/g)) {
    const x=match[1],type=tag(x,'tipo'),lat=number(tag(x,'latitud')),lon=number(tag(x,'longitud'));
    const item={type,lat,lon,road:tag(x,'carretera'),from:tag(x,'pk_inicial'),to:tag(x,'pk_final'),direction:tag(x,'sentido'),cause:tag(x,'causa'),place:tag(x,'poblacion'),province:tag(x,'provincia'),started:tag(x,'fechahora_ini'),level:tag(x,'nivel')};
    item.id=idHash([type,item.road,item.from,item.to,item.direction,item.place,item.cause].join('|'));
    item.category=/puertos de monta/i.test(type)?'ports':/vialidad invernal/i.test(type)?'winter':'incident';
    item.mapped=insideBoundary(lat,lon,boundary);
    item.locationReason=!validPoint(lat,lon)?'Sin coordenadas válidas':!item.mapped?'Fuera del ámbito cartográfico':null;
    items.push(item);
  }
  if((xml.match(/<incidenciaGeolocalizada\b/g)||[]).length!==items.length||items.some(i=>!i.type))throw new Error('Listado de tráfico incompleto o no reconocido');
  return {items,total:items.length,unlocated:items.filter(i=>!i.mapped).length};
}
function parseSolar(xml) {
  if(!/<solardata>/.test(xml)) throw new Error('Formato solar no reconocido');
  const bands=[...xml.matchAll(/<band\s+name="([^"]+)"\s+time="([^"]+)">([^<]+)<\/band>/g)].map(m=>({name:m[1],time:m[2],condition:entities(m[3])}));
  const clean=v=>/^(NoRpt|No Report|)$/i.test(v)?null:v;
  const updated=tag(xml,'updated');
  const parsed=Date.parse(updated.replace(/(\d{2})(\d{2}) GMT/,'$1:$2:00 GMT'));
  return {published:updated,publishedAt:Number.isFinite(parsed)?new Date(parsed).toISOString():null,solarWind:number(tag(xml,'solarwind')),flux:number(tag(xml,'solarflux')),k:number(tag(xml,'kindex')),a:number(tag(xml,'aindex')),geomagnetic:tag(xml,'geomagfield'),xray:clean(tag(xml,'xray')),muf:clean(tag(xml,'muf')),bands,vhf:[...xml.matchAll(/<phenomenon\s+name="([^"]+)"\s+location="([^"]+)">([^<]+)<\/phenomenon>/g)].map(m=>({name:m[1],location:m[2],condition:entities(m[3])}))};
}
function normalizeGateways(raw,boundary) {
  if(!Array.isArray(raw)) throw new Error('Formato de pasarelas no reconocido');
  const network=raw.filter(g=>g.netID==='000013'&&g.tenantID==='ttn');
  const items=network.filter(g=>insideBoundary(number(g.location?.latitude),number(g.location?.longitude),boundary)).map(g=>({id:g.id,name:g.id,lat:number(g.location.latitude),lon:number(g.location.longitude),online:typeof g.online==='boolean'?g.online:null,updatedAt:g.updatedAt??null,antennaCount:g.antennaCount??null}));
  return {items,total:items.length,online:items.filter(g=>g.online===true).length,offline:items.filter(g=>g.online===false).length,unknown:items.filter(g=>g.online===null).length,outside:network.length-items.length};
}
const measurementDefinitions={temperature:['Temperatura','°C',1],humidity:['Humedad','%',1],mean_speed:['Viento medio','km/h',3.6],max_speed:['Racha de viento','km/h',3.6],precipitation:['Precipitación del intervalo','mm',1],sheet_level_1:['Nivel 1','m',1],sheet_level_2:['Nivel 2','m',1],sheet_level_3:['Nivel 3','m',1],flow_1:['Caudal','m³/s',1],flow_1_computed:['Caudal calculado 1','m³/s',1],flow_2_computed:['Caudal calculado 2','m³/s',1],flow_3_computed:['Caudal calculado 3','m³/s',1],significant_height:['Altura significativa de ola','m',1],max_wave_height:['Ola máxima del intervalo','m',1],surf_period:['Periodo medio de ola','s',1],peak_period:['Periodo de pico','s',1],sea_temperature:['Temperatura del agua','°C',1],surf_average_dir:['Dirección media del oleaje','°',1]};
function parseReadings(raw,date) {
  if(!raw||Array.isArray(raw)||typeof raw!=='object') throw new Error('Lecturas no reconocidas');
  const measurements=[];
  for(const group of Object.values(raw)) {
    const def=measurementDefinitions[group.name]; if(!def||!group.data)continue;
    for(const [sensor,values]of Object.entries(group.data)) {
      const points=Object.entries(values??{}).map(([time,v])=>({time,value:number(v)})).filter(p=>/^\d\d:\d\d$/.test(p.time)&&validMeasurement(group.name,p.value)).sort((a,b)=>a.time.localeCompare(b.time));
      if(!points.length)continue;
      const last=points.at(-1);
      measurements.push({key:group.name,sensor,label:def[0],unit:def[1],value:last.value*def[2],time:last.time,history:points.slice(-36).map(p=>({time:p.time,value:p.value*def[2]}))});
    }
  }
  return {date,measurements,latest:measurements.map(m=>m.time).sort().at(-1)??null,timeZoneConfirmed:false};
}
function validMeasurement(key,value){
 if(!Number.isFinite(value)||value<=-999)return false;
 if(['significant_height','max_wave_height','surf_period','peak_period','mean_speed','max_speed','precipitation'].includes(key)&&value<0)return false;
 if(key==='sea_temperature'&&(value<-3||value>50))return false;
 if(key==='humidity'&&(value<0||value>100))return false;
 return true;
}
function resourceState(entry,ttl,now=Date.now()) {
  if(!entry?.data)return {state:entry?.refreshing?'loading':'unavailable',label:entry?.refreshing?'Consultando':'Sin datos'};
  const at=Date.parse(entry.fetchedAt),age=Math.max(0,now-at);
  if(!Number.isFinite(at)||at>now+120000)return {state:'stale',label:'Fecha de consulta no válida'};
  if(entry.error)return {state:'stale',label:'Copia guardada · fallo de consulta'};
  if(age>ttl*2)return {state:'stale',label:'Consulta desactualizada'};
  return {state:'available',label:'Fuente consultada'};
}
module.exports={number,validPoint,inRing,inGeometry,insideBoundary,tag,entities,idHash,parseTraffic,parseSolar,normalizeGateways,parseReadings,resourceState};
