(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.HydrologyData=factory();})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const defaults=['C009','C0E5','C051','C0A3'];
function selections(saved,catalog){const wanted=Array.isArray(saved)?saved:defaults,seen=new Set();return Array.from({length:4},(_,i)=>{const id=wanted[i];if(typeof id!=='string'||!catalog.some(s=>s.id===id)||seen.has(id))return '';seen.add(id);return id;});}
function clock(date,time){if(!/^\d{4}-\d{2}-\d{2}$/.test(date||'')||!/^\d{2}:\d{2}$/.test(time||''))return null;const [y,m,d]=date.split('-').map(Number),[h,min]=time.split(':').map(Number),value=Date.UTC(y,m-1,d,h,min);if(h>23||min>59||new Date(value).toISOString().slice(0,10)!==date)return null;return value;}
function flows(station){return (station?.measurements||[]).filter(m=>/^flow_/.test(m.key)&&m.unit==='m³/s'&&Number.isFinite(m.value));}
const key=m=>m.key+':'+m.sensor;
function series(measurement,date){if(!measurement||!/^flow_/.test(measurement.key)||measurement.unit!=='m³/s')return [];return [...new Map((measurement.history||[]).filter(p=>typeof p.value==='number'&&Number.isFinite(p.value)&&clock(date,p.time)!=null).map(p=>{const time=clock(date,p.time);return [time,{time,value:p.value,originalTime:p.time}];})).values()].sort((a,b)=>a.time-b.time);}
function selectedFlow(station,preferred){const values=flows(station);return values.find(m=>key(m)===preferred)||values.find(m=>m.key==='flow_1')||values[0]||null;}
return {defaults,selections,clock,flows,key,series,selectedFlow};
});
