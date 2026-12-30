'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(n,d=1)=>Number.isFinite(n)?new Intl.NumberFormat('es-ES',{maximumFractionDigits:d}).format(n):'Sin datos';
const dateTime=t=>{const ms=t instanceof Date?t.getTime():typeof t==='number'?t:Date.parse(t);return t!=null&&Number.isFinite(ms)?new Intl.DateTimeFormat('es-ES',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Madrid'}).format(ms):'Sin fecha';};
const relative=t=>{if(!t)return'Sin consulta';const m=Math.max(0,Math.floor((Date.now()-Date.parse(t))/60000));return m<1?'hace menos de 1 min':m<60?`hace ${m} min`:`hace ${Math.floor(m/60)} h`;};
const sources={},layers={},visible={traffic:false,cameras:false,meteo:false,rivers:false,gateways:false,sea:false,air:false,quakes:false},stamp={};
const places={euskadi:{name:'Euskadi',lat:42.99,lon:-2.55,zoom:9},bilbao:{name:'Bilbao',lat:43.263,lon:-2.935,zoom:12},vitoria:{name:'Vitoria-Gasteiz',lat:42.85,lon:-2.672,zoom:12},donostia:{name:'Donostia / San Sebastián',lat:43.318,lon:-1.982,zoom:12}};
const sourceLabels={traffic:'Incidencias viarias',stations:'Estaciones meteorológicas y aforos',gateways:'Pasarelas LoRaWAN',cameras:'Cámaras públicas',radio:'Viento solar y propagación',radar:'Radar y secuencia de lluvia',sea:'Estado de la mar',tides:'Mareas de Bilbao y Pasaia',fire:'Salidas de bomberos de Bizkaia',sdr:'Receptores SDR',alerts:'Avisos meteorológicos de Euskalmet',air:'Red de calidad del aire',flood:'Zonas inundables · URA',quakes:'Sismos · últimas 24 horas'};
const sourceLinks={traffic:'https://apps.trafikoa.euskadi.eus/wps/portal/trafico/incidenciasTrafico',stations:'https://www.euskalmet.euskadi.eus/observacion/datos-de-estaciones/',gateways:'https://www.thethingsnetwork.org/map',cameras:'https://opendata.euskadi.eus/catalogo/-/camaras-de-trafico-de-las-administraciones-publicas-de-euskadi/',radio:'https://www.hamqsl.com/solar.html',radar:'https://www.rainviewer.com/',sea:'https://www.euskalmet.euskadi.eus/la-mar/informacion-oceano-meteorologica/',tides:'https://portus.puertos.es/',fire:'https://www.bizkaia.eus/es/bomberas-bomberos-bizkaia#salidas',sdr:'https://www.ea2rcf.org/RXonline/receptores.html',alerts:'https://www.euskalmet.euskadi.eus/el-tiempo/meteoadversa-alertas/',air:'https://opendata.euskadi.eus/api-air-quality/?api=air-quality',flood:'https://www.geo.euskadi.eus/cartografia-de-inundabilidad-de-la-capv/webgeo00-dataset/es/',quakes:'https://sismolive.saulcastillo.es/spain#ficha=ca:PV'};
const map=L.map('map',{center:[42.99,-2.55],zoom:9,zoomSnap:.25,minZoom:6,maxZoom:18,zoomControl:true,preferCanvas:true,maxBounds:[[39,-8],[47.5,3]],maxBoundsViscosity:.5});
map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
L.control.scale({imperial:false,position:'bottomleft'}).addTo(map);
map.createPane('boundary');map.getPane('boundary').style.zIndex=350;map.getPane('boundary').style.pointerEvents='none';
const tiles={};
const baseDefinitions={KARTO:{url:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'},ORTO:{url:'https://www.ign.es/wmts/pnoa-ma?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=OI.OrthoimageCoverage&STYLE=default&TILEMATRIXSET=GoogleMapsCompatible&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=image%2Fjpeg',attribution:'Ortoimagen PNOA · © IGN / CNIG · CC BY 4.0'},HIBRIDO:{url:'https://www.ign.es/wmts/ign-base?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=IGNBaseOrto&STYLE=default&TILEMATRIXSET=GoogleMapsCompatible&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=image%2Fpng',attribution:'Etiquetas · © IGN / CNIG · CC BY 4.0'}};
for(const [name,base] of Object.entries(baseDefinitions)){
 tiles[name]=L.tileLayer(base.url,{maxNativeZoom:18,maxZoom:18,attribution:base.attribution,zIndex:name==='HIBRIDO'?3:1});
 tiles[name].on('tileerror',()=>{tileErrors++;showMapNotice('No se han cargado algunas teselas del fondo. Comprueba la conexión o selecciona otro tipo de mapa.');});
}
let tileErrors=0;
function setBase(value){tileErrors=0;for(const layer of Object.values(tiles))if(map.hasLayer(layer))map.removeLayer(layer);if(value==='callejero')tiles.KARTO.addTo(map);else tiles.ORTO.addTo(map);if(value==='hibrido')tiles.HIBRIDO.addTo(map);$('#map-notice').hidden=true;}
setBase('callejero');
for(const key of Object.keys(visible))layers[key]=L.layerGroup().addTo(map);
fetch(AppRuntime.url('data/euskadi.geojson')).then(r=>r.json()).then(data=>{L.geoJSON(data,{pane:'boundary',style:{color:'#527d73',weight:1.6,opacity:.6,fillOpacity:.015,dashArray:'5 6'},interactive:false}).addTo(map);map.fitBounds(L.geoJSON(data).getBounds(),{padding:innerWidth<760?[12,25]:[35,30]});}).catch(()=>showMapNotice('No se ha podido cargar el límite de Euskadi.'));
const dismissedMapNotices=new Set();
function showMapNotice(text){$('#map-notice-text').textContent=text;$('#map-notice').hidden=dismissedMapNotices.has(text);}
$('#map-notice-close').addEventListener('click',()=>{dismissedMapNotices.add($('#map-notice-text').textContent);$('#map-notice').hidden=true;});
function badge(source){return `<span class="data-badge ${esc(source?.state||'unavailable')}">${esc(source?.label||'Sin datos')}</span>`;}
function popup(html){const div=document.createElement('div');div.innerHTML=html;return div;}
function sourceFoot(source){return `<p class="popup-muted">Consulta: ${esc(dateTime(source?.fetchedAt))}${source?.state==='stale'?'<br>Se está mostrando una copia guardada.':''}</p>`;}
function kv(k,v){return `<div class="popup-kv"><span>${esc(k)}</span><strong>${esc(v||'Sin datos')}</strong></div>`;}
function icon(html,className,size){return L.divIcon({html,className,iconSize:size,iconAnchor:[size[0]/2,size[1]/2]});}
function applyVisibility(){for(const key of Object.keys(layers)){if(visible[key]&&!map.hasLayer(layers[key]))layers[key].addTo(map);if(!visible[key]&&map.hasLayer(layers[key]))map.removeLayer(layers[key]);}renderLegend();}
function renderLegend(){const entries=[];if(visible.traffic)entries.push(['traffic','Tráfico']);if(visible.rivers)entries.push(['river','Aforos ≈']);if(visible.meteo)entries.push(['meteo','Meteo ☀']);if(visible.air)entries.push(['air','Aire']);if(visible.sea)entries.push(['sea','Mar ≋']);if(visible.gateways)entries.push(['gateway','LoRaWAN']);if(visible.cameras)entries.push(['camera','Cámaras']);$('#legend').innerHTML=entries.map(([c,t])=>`<span><i class="legend-dot ${c}"></i>${t}</span>`).join('');$('#legend').hidden=!entries.length;}
function renderTraffic(){
 const src=sources.traffic,items=src?.data?.items||[];layers.traffic.clearLayers();
 for(const item of items){
  if(!item.mapped)continue;if(item.programmed&&!window.Platform?.prefs.trafficIncludePlanned)continue;if(!item.programmed&&window.Platform?.prefs.trafficOnlyActive!==false&&(item.activityConfirmed===false||item.stale))continue;if(item.category==='ports'&&!$('#show-ports').checked)continue;if(item.category==='winter'&&!$('#show-winter').checked)continue;
  const marker=L.marker([item.lat,item.lon],{icon:icon(item.programmed?'P':item.category==='ports'?'↟':item.category==='winter'?'❄':'↗','traffic-pin',[24,24]),opacity:src.state==='stale'||item.stale?.5:item.activityConfirmed===false?.65:1,title:`${item.road} · ${item.cause||item.type}`});
  marker.bindTooltip(esc(`${item.road} · ${item.cause||item.type}`));
  marker.bindPopup(popup(`<div class="popup-eyebrow">${esc(item.category==='ports'?'Estado de puerto':item.type)}</div><h3 class="popup-title">${esc(item.road||'Carretera sin identificar')}</h3>${badge(src)}${item.activityConfirmed===true?'<p class="popup-muted"><strong>Activa según '+esc(item.sourceName||src.source)+'.</strong> '+esc(item.level||'')+'</p>':''}${item.stale?'<p class="popup-muted">Copia antigua: vigencia actual sin confirmar.</p>':''}${item.programmed?'<p class="popup-muted"><strong>Afección programada; ejecución sin confirmar.</strong> '+esc(item.scheduleText||'Comprobar horario en origen')+'</p>':''}${!item.programmed&&item.activityConfirmed===false?'<p class="popup-muted"><strong>Actividad actual no confirmada.</strong> Aviso reciente del registro; puede haberse resuelto.</p>':''}${kv('Situación',item.cause||item.type)}${kv('Localidad',item.place)}${kv('Punto kilométrico',`${item.from||'—'}${item.to&&item.to!==item.from?' → '+item.to:''}`)}${kv('Sentido',item.direction)}${kv('Estado publicado',item.level)}${kv('Inicio según fuente',item.programmed?item.dateFrom:item.started)}<p class="popup-muted">La fecha de inicio no es la última actualización. Hora publicada sin zona explícita.</p>${sourceFoot({...src,fetchedAt:item.fetchedAt||src.fetchedAt,source:item.sourceName||src.source,url:item.sourceUrl||src.url})}<a class="popup-source" href="${esc(item.sourceUrl||'https://apps.trafikoa.euskadi.eus/wps/portal/trafico/incidenciasTrafico')}" target="_blank" rel="noopener">Abrir fuente oficial ↗</a>`),{maxWidth:360});
  layers.traffic.addLayer(marker);markerRegistry.push({key:'traffic',name:`${item.road} ${item.place} ${item.cause}`,lat:item.lat,lon:item.lon,marker});
 }
 const active=items.filter(i=>i.category==='incident');$('#traffic-count').textContent=src?.data?src.data.mode==='active-mixed'?`${src.data.activeCount} avisos activos · ${src.data.plannedCount||0} programados · ${src.data.unconfirmedCount} sin confirmar`:src.data.mode==='recent-reports'?`${active.length} avisos recientes · actividad no confirmada`:`${active.length} incidencias · ${items.filter(i=>i.category==='ports').length} estados de puertos`:src?.state==='loading'?'Consultando…':'Sin datos disponibles';
 const missing=items.filter(i=>!i.mapped);$('#unlocated-count').textContent=missing.length;$('#unlocated-button').hidden=!missing.length;
 $('#unlocated-list').innerHTML=missing.length?missing.map(i=>`<article class="unlocated-row"><h3>${esc(i.road)} · ${esc(i.type)}</h3><p>${esc(i.place||i.province)} · PK ${esc(i.from||'—')} → ${esc(i.to||'—')} · ${esc(i.direction)}</p><p>${esc(i.cause||i.level||'Sin descripción')} · ${esc(i.locationReason)}</p></article>`).join(''):'<p class="empty-message">No hay registros sin ubicación en la respuesta disponible.</p>';
}
function renderGateways(){
 const src=sources.gateways,data=src?.data;layers.gateways.clearLayers();
 for(const g of data?.items||[]){if(g.online!==true&&!$('#show-offline').checked)continue;
  const state=g.online===true?'En línea':g.online===false?'Fuera de línea':'Sin estado publicado',css=g.online===true?'':g.online===false?'offline':'unknown';
  const m=L.marker([g.lat,g.lon],{icon:icon('⌁','gateway-pin '+css,[25,25]),opacity:src.state==='stale'?.65:1,title:`LoRaWAN · ${g.name} · ${state}`});
  m.bindTooltip(esc(`${g.name} · ${state}`));m.bindPopup(popup(`<div class="popup-eyebrow">Pasarela LoRaWAN · TTN</div><h3 class="popup-title">${esc(g.name)}</h3>${badge(src)}${kv('Estado publicado',state)}${kv('Actualización del registro',dateTime(g.updatedAt))}${kv('Antenas',g.antennaCount==null?'Sin datos':String(g.antennaCount))}<p class="popup-muted">La ubicación no garantiza cobertura en este punto. La fecha del registro no equivale a la última recepción de paquetes.</p>${sourceFoot(src)}<a class="popup-source" href="https://www.thethingsnetwork.org/map" target="_blank" rel="noopener">The Things Network / Packet Broker ↗</a>`),{maxWidth:350});layers.gateways.addLayer(m);markerRegistry.push({key:'gateways',name:g.name,lat:g.lat,lon:g.lon,marker:m});
 }
 $('#gateways-count').textContent=data?`${data.online} en línea · ${data.total} publicadas en Euskadi`:src?.state==='loading'?'Consultando…':'Sin datos disponibles';
}
function renderStations(){
 const src=sources.stations,items=src?.data?.items||[];layers.meteo.clearLayers();layers.rivers.clearLayers();
 for(const s of items){const river=s.type==='GAUGING';if(!river&&s.type!=='METEOROLOGICAL')continue;const key=river?'rivers':'meteo';
  const m=L.marker([s.lat,s.lon],{icon:icon(river?'≈':'☀','station-pin '+(river?'river-pin':'meteo-pin'),[32,32]),opacity:src.state==='stale'?.65:1,title:`${s.name} · ${river?'Aforo':'Estación meteorológica'}`,riseOnHover:true});
  m.bindTooltip(esc(`${s.name} · ${river?'Aforo':'Estación meteorológica'}`));m.bindPopup(popup(`<div class="popup-eyebrow">${river?'Ríos y aforos':'Estación meteorológica'}</div><h3 class="popup-title">${esc(s.name)}</h3><p class="loading-text">Consultando lecturas…</p>`),{maxWidth:360});
  m.on('popupopen',()=>loadStationPopup(m,s,river));layers[key].addLayer(m);markerRegistry.push({key,name:s.name+' '+s.id,lat:s.lat,lon:s.lon,marker:m});
 }
 $('#meteo-count').textContent=src?.data?`${items.filter(s=>s.type==='METEOROLOGICAL').length} ubicaciones · lecturas al abrir`:'Sin catálogo disponible';
 $('#rivers-count').textContent=src?.data?`${items.filter(s=>s.type==='GAUGING').length} ubicaciones · lecturas al abrir`:'Sin catálogo disponible';
}
function sparkline(history){if(history.length<2)return'';const values=history.map(p=>p.value),min=Math.min(...values),range=Math.max(...values)-min||1;return `<svg class="sparkline" viewBox="0 0 280 44" role="img" aria-label="Evolución de las últimas lecturas"><path d="${values.map((v,i)=>`${i?'L':'M'}${(i/(values.length-1)*280).toFixed(2)},${(38-(v-min)/range*31).toFixed(2)}`).join(' ')}" fill="none" stroke="#388797" stroke-width="2"/><path d="M0 43H280" stroke="#dce7e4"/></svg>`;}
async function loadStationPopup(marker,station,river){
 try{
  const r=await fetchJSON('/api/station/'+encodeURIComponent(station.id)),d=r.data;
  const keys=river?['sheet_level_2','sheet_level_1','sheet_level_3','flow_2_computed','flow_1_computed','flow_1','flow_3_computed']:['temperature','humidity','mean_speed','max_speed','precipitation'];
  const measures=(d?.measurements||[]).filter(m=>keys.includes(m.key)).sort((a,b)=>keys.indexOf(a.key)-keys.indexOf(b.key));
  const fileAge=d?.lastModified?Date.now()-Date.parse(d.lastModified):null;
  const fileStatus=fileAge!=null&&fileAge>1800000?'<span class="data-badge stale">Fichero sin renovar durante más de 30 min</span>':'';
  const body=measures.length?`<div class="metric-grid">${measures.map(m=>`<div class="measurement"><small>${esc(m.label)}</small><strong>${esc(fmt(m.value,m.unit==='m'?2:1))} <small>${esc(m.unit)}</small></strong><span>${esc(m.time)} · hora de la fuente</span></div>`).join('')}</div>${river?sparkline(measures[0].history):''}`:`<p class="empty-message">Sin lecturas disponibles para la fecha consultada.</p>`;
  marker.setPopupContent(popup(`<div class="popup-eyebrow">${esc(station.id)} · ${esc(station.province)}</div><h3 class="popup-title">${esc(station.name)}</h3>${badge(r)}${fileStatus}${body}<p class="popup-muted">${esc(d?.date||'')} · horas publicadas sin zona explícita. Datos provisionales.${river?' El nivel se refiere a esta estación; no indica por sí solo riesgo de inundación.':''}</p>${d?.lastModified?`<p class="popup-muted">Fichero renovado: ${esc(dateTime(d.lastModified))}</p>`:''}${sourceFoot(r)}<a class="popup-source" href="https://www.euskalmet.euskadi.eus/observacion/datos-de-estaciones/" target="_blank" rel="noopener">Euskalmet · observaciones ↗</a>`));
 }catch{marker.setPopupContent(popup(`<div class="popup-eyebrow">${esc(station.id)}</div><h3 class="popup-title">${esc(station.name)}</h3><p class="empty-message">No se ha podido consultar esta estación. No hay lecturas verificadas para mostrar.</p>`));}
}
function renderCameras(){
 const src=sources.cameras,data=src?.data;layers.cameras.clearLayers();
 for(const c of data?.items||[]){const m=L.marker([c.lat,c.lon],{icon:icon('▣','camera-pin'+(!c.imageUrl?' no-image':''),[29,26]),title:c.name,riseOnHover:true});m.bindTooltip(esc(c.name));m.bindPopup(popup(`<div class="popup-eyebrow">${esc(c.provider)}</div><h3 class="popup-title">${esc(c.name)}</h3><p class="loading-text">Comprobando imagen…</p>`),{maxWidth:370});m.on('popupopen',()=>loadCameraPopup(m,c));layers.cameras.addLayer(m);markerRegistry.push({key:'cameras',name:c.name+' '+c.road,lat:c.lat,lon:c.lon,marker:m});}
 $('#cameras-count').textContent=data?`${data.withImage} con URL · imagen comprobada al abrir`:'Sin catálogo disponible';
}
async function loadCameraPopup(marker,c){
 let html=`<div class="popup-eyebrow">${esc(c.provider)}</div><h3 class="popup-title">${esc(c.name)}</h3>`;
  try{const p=await fetchJSON(`/api/camera/${encodeURIComponent(c.id)}/info`);if(p.state==='available'||p.state==='unverified'){const imageUrl=p.state==='available'?AppRuntime.url(`api/camera/${encodeURIComponent(c.id)}/image`):p.imageUrl;html+=`<span class="data-badge ${p.state==='available'?'available':'loading'}">${p.state==='available'?'Imagen recibida':'Comprobando imagen pública'}</span><img class="popup-photo" src="${esc(imageUrl)}" alt="Imagen de la cámara ${esc(c.name)}" referrerpolicy="no-referrer"><p class="popup-muted">Consulta de imagen: ${esc(dateTime(p.checkedAt))}${p.lastModified?'<br>Archivo modificado: '+esc(dateTime(p.lastModified)):''}<br>Consulta y captura pueden tener horas diferentes. Comprueba la fecha impresa en la imagen.</p>`;}else html+=`<span class="data-badge unavailable">Sin imagen disponible</span><p class="empty-message">${esc(p.message||'La fuente no ha proporcionado una imagen.')}</p>`;}
 catch{html+='<p class="empty-message">No se ha podido comprobar la imagen. Inténtalo más tarde.</p>';}
 html+=`<p class="popup-muted">${esc(c.road||'')} · ${esc(c.provider)}. La cámara puede mostrar una imagen de mantenimiento.</p>`;marker.setPopupContent(popup(html));const img=marker.getPopup()?.getElement()?.querySelector('img');if(img){img.addEventListener('error',()=>{img.replaceWith(popup('<p class="empty-message">La imagen no se ha podido cargar.</p>'));});img.addEventListener('load',()=>{const b=img.previousElementSibling;if(b?.classList.contains('loading')){b.textContent='Imagen cargada · hora de captura sin verificar';b.className='data-badge partial';}});}
}
let radioTime='day';
function renderRadio(){
 const src=sources.radio,d=src?.data;
 if(!d){$('#radio-content').innerHTML=`<div class="radio-content-block">${badge(src)}<p class="empty-message">No hay datos solares disponibles. El mapa y las otras fuentes siguen funcionando.</p></div>`;return;}
 const names={'VR QUIET':'Muy tranquilo','QUIET':'Tranquilo','UNSETTLED':'Inestable','ACTIVE':'Activo','MINOR STORM':'Tormenta menor','MAJOR STORM':'Tormenta importante','SEVERE STORM':'Tormenta intensa'};
 const condition=names[d.geomagnetic?.toUpperCase()]||d.geomagnetic||'Sin estado publicado';
 const bands=d.bands.filter(b=>b.time===radioTime),ratings={Good:['Favorable','good'],Fair:['Aceptable','fair'],Poor:['Desfavorable','poor']};
 const published=Date.parse(d.publishedAt),fresh=Number.isFinite(published)&&published<=Date.now()&&Date.now()-published<=21600000&&['available','partial'].includes(src.state),old=!fresh;
 $('#radio-content').innerHTML=`<div class="radio-content-block">${src.state==='available'?'':badge(src)}${old?'<span class="data-badge stale">Publicación antigua o vigencia sin confirmar</span>':''}<p class="radio-description">Publicación: ${esc(d.publishedAt?dateTime(d.publishedAt):d.published||'Sin fecha')}</p><div class="radio-state"><i aria-hidden="true">≈</i>${esc(condition)}</div><div class="radio-metrics"><div><span>${CommsHelp.label('WIND','Viento solar')}</span><strong>${esc(fmt(d.solarWind))} <small>km/s</small></strong></div><div><span>${CommsHelp.label('SFI','Índice solar SFI')}</span><strong>${esc(fmt(d.flux,0))}</strong></div></div><div class="radio-section-title"><span>${CommsHelp.label('HF','Propagación HF')}</span><div class="day-night" aria-label="Condiciones de día o noche"><button data-radio-time="day" class="${radioTime==='day'?'selected':''}" aria-pressed="${radioTime==='day'}">Día</button><button data-radio-time="night" class="${radioTime==='night'?'selected':''}" aria-pressed="${radioTime==='night'}">Noche</button></div></div>${bands.length?bands.map(b=>{const [text,css]=ratings[b.condition]||['Sin datos','none'];return `<div class="band-row"><span>${CommsHelp.label('BANDS',b.name.replaceAll('m',' m').replace('-',' – '))}</span><span class="rating ${fresh?css:'none'}">${text}${fresh?'':' · dato antiguo o sin confirmar'}</span></div>`;}).join(''):'<p class="empty-message">Sin estimaciones por bandas.</p>'}<p class="radio-description">Orientación general de HamQSL; no predice enlaces locales.</p><details class="radio-details"><summary>Entender los indicadores</summary><p>Los indicadores describen el entorno espacial y su efecto varía según la banda y el enlace. El viento solar describe partículas procedentes del Sol; no es el viento meteorológico local. SFI es un indicador de actividad solar utilizado para interpretar la propagación HF.</p><dl><dt>${CommsHelp.label('K','Índice K publicado')}</dt><dd>${esc(fmt(d.k,0))}</dd><dt>${CommsHelp.label('A','Índice A')}</dt><dd>${esc(fmt(d.a,0))}</dd><dt>${CommsHelp.label('XRAY','Rayos X')}</dt><dd>${esc(d.xray||'Sin datos')}</dd><dt>${CommsHelp.label('MUF','MUF')}</dt><dd>${esc(d.muf||'Sin datos')}</dd></dl><p>Una apertura extraordinaria VHF ausente no implica que la radio VHF local deje de funcionar. Estos datos no describen cobertura LoRaWAN.</p></details><div class="radio-freshness">Publicación: ${esc(d.publishedAt?dateTime(d.publishedAt):d.published||'Sin fecha')}<br>Consulta: ${esc(dateTime(src.fetchedAt))}</div></div>`;
 $$('[data-radio-time]').forEach(b=>b.addEventListener('click',()=>{radioTime=b.dataset.radioTime;renderRadio();}));
}
function sourceDescription(key,src){
 if(!['traffic','stations','gateways','cameras','radio'].includes(key)&&typeof extraDescription==='function')return extraDescription(key,src);
 if(!src?.data)return 'No hay una respuesta utilizable. Las capas de otras fuentes pueden seguir disponibles.';
 if(key==='stations')return 'Inventario de ubicaciones. Las lecturas se consultan al abrir cada estación; la hora del catálogo no es la hora de observación.';
 if(key==='traffic')return src.data.mode==='active-mixed'?`${src.data.activeCount} avisos activos según publicadores; ${src.data.closedCount} cierres de calzada o sentido. Bizkaimove: red de Bizkaia. Resto: consulta y cobertura de cada fuente, identificadas por separado.`:src.data.mode==='recent-reports'?`${src.data.total} avisos registrados en las últimas seis horas. Respaldo parcial: actividad actual no confirmada; pueden faltar incidencias anteriores o aparecer avisos ya resueltos.`:`${src.data.total} registros: ${src.data.unlocated} sin punto dibujable. Incluye estados informativos de puertos. No todos representan accidentes.`;
 if(key==='gateways')return `${src.data.online} pasarelas publican estado en línea, de ${src.data.total} ubicadas dentro del límite de Euskadi. No se dibuja un área de cobertura estimada.`;
 if(key==='cameras')return src.data.coverageNote+(src.data.warnings?.length?' Algunas fuentes no han respondido: '+src.data.warnings.join(' · '):'');
 return 'XML de HamQSL. Una consulta compartida cada hora, con distinta frecuencia de actualización de los indicadores.';
}
function renderSources(){
 const keys=Object.keys(sourceLabels);$('#source-list').innerHTML=keys.map(key=>{const src=sources[key];return `<article class="source-item"><div class="source-item-top"><h3>${sourceLabels[key]}</h3>${badge(src)}</div><p>${esc(sourceDescription(key,src))}</p><p>Naturaleza: ${esc(src?.nature||'Sin información')}. ${src?.official===true?'Fuente oficial':src?.official===false?'Fuente independiente o distribuidor':'Origen por comprobar'}.<br>Cobertura: ${esc(src?.coverage||'Sin información')}<br>Unidades: ${esc(src?.units||'Consultar ficha')}<br>Condiciones: ${esc(src?.license||'Consultar proveedor')}<br>Consulta mínima del visor: ${src?.expectedIntervalMs?esc(fmt(src.expectedIntervalMs/60000,0))+' min':'Sin dato'}; no certifica la frecuencia de publicación.</p>${src?.delivery==='direct'?'<p>Consulta directa al proveedor: respaldo frente al retraso de GitHub Pages.</p>':''}${src?.data?.origin?'<p>Vía utilizada: '+esc(src.data.origin.name)+' · '+esc(src.data.origin.method)+'.</p>':''}<p>Última consulta válida: ${esc(dateTime(src?.fetchedAt))} · ${esc(relative(src?.fetchedAt))}</p>${src?.error?'<p>La última consulta falló. '+esc(src.error.message||'No se pudo contactar con el proveedor.')+'</p>':''}<a href="${sourceLinks[key]}" target="_blank" rel="noopener">Abrir fuente ↗</a></article>`;}).join('');
 const count=keys.filter(k=>sources[k]?.state==='available').length,problems=keys.filter(k=>['stale','unavailable','partial'].includes(sources[k]?.state)).length;
 $('#view-status').textContent=`${count} de ${keys.length} fuentes consultadas${problems?' · '+problems+' con incidencias':''}`;
 $('.live-dot').style.background=problems?'#bb8d42':'#29876a';$('#source-alerts').textContent=problems;
 const times=keys.map(k=>sources[k]?.fetchedAt).filter(Boolean).sort();$('#network-status').innerHTML=`<i></i>${times.length?'Última consulta: '+esc(dateTime(times.at(-1))):'Sin consultas válidas'}${esc(publicationLabel())}`;
 if(problems&&!tileErrors)showMapNotice(`${problems} ${problems===1?'fuente no está disponible o está desactualizada':'fuentes no están disponibles o están desactualizadas'}. Abre «Estado de las fuentes» para ver los detalles.`);
}
let markerRegistry=[];
function render(key){markerRegistry=markerRegistry.filter(m=>key==='stations'?!['meteo','rivers'].includes(m.key):m.key!==key);if(key==='traffic')renderTraffic();if(key==='gateways')renderGateways();if(key==='stations')renderStations();if(key==='cameras')renderCameras();if(key==='radio')renderRadio();if(typeof renderExtra==='function')renderExtra(key);applyVisibility();}
async function fetchJSON(url){return AppRuntime.json(url);}
let loading=false;
function publicationLabel(){const p=AppRuntime.publication;if(AppRuntime.mode!=='static')return '';const at=Date.parse(p?.generatedAt),old=!Number.isFinite(at)||Date.now()-at>600000||p.error;return ' · Publicación: '+(Number.isFinite(at)?dateTime(p.generatedAt):'Sin fecha')+(old?' · retrasada':'');}
setInterval(()=>{for(const key of Object.keys(sources)){const old=sources[key],next=DataFreshness.assess(key==='traffic'?ActiveTraffic.assess(old):old);if(next?.state!==old?.state||key==='traffic'&&(next?.data?.activeCount!==old?.data?.activeCount||next?.data?.total!==old?.data?.total)){sources[key]=next;render(key);}}renderSources();},60000);
async function refresh(manual=false){
 if(loading)return;loading=true;$('#refresh').disabled=true;
 await AppRuntime.publicationStatus();
 await Promise.all(Object.keys(sourceLabels).map(async key=>{
  if(key!=='radar'&&!manual&&sources[key]?.nextCheckAt&&Date.parse(sources[key].nextCheckAt)>Date.now()&&sources[key].state==='available')return;
  try{const src=await fetchJSON('/api/data?source='+key);const changed=stamp[key]!==src.fetchedAt||!sources[key]||sources[key].state!==src.state;sources[key]=src;stamp[key]=src.fetchedAt;if(changed||key==='radio')render(key);}
  catch{sources[key]={...(sources[key]||{}),state:sources[key]?.data?'stale':'unavailable',label:sources[key]?.data?'Copia guardada · servidor sin respuesta':'Sin respuesta del servidor',error:{message:'No se pudo consultar el servidor'}};render(key);}
  renderSources();
 }));loading=false;$('#refresh').disabled=false;renderSources();for(const m of markerRegistry)if(m.marker.isPopupOpen?.())m.marker.fire('popupopen');window.dispatchEvent(new CustomEvent('map-refreshed',{detail:{at:Date.now(),manual}}));
}
function toggleRadio(show){if(show)window.Platform?.board('comms');}
function goPlace(key){const p=places[key];map.setView([p.lat,p.lon],p.zoom);$$('[data-place]').forEach(b=>b.classList.toggle('selected',b.dataset.place===key));}
function normalize(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
function searchResults(q){const entries=[...Object.entries(places).map(([id,p])=>({...p,place:id})),...markerRegistry];return entries.filter(p=>normalize(p.name).includes(normalize(q))).slice(0,7);}
function selectSearch(p){$('#search-results').hidden=true;$('#search').value=p.name;if(p.place)return goPlace(p.place);visible[p.key]=true;const check=$(`[data-layer="${p.key}"]`);if(check)check.checked=true;applyVisibility();map.setView([p.lat,p.lon],13);p.marker.openPopup();}
$('#search').addEventListener('input',()=>{const q=$('#search').value.trim(),box=$('#search-results');if(q.length<2){box.hidden=true;return;}const found=searchResults(q);box.innerHTML='';for(const p of found){const b=document.createElement('button');b.textContent=p.name;b.addEventListener('click',()=>selectSearch(p));box.appendChild(b);}if(!found.length){const p=document.createElement('p');p.className='popup-muted';p.style.padding='0 10px';p.textContent='Sin coincidencias en las fuentes cargadas.';box.appendChild(p);}box.hidden=false;});
$('#search').addEventListener('keydown',e=>{if(e.key==='Escape')$('#search-results').hidden=true;if(e.key==='Enter'){const p=searchResults($('#search').value.trim())[0];if(p)selectSearch(p);}});
document.addEventListener('click',e=>{if(!e.target.closest('.search-wrap'))$('#search-results').hidden=true;});
$$('[data-place]').forEach(b=>b.addEventListener('click',()=>goPlace(b.dataset.place)));
$$('input[name="base"]').forEach(r=>r.addEventListener('change',()=>setBase(r.value)));
$$('[data-layer]').forEach(c=>c.addEventListener('change',()=>{visible[c.dataset.layer]=c.checked;applyVisibility();}));
for(const id of ['show-ports','show-winter'])$('#'+id).addEventListener('change',()=>render('traffic'));
$('#show-offline').addEventListener('change',()=>render('gateways'));
$('#refresh').addEventListener('click',()=>refresh(true));$('#radio-close').addEventListener('click',()=>toggleRadio(false));
for(const id of ['sources-open','sources-open-bottom','method-open'])$('#'+id).addEventListener('click',e=>{e.preventDefault();renderSources();$('#source-dialog').showModal();});
$('#unlocated-button').addEventListener('click',()=>$('#unlocated-dialog').showModal());
$$('[data-close]').forEach(b=>b.addEventListener('click',()=>$('#'+b.dataset.close).close()));
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
function clock(){const n=new Date();const parts=new Intl.DateTimeFormat('es-ES',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Europe/Madrid'}).formatToParts(n),part=type=>parts.find(p=>p.type===type)?.value||'00';$('#clock').innerHTML='<span class="clock-hm">'+part('hour')+':'+part('minute')+'</span><span class="clock-seconds">:'+part('second')+'</span>';$('#clock').dateTime=n.toISOString();if($('#utc-clock')){$('#utc-clock').textContent=new Intl.DateTimeFormat('es-ES',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'UTC'}).format(n);$('#utc-clock').dateTime=n.toISOString();}window.Platform?.updateMiniTide?.();}clock();setInterval(clock,1000);
if(innerWidth<1200)toggleRadio(false);
// First refresh and the independent five-minute schedule are initialized by extras.js.
window.addEventListener('offline',()=>showMapNotice('El dispositivo está sin conexión. Los datos visibles pueden haber quedado desactualizados.'));

