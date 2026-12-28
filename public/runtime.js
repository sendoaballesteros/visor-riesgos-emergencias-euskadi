'use strict';
// The same interface works with the local backend and with JSON hosted by Pages.
window.AppRuntime=(()=>{
 const root=new URL('./',location.href),url=p=>new URL(String(p).replace(/^\//,''),root).href;
 let mode='static',catalog=null;
 const ready=(async()=>{if(!/\.github\.io$/.test(location.hostname)&&location.protocol!=='file:'){try{const r=await fetch(url('api/health'),{signal:AbortSignal.timeout(1500)});const d=r.ok?await r.json():null;if(d?.app==='euskadi-observa')mode='local';}catch{}}document.documentElement.dataset.runtime=mode;return mode;})();
 async function json(request){
  await ready;let route=String(request),target;
  if(mode==='local')target=url(route);
  else if(route.startsWith('/api/data?')){const key=new URL(route,root).searchParams.get('source');if(!/^[a-zA-Z0-9_-]+$/.test(key||''))throw new Error('Fuente no válida');target=url('data/live/'+key+'.json');}
  else if(/^\/api\/(station|air)\/[A-Za-z0-9_-]+$/.test(route)){
   const p=route.split('/'),id=p[3],parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).filter(p=>p.type!=='literal').map(p=>[p.type,p.value])),date=`${parts.year}-${parts.month}-${parts.day}`;
   const endpoint=p[2]==='station'?`https://www.euskalmet.euskadi.eus/vamet/stations/readings/${id}/${parts.year}/${parts.month}/${parts.day}/webmet00-readingsData.json`:`https://api.euskadi.eus/air-quality/measurements/hourly/stations/${id}/from/${new Date(Date.now()-86400000).toISOString().slice(0,10)}T00:00/to/${date}T23:59`;
   try{const r=await fetch(endpoint,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw new Error('Fuente sin lectura');const raw=await r.json();return {state:'available',label:'Consulta directa a la fuente',source:p[2]==='station'?'Euskalmet':'Gobierno Vasco · Calidad del aire',url:endpoint,fetchedAt:new Date().toISOString(),data:p[2]==='station'?{...MapDomain.readings(raw,date),lastModified:r.headers.get('last-modified')}:MapDomain.airReadings(raw,id)};}catch{target=url('data/live/'+(p[2]==='station'?'stations':'air')+'/'+id+'.json');}
  }
  else if(/^\/api\/landscape-camera\/[A-Za-z0-9_-]+\/info$/.test(route)){
   const src=await json('/api/data?source=landscapeCameras'),c=src.data?.items?.find(c=>c.id===route.split('/')[3]);
   if(!c?.url||c.dynamic)return {state:'unavailable',message:c?.dynamic?'La distribución estática no puede resolver la imagen actual de Gorbea. Abre la web del refugio.':'Sin imagen disponible'};
   return {state:'unverified',imageUrl:c.url,source:c.provider,message:'Fecha de captura y modificación no disponibles en esta consulta. La imagen se comprueba al cargarla.'};
  }else if(/^\/api\/camera\/[A-Za-z0-9_-]+\/info$/.test(route)){
   if(!catalog)catalog=(await json('/api/data?source=cameras')).data?.items||[];const camera=catalog.find(c=>c.id===route.split('/')[3]);
   return camera?.imageUrl?{state:'unverified',imageUrl:camera.imageUrl,message:'Imagen pública; se comprueba al cargarla.'}:{state:'unavailable',message:'La fuente no publica una dirección de imagen.'};
  }else throw new Error('Consulta no disponible en la distribución estática');
  const response=await fetch(target,{cache:'no-store',signal:AbortSignal.timeout(45000)});if(!response.ok)throw new Error('HTTP '+response.status);const data=await response.json();
  if(mode==='static'&&data?.data&&data.fetchedAt){const age=Date.now()-Date.parse(data.fetchedAt),ttl=data.expectedIntervalMs||300000;if(age>Math.max(ttl*2,600000)){data.state='stale';data.label='Archivo desactualizado';}}
  if(data.key==='cameras')catalog=data.data?.items||[];return data;
 }
 return {ready,json,url,get mode(){return mode;}};
})();
