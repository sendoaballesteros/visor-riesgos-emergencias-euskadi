'use strict';
(()=>{
 const P=Platform,D=OfficialWarnings,key='meteoWarnings';
 P.prefs.warningFilters=D.normalizeFilters(P.prefs.warningFilters);
 const snapshot=()=>D.describe(sources[key],Date.now(),P.prefs.warningFilters);
 sourceLabels[key]='Avisos por zonas · AEMET / Meteoalarm';sourceLinks[key]=D.HOME;
 layers[key]=L.layerGroup();visible[key]=false;
 const row=document.createElement('label');row.className='layer-row';
 row.innerHTML='<span class="layer-symbol official-warnings-symbol" aria-hidden="true">⚠</span><span class="layer-text">Avisos AEMET / Meteoalarm<span id="official-warnings-count">Consultando avisos por zonas…</span></span><input id="official-warnings-toggle" type="checkbox" data-platform-layer="meteoWarnings" aria-label="Avisos meteorológicos AEMET / Meteoalarm"><span class="switch" aria-hidden="true"></span>';
 $('#alerts-open').before(row);
 const filters=document.createElement('div');filters.className='official-warning-filters';filters.hidden=true;filters.setAttribute('aria-label','Filtrar avisos meteorológicos');
 filters.innerHTML='<label for="official-warning-phenomenon">Fenómeno</label><select id="official-warning-phenomenon"><option value="all">Todos los fenómenos</option>'+Object.entries(D.phenomena).filter(([id])=>id!=='other').sort((a,b)=>a[1].localeCompare(b[1],'es')).map(([id,name])=>'<option value="'+id+'">'+esc(name)+'</option>').join('')+'<option value="other">'+esc(D.phenomena.other)+'</option></select><label for="official-warning-period">Mostrar avisos</label><select id="official-warning-period"><option value="all">Vigentes y próximos (72 h)</option><option value="active">Solo vigentes</option></select><p id="official-warning-filter-status" role="status"></p>';row.after(filters);
 map.createPane('officialWarnings');map.getPane('officialWarnings').style.zIndex=360;
 const control=L.control({position:'bottomright'}),host=document.createElement('section');host.className='official-warnings-legend';host.hidden=true;host.setAttribute('aria-label','Leyenda de avisos de AEMET');
 control.onAdd=()=>{L.DomEvent.disableClickPropagation(host);L.DomEvent.disableScrollPropagation(host);return host;};control.addTo(map);
 let geometry=null,geometryJob=null,geometryError=false,signature='',expiryTimer=null,description=snapshot();
 const when=value=>esc(dateTime(value));
 function popup(zone){
  return '<div class="official-warning-popup"><h3>'+esc(zone.name)+'</h3><p><b>AEMET · vía Meteoalarm</b><br>Última consulta válida: '+when(description.checkedAt)+' · Euskadi</p>'+zone.items.map(item=>{
   const level=D.levels[item.level],state=D.phase(item)==='active'?'Vigente':'Próximo',o=item.original||{};
   return '<article><p><span class="official-warning-level level-'+item.level+'" style="--warning-color:'+level.color+'">'+level.name+'</span> <b>'+state+'</b></p><h4>'+esc(o.headline||o.event)+'</h4><dl><dt>Desde</dt><dd>'+when(item.onset)+'</dd><dt>Hasta</dt><dd>'+when(item.expires)+'</dd><dt>Emisión AEMET</dt><dd>'+when(item.issuedAt)+'</dd></dl><p class="note">Horas de Euskadi · Europe/Madrid. El color representa el máximo nivel vigente; si aún no hay avisos vigentes, el máximo próximo.</p><details open><summary>Texto original · '+esc(o.senderName||'AEMET')+'</summary><p>'+esc(o.description||'La fuente no incluye una descripción adicional.')+'</p>'+(o.instruction?'<p>'+esc(o.instruction)+'</p>':'')+'<p class="note">Zona: '+esc(item.areaName)+' · '+esc(o.event)+'</p></details><p><a href="'+esc(item.capUrl)+'" target="_blank" rel="noopener">Mensaje CAP original ↗</a></p></article>';
  }).join('')+'<p><a href="https://www.aemet.es/es/eltiempo/prediccion/avisos" target="_blank" rel="noopener">Avisos de AEMET ↗</a> · <a href="'+D.HOME+'" target="_blank" rel="noopener">Meteoalarm ↗</a></p></div>';
 }
 async function loadGeometry(){
  if(geometry||geometryJob)return geometryJob;
  geometryError=false;geometryJob=(async()=>{
   try{const response=await fetch(AppRuntime.url('data/aemet-warning-zones.geojson'),{cache:'no-store',signal:AbortSignal.timeout(12000)});if(!response.ok)throw Error();const value=await response.json();if(value.type!=='FeatureCollection'||value.features?.length!==D.zones.length||D.zones.some(([id])=>!value.features.some(f=>f.id===id&&['Polygon','MultiPolygon'].includes(f.geometry?.type))))throw Error();geometry=value;}
   catch{geometryError=true;}
   finally{geometryJob=null;sync();}
  })();return geometryJob;
 }
 function legend(){
  const expanded=host.querySelector('details')?.open||false;
  const geometryStatus=geometryError?'No se ha podido cargar la cartografía oficial. No se dibujan avisos.':!geometry?'Cargando zonas oficiales…':description.status;
  host.innerHTML='<div class="official-warnings-legend-head"><b>Avisos AEMET / Meteoalarm</b><button type="button" data-warning-off aria-label="Desactivar avisos AEMET">×</button></div><p role="status">'+esc(geometryStatus)+'</p><p class="official-warning-checked">Consulta: '+when(description.checkedAt)+'</p><details '+(expanded?'open':'')+'><summary>Niveles, vigencia y fuente</summary><div class="official-warning-keys">'+Object.values(D.levels).map(l=>'<span title="'+esc(l.meaning)+'"><i style="background:'+l.color+'"></i>'+l.name+'</span>').join('')+'</div><p>Relleno: vigente. Borde discontinuo y relleno tenue: próximo, hasta 72 h. Se prioriza el nivel vigente sobre el próximo.</p><p><b>Última emisión AEMET recibida:</b> '+when(description.latestIssuedAt)+'<br><b>Renovación del canal:</b> '+when(description.feedUpdatedAt)+'</p><p>Consulta del visor cada 5 min. Si pasan 10 min sin confirmación, se retiran los colores. Una zona sin color no confirma ausencia de peligro.</p>'+(description.warnings.length?'<p class="official-warning-problem">'+esc(description.warnings.join(' '))+'</p>':'')+'<p>© AEMET · distribución Meteoalarm. Cartografía oficial de nueve zonas de Euskadi. Los niveles y zonas pueden diferir de Euskalmet.</p><p><a href="'+D.HOME+'" target="_blank" rel="noopener">Consultar Meteoalarm ↗</a> · <a href="'+D.TERMS+'" target="_blank" rel="noopener">Condiciones de reutilización ↗</a></p><p class="official-warning-disclaimer">'+esc(D.DISCLAIMER)+'</p></details>'+(geometryError?'<button type="button" data-warning-retry>Reintentar cartografía</button>':'');
  const label=document.createElement('p');label.className='official-warning-filter-label';label.textContent=D.filterLabel(description.filters);host.querySelector('[role="status"]').after(label);
 }
 function sync(){
  P.prefs.warningFilters=D.normalizeFilters(P.prefs.warningFilters);description=snapshot();host.hidden=filters.hidden=!visible[key];$('#official-warnings-toggle').checked=!!visible[key];
  $('#official-warning-phenomenon').value=description.filters.phenomenon;$('#official-warning-period').value=description.filters.period;
  $('#official-warning-filter-status').textContent=description.status+(description.fresh&&description.hiddenUpcoming&&description.byZone.length?' '+description.hiddenUpcoming+' próximos ocultos.':'');
  clearTimeout(expiryTimer);if(description.fresh)expiryTimer=setTimeout(sync,Math.max(1,Date.parse(description.checkedAt)+600000-Date.now()));
  $('#official-warnings-count').textContent=description.fresh?(description.partial?'Información parcial · ':'')+description.active+' vigentes'+(description.filters.period==='all'?' · '+description.upcoming+' próximos':''):description.status;
  const next=JSON.stringify([!!visible[key],!!geometry,description.fresh,description.checkedAt,description.filters,description.byZone.map(z=>[z.id,z.level,z.phase,z.items.map(i=>i.id)])]);
  if(signature!==next){signature=next;layers[key].clearLayers();if(visible[key]&&geometry&&description.fresh){for(const zone of description.byZone){const feature=geometry.features.find(f=>f.id===zone.id);L.geoJSON(feature,{pane:'officialWarnings',style:{color:D.levels[zone.level].color,weight:3,opacity:1,fillColor:D.levels[zone.level].color,fillOpacity:zone.phase==='active'?.33:.08,dashArray:zone.phase==='upcoming'?'7 5':null}}).bindPopup(()=>popup(zone),{maxWidth:380,minWidth:190,maxHeight:330}).bindTooltip(zone.name+' · '+D.levels[zone.level].name+' · '+(zone.phase==='active'?'vigente':'próximo')).addTo(layers[key]);}}}
  if(visible[key])legend();
 }
 const render=P.render;P.render=source=>{render(source);if(source===key)sync();};
 const setLayer=P.setLayer;P.setLayer=(layer,on)=>{setLayer(layer,on);if(layer===key){sync();if(on&&!geometry&&!geometryJob&&!geometryError)loadGeometry();}};
 document.addEventListener('change',event=>{if(event.target.id==='official-warnings-toggle'){sync();if(event.target.checked&&!geometry&&!geometryJob&&!geometryError)loadGeometry();}if(['official-warning-phenomenon','official-warning-period'].includes(event.target.id)){P.prefs.warningFilters=D.normalizeFilters({phenomenon:$('#official-warning-phenomenon').value,period:$('#official-warning-period').value});P.persist();sync();}});
 document.addEventListener('click',event=>{if(event.target.closest('[data-warning-off]'))P.setLayer(key,false);if(event.target.closest('[data-warning-retry]'))loadGeometry();});
 window.addEventListener('map-refreshed',sync);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync();});setInterval(sync,30000);
 window.OfficialWarningMap={sync,get description(){return snapshot();},captureDetails(){
  const d=snapshot();return [D.filterLabel(d.filters),d.status,'Amarillo: peligro bajo; naranja: importante; rojo: extraordinario. Relleno vigente; discontinuo próximo. Última emisión AEMET: '+dateTime(d.latestIssuedAt),...(d.fresh?d.byZone.flatMap(z=>z.items.map(i=>[i.areaName,D.levels[i.level].name,D.phase(i)==='active'?'Vigente':'Próximo','Desde '+dateTime(i.onset)+' hasta '+dateTime(i.expires),'Emisión '+dateTime(i.issuedAt),i.original?.senderName,i.original?.headline,i.original?.description,i.original?.instruction].filter(Boolean).join(' · '))):[]),D.HOME,D.DISCLAIMER].join('\n');
 }};
 sync();
})();
