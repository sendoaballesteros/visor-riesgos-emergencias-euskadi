(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.OfficialWarnings=factory();})(typeof window!=='undefined'?window:globalThis,function(){
 'use strict';
 const FEED='https://feeds.meteoalarm.org/feeds/meteoalarm-legacy-atom-spain',HOME='https://www.meteoalarm.org/',TERMS='https://meteoalarm.org/en/live/page/terms-and-conditions';
 const DISCLAIMER='Time delays between this website and the www.meteoalarm.org website are possible. For the most up-to-date awareness information as published by the participating National Meteorological and Hydrological Services, please refer to www.meteoalarm.org.';
 const zones=[['750101','Cuenca del Nervión'],['750102','Llanada alavesa'],['750103','Rioja alavesa'],['752001','Gipuzkoa litoral'],['752001C','Costa - Gipuzkoa litoral'],['752002','Gipuzkoa interior'],['754801','Bizkaia litoral'],['754801C','Costa - Bizkaia litoral'],['754802','Bizkaia interior']];
 const levels={2:{name:'Amarillo',color:'#f5cf33',meaning:'Peligro bajo; atención en zonas expuestas.'},3:{name:'Naranja',color:'#f18a25',meaning:'Peligro importante; tome precauciones.'},4:{name:'Rojo',color:'#df3347',meaning:'Peligro extraordinario; siga a las autoridades.'}};
 // MeteoAlarm CAP Profile v2.0, awareness_type. Keep unknown codes visible as "other".
 const phenomena={'1':'Viento','2':'Nieve y hielo','3':'Tormentas','4':'Niebla','5':'Temperaturas altas','6':'Temperaturas bajas','7':'Fenómenos costeros','8':'Incendios forestales','9':'Aludes','10':'Lluvia','12':'Inundaciones','13':'Lluvia e inundaciones','14':'Peligros marítimos','15':'Sequía',other:'Otros o sin clasificar'};
 function normalizeFilters(value,strict=false){
  if(value===undefined)value={};if(!value||typeof value!=='object'||Array.isArray(value)){if(strict)throw Error('Los filtros de avisos no son válidos.');value={};}
  const phenomenon=value.phenomenon===undefined?'all':value.phenomenon,period=value.period===undefined?'all':value.period;
  const validPhenomenon=typeof phenomenon==='string'&&(phenomenon==='all'||Object.hasOwn(phenomena,phenomenon)),validPeriod=['all','active'].includes(period);
  if(strict&&(!validPhenomenon||!validPeriod))throw Error('El fenómeno o el periodo de los avisos no es válido.');
  return {phenomenon:validPhenomenon?phenomenon:'all',period:validPeriod?period:'all'};
 }
 function phenomenon(item){const code=/^(\d+)\s*(?:;|$)/.exec(String(item?.original?.parameters?.awareness_type||'').trim())?.[1];return code&&Object.hasOwn(phenomena,code)?code:'other';}
 function filterLabel(value){const f=normalizeFilters(value);return (f.phenomenon==='all'?'Todos los fenómenos':phenomena[f.phenomenon])+' · '+(f.period==='active'?'Solo vigentes':'Vigentes y próximos (72 h)');}
 const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ').toLowerCase();
 const zoneId=name=>zones.find(([,label])=>normalize(label)===normalize(name))?.[0]||null;
 function entities(value){return String(value||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi,(whole,code)=>{const named={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"};if(code[0]!=='#')return named[code.toLowerCase()]??whole;const n=code[1].toLowerCase()==='x'?parseInt(code.slice(2),16):parseInt(code.slice(1),10);return n>0&&n<=0x10ffff?String.fromCodePoint(n):whole;});}
 function blocks(xml,name){return [...String(xml).matchAll(new RegExp('<(?:[\\w-]+:)?'+name+'(?:\\s[^>]*)?>([\\s\\S]*?)<\\/(?:[\\w-]+:)?'+name+'\\s*>','g'))].map(m=>m[1]);}
 const tag=(xml,name)=>entities(blocks(xml,name)[0]||'').trim();
 function date(value){const parts=/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d):(\d\d)(?:\.\d+)?(?:Z|[+-](\d\d):(\d\d))$/.exec(value||'');if(!parts)return null;const[y,m,d,h,mi,s,oh,om]=parts.slice(1).map(Number),calendar=new Date(Date.UTC(y,m-1,d));if(calendar.getUTCFullYear()!==y||calendar.getUTCMonth()!==m-1||calendar.getUTCDate()!==d||h>23||mi>59||s>59||oh>23||om>59)return null;const t=Date.parse(value);return Number.isFinite(t)?new Date(t).toISOString():null;}
 function capURL(value){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname==='feeds.meteoalarm.org'&&!u.username&&!u.password&&!u.search&&!u.hash&&/^\/api\/v1\/warnings\/feeds-spain\/[a-f\d-]{36}$/.test(u.pathname)?u.href:null;}catch{return null;}}
 function validateXML(xml,root){if(typeof xml!=='string'||/<!DOCTYPE|<!ENTITY/i.test(xml)||!new RegExp('<(?:[\\w-]+:)?'+root+'\\b').test(xml)||!new RegExp('</(?:[\\w-]+:)?'+root+'\\s*>\\s*$').test(xml.trim()))throw Error('Respuesta XML de avisos no reconocida');}
 function parseFeed(xml,now=Date.now()){
  validateXML(xml,'feed');if(!xml.includes('http://www.w3.org/2005/Atom'))throw Error('La fuente no es un canal Atom');
  const header=xml.split(/<(?:[\w-]+:)?entry\b/)[0],feedUpdatedAt=date(tag(header,'updated'));
  if(!feedUpdatedAt||Date.parse(feedUpdatedAt)>now+120000)throw Error('La fecha del canal de avisos no es válida');
  const entries=[],warnings=[];let total=0;
  for(const entry of blocks(xml,'entry')){
   total++;const areaName=tag(entry,'areaDesc'),zone=zoneId(areaName),relevant=zone||/bizkaia|gipuzkoa|alavesa|nervi[oó]n|araba|[aá]lava/i.test(areaName);if(!relevant)continue;
   if(!zone){warnings.push('Zona sin correspondencia oficial: '+areaName);continue;}
   if(tag(entry,'status')!=='Actual'||tag(entry,'scope')!=='Public')continue;
   const links=[...entry.matchAll(/<(?:[\w-]+:)?link\b([^>]*?)\/?>/g)].map(m=>Object.fromEntries([...m[1].matchAll(/([\w:-]+)\s*=\s*["']([^"']*)["']/g)].map(a=>[a[1],entities(a[2])]))),url=capURL(links.find(l=>l.type==='application/cap+xml')?.href);
   if(!url){warnings.push('Aviso de '+areaName+' sin enlace CAP público válido');continue;}
   entries.push({zoneId:zone,areaName,url,identifier:tag(entry,'identifier'),issuedAt:date(tag(entry,'sent')),messageType:tag(entry,'message_type')});
  }
  return {entries,total,feedUpdatedAt,warnings};
 }
 function parseCAP(xml,now=Date.now()){
  validateXML(xml,'alert');if(!xml.includes('urn:oasis:names:tc:emergency:cap:1.2'))throw Error('El mensaje no es CAP 1.2');
  const header=xml.split(/<(?:[\w-]+:)?info\b/)[0],identifier=tag(header,'identifier'),issuedAt=date(tag(header,'sent')),sender=tag(header,'sender'),messageType=tag(header,'msgType');
  if(!identifier||!issuedAt||Date.parse(issuedAt)>now+120000||!/^https?:\/\/(?:www\.)?aemet\.es\/?$/i.test(sender))throw Error('Emisor o fecha CAP no válidos');
  if(tag(header,'status')!=='Actual'||tag(header,'scope')!=='Public')return {identifier,issuedAt,items:[],references:[]};
  const references=tag(header,'references').split(/\s+/).map(v=>v.split(',')[1]).filter(Boolean),items=[];
  if(messageType==='Cancel')return {identifier,issuedAt,messageType,references,items};
  if(!['Alert','Update'].includes(messageType))throw Error('Tipo de mensaje CAP no admitido');
  const infos=blocks(xml,'info').filter(info=>/^es(?:-|$)/i.test(tag(info,'language')));
  if(!infos.length)throw Error('El aviso no contiene su texto original en español');
  for(const info of infos){
   const parameters=Object.fromEntries(blocks(info,'parameter').map(p=>[tag(p,'valueName'),tag(p,'value')])),level=Number(parameters.awareness_level?.split(';')[0]),onset=date(tag(info,'onset')),effective=date(tag(info,'effective')),expires=date(tag(info,'expires'));
   if(!levels[level]||!onset||!expires||Date.parse(expires)<=Date.parse(onset))throw Error('Nivel o periodo CAP no reconocido');
   const original={language:tag(info,'language'),event:tag(info,'event'),headline:tag(info,'headline'),description:tag(info,'description'),instruction:tag(info,'instruction'),senderName:tag(info,'senderName'),urgency:tag(info,'urgency'),severity:tag(info,'severity'),certainty:tag(info,'certainty'),parameters};
   for(const area of blocks(info,'area')){const areaName=tag(area,'areaDesc'),id=zoneId(areaName);if(!id)continue;items.push({id:identifier+'|'+id+'|'+onset,identifier,zoneId:id,areaName,level,issuedAt,effectiveAt:effective,onset,expires,original});}
  }
  return {identifier,issuedAt,messageType,references,items};
 }
 function combine(messages){const latest=new Map();for(const m of messages){const previous=latest.get(m.identifier);if(!previous||Date.parse(m.issuedAt)>Date.parse(previous.issuedAt))latest.set(m.identifier,m);}const replaced=new Set([...latest.values()].flatMap(m=>m.references));return [...new Map([...latest.values()].filter(m=>!replaced.has(m.identifier)&&m.messageType!=='Cancel').flatMap(m=>m.items).map(i=>[i.id,i])).values()];}
 function phase(item,now=Date.now()){if(!item||!date(item.onset)||!date(item.expires)||!levels[item.level]||Date.parse(item.expires)<=Date.parse(item.onset))return 'invalid';if(Date.parse(item.expires)<=now)return 'expired';if(Date.parse(item.onset)>now||item.effectiveAt&&Date.parse(item.effectiveAt)>now)return 'upcoming';return 'active';}
 function describe(source,now=Date.now(),options){
  const checked=Date.parse(source?.fetchedAt),data=source?.data,usable=!!data&&data.schemaVersion===1&&Array.isArray(data.items),partial=!!data?.warnings?.length||source?.state==='partial',fresh=usable&&!source.error&&!['unavailable','loading','stale'].includes(source.state)&&Number.isFinite(checked)&&checked<=now+120000&&now-checked<600000;
  const filters=normalizeFilters(options),available=(Array.isArray(data?.items)?data.items:[]).filter(i=>i&&zones.some(([id])=>id===i.zoneId)&&['active','upcoming'].includes(phase(i,now))&&Date.parse(i.onset)<=now+72*3600000),matching=available.filter(i=>filters.phenomenon==='all'||phenomenon(i)===filters.phenomenon),hiddenUpcoming=filters.period==='active'?matching.filter(i=>phase(i,now)==='upcoming').length:0,current=matching.filter(i=>filters.period==='all'||phase(i,now)==='active');
  const byZone=[];
  if(fresh)for(const[id,name]of zones){const items=current.filter(i=>i.zoneId===id).sort((a,b)=>(phase(a,now)==='active'?0:1)-(phase(b,now)==='active'?0:1)||b.level-a.level||Date.parse(a.onset)-Date.parse(b.onset));if(items.length){const active=items.filter(i=>phase(i,now)==='active'),chosen=(active.length?active:items)[0];byZone.push({id,name,items,level:chosen.level,phase:active.length?'active':'upcoming'});}}
  const empty=available.length?'No hay avisos para el fenómeno y periodo seleccionados.'+(hiddenUpcoming?' Hay '+hiddenUpcoming+' aviso'+(hiddenUpcoming===1?' próximo':'s próximos')+'; cambia el periodo para verlos.':''):'Sin avisos vigentes o próximos publicados para estas zonas.';
  return {fresh,usable,filters,hiddenUpcoming,checkedAt:source?.fetchedAt||null,feedUpdatedAt:data?.feedUpdatedAt||null,latestIssuedAt:data?.latestIssuedAt||null,byZone,active:current.filter(i=>phase(i,now)==='active').length,upcoming:current.filter(i=>phase(i,now)==='upcoming').length,partial,warnings:data?.warnings||[],status:!usable?'Sin datos de avisos. Se desconoce la situación.':!fresh?'Consulta pendiente o antigua. No se colorean zonas sin confirmar su actualización.':partial?'Consulta parcial. Puede faltar información de algunas zonas.':byZone.length?(filters.period==='active'?'Avisos vigentes · AEMET.':'Avisos vigentes y próximos · AEMET.'):empty};
 }
 return {FEED,HOME,TERMS,DISCLAIMER,zones,levels,phenomena,normalizeFilters,phenomenon,filterLabel,zoneId,parseFeed,parseCAP,combine,phase,describe,capURL};
});
