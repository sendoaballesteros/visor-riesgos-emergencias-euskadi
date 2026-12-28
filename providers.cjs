'use strict';
const core=require('./core.cjs');

function parseRadar(raw){
 if(!raw?.radar||raw.host!=='https://tilecache.rainviewer.com')throw new Error('Catálogo de radar no reconocido');
 const frames=(raw.radar.past||[]).filter(f=>Number.isFinite(f.time)&&/^\/v2\/radar\/[a-zA-Z0-9_-]{6,64}$/.test(f.path)).map(f=>({time:f.time,path:f.path})).sort((a,b)=>a.time-b.time);
 if(!frames.length)throw new Error('La fuente no publica fotogramas de radar');
 return {host:raw.host,generatedAt:Number.isFinite(raw.generated)?new Date(raw.generated*1000).toISOString():null,latestAt:new Date(frames.at(-1).time*1000).toISOString(),frames:frames.slice(-24),maxNativeZoom:7,forecast:false};
}
const text=html=>core.entities(html.replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim();
function parseFire(html){
 const section=html.match(/<section\b[^>]*id=["']portlet_IYBIWBOC["'][^>]*>([\s\S]*?)<\/section>/i)?.[1];
 if(!section||!section.includes('_IYBIWBOC_salidas'))throw new Error(/TSPD|captcha|support ID|Verifying your browser/i.test(html)?'El portal exige una comprobación de navegador. La consulta automática no está disponible.':'No se reconoce el listado público de salidas.');
 const list=section.slice(section.indexOf('id="_IYBIWBOC_salidas"'));
 const items=[...list.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi)].map(m=>{const title=text(m[1]);const i=title.lastIndexOf(' - ');return {title,type:i<0?title:title.slice(0,i),place:i<0?null:title.slice(i+3)};});
 const counters=[...section.matchAll(/<strong\b[^>]*>\s*(\d+)\s*<\/strong>/gi)].map(m=>Number(m[1]));
 return {items,total:items.length,sinceEight:counters[0]??null,yearTotal:counters[1]??null,publishedAt:null,scope:'Servicio foral de Bizkaia. Bilbao dispone de un servicio municipal propio.'};
}
function parseErddap(raw,now=Date.now()){
 const table=raw?.table,ti=table?.columnNames?.indexOf('time'),vi=table?.columnNames?.indexOf('a_sT_15');
 if(ti<0||vi<0||!table?.rows)throw new Error('Serie de mareógrafo no reconocida');
 const values=table.rows.filter(r=>Number.isFinite(r[vi])&&Number.isFinite(Date.parse(r[ti]))&&Date.parse(r[ti])<=now+300000).map(r=>({time:r[ti],value:r[vi]/1000})).sort((a,b)=>a.time.localeCompare(b.time));
 return tideSummary(values,now);
}
function tideSummary(values,now=Date.now()){
 const last=values.at(-1);if(!last)throw new Error('No hay mediciones válidas de nivel del mar');
 const age=now-Date.parse(last.time),previous=[...values].reverse().find(p=>Date.parse(last.time)-Date.parse(p.time)>=1200000&&Date.parse(last.time)-Date.parse(p.time)<=3600000);
 const delta=previous?last.value-previous.value:null;
 return {level:last.value,observedAt:last.time,ageMinutes:Math.max(0,Math.floor(age/60000)),trend:age>2700000?'Sin estado actual':delta==null?'Sin tendencia':delta>.03?'Subiendo':delta<-.03?'Bajando':'Sin cambio apreciable',outdated:age>2700000,history:values.slice(-144),reference:'Nivel referido al cero del instrumento publicado. No se comparan alturas entre estaciones.',method:'Tendencia calculada con niveles medidos separados al menos 20 minutos; no es una predicción de pleamar o bajamar.'};
}
function parsePuertosAscii(ascii,now=Date.now()){
 const body=ascii.split(/-{10,}/)[1]||'',time=body.match(/TIME\[\d+\]\s*\n([^\n]+)/)?.[1]?.split(',').map(Number);
 const section=key=>{const s=body.slice(body.indexOf('\n'+key+'[')+1);return [...(s.split(/\n\s*\n/)[0]||'').matchAll(/\[(\d+)\],\s*([-\d.eE+]+)/g)].map(m=>Number(m[2]));};
 const levels=section('SLEV'),qc=section('SLEV_QC');if(!time||time.length!==levels.length||qc.length!==levels.length)throw new Error('Serie de Puertos del Estado no reconocida');
 const epoch=Date.UTC(1950,0,1),values=time.map((d,i)=>({time:new Date(Math.round((epoch+d*86400000)/1000)*1000).toISOString(),value:levels[i],quality:qc[i]})).filter(p=>[1,2].includes(p.quality)&&Number.isFinite(p.value)&&Math.abs(p.value)<100&&Date.parse(p.time)<=now+60000);
 return {...tideSummary(values,now),sample:'Muestra de nivel cada 10 minutos; calidad buena o probablemente buena según el proveedor.'};
}
function parseAlerts(html,lastModified){
 if(!/widget-meteoadversa|component-meteoadversa|without-alerts|meteo-alert/i.test(html))throw new Error('Boletín meteorológico no reconocido');
 if(/No hay meteoalertas para los pr[oó]ximos 3 d[ií]as|No hay avisos activos/i.test(text(html)))return {items:[],confirmedNone:true,publishedAt:lastModified||null,scope:'Hoy y los próximos dos días, según la página pública de Euskalmet.'};
 // Preserve dated official text when a nonempty bulletin uses a different layout.
 const clean=text(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,''));
 if(!/amarill|naranj|roj|aviso|alerta|alarma/i.test(clean))throw new Error('No se puede determinar si hay avisos');
 const level=/roja|rojo/i.test(clean)?'red':/naranja/i.test(clean)?'orange':'yellow';
 return {items:[{title:'Euskalmet publica avisos meteorológicos',level,text:clean.slice(0,20000)}],confirmedNone:false,publishedAt:lastModified||null,scope:'Boletín completo de hoy y los dos días siguientes. Comprueba zona, fecha y franja horaria en el texto oficial.'};
}
function parseAirStations(raw,boundary){
 if(!Array.isArray(raw?.features))throw new Error('Catálogo de aire no reconocido');
 const items=raw.features.filter(f=>f.geometry?.type==='Point').map(f=>({id:String(f.properties?.id),name:f.properties?.name,place:f.properties?.location?.municipality,province:f.properties?.location?.county,lat:f.geometry.coordinates[1],lon:f.geometry.coordinates[0]})).filter(s=>/^\d+$/.test(s.id)&&core.insideBoundary(s.lat,s.lon,boundary));
 return {items,total:items.length};
}
function parseAirReadings(raw,id,now=Date.now()){return require('./public/domain.js').airReadings(raw,id,now);}
function parseQuakes(raw,boundary,now=Date.now(),bufferKm=0){
 if(!Array.isArray(raw?.ign))throw new Error('La fuente no publica un catálogo sísmico reconocible');
 const items=raw.ign.filter(e=>Array.isArray(e)&&Number.isFinite(e[1])&&e[1]>=now-86400000&&e[1]<=now&&(core.insideBoundary(core.number(e[2]),core.number(e[3]),boundary)||bufferKm>0&&require('./connectors.cjs').geoDistance(core.number(e[2]),core.number(e[3]),boundary)<=bufferKm)).map(e=>({id:String(e[0]),inside:core.insideBoundary(core.number(e[2]),core.number(e[3]),boundary),distanceKm:core.insideBoundary(core.number(e[2]),core.number(e[3]),boundary)?0:Math.round(require('./connectors.cjs').geoDistance(core.number(e[2]),core.number(e[3]),boundary)),time:new Date(e[1]).toISOString(),lat:e[2],lon:e[3],magnitude:Number.isFinite(e[4])?e[4]:null,magnitudeType:e[5]||null,place:e[7]||'Euskadi',depth:Number.isFinite(e[12])?e[12]:null,revised:e[13]===true,url:'https://www.ign.es/web/ign/portal/sis-catalogo-terremotos/-/catalogo-terremotos/detailTerremoto?evid='+encodeURIComponent(e[0])})).sort((a,b)=>b.time.localeCompare(a.time));
 return {items,total:items.length,windowStart:new Date(now-86400000).toISOString(),windowEnd:new Date(now).toISOString(),latestCatalogEvent:raw.ign.filter(e=>Number.isFinite(e[1])).map(e=>e[1]).sort((a,b)=>b-a)[0]||null,scope:'Epicentros de Euskadi y del entorno solicitado, últimas 24 horas. Catálogo IGN distribuido por SismoLive. Datos sujetos a revisión.'};
}
function parseSpace(kpRaw,auroraRaw,now=Date.now()){
 let kp=null,aurora=null;
 if(Array.isArray(kpRaw)){
  const rows=kpRaw.filter(r=>r&&r.Kp!==null&&r.Kp!==''&&Number.isFinite(Number(r.Kp))&&Number(r.Kp)>=0&&Number(r.Kp)<=9&&Number.isFinite(Date.parse(r.time_tag+'Z'))&&Date.parse(r.time_tag+'Z')<=now).sort((a,b)=>a.time_tag.localeCompare(b.time_tag));
  const last=rows.filter(r=>Date.parse(r.time_tag+'Z')<=now).at(-1);
  if(last){const value=Number(last.Kp),g=value>=9?5:value>=7.67?4:value>=6.67?3:value>=5.67?2:value>=4.67?1:0;kp={value,g,time:new Date(last.time_tag+'Z').toISOString(),outdated:now-Date.parse(last.time_tag+'Z')>21600000,history:[...new Map(rows.filter(r=>Date.parse(r.time_tag+'Z')>=now-86400000).map(r=>[r.time_tag,{time:new Date(r.time_tag+'Z').toISOString(),value:Number(r.Kp)}])).values()]};}
 }
 if(Array.isArray(auroraRaw?.coordinates)){
  const obs=Date.parse(auroraRaw['Observation Time']),forecast=Date.parse(auroraRaw['Forecast Time']);
  const region=auroraRaw.coordinates.filter(p=>Array.isArray(p)&&Number.isFinite(p[2])&&p[2]>=0&&p[2]<=100&&p[1]>=42.5&&p[1]<=43.8&&(p[0]>180?p[0]-360:p[0])>=-3.6&&(p[0]>180?p[0]-360:p[0])<=-1.6);
  if(region.length&&Number.isFinite(obs)&&Number.isFinite(forecast))aurora={score:Math.max(...region.map(p=>p[2])),observedAt:new Date(obs).toISOString(),forecastAt:new Date(forecast).toISOString(),outdated:now-obs>5400000||now-forecast>1800000,gridPoints:region.length,scope:'Máximo de las celdas OVATION en 42,5–43,8° N y 3,6–1,6° O. Resolución aproximada de 1 grado.'};
 }
 if(!kp&&!aurora)throw new Error('No hay indicadores espaciales utilizables');
 return {kp,aurora,thresholds:{g:3,auroraScore:10},alertGeomagnetic:!!kp&&!kp.outdated&&kp.g>=3,alertAuroral:!!aurora&&!aurora.outdated&&aurora.score>=10};
}
module.exports={parseRadar,parseFire,parseErddap,tideSummary,parsePuertosAscii,parseAlerts,parseAirStations,parseAirReadings,parseQuakes,parseSpace};
