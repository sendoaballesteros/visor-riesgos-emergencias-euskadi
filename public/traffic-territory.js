(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.TrafficTerritory=factory();})(typeof window!=='undefined'?window:globalThis,function(){
 'use strict';
 const labels={all:'Todos',bizkaia:'Bizkaia',gipuzkoa:'Gipuzkoa',araba:'Álava'};
 const aliases={bizkaia:['bizkaia','vizcaya','bi','es bi','48'],gipuzkoa:['gipuzkoa','guipuzcoa','ss','es ss','20'],araba:['araba','alava','alava araba','araba alava','vi','es vi','01','1']};
 const feedTerritories={bizkaia:'bizkaia',bizkaiaPorts:'bizkaia',araba:'araba',arabaPorts:'araba',arabaWorks:'araba',vitoria:'araba',donostia:'gipuzkoa',bidegi:'gipuzkoa'};
 const normalized=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 function key(value){return Object.hasOwn(labels,value)?value:'all';}
 function province(item){const raw=normalized(item?.province);if(raw)return Object.keys(aliases).find(k=>aliases[k].includes(raw))||null;return feedTerritories[item?.feedId]||null;}
 function includes(item,selected,municipality='all',index=null){selected=key(selected);const territory=province(item)||province(index?.resolve(item));return (selected==='all'||territory===selected)&&(municipality==='all'||index?.matches(item,municipality)===true);}
 function filter(items,selected,municipality='all',index=null){return (items||[]).filter(item=>includes(item,selected,municipality,index));}
 function summary(items,selected,municipality='all',index=null){const list=filter(items,selected,municipality,index),incidents=list.filter(i=>i.category==='incident');return {items:list,active:incidents.filter(i=>i.activityConfirmed!==false&&!i.stale).length,unconfirmed:incidents.filter(i=>i.activityConfirmed===false||i.stale).length,planned:list.filter(i=>i.programmed).length};}
 return {labels,key,province,includes,filter,summary};
});
