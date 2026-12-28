'use strict';
const {entities,tag,idHash}=require('./core.cjs');
const renfeScope=require('./public/data/renfe-scope.json');
const SCHEMA=4;
const plain=s=>entities(String(s||'').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<[^>]+>/g,' ')).replace(/\s+/g,' ').trim();
const dayNow=now=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
function day(s){const m=String(s).match(/\b(\d{1,2})\/(\d{1,2})\/(20\d{2})\b/);if(!m)return null;const iso=`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`,date=new Date(iso);return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===iso?iso:null;}
function category(text){return /ascensor|escaleras? mec[aá]nicas?|accesib/i.test(text)?'access':/meteorol|nieve|hielo/i.test(text)?'weather':/horario|navidad|nochebuena|nochevieja/i.test(text)?'schedule':/parada|desv[ií]o|recorrido|obras/i.test(text)?'route':'notice';}
function routes(text){const part=text.match(/l[ií]neas?\s+([\dBb\s,\/y–-]+)/i)?.[1]||'';return [...new Set(part.match(/B?\d{1,3}\b/gi)||[])].slice(0,15);}
function item(operator,id,title,url,publishedAt,details='',now=Date.now(),explicit={}){
 const match=title.match(/(?:del?\s+)?(\d{1,2}\/\d{1,2}\/20\d{2})\s*(?:al|hasta|[-–])\s*(\d{1,2}\/\d{1,2}\/20\d{2})/i),start=explicit.start||day(match?.[1]),end=explicit.end||day(match?.[2]),today=dayNow(now);
 const isPast=value=>value&&(value.length>10?Date.parse(value)<now:value<today),isFuture=value=>value&&(value.length>10?Date.parse(value)>now:value>today);
 const validity=isPast(end)?'ended':isFuture(start)?'upcoming':end?'dated':/definitiv|permanente/i.test(details)?'permanent':'unconfirmed';
 return {id:operator+':'+id,operator,title:plain(title).slice(0,240),url,publishedAt:publishedAt||null,start,end,validity,category:category(title+' '+details),routes:routes(title),dateBasis:'Fecha de publicación del operador; vigencia solo cuando se declara'};
}
const absoluteDate=s=>{const v=String(s||'');return /T.*(?:Z|[+-]\d{2}:\d{2})$/i.test(v)&&Number.isFinite(Date.parse(v))?new Date(v).toISOString():null;};
const epochDate=s=>{const n=Number(s);return s!=null&&String(s).trim()!==''&&Number.isFinite(n)&&n>0&&n<1e11?new Date(n*1000).toISOString():null;};
function clockWarnings(feedAt,now){if(!feedAt)return ['La fuente no indica la hora de generación del fichero. La hora de consulta no es la de publicación.'];const age=now-Date.parse(feedAt);return age< -120000?['El fichero declara una hora de generación futura. Comprueba las fechas antes de usar los avisos.']:age>900000?['El fichero tiene más de 15 minutos. Puede no representar las últimas incidencias.']:[];}
function xmlSpanish(block,name){const values=[...block.matchAll(new RegExp('<'+name+'\\b([^>]*)>([\\s\\S]*?)</'+name+'>','gi'))];return plain((values.find(m=>/xml:lang=["']es(?:-[A-Z]+)?["']/i.test(m[1]))||values[0])?.[2]);}
function parseBizkaibus(xml,now=Date.now()){
 if(!/<Siri\b/.test(xml)||!/<Situations\b|<Situations\s*\//.test(xml)||/<!DOCTYPE/i.test(xml))throw Error('Alertas SIRI de Bizkaibus no reconocidas');
 const grouped=new Map(),feedAt=absoluteDate(tag(xml,'ResponseTimestamp'));
 for(const m of xml.matchAll(/<PtSituationElement\b[^>]*>([\s\S]*?)<\/PtSituationElement>/g)){
  const b=m[1],description=xmlSpanish(b,'Description'),summary=xmlSpanish(b,'Summary');if(!description&&!summary)continue;
  const period=tag(b,'ValidityPeriod'),start=absoluteDate(tag(period,'StartTime')),end=absoluteDate(tag(period,'EndTime')),key=idHash([description||summary,start,end].join('|')),lineIds=[...b.matchAll(/<LineRef\b[^>]*>([^<]+)<\/LineRef>/g)].map(m=>plain(m[1])).filter(Boolean);
  if(grouped.has(key)){grouped.get(key).routes=[...new Set([...grouped.get(key).routes,...lineIds])];continue;}
  const title=(description||summary).split(/\n|: /)[0].slice(0,160),row=item('bizkaibus',key,title,'https://www.opendatabizkaia.eus/es/catalogo/bizkaibus/recurso/alertas-servicio-siri',absoluteDate(tag(b,'CreationTime'))||null,description,now,{start,end});
  grouped.set(key,{...row,details:description,routes:[...new Set(lineIds)],dateBasis:'Vigencia SIRI con zona horaria; publicación solo si la declara la fuente'});
 }
 if(/<PtSituationElement\b/.test(xml)&&!grouped.size)throw Error('Bizkaibus contiene avisos sin texto reconocible');
 return {items:[...grouped.values()],feedAt,warnings:clockWarnings(feedAt,now),scope:'Avisos SIRI de Bizkaibus; las líneas se muestran con el código que publica la fuente.'};
}
function parseRenfe(raw,now=Date.now(),catalog=renfeScope){
 if(!raw?.header||String(raw.header.gtfsRealtimeVersion)!=='2.0'||!Array.isArray(raw.entity))throw Error('Avisos GTFS-RT de Renfe no reconocidos');
 const routeMap=new Map(catalog.routes.map(r=>[r.id,r])),stopMap=new Map(catalog.stops.map(s=>[s.id,s])),items=[],feedAt=epochDate(raw.header.timestamp),translate=t=>plain(t?.translation?.find(v=>/^es(?:-|$)/i.test(v.language))?.text||t?.translation?.[0]?.text);
 for(const entity of raw.entity){const a=entity.alert;if(!a||entity.isDeleted)continue;const refs=a.informedEntity||[],matchedRoutes=[...new Set(refs.map(r=>r.routeId).filter(id=>routeMap.has(id)))],matchedStops=[...new Set(refs.map(r=>r.stopId).filter(id=>stopMap.has(id)))];if(!matchedRoutes.length&&!matchedStops.length)continue;
  const title=translate(a.headerText),description=translate(a.descriptionText);if(!title&&!description)continue;
  const periods=(a.activePeriod||[]).map(p=>({start:epochDate(p.start),end:epochDate(p.end)})).filter(p=>p.start||p.end),current=periods.find(p=>(!p.start||Date.parse(p.start)<=now)&&(!p.end||Date.parse(p.end)>=now)),future=periods.filter(p=>p.start&&Date.parse(p.start)>now).sort((a,b)=>Date.parse(a.start)-Date.parse(b.start)),period=current||future[0]||periods.slice().sort((a,b)=>(Date.parse(b.end)||0)-(Date.parse(a.end)||0))[0]||{};
  const row=item('renfe',entity.id||idHash(description||title),title||description.slice(0,160),'https://data.renfe.com/dataset/incidencias-avisos',null,description,now,period);
  items.push({...row,details:description,routes:[...new Set(matchedRoutes.map(id=>routeMap.get(id)).map(r=>r.network+' · '+r.line))],stops:matchedStops.map(id=>stopMap.get(id).name),periods,dateBasis:'Intervalo GTFS-RT; la cabecera fecha el fichero, no la publicación individual'});
 }
 return {items:[...new Map(items.map(i=>[i.id,i])).values()],feedAt,warnings:clockWarnings(feedAt,now),scope:'Solo avisos con rutas verificadas de Cercanías Bilbao y Donostia o estaciones geolocalizadas en Euskadi. Los avisos sin referencia territorial verificable quedan fuera. Catálogo: '+catalog.checkedAt};
}
function parseMetro(raw,now=Date.now()){
 if(!Array.isArray(raw?.data))throw new Error('Respuesta Metro Bilbao no reconocida');
 const items=raw.data.filter(r=>String(r.is_published)==='1'&&!r.finished_at&&r.title_es&&(!r.publish_start_date||r.publish_start_date.slice(0,10)<=dayNow(now))).map(r=>item('metro',r.id,r.title_es,'https://www.metrobilbao.eus/es/avisos',r.created_at||null,'',now,{start:r.publish_start_date?.slice(0,10)||null,end:r.publish_end_date?.slice(0,10)||null}));
 return [...new Map(items.map(i=>[i.id,i])).values()];
}
function parseDbus(html,now=Date.now()){
 if(!/<article\b|No se han encontrado|No hay avisos/i.test(html))throw new Error('Listado Dbus no reconocido');
 const months=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],items=[];
 for(const m of html.matchAll(/<article\b[^>]*id=["']post-(\d+)["'][^>]*>([\s\S]*?)<\/article>/gi)){
  const b=m[2],a=b.match(/<h2\b[^>]*>[\s\S]*?<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i);if(!a||!/^https:\/\/dbus\.eus\/es\/avisos\//.test(a[1]))continue;
  const d=plain(b.match(/class=["']date["'][^>]*>([\s\S]*?)<\/div>/i)?.[1]).toLowerCase().match(/(\d{1,2})\s+(\w+)\.?,?\s+(20\d{2})/),mi=d?months.findIndex(month=>month.startsWith(d[2])):-1;
  const date=d&&mi>=0?`${d[3]}-${String(mi+1).padStart(2,'0')}-${d[1].padStart(2,'0')}`:null;
  items.push(item('dbus',m[1],a[2],a[1],date,plain(b),now));
 }
 if(!items.length&&!/No se han encontrado|No hay avisos/i.test(html))throw new Error('No se pudieron leer los avisos Dbus');return items;
}
function parseAlava(html,now=Date.now()){
 if(!/bloque-aviso|No hay avisos/i.test(html))throw new Error('Listado Alavabus no reconocido');const items=[];
 for(const m of html.matchAll(/<section\b[^>]*class=["'][^"']*bloque-aviso[^"']*["'][^>]*>([\s\S]*?)<\/section>/gi)){
  const b=m[1],a=b.match(/<a\b[^>]*href=["']([^"']+)["'][^>]*class=["']titulo-aviso["'][^>]*>([\s\S]*?)<\/a>/i);if(!a||!/^https:\/\/alavabus\.eus\//.test(a[1]))continue;
  const title=plain(a[2]);if(/campa[nñ]a|premio|concurso|vandalismo|nuevos espacios web/i.test(title))continue;
  const date=day(plain(b.match(/class=["']fecha-aviso["'][^>]*>([\s\S]*?)<\/span>/i)?.[1]));
  const eventDate=/^\d{1,2}\/\d{1,2}\/20\d{2}.*(?:marat[oó]n|huelga|manifestaci[oó]n|carrera|servicio de las)/i.test(title)?day(title):null;
  items.push(item('alava',a[1],title,a[1],date,plain(b),now,eventDate?{start:eventDate,end:eventDate}:{}));
 }if(!items.length&&!/No hay avisos/i.test(html))throw new Error('No se pudieron leer los avisos Alavabus');return [...new Map(items.map(i=>[i.id,i])).values()];
}
const operators=[
 {id:'metro',name:'Metro Bilbao',url:'https://cms.metrobilbao.eus/get/open_data/json/avisos/es?limit=500&offset=0',page:'https://www.metrobilbao.eus/es/avisos',parse:s=>parseMetro(JSON.parse(s)),license:'API Open Data de Metro Bilbao; atribución al operador'},
 {id:'dbus',name:'Dbus · Donostia',url:'https://dbus.eus/es/usuarios/avisos/',page:'https://dbus.eus/es/usuarios/avisos/',parse:parseDbus,license:'Página pública del operador; solo hechos, título y enlace. Sin reproducción de artículos'},
 {id:'alava',name:'Alavabus · Álava',url:'https://alavabus.eus/es/avisos',page:'https://alavabus.eus/es/avisos',parse:parseAlava,license:'Diputación Foral de Álava; síntesis factual y enlace al aviso original'},
 {id:'bizkaibus',name:'Bizkaibus',url:'https://ctb-siri.s3.eu-south-2.amazonaws.com/bizkaibus-service-alerts.xml',page:'https://www.bizkaia.eus/es/web/bizkaibus',parse:parseBizkaibus,license:'Open Data Bizkaia / CTB · CC BY 4.0'},
 {id:'renfe',name:'Renfe · Cercanías Bilbao y Donostia',url:'https://gtfsrt.renfe.com/alerts.json',page:'https://www.renfe.com/es/es/cercanias',parse:s=>parseRenfe(JSON.parse(s)),license:'Renfe Data · CC BY 4.0'}
];
function register({sources,loaders,getRemote}){
 sources.mobility={schemaVersion:SCHEMA,name:'Avisos de transporte · cinco operadores',url:'https://www.metrobilbao.eus/es/open-data/dataset/api-guide',ttl:300000,official:true,nature:'avisos publicados por Metro Bilbao, Dbus, Alavabus, Bizkaibus y Renfe; sin estimación de espera ni puntualidad',coverage:'Euskadi; Renfe solo con ruta o estación territorial verificada',license:'Condiciones de cada operador indicadas en la ficha; Bizkaibus y Renfe CC BY 4.0',units:'Publicación original, vigencia y generación del fichero diferenciadas; las fechas Metro carecen de zona explícita'};
 loaders.mobility=async()=>{const result=await Promise.all(operators.map(async({parse,...o})=>{try{const r=await getRemote(o.url),parsed=parse(r.text),data=Array.isArray(parsed)?{items:parsed,warnings:[]}:parsed;return {...o,...data,state:data.warnings?.length?'partial':'available',checkedAt:new Date().toISOString(),fileModifiedAt:r.lastModified&&Number.isFinite(Date.parse(r.lastModified))?new Date(r.lastModified).toISOString():null};}catch(e){return {...o,state:'unavailable',checkedAt:new Date().toISOString(),items:[],error:e.message,warnings:[]};}}));if(result.every(o=>o.state==='unavailable'))throw new Error('Ningún operador devolvió avisos reconocibles');return {schemaVersion:SCHEMA,operators:result,items:result.flatMap(o=>o.items),warnings:result.flatMap(o=>o.state==='unavailable'?[o.name+': consulta no disponible']:(o.warnings||[]).map(w=>o.name+': '+w)),scope:'Avisos de cinco operadores, sin monitorización exhaustiva de la red. Un listado vacío no confirma servicio normal.'};};
}
module.exports={register,parseMetro,parseDbus,parseAlava,parseBizkaibus,parseRenfe,item};
