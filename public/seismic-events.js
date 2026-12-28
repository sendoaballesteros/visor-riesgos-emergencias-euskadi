'use strict';
(()=>{
 const P=Platform,B=BoardViews,after=B.afterRender;
 function eventBy(id){return sources.quakes?.data?.items?.find(e=>e.id===id);}
 function select(id){const e=eventBy(id);if(!e)return;const candidates=SeismicView.readable().map(s=>({...s,eventDistance:MountainCameraData.distance(s,e)})).sort((a,b)=>a.eventDistance-b.eventDistance);P.prefs.seismicEvent=id;P.prefs.seismicPrimary=candidates[0]?.id;P.prefs.seismicEnd=new Date(Date.parse(e.time)+Number(P.prefs.seismicMinutes||5)*30000).toISOString().slice(0,16);P.persist();for(const d of document.querySelectorAll('dialog[open]'))d.close();P.board('seismology');}
 B.afterRender=id=>{after(id);if(id!=='seismology')return;const e=eventBy(P.prefs.seismicEvent),host=$('#seismic-near-event');if(!e||!host)return;$('#seismic-event').value=e.id;const candidates=SeismicView.readable().map(s=>({...s,eventDistance:MountainCameraData.distance(s,e)})).sort((a,b)=>a.eventDistance-b.eventDistance);host.innerHTML='<p><b>'+esc(e.place)+'</b> · origen '+esc(dateTime(e.time))+'</p>'+B.table(['Estación','Distancia al epicentro'],candidates.slice(0,8).map(s=>[esc(s.station+' · '+s.family),fmt(s.eventDistance,1)+' km']));};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-seismic-event-view]');if(b)select(b.dataset.seismicEventView);if(e.target.closest('#seismic-live'))delete P.prefs.seismicEvent;});
 document.addEventListener('change',e=>{if(e.target.id==='seismic-event'&&e.target.value)select(e.target.value);});
})();
