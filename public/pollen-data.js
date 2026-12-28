(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.PollenData=factory();})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const limits={alder_pollen:[10,100],birch_pollen:[10,100],grass_pollen:[3,50],mugwort_pollen:[10,100],olive_pollen:[10,100],ragweed_pollen:[3,50]};
function classify(type,value,fresh=true){if(!Object.hasOwn(limits,type)||typeof value!=='number'||!Number.isFinite(value)||value<0)return {level:'unknown',label:'Sin dato',className:'pollen-unknown'};if(!fresh)return {level:'unknown',label:'Sin nivel vigente',className:'pollen-unknown'};const [lower,upper]=limits[type],level=value<lower?'low':value<upper?'medium':'high';return {level,label:{low:'Reducida',medium:'Intermedia',high:'Elevada'}[level],className:'pollen-'+level};}
return {limits,classify};
});
