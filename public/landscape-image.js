(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.LandscapeImage=factory();})(typeof window!=='undefined'?window:globalThis,function(){
 'use strict';
 const gorbea=/^https:\/\/gorbeiakoaterpea\.eus\/wp-content\/cam\/[A-Za-z0-9_]+\/snap\/aterpea_\d{8}-\d{6}\.jpg$/;
 function canPreview(c,mode='static',now=Date.now()){if(!c?.url||c.error||!/^https:\/\//.test(c.url))return false;if(mode!=='static'||!c.dynamic)return true;const at=Date.parse(c.catalogCheckedAt);return gorbea.test(c.url)&&Number.isFinite(at)&&at<=now+120000;}
 function info(c,source={},now=Date.now()){if(!canPreview(c,'static',now))return {state:'unavailable',message:c?.error||'No hay un enlace de imagen resuelto en el catálogo. Consulta la cámara original.'};const checked=c.catalogCheckedAt||source.fetchedAt||null,age=now-Date.parse(checked),staleCatalog=!Number.isFinite(age)||age>2*(source.expectedIntervalMs||300000);return {state:'unverified',imageUrl:c.url,source:c.provider,checkedAt:checked,catalogOnly:true,staleCatalog,captureAt:null,lastModified:null,message:staleCatalog?'El catálogo está pendiente de actualizar. La imagen corresponde al archivo indicado; su hora de captura no está verificada.':'La imagen se comprueba al cargarla; la consulta del catálogo no confirma la hora de captura.'};}
 return {canPreview,info};
});
