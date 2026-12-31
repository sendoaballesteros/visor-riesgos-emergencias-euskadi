'use strict';
window.ReferenceActions=(()=>{
 const P=Platform,B=BoardViews,after=B.afterRender;
 function restore(context){const place=window.LocationPreferences?.preferred();if(!place)return;
  if(context==='portus')P.prefs.portusZone=P.prefs.portusStation=null;
  else if(context==='coast')P.prefs.coastZone=null;
  else if(context==='weather'||context==='astronomy'){P.prefs[context==='weather'?'city':'astronomyCity']=place.id;window.WeatherLocations?.ensure(place.id);}
  else if(context==='environment')LocationPreferences.resetEnvironment();
  else if(context==='personal')window.PersonalPanel?.usePreferredPlace(place.id);
  else if(['proximity:cameras','proximity:cameraLinks','proximity:traffic'].includes(context)){const key=context.split(':')[1];P.prefs.proximity={...P.prefs.proximity,[key]:{...P.prefs.proximity?.[key],placeId:place.id,enabled:true}};if(key==='cameras')P.nearCameraPoint=null;}
  else return;
  if(context==='portus'||context==='coast')window.CoastSync?.useReference();
  P.persist();P.requestRender();
 }
 function attach(){const place=window.LocationPreferences?.preferred();if(!place)return;const controls=[['#portus-zone','portus'],['#coast-zone','coast'],['#board-city','weather'],['#astronomy-city','astronomy'],['#environment-town','environment'],['#personal-place','personal']];for(const select of document.querySelectorAll('[data-proximity-place]'))controls.push(['[data-proximity-place="'+select.dataset.proximityPlace+'"]','proximity:'+select.dataset.proximityPlace]);
  for(const [selector,context]of controls){const select=document.querySelector(selector);if(!select||select.closest('.reference-control'))continue;const label=select.closest('label'),target=label||select,wrapper=document.createElement('div'),button=document.createElement('button');wrapper.className='reference-control';target.replaceWith(wrapper);wrapper.append(target);button.type='button';button.className='reference-return text-action';button.dataset.referenceReset=context;button.textContent='Volver a mi referencia';button.title='Usar '+place.name+' o la zona disponible más próxima';wrapper.append(button);}
 }
 B.afterRender=id=>{after(id);attach();};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-reference-reset]');if(b)restore(b.dataset.referenceReset);});
 return {restore,attach};
})();
