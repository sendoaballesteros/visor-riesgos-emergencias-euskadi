'use strict';
// The same interface works with the local backend and with JSON hosted by Pages.
window.AppRuntime=(()=>{
 const root=new URL('./',location.href),url=p=>new URL(String(p).replace(/^\//,''),root).href;
 let mode='static',catalog=null,publication=null,boundary=null;const memory=new Map();
 async function remoteJSON(target){const r=await fetch(target,{cache:'no-store',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('HTTP '+r.status);return r.json();}
 async function publishedSource(key,target){let snapshot;try{snapshot=DataFreshness.assess(await remoteJSON(target));const previous=memory.get(key);if(previous?.data&&Date.parse(previous.fetchedAt)>Date.parse(snapshot?.fetchedAt||0))snapshot=DataFreshness.assess(previous);}catch(e){snapshot=DataFreshness.fallback(memory.get(key),e);}
  if(LiveData.supports(key)&&(key==='radar'||!snapshot?.data||DataFreshness.expired(snapshot)||snapshot.error)){try{snapshot=await LiveData.direct(key,remoteJSON,snapshot);}catch(e){snapshot=DataFreshness.fallback(snapshot,e);}}
  if(key==='alerts'&&typeof WeatherAlerts!=='undefined'){try{snapshot=await WeatherAlerts.direct(async endpoint=>{const r=await fetch(endpoint,{cache:'no-store',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('HTTP '+r.status);return {text:await r.text(),lastModified:r.headers?.get('last-modified')||null};},snapshot);}catch(error){snapshot=DataFreshness.fallback(snapshot,error);}}
  if(key==='traffic'){if(!boundary)boundary=await remoteJSON(url('data/euskadi.geojson'));let regional=snapshot.data?.mode==='active-mixed'?snapshot.data.regional:snapshot,bizkaia=snapshot.data?.mode==='active-mixed'?snapshot.data.bizkaia:null,territorial={...(snapshot.data?.territorial||{})};
   const results=await Promise.allSettled([(async()=>{if(!regional?.data||DataFreshness.expired(regional)||regional.error)return TrafficReports.envelope(await TrafficReports.load(remoteJSON,boundary));return regional;})(),(async()=>ActiveTraffic.bizEnvelope(ActiveTraffic.parseBizkaia(await TrafficJSONP.bizkaia(),boundary),Date.now(),'direct'))(),(async()=>TerritorialTraffic.envelope('araba',TerritorialTraffic.parseAraba(await remoteJSON(TerritorialTraffic.urls.araba),boundary),Date.now(),'direct'))(),(async()=>TerritorialTraffic.envelope('bizkaiaPorts',MountainPorts.parseBiz(await TrafficJSONP.ports(),boundary),Date.now(),'direct'))(),(async()=>{const [state,catalog]=await Promise.all([remoteJSON(TerritorialTraffic.urls.araba),remoteJSON(MountainPorts.GEO_URL)]);return TerritorialTraffic.envelope('arabaPorts',MountainPorts.parseGeo(TerritorialTraffic.parseAraba(state,boundary),catalog,boundary),Date.now(),'direct');})()]);
   regional=results[0].status==='fulfilled'?results[0].value:DataFreshness.fallback(regional,results[0].reason);bizkaia=results[1].status==='fulfilled'?results[1].value:DataFreshness.fallback(bizkaia,results[1].reason);territorial.araba=results[2].status==='fulfilled'?results[2].value:DataFreshness.fallback(territorial.araba,results[2].reason);for(const [index,key] of [[3,'bizkaiaPorts'],[4,'arabaPorts']])territorial[key]=results[index].status==='fulfilled'?results[index].value:DataFreshness.fallback(territorial[key],results[index].reason);snapshot=ActiveTraffic.combine(regional,bizkaia,Date.now(),territorial);
  }
  if(snapshot?.data)memory.set(key,snapshot);return snapshot;
 }
 async function publicationStatus(){await ready;if(mode!=='static')return null;try{publication=await remoteJSON(url('data/live/manifest.json'));}catch{publication={...publication,error:true};}return publication;}
 const ready=(async()=>{if(!/\.github\.io$/.test(location.hostname)&&location.protocol!=='file:'){try{const r=await fetch(url('api/health'),{signal:AbortSignal.timeout(1500)});const d=r.ok?await r.json():null;if(d?.app==='euskadi-observa')mode='local';}catch{}}document.documentElement.dataset.runtime=mode;return mode;})();
 async function json(request){
  await ready;let route=String(request),target;
  if(mode==='local')target=url(route);
  else if(route.startsWith('/api/data?')){const key=new URL(route,root).searchParams.get('source');if(!/^[a-zA-Z0-9_-]+$/.test(key||''))throw new Error('Fuente no válida');const data=await publishedSource(key,url('data/live/'+key+'.json'));if(key==='cameras')catalog=data.data?.items||[];return data;}
  else if(/^\/api\/(station|air)\/[A-Za-z0-9_-]+$/.test(route)){
   const p=route.split('/'),id=p[3],parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).filter(p=>p.type!=='literal').map(p=>[p.type,p.value])),date=`${parts.year}-${parts.month}-${parts.day}`;
   const endpoint=p[2]==='station'?`https://www.euskalmet.euskadi.eus/vamet/stations/readings/${id}/${parts.year}/${parts.month}/${parts.day}/webmet00-readingsData.json`:`https://api.euskadi.eus/air-quality/measurements/hourly/stations/${id}/from/${new Date(Date.now()-86400000).toISOString().slice(0,10)}T00:00/to/${date}T23:59`;
   try{const r=await fetch(endpoint,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw new Error('Fuente sin lectura');const raw=await r.json();return {state:'available',label:'Consulta directa a la fuente',source:p[2]==='station'?'Euskalmet':'Gobierno Vasco · Calidad del aire',url:endpoint,fetchedAt:new Date().toISOString(),data:p[2]==='station'?{...MapDomain.readings(raw,date),lastModified:r.headers.get('last-modified')}:MapDomain.airReadings(raw,id)};}catch{target=url('data/live/'+(p[2]==='station'?'stations':'air')+'/'+id+'.json');}
  }
  else if(/^\/api\/landscape-camera\/[A-Za-z0-9_-]+\/info$/.test(route)){
   const src=await json('/api/data?source=landscapeCameras'),c=src.data?.items?.find(c=>c.id===route.split('/')[3]);
   return LandscapeImage.info(c,src);
  }else if(/^\/api\/camera\/[A-Za-z0-9_-]+\/info$/.test(route)){
   if(!catalog)catalog=(await json('/api/data?source=cameras')).data?.items||[];const camera=catalog.find(c=>c.id===route.split('/')[3]);
   return camera?.imageUrl?{state:'unverified',imageUrl:camera.imageUrl,message:'Imagen pública; se comprueba al cargarla.'}:{state:'unavailable',message:'La fuente no publica una dirección de imagen.'};
  }else throw new Error('Consulta no disponible en la distribución estática');
  const response=await fetch(target,{cache:'no-store',signal:AbortSignal.timeout(45000)});if(!response.ok)throw new Error('HTTP '+response.status);const data=await response.json();
  if(data.key==='cameras')catalog=data.data?.items||[];return mode==='static'?DataFreshness.assess(data):data;
 }
 return {ready,json,url,publicationStatus,get publication(){return publication;},get mode(){return mode;}};
})();
