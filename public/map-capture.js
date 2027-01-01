(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./share-view-data.js'),require('./vendor/qrcode-generator-2.0.4.js'));else root.MapCapture=factory(root.ShareViewData,root.qrcode);})(typeof window!=='undefined'?window:globalThis,function(ShareViewData,qrcode){
 'use strict';
 const definitions={traffic:['↗','Incidencias de tráfico','#b15b2d','traffic'],cameras:['▣','Cámaras','#3b6b85','cameras'],meteo:['☀','Estaciones meteorológicas','#b17b20','stations'],rivers:['≈','Aforos y ríos','#2876a8','stations'],gateways:['⌁','Pasarelas LoRaWAN','#188265','gateways'],sea:['≋','Estado de la mar','#2876a8','sea'],air:['A','Calidad del aire','#188265','air'],quakes:['◉','Sismos · últimas 24 horas','#a55b39','quakes'],heat:['♨','Focos de calor','#c15a25','heat'],closed:['⊘','Carreteras cortadas','#ba2c38','traffic'],v16:['!','Balizas V16','#c17914','v16'],mesh:['◇','Meshtastic','#7353a3','mesh'],dea:['♥','Desfibriladores','#188265','dea'],radiation:['☢','Radiación','#91701b','radiation'],radar:['◉','Radar de lluvia','#2876a8','radar'],flood:['▧','Zonas inundables','#c17914','flood'],seismographs:['∿','Estaciones sísmicas','#7353a3','seismic'],storms:['ϟ','Actividad eléctrica · satélite','#7353a3','storms'],meteoWarnings:['⚠','Avisos AEMET / Meteoalarm','#f18a25','meteoWarnings']};
 function timestamp(value){const date=new Date(value);if(!Number.isFinite(date.getTime()))throw Error('Fecha de captura no válida.');return new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(date)+' · Europe/Madrid';}
 function scale(width,height){if(![width,height].every(n=>Number.isFinite(n)&&n>0))throw Error('El mapa no tiene un tamaño válido.');return Math.min(2,2400/width,3600/height,Math.sqrt(6000000/(width*height)));}
 function intersects(a,b){return a.width>0&&a.height>0&&a.right>b.left&&a.left<b.right&&a.bottom>b.top&&a.top<b.bottom;}
 function metadata(state,sourceData={},details={},at=new Date()){
  const date=new Date(at);const entries=(state.layers||[]).map(key=>{
   const definition=definitions[key];if(!definition)throw Error('Capa desconocida en la captura.');const [symbol,label,color,sourceKey]=definition,source=sourceData[sourceKey],status={unavailable:'Fuente no disponible',stale:'Copia antigua',partial:'Datos parciales'}[source?.state],notes=[details[key],status];
   if(source?.fetchedAt&&Number.isFinite(Date.parse(source.fetchedAt)))notes.push('Consulta: '+timestamp(source.fetchedAt));
   if(key==='gateways')notes.push('Las pasarelas publicadas no acreditan cobertura de señal.');
   if(key==='radar')notes.push('Las zonas transparentes no confirman ausencia de lluvia.');
   if(key==='flood')notes.push('Peligrosidad cartografiada; no representa una inundación en curso.');
   if(key==='meteoWarnings')notes.push('Amarillo, naranja y rojo: niveles de AEMET. Relleno vigente; discontinuo próximo. Una zona sin color no confirma ausencia de peligro.');
   if(key==='storms')notes.push('Destellos ópticos en nubes; no son impactos individuales en el suelo. LINET se consulta por separado.');
   return {key,symbol,label,color,note:[...new Set(notes.filter(Boolean))].join(' · ')};
  });
  return {capturedAt:date.toISOString(),dateLabel:timestamp(date),filename:'euskadi-observa-mapa-'+date.toISOString().replace(/[-:]/g,'').slice(0,15)+'.png',entries};
 }
 function filterPixels(data,filter){
  if(!filter||filter==='none')return data;const steps=[...filter.matchAll(/(brightness|saturate)\(([\d.]+)\)/g)];if(!steps.length||filter.replace(/(brightness|saturate)\(([\d.]+)\)/g,'').trim())throw Error('Filtro de mapa no compatible.');
  for(let i=0;i<data.length;i+=4){let r=data[i],g=data[i+1],b=data[i+2];for(const [,kind,value]of steps){const n=Number(value);if(!Number.isFinite(n))throw Error('Filtro no válido.');if(kind==='brightness'){r*=n;g*=n;b*=n;}else{const grey=.213*r+.715*g+.072*b;r=grey+(r-grey)*n;g=grey+(g-grey)*n;b=grey+(b-grey)*n;}}data[i]=r;data[i+1]=g;data[i+2]=b;}return data;
 }
 function imageData(url,filter){return new Promise((resolve,reject)=>{
  const image=new Image(),timer=setTimeout(()=>finish(Error('Tiempo agotado al cargar una imagen.')),10000);let finished=false;
  function finish(error,value){if(finished)return;finished=true;clearTimeout(timer);image.onload=image.onerror=null;if(error)reject(error);else resolve(value);}
  image.crossOrigin='anonymous';image.onload=()=>{try{if(!image.naturalWidth||image.naturalWidth*image.naturalHeight>16000000)throw Error();const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const context=canvas.getContext('2d');context.drawImage(image,0,0);if(filter&&filter!=='none'){const pixels=context.getImageData(0,0,canvas.width,canvas.height);filterPixels(pixels.data,filter);context.putImageData(pixels,0,0);}finish(null,canvas.toDataURL('image/png'));}catch{finish(Error('La imagen no permite exportación.'));}};image.onerror=()=>finish(Error('La imagen no permite exportación.'));image.src=url;
 });}
 function element(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;}
 function interactiveLink(baseURL,state,version){return ShareViewData.build(baseURL,{...state,board:'map'},version);}
 function interactiveCode(url,availableWidth){
  const code=qrcode(0,'M');code.addData(url,'Byte');code.make();const count=code.getModuleCount(),margin=4,cell=Math.max(1,Math.min(4,Math.floor(Math.min(280,availableWidth)/(count+margin*2)))),canvas=element('canvas','map-capture-qr');
  canvas.width=canvas.height=(count+margin*2)*cell;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Código QR para abrir esta misma vista interactiva');const context=canvas.getContext('2d');if(!context)throw Error('No se puede incluir el QR de la vista.');context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);context.fillStyle='#000';for(let row=0;row<count;row++)for(let col=0;col<count;col++)if(code.isDark(row,col))context.fillRect((col+margin)*cell,(row+margin)*cell,cell,cell);return canvas;
 }
 async function create({map,state,sources={},placeName='',details={},baseURL=window.AppRuntime?.url('')||window.location.href,version=window.AppRelease?.version,renderer=window.html2canvas}){
  if(typeof renderer!=='function')throw Error('No se ha cargado el generador de capturas.');
  state=ShareViewData.normalize({...state,board:'map'});const interactiveURL=interactiveLink(baseURL,state,version);
  const original=map.getContainer(),rect=original.getBoundingClientRect();if(rect.width<32||rect.height<32)throw Error('Abre Mapa antes de preparar la captura.');
  const info=metadata(state,sources,details),wrapper=element('section','map-capture-export'),header=element('header','map-capture-heading');wrapper.setAttribute('aria-hidden','true');wrapper.style.width=rect.width+'px';header.append(element('strong','','Euskadi Observa · Captura del mapa'),element('div','',placeName+' · '+info.dateLabel));wrapper.append(header);
  const clone=original.cloneNode(true);clone.id='map-capture-map';clone.style.cssText+=';position:relative!important;inset:auto!important;width:'+rect.width+'px!important;height:'+rect.height+'px!important;';
  const originalNodes=[original,...original.querySelectorAll('*')],cloneNodes=[clone,...clone.querySelectorAll('*')],images=[];
  for(let i=0;i<originalNodes.length;i++){
   const source=originalNodes[i],copy=cloneNodes[i];if(source.closest('.leaflet-popup-pane,.leaflet-tooltip-pane,.leaflet-control-zoom')){copy.remove();continue;}
   if(source.tagName==='CANVAS'){try{copy.getContext('2d').drawImage(source,0,0);copy.toDataURL();}catch{throw Error('Una capa del mapa no permite exportar su imagen. Comparte el enlace o utiliza otra capa.');}}
   if(source.tagName==='IMG'){
    let node=source,shown=intersects(source.getBoundingClientRect(),rect);while(shown&&node&&node!==original){const style=getComputedStyle(node);shown=style.display!=='none'&&style.visibility!=='hidden'&&Number(style.opacity)!==0;node=node.parentElement;}
    if(!shown){copy.remove();continue;}const url=source.currentSrc||source.src,base=source.closest('.base-layer'),filter=base?getComputedStyle(base).filter:'none';if(base)cloneNodes[originalNodes.indexOf(base)]?.style.setProperty('filter','none','important');if(url)images.push({copy,url,filter,key:JSON.stringify([url,filter])});else copy.remove();
   }
  }
  wrapper.append(clone);const footer=element('footer','map-capture-footer');footer.append(element('h3','','Leyenda · capas seleccionadas'));
  if(!info.entries.length)footer.append(element('p','','Ninguna capa seleccionada; se muestra el mapa de fondo.'));
  const legend=element('div','map-capture-legend');for(const entry of info.entries){const row=element('div','map-capture-key'),symbol=element('span','map-capture-symbol',entry.symbol),text=element('div');symbol.style.color=entry.key==='flood'?({10:'#ff0000',100:'#ffaa00',500:'#005ce6'}[document.querySelector('#flood-period')?.value]||entry.color):entry.color;text.append(element('b','',entry.label));if(entry.note)text.append(element('p','',entry.note));row.append(symbol,text);legend.append(row);}footer.append(legend);
  if(state.layers.includes('radar')){const scaleBar=document.querySelector('.rain-scale');if(scaleBar)footer.append(scaleBar.cloneNode(true));}
  const notice=document.querySelector('#map-notice');if(notice&&!notice.hidden){const text=document.querySelector('#map-notice-text')?.textContent;if(text)footer.append(element('p','map-capture-warning',text));}
  const access=element('section','map-capture-interactive'),instructions=element('div');instructions.append(element('h3','','Abre esta misma vista interactiva'),element('p','','Escanea el QR para recuperar el mismo encuadre, el fondo y las capas seleccionadas. Los datos se consultarán al abrir el visor.'));
  const address=new URL(interactiveURL);if(address.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(address.hostname))instructions.append(element('p','map-capture-warning','Este enlace corresponde a una instalación local y puede no abrirse desde otro dispositivo.'));
  access.append(interactiveCode(interactiveURL,rect.width-36),instructions);footer.append(access);
  footer.append(element('p','map-capture-date-note','La fecha y hora corresponden a la captura, no a la medición. Los datos pueden tener distintas antigüedades.'));
  if(state.viewport)footer.append(element('p','map-capture-date-note','Centro WGS84: '+state.viewport.lat.toFixed(6)+', '+state.viewport.lon.toFixed(6)+' · Zoom: '+state.viewport.zoom));
  const attributionNode=original.querySelector('.leaflet-control-attribution'),attribution=attributionNode?.textContent?.trim();if(attribution)footer.append(element('p','map-capture-attribution',attribution));const links=[...new Set([...(attributionNode?.querySelectorAll('a[href]')||[])].map(a=>a.href))];if(links.length)footer.append(element('p','map-capture-attribution',links.join(' · ')));wrapper.append(footer);
  try{
   const assets=new Map();for(const {url,filter,key}of images)if(!assets.has(key))assets.set(key,imageData(url,filter).catch(()=>{let host='el proveedor';try{host=new URL(url,location.href).hostname||host;}catch{}throw Error('No se ha podido incluir una imagen de '+host+'. Espera a que cargue el mapa o prueba otro fondo o capa. También puedes compartir el enlace.');}));
   await Promise.all([...assets.values()]);for(const {copy,key}of images){copy.removeAttribute('srcset');copy.removeAttribute('crossorigin');copy.src=await assets.get(key);}
   document.body.append(wrapper);const size=wrapper.getBoundingClientRect(),factor=scale(size.width,size.height),canvas=await renderer(wrapper,{backgroundColor:'#fff',scale:factor,useCORS:true,allowTaint:false,logging:false,imageTimeout:10000,removeContainer:true,ignoreElements:node=>node.tagName==='SCRIPT'||node.tagName==='IFRAME'||(node.parentElement===document.body&&node!==wrapper)});
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('No se ha podido convertir la captura en PNG.');return {...info,interactiveURL,blob,width:canvas.width,height:canvas.height};
  }finally{wrapper.remove();}
 }
 return {definitions,timestamp,scale,intersects,filterPixels,metadata,interactiveLink,create};
});
