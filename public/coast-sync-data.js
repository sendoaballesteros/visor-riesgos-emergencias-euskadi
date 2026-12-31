(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./location-data.js'));else root.CoastSyncData=factory(root.LocationData);})(typeof window!=='undefined'?window:globalThis,function(LocationData){
 'use strict';
 const valid=p=>[p?.lat,p?.lon].every(Number.isFinite)&&Math.abs(p.lat)<=90&&Math.abs(p.lon)<=180;
 function nearest(items,point){return valid(point)?LocationData.sort(items.filter(valid).sort((a,b)=>String(a.id).localeCompare(String(b.id),'es')),point)[0]||null:null;}
 function catalogs(sources){return {prediction:sources.portus?.data?.catalog?.forecasts||[],measurement:sources.portus?.data?.catalog?.stations||[],coast:[...(sources.coastal?.data?.items||[]).map(s=>({...s,id:'model:'+s.id})),...(sources.sea?.data?.items||[]).filter(s=>!s.error&&s.measurements?.length).map(s=>({...s,id:'observed:'+s.id}))]};}
 function plan(lists,anchor){const point=lists[anchor?.kind]?.find(p=>p.id===anchor.id&&valid(p))||anchor,pick=kind=>{const keep=anchor?.kind===kind?lists[kind].find(p=>p.id===anchor.id&&valid(p)):null;return keep||nearest(lists[kind],point);};return {point:valid(point)?point:null,prediction:pick('prediction'),measurement:pick('measurement'),coast:pick('coast')};}
 const distance=(a,b)=>valid(a)&&valid(b)?LocationData.distance(a,b):null;
 return {valid,nearest,catalogs,plan,distance};
});
