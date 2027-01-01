'use strict';
window.ShareViewUI=(()=>{
 const P=Platform,D=ShareViewData,S=SharedViewSession,initialHash=location.hash;let mapPlaceId=null,pendingFrame=null,applyingFrame=false,qrCode=null,qrFilename='euskadi-observa-vista-qr.png',downloading=false,qrFile=null,qrPreparing=false,sharing=false,shareTitle='Euskadi Observa',qrShareHint='',capture=null,captureURL=null,capturing=false,captureGeneration=0;
 const button=document.createElement('button');button.id='share-view-open';button.type='button';button.className='share-view-open small-button';button.textContent='Compartir vista';button.title='Generar un enlace con el apartado, la localidad, las capas y el encuadre del mapa';document.querySelector('.permanent-controls').append(button);
 const banner=document.createElement('div');banner.className='shared-view-banner';banner.hidden=true;banner.setAttribute('role','status');document.querySelector('#app-header').append(banner);
 const dialog=document.createElement('dialog');dialog.id='share-view-dialog';dialog.className='share-view-dialog';dialog.setAttribute('aria-labelledby','share-view-title');dialog.innerHTML='<div class="share-view-heading"><h2 id="share-view-title">Compartir vista</h2><button type="button" data-share-close aria-label="Cerrar Compartir vista">×</button></div><p id="share-view-summary"></p><p id="share-view-place-note" class="method-note"></p><p id="share-view-frame" class="method-note"></p><label for="share-view-link">Enlace de la vista</label><input id="share-view-link" type="text" readonly autocomplete="off" spellcheck="false"><div class="share-view-details"><figure class="share-view-qr"><div id="share-view-qr-image"></div><figcaption id="share-view-qr-message" role="status"></figcaption></figure><div><p>Escanea el código QR con la cámara del móvil para abrir esta misma vista.</p><p>Comparte el apartado, la localidad, las capas, el fondo, el encuadre del mapa y los filtros de avisos meteorológicos. El enlace contiene las coordenadas de su centro y el zoom. Los datos se consultarán al abrirlo. No activa el seguimiento GPS ni incluye favoritos o perfiles personales.</p><p class="method-note">El QR se genera en tu navegador, sin enviar el enlace a otro servicio.</p><p id="share-view-local-note" class="method-note"></p></div></div><div class="share-view-actions share-view-send-actions" aria-describedby="share-view-support"><button type="button" id="share-view-send-link" class="primary-action">Compartir enlace…</button><button type="button" id="share-view-send-qr" disabled>Compartir QR…</button><a id="share-view-whatsapp" target="_blank" rel="noopener noreferrer" title="Elegir un contacto en WhatsApp para compartir el enlace">WhatsApp (enlace) ↗</a></div><p id="share-view-support" class="method-note" aria-live="polite"></p><details class="share-view-capture"><summary>Captura del mapa</summary><p>Prepara una imagen con el encuadre y las capas visibles, su leyenda, la fecha y la hora, y un QR para abrir la misma vista interactiva. Si estás en otro apartado, se abrirá Mapa.</p><button type="button" id="share-view-capture">Preparar captura del mapa</button><p id="share-view-capture-status" class="method-note" role="status" aria-live="polite"></p><figure id="share-view-capture-preview" hidden><img id="share-view-capture-image" alt="Captura del mapa con las capas visibles, leyenda y fecha"></figure><div class="share-view-actions"><button type="button" id="share-view-send-capture" disabled>Compartir captura…</button><button type="button" id="share-view-download-capture" disabled>Descargar captura (PNG)</button></div></details><div class="share-view-actions"><button type="button" id="share-view-copy">Copiar enlace</button><button type="button" id="share-view-download" disabled>Descargar QR (PNG)</button><button type="button" data-share-close>Cerrar</button></div><p id="share-view-result" role="status" aria-live="polite"></p>';document.body.append(dialog);
 const node=id=>dialog.querySelector('#'+id),label=id=>P.modules.find(m=>m[0]===id)?.[1]||id;
 function notice(message){banner.hidden=false;banner.innerHTML='<span>'+esc(message)+'</span><button type="button" id="share-view-leave">'+(S.active?'Volver a mi vista':'Cerrar aviso')+'</button>';}
 function selectedPlace(){let point=window.LocationPreferences?.preferred();if(P.currentBoard==='map')point=WeatherLocations.find(mapPlaceId||document.querySelector('.quick-places [data-place].selected')?.dataset.place)||point;else if(P.currentBoard==='weather')point=WeatherLocations.find(P.prefs.city)||point;else if(P.currentBoard==='astronomy')point=WeatherLocations.find(P.prefs.astronomyCity)||point;else if(P.currentBoard==='personal')point=window.PersonalPanel?.currentPlace||point;else if(P.currentBoard==='environment'){const name=LocationData.normal(P.prefs.environmentPlace);point=WeatherLocations.catalog.find(p=>[p.name,...(p.aliases||[])].some(n=>LocationData.normal(n)===name))||point;}return D.municipal(point,WeatherLocations.catalog);}
 function mapFrame(){const center=map.getCenter();return pendingFrame||D.viewport({lat:center.lat,lon:center.lng,zoom:map.getZoom()});}
 function restoreMapFrame(){if(!pendingFrame||P.currentBoard!=='map')return false;const frame=pendingFrame;pendingFrame=null;applyingFrame=true;try{map.setView([frame.lat,frame.lon],frame.zoom,{animate:false});}finally{applyingFrame=false;}return true;}
 function current(){const municipality=selectedPlace();if(!municipality)throw Error('No hay una localidad municipal disponible para compartir.');const layers=D.layerKeys.filter(k=>k==='radar'?(typeof radarOn==='boolean'&&radarOn):k==='flood'?(typeof floodOn==='boolean'&&floodOn):!!visible[k]);return {municipality,state:D.normalize({board:P.currentBoard,placeId:municipality.place.id,layers,base:P.prefs.base,scope:P.prefs.scope,territory:window.TrafficView?.territory()||'all',municipality:window.TrafficView?.municipality()||'all',viewport:mapFrame(),...(layers.includes('meteoWarnings')?{warningFilters:D.warningFilters(P.prefs.warningFilters)}:{})})};}
 function renderQR(url,filename='euskadi-observa-vista-qr.png'){const image=node('share-view-qr-image'),message=node('share-view-qr-message'),download=node('share-view-download');qrCode=null;qrFile=null;qrPreparing=false;qrFilename=filename;download.disabled=true;image.innerHTML='';message.textContent='';try{const code=qrcode(0,'M');code.addData(url,'Byte');code.make();image.innerHTML=code.createSvgTag({cellSize:4,margin:16,scalable:true,title:{text:'Código QR de la vista compartida',id:'share-view-qr-title'}});qrCode=code;download.disabled=downloading;prepareQRShare(code,filename);}catch{message.textContent='No se ha podido generar el QR. Puedes copiar el enlace.';qrShareHint='El QR no está disponible. Puedes compartir el enlace.';syncShareControls();}}
 function qrCanvas(code){
  const count=code.getModuleCount(),cell=12,margin=4,canvas=document.createElement('canvas');canvas.width=canvas.height=(count+margin*2)*cell;
  const context=canvas.getContext('2d');if(!context)throw Error('No se puede crear la imagen.');
  context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);context.fillStyle='#000';
  for(let row=0;row<count;row++)for(let col=0;col<count;col++)if(code.isDark(row,col))context.fillRect((col+margin)*cell,(row+margin)*cell,cell,cell);
  return canvas;
 }
 async function qrPNG(code){const canvas=qrCanvas(code),blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('No se ha podido crear el PNG.');return blob;}
 function nativeShareAvailable(){return typeof navigator.share==='function'&&window.isSecureContext!==false;}
 function syncShareControls(){
  node('share-view-send-link').disabled=sharing;node('share-view-send-qr').disabled=sharing||qrPreparing||!qrFile;node('share-view-support').textContent=qrShareHint;syncCaptureControls();
  node('share-view-send-qr').title=qrPreparing?'Preparando la imagen PNG':qrFile?'Elegir una aplicación para compartir la imagen QR':'Descarga el QR para adjuntarlo desde tu aplicación';
 }
 async function prepareQRShare(code,filename){
  if(!nativeShareAvailable()||typeof navigator.canShare!=='function'||typeof File!=='function'){qrShareHint='Usa WhatsApp para el enlace, o copia el enlace y descarga el QR para adjuntarlo desde tu aplicación.';syncShareControls();return;}
  qrPreparing=true;qrShareHint='Preparando la imagen QR para compartir…';syncShareControls();
  try{
   const blob=await qrPNG(code),file=new File([blob],filename,{type:'image/png'});if(qrCode!==code)return;
   qrFile=navigator.canShare({files:[file]})?file:null;qrShareHint=qrFile?'Elige WhatsApp u otra aplicación en el menú del dispositivo.':'Este navegador no permite compartir la imagen directamente. Descarga el QR y adjúntalo desde tu aplicación.';
  }catch{if(qrCode===code){qrFile=null;qrShareHint='No se ha podido preparar la imagen para compartir. Puedes descargar el QR o compartir el enlace.';}}
  finally{if(qrCode===code){qrPreparing=false;syncShareControls();}}
 }
 async function shareLink(){
  if(sharing)return;const code=qrCode,url=node('share-view-link').value,title=shareTitle,result=node('share-view-result');sharing=true;syncShareControls();
  try{
   let supported=nativeShareAvailable();if(supported&&typeof navigator.canShare==='function'){try{supported=navigator.canShare({url});}catch{supported=false;}}
   if(!supported){const copied=await copy();if(copied&&qrCode===code)result.textContent='Enlace copiado. Pégalo en tu aplicación o utiliza el acceso a WhatsApp.';return;}
   await navigator.share({title,url});if(qrCode===code)result.textContent='Opciones de compartir abiertas.';
  }catch(error){if(qrCode===code)result.textContent=error.name==='AbortError'?'No se ha compartido la vista.':'No se ha podido completar la acción. Puedes usar WhatsApp o copiar el enlace.';}
  finally{sharing=false;syncShareControls();}
 }
 async function shareQR(){
  if(sharing||!qrFile||qrPreparing)return;const code=qrCode,file=qrFile,title=shareTitle,result=node('share-view-result');sharing=true;syncShareControls();
  try{await navigator.share({files:[file],title});if(qrCode===code)result.textContent='Opciones de compartir abiertas.';}
  catch(error){if(qrCode===code)result.textContent=error.name==='AbortError'?'No se ha compartido la vista.':'No se ha podido completar la acción. Puedes descargar el QR y adjuntarlo desde tu aplicación.';}
  finally{sharing=false;syncShareControls();}
 }
 async function downloadQR(){
  if(!qrCode||downloading)return;const code=qrCode,filename=qrFilename,download=node('share-view-download'),result=node('share-view-result');downloading=true;download.disabled=true;result.textContent='Preparando imagen PNG…';
  try{
   const blob=await qrPNG(code);
   const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=filename;
   try{document.body.append(link);link.click();}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
   if(qrCode===code)result.textContent='Descarga del QR iniciada.';
  }catch{if(qrCode===code)result.textContent='No se ha podido descargar el QR. Puedes copiar el enlace o volver a intentarlo.';}
  finally{downloading=false;download.disabled=!qrCode;}
 }
 function syncCaptureControls(){node('share-view-capture').disabled=capturing;node('share-view-download-capture').disabled=capturing||!capture;node('share-view-send-capture').disabled=sharing||capturing||!capture?.file;}
 function clearCapture(){captureGeneration++;capture=null;if(captureURL){URL.revokeObjectURL(captureURL);captureURL=null;}node('share-view-capture-preview').hidden=true;node('share-view-capture-image').removeAttribute('src');node('share-view-capture-status').textContent='Genera una captura para revisarla antes de compartirla.';syncCaptureControls();}
 function mapCaptureDetails(state){
  const details={},special={radar:'#radar-toggle',flood:'#flood-toggle',storms:'#storms-toggle',seismographs:'#seismographs-toggle'};
  for(const key of state.layers){const control=document.querySelector(special[key]||'[data-platform-layer="'+key+'"]')||document.querySelector('[data-layer="'+key+'"]');details[key]=control?.closest('.layer-row')?.querySelector('.layer-text>span')?.textContent?.trim()||'';}
  if(state.layers.includes('radar'))details.radar='Fotograma: '+(document.querySelector('#radar-frame')?.textContent||'Sin fecha')+' · '+(document.querySelector('#radar-state')?.textContent||'');
  if(state.layers.includes('flood'))details.flood=document.querySelector('#flood-period')?.selectedOptions?.[0]?.textContent||'Escenario sin datos';
  if(state.layers.includes('meteoWarnings'))details.meteoWarnings=window.OfficialWarningMap?.captureDetails()||'Avisos de AEMET sin consulta confirmada.';
  if(state.layers.includes('storms'))details.storms='Fotograma: '+(document.querySelector('#storms-map-legend-frame')?.textContent||'Sin fecha')+' · '+(document.querySelector('#storms-map-load')?.textContent||'');
  return details;
 }
 async function prepareCapture(){
  if(capturing)return;capturing=true;let generation=captureGeneration;
  try{
   if(P.currentBoard!=='map'){P.board('map');await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));open();}
   clearCapture();generation=captureGeneration;node('share-view-capture-status').textContent='Preparando captura del mapa…';
   const view=current(),result=await MapCapture.create({map,state:view.state,sources:typeof sources==='undefined'?{}:sources,placeName:view.municipality.place.name,details:mapCaptureDetails(view.state),baseURL:AppRuntime.url(''),version:AppRelease.version});if(generation!==captureGeneration)return;
   let file=null;try{if(nativeShareAvailable()&&typeof File==='function'&&typeof navigator.canShare==='function'){const candidate=new File([result.blob],result.filename,{type:'image/png'});if(navigator.canShare({files:[candidate]}))file=candidate;}}catch{}
   captureURL=URL.createObjectURL(result.blob);capture={...result,file};node('share-view-capture-image').src=captureURL;node('share-view-capture-preview').hidden=false;node('share-view-capture-status').textContent='Captura: '+result.dateLabel+' · '+result.width+' × '+result.height+' px. '+(file?'Revisa la imagen y elige compartir o descargar.':'Descarga la imagen para adjuntarla desde tu aplicación.');
  }catch(error){if(generation===captureGeneration)node('share-view-capture-status').textContent='No se ha podido preparar la captura. '+error.message;}
  finally{capturing=false;syncCaptureControls();}
 }
 async function shareCapture(){
  if(sharing||capturing||!capture?.file)return;const selected=capture,result=node('share-view-capture-status');sharing=true;syncShareControls();
  try{await navigator.share({files:[selected.file],title:'Euskadi Observa · Captura del mapa'});if(capture===selected)result.textContent='Opciones de compartir abiertas. Captura: '+selected.dateLabel;}
  catch(error){if(capture===selected)result.textContent=error?.name==='AbortError'?'No se ha compartido la captura.':'No se ha podido completar la acción. Descarga la captura para adjuntarla desde tu aplicación.';}
  finally{sharing=false;syncShareControls();}
 }
 function downloadCapture(){
  if(capturing||!capture)return;const selected=capture;
  try{const url=URL.createObjectURL(selected.blob),link=document.createElement('a');link.href=url;link.download=selected.filename;try{document.body.append(link);link.click();}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}node('share-view-capture-status').textContent='Descarga de la captura iniciada. Fecha: '+selected.dateLabel;}
  catch{node('share-view-capture-status').textContent='No se ha podido descargar la captura. Vuelve a intentarlo o comparte el enlace.';}
 }
 function open(){try{const {state,municipality}=current(),url=D.build(AppRuntime.url(''),state,AppRelease.version);node('share-view-link').value=url;shareTitle='Euskadi Observa · '+label(state.board)+' · '+municipality.place.name;node('share-view-whatsapp').href='https://wa.me/?text='+encodeURIComponent(shareTitle+'\n'+url);node('share-view-summary').textContent=label(state.board)+' · '+municipality.place.name+' · '+state.layers.length+' capas seleccionadas.';node('share-view-frame').textContent='Centro del mapa (WGS84): '+state.viewport.lat.toFixed(6)+', '+state.viewport.lon.toFixed(6)+' · Zoom: '+state.viewport.zoom;node('share-view-place-note').textContent=municipality.approximate?'Se utiliza el municipio del catálogo más cercano a la ubicación del panel.':'';node('share-view-local-note').textContent=AppRuntime.mode==='local'||location.protocol==='file:'?'Este enlace apunta a la instalación local. Para compartirlo con otras personas, abre el visor público de GitHub Pages y genera allí la vista.':'';node('share-view-result').textContent='';clearCapture();renderQR(url,'euskadi-observa-qr-'+state.board+'-'+state.placeId+'.png');dialog.showModal();}catch(error){notice('No se ha podido generar el enlace. '+error.message);}}
 async function copy(){const input=node('share-view-link'),result=node('share-view-result'),code=qrCode;try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(input.value);if(qrCode===code)result.textContent='Enlace copiado.';return true;}catch{input.focus();input.select();if(qrCode===code)result.textContent='No se ha podido copiar automáticamente. Selecciona el enlace y cópialo.';return false;}}
 function applyLayer(key,on){const special={radar:'#radar-toggle',flood:'#flood-toggle',storms:'#storms-toggle',seismographs:'#seismographs-toggle'},control=document.querySelector(special[key]||'[data-platform-layer="'+key+'"]')||document.querySelector('[data-layer="'+key+'"]');if(control){control.checked=on;control.dispatchEvent(new Event('change',{bubbles:true}));}else P.setLayer(key,on);}
 let applied=false;
 function apply(){const incoming=S.incoming;if(!incoming)return;if(incoming.error){notice(incoming.error);return;}if(applied||!WeatherLocations.ready)return;applied=true;const state=incoming.state,place=WeatherLocations.find(state.placeId),issues=[];pendingFrame=state.viewport||null;
  if(place){LocationPreferences.apply(place.id,false);mapPlaceId=place.id;if(!pendingFrame)map.setView([place.lat,place.lon],place.zoom||12);for(const b of document.querySelectorAll('[data-place]'))b.classList.toggle('selected',b.dataset.place===place.id);}else issues.push('La localidad del enlace no está disponible; se conserva la referencia actual.');
  P.prefs.preferredPlaceMode='fixed';P.prefs.trafficTerritory=state.territory;P.prefs.trafficMunicipality=state.municipality;window.TrafficView?.syncTerritory();if(typeof render==='function')render('traffic');
  const scope=document.querySelector('#territory-scope');scope.value=String(state.scope);scope.dispatchEvent(new Event('change',{bubbles:true}));setBase(state.base);for(const r of document.querySelectorAll('input[name="base"]'))r.checked=r.value===state.base;const extra=document.querySelector('#extra-basemaps');if(extra)extra.value=['topo','relief'].includes(state.base)?state.base:'';
  P.prefs.warningFilters=D.warningFilters(state.warningFilters);window.OfficialWarningMap?.sync();
  for(const key of D.layerKeys)applyLayer(key,state.layers.includes(key));P.persist();P.board(state.board);notice('Vista compartida temporal · '+label(state.board)+' · '+(place?.name||'localidad no disponible')+(issues.length?' · '+issues.join(' '):''));
 }
 function ready(){button.disabled=!WeatherLocations.ready;apply();}
 button.addEventListener('click',open);dialog.addEventListener('click',e=>{if(e.target.closest('[data-share-close]'))dialog.close();if(e.target.closest('#share-view-copy'))copy();if(e.target.closest('#share-view-download'))downloadQR();if(e.target.closest('#share-view-send-link'))shareLink();if(e.target.closest('#share-view-send-qr'))shareQR();if(e.target.closest('#share-view-capture'))prepareCapture();if(e.target.closest('#share-view-send-capture'))shareCapture();if(e.target.closest('#share-view-download-capture'))downloadCapture();});banner.addEventListener('click',e=>{if(e.target.closest('#share-view-leave')){S.clearLink();if(S.active)location.reload();else banner.hidden=true;}});
 map.on('movestart',()=>{if(!applyingFrame)pendingFrame=null;});window.addEventListener('map-view-ready',restoreMapFrame);
 window.addEventListener('weather-locations-ready',ready);window.addEventListener('map-place-selected',e=>{mapPlaceId=e.detail?.id||null;});window.addEventListener('preferences-updated',()=>{if(S.active){S.accept();S.clearLink();banner.hidden=true;P.persist();}});window.addEventListener('hashchange',()=>{if(location.hash!==initialHash&&location.hash.startsWith('#vista='))location.reload();});ready();
 return {open,copy,downloadQR,shareLink,shareQR,prepareCapture,shareCapture,downloadCapture,current,apply,restoreMapFrame};
})();
