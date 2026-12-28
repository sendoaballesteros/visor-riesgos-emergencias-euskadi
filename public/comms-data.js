(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.CommsData=factory();})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const labels=['Sin episodio','Menor','Moderada','Fuerte','Severa','Extrema'];
function scale(value,fresh){const n=typeof value==='number'?value:typeof value==='string'&&/^[0-5]$/.test(value.trim())?Number(value):NaN,valid=Number.isInteger(n)&&n>=0&&n<=5;return {value:valid?n:null,label:!valid?'Sin datos':!fresh?'Dato antiguo o sin confirmar':labels[n],className:valid&&fresh?'comm-level-'+n:'comm-unknown',valid};}
return {scale,labels};
});
