(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./initial-state.js'),require('./location-data.js'),require('./official-warnings-data.js'));else root.ShareViewData=factory(root.InitialState,root.LocationData,root.OfficialWarnings);})(typeof window!=='undefined'?window:globalThis,function(InitialState,LocationData,Warnings){
 'use strict';
 const boards=['map','overview','personal','weather','storms','hydrology','tides','coast','mountain','fires','environment','radiation','traffic','mobility','emergency','comms','cameras','astronomy','seismology','alerts','settings','about'];
 const layerKeys=Object.keys(InitialState.layersOff()),bases=['callejero','ortofoto','hibrido','topo','relief'],scopes=[0,50,150,300],territories=['all','bizkaia','gipuzkoa','araba'];
 const placeId=id=>typeof id==='string'&&/^(bilbao|donostia|vitoria|town-\d{2}-\d{3}|geo-\d{1,12})$/.test(id);
 const canonical=id=>typeof id==='string'&&/^(bilbao|donostia|vitoria|town-\d{2}-\d{3})$/.test(id);
 // Límites y pasos de zoom del mapa principal de app.js.
 function viewport(value){
  if(!value||![value.lat,value.lon,value.zoom].every(Number.isFinite)||value.lat<39||value.lat>47.5||value.lon< -8||value.lon>3||value.zoom<6||value.zoom>18||!Number.isInteger(value.zoom*4))throw Error('El centro o el zoom quedan fuera de los límites del mapa.');
  return {lat:Number(value.lat.toFixed(6)),lon:Number(value.lon.toFixed(6)),zoom:value.zoom};
 }
 function normalize(input){
  if(!input||!boards.includes(input.board)||!placeId(input.placeId)||!Array.isArray(input.layers)||input.layers.length>layerKeys.length||input.layers.some(k=>!layerKeys.includes(k)))throw Error('Apartado, localidad o capas no válidos.');
  const base=input.base??'callejero',scope=input.scope??150,territory=input.territory??'all',municipality=input.municipality??'all';
  if(!bases.includes(base)||!scopes.includes(scope)||!territories.includes(territory)||(municipality!=='all'&&!placeId(municipality)))throw Error('El fondo o los filtros no son válidos.');
  return {board:input.board,placeId:input.placeId,layers:layerKeys.filter(k=>input.layers.includes(k)),base,scope,territory,municipality,...(input.viewport!==undefined?{viewport:viewport(input.viewport)}:{}),...(input.warningFilters!==undefined?{warningFilters:Warnings.normalizeFilters(input.warningFilters,true)}:{})};
 }
 function build(baseURL,input,version){
  const state=normalize(input),url=new URL(baseURL);if(!['http:','https:','file:'].includes(url.protocol))throw Error('Dirección del visor no válida.');url.search='';url.hash='';if(typeof version==='string'&&/^\d+\.\d+\.\d+$/.test(version))url.searchParams.set('v',version);
  const p=new URLSearchParams({vista:'1',apartado:state.board,localidad:state.placeId,capas:state.layers.join(','),fondo:state.base,ambito:String(state.scope),territorio:state.territory,municipio:state.municipality});if(state.viewport){p.set('lat',String(state.viewport.lat));p.set('lon',String(state.viewport.lon));p.set('zoom',String(state.viewport.zoom));}if(state.warningFilters){p.set('avisoFenomeno',state.warningFilters.phenomenon);p.set('avisoPeriodo',state.warningFilters.period);}url.hash=p.toString();return url.href;
 }
 function parse(value){
  try{const url=new URL(value);if(!url.hash.startsWith('#vista='))return null;if(value.length>4096)throw Error('El enlace es demasiado largo.');const p=new URLSearchParams(url.hash.slice(1));for(const key of ['vista','apartado','localidad','capas','fondo','ambito','territorio','municipio','lat','lon','zoom','avisoFenomeno','avisoPeriodo'])if(p.getAll(key).length>1)throw Error('El enlace contiene campos repetidos.');if(p.get('vista')!=='1'||!p.has('capas'))throw Error('El formato de la vista no es compatible.');if(p.has('ambito')&&!/^(0|50|150|300)$/.test(p.get('ambito')))throw Error('El ámbito no es válido.');
   const hasFrame=['lat','lon','zoom'].some(k=>p.has(k));if(hasFrame&&!['lat','lon','zoom'].every(k=>p.has(k)&&/^-?\d+(?:\.\d+)?$/.test(p.get(k))))throw Error('El enlace no contiene un encuadre completo y válido.');
   const hasWarnings=p.has('avisoFenomeno')||p.has('avisoPeriodo');if(hasWarnings&&(!p.has('avisoFenomeno')||!p.has('avisoPeriodo')))throw Error('El enlace no contiene los dos filtros de avisos.');
   return {state:normalize({board:p.get('apartado'),placeId:p.get('localidad'),layers:p.get('capas')?p.get('capas').split(','):[],base:p.get('fondo')??undefined,scope:p.has('ambito')?Number(p.get('ambito')):undefined,territory:p.get('territorio')??undefined,municipality:p.get('municipio')??undefined,...(hasFrame?{viewport:{lat:Number(p.get('lat')),lon:Number(p.get('lon')),zoom:Number(p.get('zoom'))}}:{}),...(hasWarnings?{warningFilters:{phenomenon:p.get('avisoFenomeno'),period:p.get('avisoPeriodo')}}:{})})};
  }catch(error){return {error:'No se puede abrir esta vista compartida. '+error.message};}
 }
 function municipal(point,catalog){
  const items=catalog.filter(p=>canonical(p.id)),names=p=>[p?.name,...(p?.aliases||[])].filter(Boolean).map(LocationData.normal),wanted=names(point),exact=items.find(p=>p.id===point?.id||names(p).some(n=>wanted.includes(n)));
  if(exact)return {place:exact,approximate:false};if(![point?.lat,point?.lon].every(Number.isFinite)||Math.abs(point.lat)>90||Math.abs(point.lon)>180)return null;const place=LocationData.sort(items,point)[0];return place?{place,approximate:true}:null;
 }
 const protectedKeys=['board','preferredPlaceId','preferredPlaceMode','customCity','city','astronomyCity','environmentPlace','environmentStations','proximity','personalDashboard','layers','base','scope','trafficTerritory','trafficMunicipality','coastZone','portusZone','portusStation','warningFilters'];
 const clone=value=>value===undefined?undefined:JSON.parse(JSON.stringify(value));
 function session(incoming){let active=!!incoming?.state,original=null;return {incoming,get active(){return active;},capture(prefs){if(!active||original)return;original=Object.fromEntries(protectedKeys.map(k=>[k,{present:Object.hasOwn(prefs,k),value:clone(prefs[k])}]));prefs.preferredPlaceMode='fixed';},persisted(prefs){if(!active||!original)return prefs;const next={...prefs};for(const [k,s]of Object.entries(original))if(s.present)next[k]=clone(s.value);else delete next[k];return next;},accept(){active=false;original=null;}};}
 return {boards,layerKeys,viewport,normalize,build,parse,municipal,session,warningFilters:Warnings.normalizeFilters};
});
