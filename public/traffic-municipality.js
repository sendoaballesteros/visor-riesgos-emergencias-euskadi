(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./traffic-territory.js'));else root.TrafficMunicipality=factory(root.TrafficTerritory);})(typeof window!=='undefined'?window:globalThis,function(T){
 'use strict';
 const normal=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const capitals={bilbao:{province:'Bizkaia',aliases:['Bilbao','Bilbo']},donostia:{province:'Gipuzkoa',aliases:['Donostia','San Sebastián','Donostia-San Sebastián']},vitoria:{province:'Araba/Álava',aliases:['Vitoria','Gasteiz','Vitoria-Gasteiz']}};
 function create(catalog=[]){
  const entries=[...new Map(catalog.filter(p=>p?.id&&typeof p.name==='string'&&(p.type==='municipality'||p.municipalityCode||capitals[p.id])).map(p=>[p.id,{...p,province:p.province||capitals[p.id]?.province}])).values()];
  const byId=new Map(entries.map(p=>[p.id,p])),byCode=new Map(entries.filter(p=>p.municipalityCode).map(p=>[String(p.municipalityCode),p])),byName=new Map();
  for(const p of entries){const names=[p.name,...(p.aliases||[]),...(capitals[p.id]?.aliases||[])].flatMap(s=>[s,...String(s).split('/')]);for(const name of new Set(names.map(normal).filter(Boolean))){const list=byName.get(name)||[];if(!list.includes(p))list.push(p);byName.set(name,list);}}
  function resolve(item){
   if(!item)return null;const province=T.province(item);if(String(item.province||'').trim()&&!province)return null;
   const compatible=p=>p&&(!province||T.province(p)===province);
   if(item.municipalityCode!=null){const p=byCode.get(String(item.municipalityCode));return compatible(p)?p:null;}
   if(item.municipalityId!=null){const p=byId.get(String(item.municipalityId));return compatible(p)?p:null;}
   const capital={donostia:'donostia',vitoria:'vitoria'}[item.feedId];if(capital){const p=byId.get(capital);return compatible(p)?p:null;}
   // GeoAraba's place is a road section, not a published municipality.
   if(item.feedId==='araba'||item.category==='ports'&&item.portName)return null;
   const place=String(item.municipalityName||item.place||'').trim();if(!place)return null;
   for(const name of new Set([normal(place),normal(place.split(',')[0])])){const matches=(byName.get(name)||[]).filter(compatible);if(matches.length===1)return matches[0];}
   return null;
  }
  function choices(territory='all'){return entries.filter(p=>T.includes(p,territory));}
  function selection(id,territory='all'){const p=byId.get(id);return p&&T.includes(p,territory)?p.id:'all';}
  function matches(item,id='all'){return id==='all'||resolve(item)?.id===id;}
  return {entries,resolve,choices,selection,matches,find:id=>byId.get(id)||null};
 }
 return {create};
});
