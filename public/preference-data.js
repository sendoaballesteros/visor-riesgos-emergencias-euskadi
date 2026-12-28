(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.PreferenceData=factory();})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const keys=['theme','preferredPlaceId','preferredPlaceMode','scope','weatherProvider','marineProvider','minSeverity','sound','categories','pointOpacity','overlayOrder','coordinateFormat'];
const clone=v=>v&&typeof v==='object'?JSON.parse(JSON.stringify(v)):v;
function snapshot(prefs){return Object.fromEntries(keys.map(k=>[k,clone(prefs[k])]));}
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function changes(draft,applied){return keys.filter(k=>!equal(draft[k],applied[k]));}
function rebase(draft,previous,current){const next=snapshot(draft),referenceEdited=['preferredPlaceId','preferredPlaceMode'].some(k=>!equal(draft[k],previous[k]));for(const k of keys)if((!referenceEdited||!['preferredPlaceId','preferredPlaceMode'].includes(k))&&equal(draft[k],previous[k]))next[k]=clone(current[k]);return next;}
function tidePort(point){if(![point?.lat,point?.lon].every(Number.isFinite))return 'bilbao';const rad=Math.PI/180,d=(lat,lon)=>{const a=Math.sin((lat-point.lat)*rad/2)**2+Math.cos(point.lat*rad)*Math.cos(lat*rad)*Math.sin((lon-point.lon)*rad/2)**2;return a;};return d(43.336,-1.924)<d(43.354,-3.027)?'pasaia':'bilbao';}
return {snapshot,changes,rebase,tidePort};
});
