'use strict';
const providers=[{id:'government',name:'Gobierno Vasco',prefix:'Trafikoa:'},{id:'bizkaia',name:'Diputación de Bizkaia',prefix:'Bizkaia:'},{id:'vitoria',name:'Ayuntamiento de Vitoria-Gasteiz',prefix:'Vitoria:'}];
function combine(items,warnings,backups=[],now=new Date().toISOString()){
 const records=[],states={};
 for(const p of providers){const error=warnings.find(w=>w.startsWith(p.prefix))||null;let rows=items.filter(c=>c.provider===p.name&&c.imageUrl),date=now,copied=false;
  if(error){const candidates=backups.map(b=>({items:(b?.data?.items||[]).filter(c=>c.provider===p.name&&c.imageUrl),date:b?.data?.providers?.[p.id]?.fetchedAt||b?.fetchedAt})).filter(b=>b.items.length&&Number.isFinite(Date.parse(b.date))).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));rows=candidates[0]?.items||[];date=candidates[0]?.date||null;copied=rows.length>0;}
  states[p.id]={name:p.name,count:rows.length,fetchedAt:date,attemptedAt:now,copied,error};records.push(...rows.map(c=>({...c,inventoryFetchedAt:date,inventoryCopied:copied,inventoryError:error})));
 }
 if(!records.length)throw Error('No hay ningún catálogo de cámaras disponible ni una copia guardada válida');
 return {schemaVersion:2,items:records,total:records.length,withImage:records.length,providers:states,warnings:[...warnings],coverageNote:'Catálogos de Gobierno Vasco, Diputación de Bizkaia y Ayuntamiento de Vitoria-Gasteiz. No es un inventario de todas las administraciones. Una copia de catálogo no certifica que sus imágenes estén disponibles ni sean recientes.'};
}
module.exports={providers,combine};
