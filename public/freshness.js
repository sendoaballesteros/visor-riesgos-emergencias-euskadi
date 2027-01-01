(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./weather-alerts.js'));else root.DataFreshness=factory(root.WeatherAlerts);})(typeof window!=='undefined'?window:globalThis,function(alerts){
 'use strict';
 function expired(source,now=Date.now(),floor=600000){const at=Date.parse(source?.fetchedAt),ttl=source?.expectedIntervalMs||300000;return !Number.isFinite(at)||at>now+120000||now-at>Math.max(ttl*2,floor);}
 function assess(source,now=Date.now()){if(!source?.data)return source;if(source.key==='alerts'&&alerts)return alerts.assess(source,now);if(source.error||expired(source,now))return {...source,state:'stale',label:source.error?'Copia guardada · fallo de consulta':'Consulta desactualizada'};return source;}
 function fallback(previous,error,now=Date.now()){return assess({...previous,state:previous?.data?'stale':'unavailable',label:previous?.data?'Copia guardada · fallo de consulta':'Sin datos',error:{message:String(error?.message||error||'Fallo de consulta'),at:new Date(now).toISOString()}},now);}
 return {expired,assess,fallback};
});
