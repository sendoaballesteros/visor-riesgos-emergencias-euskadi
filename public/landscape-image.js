(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.LandscapeImage=factory();})(typeof window!=='undefined'?window:globalThis,function(){
 'use strict';
 const gorbea=/^https:\/\/gorbeiakoaterpea\.eus\/wp-content\/cam\/[A-Za-z0-9_]+\/snap\/aterpea_\d{8}-\d{6}\.jpg$/;
 function canPreview(c,mode='static',now=Date.now()){if(!c?.url||c.error||!/^https:\/\//.test(c.url))return false;if(mode!=='static'||!c.dynamic)return true;const at=Date.parse(c.catalogCheckedAt);return gorbea.test(c.url)&&Number.isFinite(at)&&at<=now+120000;}
 function info(c,source={},now=Date.now()){if(!canPreview(c,'static',now))return {state:'unavailable',message:c?.error||'No hay un enlace de imagen resuelto en el catálogo. Consulta la cámara original.'};const checked=c.catalogCheckedAt||source.fetchedAt||null,age=now-Date.parse(checked),staleCatalog=!Number.isFinite(age)||age>2*(source.expectedIntervalMs||300000),meta=c.imageMeta?.url===c.url?c.imageMeta:null;return {state:'unverified',imageUrl:c.url,source:c.provider,checkedAt:meta?meta.checkedAt:checked,catalogCheckedAt:checked,catalogOnly:!meta,metadataError:meta?.error||null,staleCatalog,captureAt:null,lastModified:meta?.modifiedAt||null,message:staleCatalog?'El catálogo está pendiente de actualizar. La imagen corresponde al archivo indicado; su hora de captura no está verificada.':'La imagen se comprueba al cargarla; la consulta del catálogo no confirma la hora de captura.'};}
 const maxImageAgeMs=3600000,maxCheckAgeMs=900000;
 function stamp(value,now){const t=typeof value==='string'?Date.parse(value):NaN;return Number.isFinite(t)&&t<=now+120000?new Date(t).toISOString():null;}
 function status(info={},now=Date.now()){
  const captureAt=stamp(info.captureAt,now),modifiedAt=stamp(info.lastModified,now),checkedAt=info.catalogOnly?null:stamp(info.checkedAt,now),imageDate=captureAt||modifiedAt,old=imageDate&&now-Date.parse(imageDate)>maxImageAgeMs,unchecked=info.metadataError||!checkedAt||now-Date.parse(checkedAt)>maxCheckAgeMs||info.staleCatalog;
  let level,title,message;
  if(old){level='old';title='Imagen antigua · puede estar congelada';message='La fecha '+(captureAt?'de captura':'del archivo')+' supera una hora. Puede no reflejar las condiciones actuales.';}
  else if(!imageDate){level='unknown';title='Fecha de imagen no disponible';message='No se puede confirmar su antigüedad ni descartar que esté congelada.';}
  else if(unchecked){level='unchecked';title='Actualización sin verificar';message='La comprobación de la imagen ha fallado o está pendiente de renovar.';}
  else{level='recent';title=captureAt?'Captura con fecha reciente':'Archivo con fecha reciente';message='La fecha del archivo no certifica la hora de captura ni descarta una imagen congelada.';}
  if(info.metadataError&&level!=='unchecked')message+=' No se ha podido renovar la comprobación; se conserva la última fecha conocida.';
  return {level,title,message,captureAt,modifiedAt,checkedAt,catalogCheckedAt:stamp(info.catalogCheckedAt,now),imageDate,ageMinutes:imageDate?Math.max(0,Math.floor((now-Date.parse(imageDate))/60000)):null};
 }
 return {canPreview,info,status,maxImageAgeMs,maxCheckAgeMs};
});
