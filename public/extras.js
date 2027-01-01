'use strict';
const localTime=t=>{const ms=t instanceof Date?t.getTime():typeof t==='number'?t:Date.parse(t);return t!=null&&Number.isFinite(ms)?new Intl.DateTimeFormat('es-ES',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Madrid'}).format(ms):'—';};
const noData=message=>`<p class="empty-message">${esc(message)}</p>`;
sourceLabels.space='Actividad geomagnética y auroras';sourceLinks.space='https://www.swpc.noaa.gov/products/aurora-30-minute-forecast';
function dialogOpen(id){$('#'+id).showModal();}
function extraDescription(key,src){
 if(!src?.data)return src?.error?.message||'Sin una respuesta utilizable. No se interpreta como ausencia de fenómenos.';
 const d=src.data;
 const text={radar:`${d.frames?.length||0} fotogramas de las dos últimas horas. Mosaico más reciente: ${dateTime(d.latestAt)}. La hora del mosaico no equivale a todas las horas de observación originales.`,sea:d.scope,tides:'Bilbao: Puertos del Estado. Pasaia, cerca de Donostia: DAEM–AZTI / EUSKOOS. Las lecturas antiguas no se presentan como una marea actual.',fire:'Listado de actuaciones que publica el servicio foral. Los contadores desde las 08:00 y anuales no equivalen a intervenciones en curso. Sin hora de actualización publicada.',sdr:'Accesos publicados por Radio Club Foronda. Una web que responde no garantiza plazas libres ni audio disponible.',alerts:d.scope,air:`${d.total} ubicaciones de la red de calidad del aire. Las lecturas horarias y el ICA se consultan al abrir un punto.`,flood:d.scope,quakes:d.scope,space:'NOAA SWPC: índice Kp planetario y modelo auroral OVATION. Una estimación auroral no garantiza visibilidad desde Euskadi.'};
 return (text[key]||d.scope||'Fuente pública consultada.')+(d.warnings?.length?' '+d.warnings.join(' '):'');
}
function renderExtra(key){
 if(key==='radar')renderRadar();if(key==='sea')renderSea();if(key==='tides')renderTides();if(key==='fire')renderFire();if(key==='sdr')renderSdr();if(key==='alerts')renderAlerts();if(key==='air')renderAir();if(key==='flood')renderFlood();if(key==='quakes')renderQuakes();if(key==='space'||key==='spaceScales')renderSpace();
 window.Platform?.render(key);
}

// Solar times and lunar phase are calculated locally, with no geolocation request.
function skyClock(){const now=new Date(),format=(zone,options)=>new Intl.DateTimeFormat('es-ES',{timeZone:zone,...options}).format(now);$('#calendar-date').textContent=format('Europe/Madrid',{weekday:'short',day:'2-digit',month:'short',year:'numeric'});$('#calendar-date').dateTime=now.toISOString();$('#utc-clock').textContent=format('UTC',{hour:'2-digit',minute:'2-digit',second:'2-digit'});const moon=SunCalc.getMoonIllumination(now),phases=[['🌑','Luna nueva'],['🌒','Creciente'],['🌓','Cuarto creciente'],['🌔','Gibosa creciente'],['🌕','Luna llena'],['🌖','Gibosa menguante'],['🌗','Cuarto menguante'],['🌘','Menguante']],[symbol,name]=phases[Math.round(moon.phase*8)%8];$('#moon-phase').textContent=symbol+' '+name+' ('+Math.round(moon.fraction*100)+' %)';$('#moon-phase').setAttribute('aria-label','Abrir la tarjeta de la Luna en Astronomía: '+$('#moon-phase').textContent);$('#moon-phase').title='Fase lunar calculada · '+Math.round(moon.fraction*100)+' % iluminada. SunCalc 1.9.0.';window.Platform?.updateCapitalSun();}
skyClock();setInterval(skyClock,30000);

// Radar: one observed past mosaic at a time; the coverage mask is independent.
map.createPane('radar');map.getPane('radar').style.zIndex=310;map.getPane('radar').style.pointerEvents='none';
map.createPane('coverage');map.getPane('coverage').style.zIndex=312;map.getPane('coverage').style.pointerEvents='none';
let radarLayer=null,radarMask=null,radarIndex=0,radarOn=false,radarPlaying=false,radarTimer=null,radarLoading=false,radarFailures=0,radarGeneration=0;
function stopRadar(){radarPlaying=false;clearTimeout(radarTimer);$('#radar-play').textContent='▶';$('#radar-play').setAttribute('aria-pressed','false');$('#radar-play').setAttribute('aria-label','Reproducir evolución de lluvia');}
function queueRadar(){clearTimeout(radarTimer);if(radarPlaying)radarTimer=setTimeout(()=>{if(!document.hidden&&!radarLoading)radarFrame((radarIndex+1)%sources.radar.data.frames.length);else queueRadar();},1200);}
function radarFrame(index){
 const d=sources.radar?.data;if(!d?.frames?.length||!radarOn)return;
 radarIndex=Math.max(0,Math.min(index,d.frames.length-1));const f=d.frames[radarIndex],version=++radarGeneration;
 $('#radar-timeline').value=String(radarIndex);$('#radar-frame').textContent=dateTime(f.time*1000);$('#radar-frame').dateTime=new Date(f.time*1000).toISOString();$('#radar-state').textContent='Cargando mosaico…';radarLoading=true;radarFailures=0;
 if(radarLayer)map.removeLayer(radarLayer);
 radarLayer=L.tileLayer(`${d.host}${f.path}/256/{z}/{x}/{y}/2/1_0.png`,{pane:'radar',maxNativeZoom:7,maxZoom:18,minZoom:7,opacity:0,bounds:[[41.6,-4.05],[44.05,-.9]],attribution:'Weather data by <a href="https://www.rainviewer.com/" target="_blank" rel="noopener">RainViewer</a>',keepBuffer:0,updateWhenIdle:true});
 radarLayer.on('tileerror',()=>{if(version!==radarGeneration)return;radarFailures++;$('#radar-state').textContent='Faltan teselas';$('#radar-message').textContent='Hay zonas cuya imagen no se ha podido cargar. No se puede determinar la lluvia en esas áreas.';});
 radarLayer.on('load',()=>{if(version!==radarGeneration)return;radarLoading=false;radarLayer.setOpacity(Number($('#radar-opacity').value)/100);$('#radar-state').textContent=radarFailures?'Faltan teselas':'Mosaico cargado';queueRadar();});
 radarLayer.addTo(map);
}
function radarToggle(on){
 radarOn=on;$('#radar-toggle').checked=on;$('#radar-controls').hidden=!on;window.RadarPanel?.sync();
 if(on){toggleRadio(false);if(!radarMask){radarMask=L.tileLayer('https://tilecache.rainviewer.com/v2/coverage/0/256/{z}/{x}/{y}/0/0_0.png',{pane:'coverage',maxNativeZoom:7,maxZoom:18,minZoom:7,opacity:.22,bounds:[[41.6,-4.05],[44.05,-.9]],keepBuffer:0});radarMask.on('tileerror',()=>{$('#radar-message').textContent='No se ha podido cargar toda la máscara de cobertura. Las zonas transparentes pueden no disponer de datos.';});}radarMask.addTo(map);renderRadar();}
 else {stopRadar();radarGeneration++;if(radarLayer)map.removeLayer(radarLayer);if(radarMask)map.removeLayer(radarMask);}
}
function renderRadar(){
 const src=sources.radar,d=src?.data,range=$('#radar-timeline');$('#radar-count').textContent=d?`${d.frames.length} fotogramas · último ${localTime(d.latestAt)}`:'Sin secuencia disponible';
 for(const id of ['radar-play','radar-latest','radar-timeline'])$('#'+id).disabled=!d;
 if(!d){stopRadar();if(radarLayer)map.removeLayer(radarLayer);$('#radar-state').textContent='Sin datos';$('#radar-message').textContent='No se dispone de una secuencia válida. Una imagen ausente no significa ausencia de lluvia.';return;}
 const previousTime=Number($('#radar-frame').dateTime?Date.parse($('#radar-frame').dateTime)/1000:0),wasLatest=radarIndex===Number(range.max)||!previousTime;
 radarIndex=wasLatest?d.frames.length-1:Math.max(0,d.frames.findIndex(f=>f.time>=previousTime));range.max=String(d.frames.length-1);
 $('#radar-start').textContent=localTime(d.frames[0].time*1000);$('#radar-end').textContent=localTime(d.frames.at(-1).time*1000);
 $('#radar-updated').textContent=`Catálogo: ${dateTime(d.generatedAt)} · consulta: ${localTime(src.fetchedAt)}`;
 const age=Math.max(0,Math.floor((Date.now()-Date.parse(d.latestAt))/60000)),old=age>30;$('#radar-message').textContent=(old?'Imagen antigua · no representa la lluvia actual. ':src.state==='stale'?'Copia guardada · no se ha podido renovar. ':'Evolución observada · ')+(Number.isFinite(age)?'Última imagen hace '+age+' min. ':'Hora de imagen no confirmada. ')+(src.delivery==='direct'?'Consulta directa al proveedor. ':'Copia publicada. ');
 if(radarOn)radarFrame(radarIndex);
}
$('#radar-toggle').addEventListener('change',e=>radarToggle(e.target.checked));$('#radar-close').addEventListener('click',()=>radarToggle(false));
$('#radar-timeline').addEventListener('input',e=>{stopRadar();radarFrame(Number(e.target.value));});$('#radar-latest').addEventListener('click',()=>{stopRadar();radarFrame(sources.radar.data.frames.length-1);});
$('#radar-play').addEventListener('click',()=>{if(radarPlaying)return stopRadar();if(!sources.radar?.data)return;radarPlaying=true;$('#radar-play').textContent='Ⅱ';$('#radar-play').setAttribute('aria-pressed','true');$('#radar-play').setAttribute('aria-label','Pausar evolución de lluvia');radarFrame((radarIndex+1)%sources.radar.data.frames.length);});
$('#radar-opacity').addEventListener('input',()=>radarLayer?.setOpacity(Number($('#radar-opacity').value)/100));

function seaMeasure(item,key){return item.measurements?.find(m=>m.key===key);}
function seaPopup(item){
 const keys=['significant_height','max_wave_height','surf_period','peak_period','sea_temperature','mean_speed'],measures=keys.map(k=>seaMeasure(item,k)).filter(Boolean),old=item.lastModified&&Date.now()-Date.parse(item.lastModified)>3600000;
 return `<div class="popup-eyebrow">Euskalmet · ${esc(item.id)}</div><h3 class="popup-title">${esc(item.name)}</h3>${badge(sources.sea)}${old?'<span class="data-badge stale">Fichero sin renovar más de 1 h</span>':''}${measures.length?`<div class="metric-grid">${measures.map(m=>`<div class="measurement"><small>${esc(m.label)}</small><strong>${esc(fmt(m.value,2))} <small>${esc(m.unit)}</small></strong><span>${esc(m.time)} · hora de la fuente</span></div>`).join('')}</div>`:noData(item.error||'Esta plataforma no publica lecturas para la fecha consultada.')}<p class="popup-muted">${esc(item.date||'')} · horas sin zona explícita. Altura significativa: altura media del tercio de olas más altas. No equivale al nivel de marea.</p><p class="popup-muted">${seaMeasure(item,'sea_temperature')?'':'Temperatura del agua: sin datos. '}${seaMeasure(item,'significant_height')?'':'Oleaje: sin datos. '}</p>${item.lastModified?`<p class="popup-muted">Fichero: ${esc(dateTime(item.lastModified))}</p>`:''}${sourceFoot(sources.sea)}<a class="popup-source" href="${sourceLinks.sea}" target="_blank" rel="noopener">Información océano-meteorológica ↗</a>`;
}
function renderSea(){
 const src=sources.sea,items=src?.data?.items||[];layers.sea.clearLayers();
 for(const s of items){const wave=seaMeasure(s,'significant_height'),has=!!s.measurements?.length;
  const m=L.marker([s.lat,s.lon],{icon:icon(`<span>≋</span><b>${wave?esc(fmt(wave.value,1))+' m':'—'}</b>`,'sea-pin'+(!has?' missing':''),[74,34]),title:`${s.name} · oleaje ${wave?fmt(wave.value,1)+' m':'sin datos'}`,riseOnHover:true});
  m.bindTooltip(esc(s.name));m.bindPopup(popup(seaPopup(s)),{maxWidth:380});layers.sea.addLayer(m);markerRegistry.push({key:'sea',name:s.name+' '+s.id,lat:s.lat,lon:s.lon,marker:m});
 }
 $('#sea-count').textContent=src?.data?`${items.filter(s=>seaMeasure(s,'significant_height')).length} con oleaje · ${items.length} ubicaciones`:'Sin datos de plataformas';
}
function tideCard(s,src){return `<article class="source-item"><h3>${esc(s.name)}</h3>${s.error?noData(s.error):`${s.outdated?'<span class="data-badge stale">Medición antigua · sin estado actual</span>':'<span class="data-badge available">Tendencia observada</span>'}<div class="tide-level"><strong>${esc(s.trend)}</strong><span>${esc(fmt(s.level,2))} m</span></div><p>Última medición válida: ${esc(dateTime(s.observedAt))} · ${esc(relative(s.observedAt))}</p>${sparkline((s.history||[]).map(p=>({value:p.value})))}<p>${esc(s.reference)}</p><p>${esc(s.method)}</p>${s.sample?'<p>'+esc(s.sample)+'</p>':''}`}<p>${esc(s.provider||'')} · consulta: ${esc(dateTime(src?.fetchedAt))}</p><a href="${esc(s.url||'https://portus.puertos.es/')}" target="_blank" rel="noopener">Consultar estación ↗</a></article>`;}
function renderTides(){const src=sources.tides;$('#tides-content').innerHTML=badge(src)+(src?.data?.items?.map(s=>tideCard(s,src)).join('')||noData('No hay mediciones verificadas de marea.'))+`<p class="dialog-description">Una tendencia antigua describe la medición de ese momento. El prototipo no extrapola el estado actual ni calcula horarios de pleamar y bajamar sin una predicción validada.</p>`;}
function renderFire(){
 const src=sources.fire,d=src?.data;$('#fire-count').textContent=d?String(d.total):'—';
 $('#fire-content').innerHTML=`<p class="dialog-description">Servicio foral de Bizkaia. Bilbao tiene un servicio municipal propio. Los datos se consultan cada cinco minutos.</p>${badge(src)}${d?`<div class="summary-metrics"><div><strong>${d.total}</strong><span>actuaciones en el listado</span></div><div><strong>${d.sinceEight??'—'}</strong><span>salidas desde las 08:00</span></div><div><strong>${d.yearTotal??'—'}</strong><span>salidas del año</span></div></div>${d.items.length?d.items.map(i=>`<article class="source-item"><h3>${esc(i.type)}</h3><p>${esc(i.place||'Ubicación no publicada')}</p></article>`).join(''):'<p class="empty-message">El listado consultado no contiene actuaciones. Los contadores del día y del año son diferentes.</p>'}`:noData('No se puede obtener un resumen automático de las salidas. El portal está exigiendo una comprobación de navegador. No se conoce el número de intervenciones en curso.')}<p class="popup-muted">Última consulta válida: ${esc(dateTime(src?.fetchedAt))}<br>Último intento: ${esc(dateTime(src?.attemptedAt))}<br>Hora de actualización de cada actuación: no publicada.</p><a class="external-action" href="${sourceLinks.fire}" target="_blank" rel="noopener">Abrir las salidas en Bizkaia.eus ↗</a>`;
}
function renderSdr(){const src=sources.sdr;$('#sdr-content').innerHTML=(src?.data?.items||[]).map(s=>`<article class="receiver-card"><div class="receiver-icon" aria-hidden="true">⌁</div><div><span class="eyebrow">${esc(s.place)}</span><h3>${esc(s.name)}</h3><span class="data-badge ${s.state==='available'?'available':'unavailable'}">${s.state==='available'?'La web responde':'Sin respuesta comprobada'}</span><p>${esc(s.description)}</p><p><strong>${esc(s.range)}</strong></p><p class="popup-muted">${esc(s.message)}<br>Comprobación: ${esc(dateTime(s.checkedAt))}</p><a class="external-action" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${s.state==='available'?'Abrir receptor y escuchar':'Probar el acceso al receptor'} ↗</a></div></article>`).join('')||noData('No hay un catálogo comprobado de receptores. Consulta Radio Club Foronda para acceder a sus enlaces.');}

let dismissedAlert='';
function renderAlerts(){
 const src=sources.alerts,d=src?.data,status=MapDomain.weatherAlerts(src),items=status.items,old=status.old;
 $('#alerts-count').textContent=d?items.length?`(${items.length})`:'(sin avisos publicados)':'(sin datos)';
 $('#alerts-content').innerHTML=badge(src)+(d?`${old?'<span class="data-badge stale">Información pendiente de renovar</span>':''}<p class="dialog-description">${esc(d.scope)}</p>${items.length?items.map(i=>`<article class="bulletin ${esc(i.level)}"><h3>${esc(i.title)}</h3><p class="popup-muted">${esc(i.dayLabel||'Fecha sin confirmar')}${i.validFrom&&i.validUntil?' · '+esc(dateTime(i.validFrom))+' — '+esc(dateTime(i.validUntil)):''}</p><p>${esc(i.text)}</p></article>`).join(''):noData(status.confirmed?'Este boletín no contiene avisos vigentes o próximos. Comprueba la última consulta de la fuente.':'No se ha podido confirmar la vigencia con la copia disponible. Consulta la fuente oficial.')}`:noData('No se puede determinar si hay avisos. Consulta la página oficial de Euskalmet.'))+`<p class="popup-muted">Modificación del archivo: ${esc(dateTime(d?.publishedAt))}<br>Consulta válida: ${esc(dateTime(src?.fetchedAt))}</p><a class="external-action" href="${sourceLinks.alerts}" target="_blank" rel="noopener">Ver avisos oficiales, zonas y horarios ↗</a>`;
 const signature=JSON.stringify(items);$('#weather-alert').hidden=!items.length||signature===dismissedAlert;
 if(items.length){$('#weather-alert').className='weather-alert '+(status.className==='unknown'?'old':status.className);$('#weather-alert-title').textContent=status.text;$('#weather-alert-text').textContent=`${d.scope} Consulta: ${localTime(src.fetchedAt)}. Comprueba la vigencia para tu zona.`;}
}
$('#alert-dismiss').addEventListener('click',()=>{dismissedAlert=JSON.stringify(sources.alerts?.data?.items||[]);$('#weather-alert').hidden=true;});

function renderAir(){
 const src=sources.air,items=src?.data?.items||[];layers.air.clearLayers();
 for(const s of items){const m=L.marker([s.lat,s.lon],{icon:icon('A','station-pin air-pin',[32,32]),title:`Calidad del aire · ${s.name}`,riseOnHover:true});m.bindTooltip(esc(`${s.name} · calidad del aire`));m.bindPopup(popup(`<h3 class="popup-title">${esc(s.name)}</h3><p class="loading-text">Consultando concentraciones…</p>`),{maxWidth:380});m.on('popupopen',()=>airPopup(m,s));layers.air.addLayer(m);markerRegistry.push({key:'air',name:s.name+' · aire '+s.id,lat:s.lat,lon:s.lon,marker:m});}
 $('#air-count').textContent=src?.data?`${items.length} ubicaciones · lecturas al abrir`:'Sin catálogo de aire disponible';
}
function airMeasurementHTML(m){const value=fmt(m.value,2)+' '+(m.unit||'')+(m.quality?' · '+m.quality:''),b=MeteoData.airBearing(m);if(!b)return kv(m.name,value);const label='Procedencia del viento: desde '+b.name+' ('+b.degrees+'°)';return '<div class="popup-kv"><span>'+esc(m.name)+'</span><strong class="air-wind-value">'+esc(value)+'<span class="air-wind-bearing" role="img" aria-label="'+esc(label)+'" title="'+esc(label)+'"><span class="air-wind-north" aria-hidden="true">N</span><span class="air-wind-pointer" aria-hidden="true" style="transform:rotate('+b.degrees+'deg)">↑</span></span></strong></div>';}
async function airPopup(marker,s){
 try{const r=await fetchJSON('/api/air/'+s.id),d=r.data,old=d?.observedAt&&Date.now()-Date.parse(d.observedAt)>14400000;marker.setPopupContent(popup(`<div class="popup-eyebrow">Calidad del aire · ${esc(s.place)}</div><h3 class="popup-title">${esc(s.name)}</h3>${badge(r)}${old?'<span class="data-badge stale">Observación de más de 4 horas</span>':''}${kv('ICA publicado',d?.quality)}${d?.measurements?.length?`<div class="air-measures">${d.measurements.map(airMeasurementHTML).join('')}</div>`:noData('No hay valores horarios disponibles.')}<p class="popup-muted">Observación: ${esc(dateTime(d?.observedAt))}<br>${esc(d?.scope||'No se ha obtenido una lectura válida.')}</p>${sourceFoot(r)}<a class="popup-source" href="https://www.euskadi.eus/informacion-sobre-la-calidad-del-aire/web01-a2ingair/es/" target="_blank" rel="noopener">Red de Control de Calidad del Aire ↗</a>`));}catch{marker.setPopupContent(popup(`<h3 class="popup-title">${esc(s.name)}</h3>${noData('La estación no ha proporcionado lecturas verificadas. No se conoce su calidad del aire actual.')}`));}
}

// ArcGIS export renders only the selected, validated attribute code.
map.createPane('flood');map.getPane('flood').style.zIndex=335;map.getPane('flood').style.pointerEvents='none';
let floodLayer=null;
function renderFlood(){
 if(!$('#flood-toggle').checked)return;if(floodLayer)map.removeLayer(floodLayer);
 const d=sources.flood?.data,period=$('#flood-period').value;
 if(!d){$('#flood-count').textContent='Sin acceso a la cartografía';return;}
 const FloodTiles=L.TileLayer.extend({getTileUrl(c){const half=20037508.342789244,step=half*2/2**c.z,bbox=[-half+c.x*step,half-(c.y+1)*step,-half+(c.x+1)*step,half-c.y*step];const q=new URLSearchParams({bbox:bbox.join(','),bboxSR:'3857',imageSR:'3857',size:'256,256',layers:'show:190',layerDefs:JSON.stringify({'190':`CODIGO='${d.codes[period]}'`}),transparent:'true',format:'png32',f:'image'});return d.service+'/export?'+q;}});
 floodLayer=new FloodTiles('',{pane:'flood',minZoom:7,maxZoom:18,bounds:[[42.4,-3.6],[43.65,-1.7]],opacity:.48,keepBuffer:0,attribution:'Inundabilidad: URA / <a href="https://www.geo.euskadi.eus/" target="_blank" rel="noopener">geoEuskadi</a>'});
 floodLayer.on('tileerror',()=>{$('#flood-count').textContent='Faltan teselas · cobertura incompleta';showMapNotice('La cartografía de inundabilidad no se ha cargado por completo. Las zonas sin dibujar no pueden interpretarse como zonas seguras.');});floodLayer.addTo(map);
 const color={10:'#ff0000',100:'#ffaa00',500:'#005ce6'}[period];$('#flood-count').textContent=`Escenario T${period} · sin información en tiempo real`;$('#flood-legend').innerHTML=`<span style="background:${color}"></span> Extensión publicada T${period}<p>Metadatos consultados: ${esc(dateTime(sources.flood?.fetchedAt))}. Fecha de revisión variable según el estudio de cada zona.</p>`;
}
$('#flood-toggle').addEventListener('change',e=>{$('#flood-options').hidden=!e.target.checked;if(e.target.checked)renderFlood();else if(floodLayer)map.removeLayer(floodLayer);});$('#flood-period').addEventListener('change',renderFlood);

let dismissedQuake='';
function renderQuakes(){
 const src=sources.quakes,d=src?.data,now=Date.now(),items=(d?.items||[]).filter(q=>Date.parse(q.time)>=now-86400000&&Date.parse(q.time)<=now&&(!window.Platform||Platform.inScope(q)));layers.quakes.clearLayers();
 for(const q of items){const m=L.marker([q.lat,q.lon],{icon:icon('◉','quake-pin',[34,34]),title:`Sismo · ${q.place}`});m.bindPopup(popup(`<div class="popup-eyebrow">IGN · SismoLive</div><h3 class="popup-title">${esc(q.place)}</h3>${kv('Magnitud',q.magnitude==null?'Sin dato':`${fmt(q.magnitude,1)} ${q.magnitudeType||''}`)}${kv('Origen del sismo',dateTime(q.time))}${kv('Profundidad',q.depth==null?'Sin dato':fmt(q.depth,1)+' km')}<button class="primary-action" data-seismic-event-view="${esc(q.id)}">Registros de estaciones próximas</button>${sourceFoot(src)}<a href="${esc(q.url)}" target="_blank" rel="noopener">Ficha IGN ↗</a>`));layers.quakes.addLayer(m);}
 const signature=items.map(q=>q.id).join(',');$('#quake-alert').hidden=!items.length||signature===dismissedQuake;
 if(items.length){$('#quake-alert-title').textContent=`${items.length===1?'Un sismo':items.length+' sismos'} en el ámbito seleccionado · últimas 24 h`;const q=items[0];$('#quake-alert-text').textContent=`${q.place} · M ${q.magnitude==null?'sin dato':fmt(q.magnitude,1)} · ${dateTime(q.time)}.${src.state==='stale'?' Copia guardada; consulta fallida.':''}`;}
 $('#quakes-content').innerHTML=badge(src)+`<p class="dialog-description">${esc(d?.scope||'No se puede consultar el catálogo sísmico.')}</p>`+(items.length?items.map(q=>`<article class="source-item"><h3>${esc(q.place)} · M ${q.magnitude==null?'sin dato':esc(fmt(q.magnitude,1))}</h3><p>${esc(dateTime(q.time))} · profundidad ${q.depth==null?'sin dato':esc(fmt(q.depth,1))+' km'}</p><button class="primary-action" data-seismic-event-view="${esc(q.id)}">Registros de estaciones próximas</button><a href="${esc(q.url)}" target="_blank" rel="noopener">Ficha del IGN ↗</a></article>`).join(''):noData(d?'No aparecen sismos en el ámbito seleccionado durante las últimas 24 horas en el catálogo consultado. El catálogo puede tener retrasos o revisiones.':'No se conoce si ha habido sismos; no se ha recibido un catálogo válido.'))+`<p class="popup-muted">Consulta: ${esc(dateTime(src?.fetchedAt))}</p><a class="external-action" href="${sourceLinks.quakes}" target="_blank" rel="noopener">Consultar SismoLive · País Vasco ↗</a>`;
}
$('#quake-dismiss').addEventListener('click',()=>{dismissedQuake=(sources.quakes?.data?.items||[]).map(q=>q.id).join(',');$('#quake-alert').hidden=true;});
let dismissedSpace='';
function renderSpace(){
 const src=sources.space,d=src?.data,kp=d?.kp,a=d?.aurora,now=Date.now(),kpOld=kp?.outdated||kp&&now-Date.parse(kp.time)>21600000,auroraOld=a?.outdated||a&&now-Date.parse(a.observedAt)>5400000||a&&now-Date.parse(a.forecastAt)>1800000;
 const geomag=!!kp&&!kpOld&&kp.g>=3,auroral=!!a&&!auroraOld&&a.score>=10,validSource=src?.state==='available',show=validSource&&(geomag||auroral),signature=`${kp?.g||0}-${auroral}-${a?.forecastAt||''}`;
 $('#space-alert').hidden=!show||signature===dismissedSpace;
 if(show){$('#space-alert-title').textContent=geomag?`Actividad geomagnética elevada · G${kp.g}`:'El modelo señala actividad auroral en el entorno';$('#space-alert-text').textContent=geomag?'Podrían variar las comunicaciones HF y la navegación por satélite. El índice es planetario y no confirma una incidencia local.':'OVATION indica actividad auroral sobre el entorno de Euskadi. La visibilidad requiere oscuridad y depende de nubes, horizonte y brillo.';}
 $('#space-content').innerHTML=window.BoardViews.spaceVisuals()+'<p>Consulta las escalas G/S/R, la previsión y los boletines originales en Comunicaciones.</p><button class="primary-action" id="space-go-comms">Abrir Comunicaciones</button>';
 $('#space-go-comms').addEventListener('click',()=>{$('#space-dialog').close();Platform.board('comms');});
 window.BoardViews.afterRender('space-dialog');
}
$('#space-dismiss').addEventListener('click',()=>{dismissedSpace=`${sources.space?.data?.kp?.g||0}-${!!sources.space?.data?.alertAuroral}-${sources.space?.data?.aurora?.forecastAt||''}`;$('#space-alert').hidden=true;});
$('#space-detail').addEventListener('click',()=>dialogOpen('space-dialog'));
const spaceButton=document.createElement('button');spaceButton.className='text-action';spaceButton.textContent='Actividad geomagnética y auroras ↗';spaceButton.addEventListener('click',()=>dialogOpen('space-dialog'));$('.radio-footer').prepend(spaceButton);
for(const [button,dialog]of [['fire-open','fire-dialog'],['sdr-open','sdr-dialog'],['tides-open','tides-dialog'],['alerts-open','alerts-dialog'],['alert-detail','alerts-dialog'],['traffic-info','traffic-dialog'],['quakes-open','quakes-dialog'],['quake-detail','quakes-dialog']])$('#'+button)?.addEventListener('click',()=>dialogOpen(dialog));

const AUTO_INTERVAL=300000;
let nextAutomaticAt=Date.now()+AUTO_INTERVAL;
function updateCountdown(){const sec=Math.max(0,Math.ceil((nextAutomaticAt-Date.now())/1000));$('#auto-refresh').textContent=`Automática en ${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;}
function checkAutomatic(){const now=Date.now();if(now>=nextAutomaticAt&&!loading){do{nextAutomaticAt+=AUTO_INTERVAL;}while(nextAutomaticAt<=now);refresh(false);}updateCountdown();}
refresh(false);updateCountdown();setInterval(checkAutomatic,1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){checkAutomatic();renderQuakes();}else stopRadar();});
