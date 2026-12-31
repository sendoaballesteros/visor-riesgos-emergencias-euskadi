(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.DataAge=factory();})(typeof window!=='undefined'?window:globalThis,function(){
 'use strict';
 function parse(value){
  if(typeof value==='number')return Number.isFinite(value)&&Math.abs(value)<=8640000000000000?value:null;
  if(typeof value==='string'&&/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d{2}:\d{2}:\d{2} GMT$/.test(value)){const t=Date.parse(value);return Number.isFinite(t)&&new Date(t).toUTCString()===value?t:null;}
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/.test(value))return null;
  const [y,m,d]=value.slice(0,10).split('-').map(Number),day=new Date(Date.UTC(y,m-1,d));
  if(day.getUTCFullYear()!==y||day.getUTCMonth()!==m-1||day.getUTCDate()!==d||Number(value.slice(11,13))>23||Number(value.slice(14,16))>59)return null;
  const n=Date.parse(value);return Number.isFinite(n)?n:null;
 }
 const full=t=>new Intl.DateTimeFormat('es-ES',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Madrid'}).format(t);
 function elapsed(ms){const minutes=Math.floor(ms/60000);if(minutes<1)return 'menos de 1 min';if(minutes<60)return minutes+' min';const hours=Math.floor(minutes/60),rest=minutes%60;if(hours<24)return hours+' h'+(rest?' '+rest+' min':'');const days=Math.floor(hours/24);return days+' día'+(days===1?'':'s')+(hours%24?' '+hours%24+' h':'');}
 function describe(value,kind='data',now=Date.now()){
  if(kind==='unknown-zone')return {text:'Antigüedad no calculable · zona horaria no declarada',level:'unknown',at:null,title:'Se conserva la fecha y hora originales de la fuente.'};
  if(kind==='daily'&&typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&parse(value+'T00:00:00Z')!==null)return {text:'Dato diario del '+value.split('-').reverse().join('/'),level:'dated',at:null,title:'La fecha identifica el día de medida; no indica la hora de lectura.'};
  const at=parse(value),labels={observation:'Medición',query:'Consulta',file:'Modificación del archivo',publication:'Publicación',event:'Registro',data:'Dato'};
  if(at===null)return {text:kind==='query'?'Hora de consulta no disponible':'Hora del dato no disponible',level:'unknown',at:null,title:'No se calcula la antigüedad sin una fecha con zona horaria confirmada.'};
  if(kind==='forecast')return {text:'Predicción válida para '+full(at),level:'dated',at,title:'Hora de validez del modelo, no una medición ni su hora de emisión. Hora local de Euskadi.'};
  if(kind==='forecast-end')return {text:at>now?'Fin del periodo previsto dentro de '+elapsed(at-now):'Periodo previsto terminado hace '+elapsed(now-at),level:at>now?'dated':'old',at,title:'Fin del periodo previsto: '+full(at)+'. No es la fecha de emisión.'};
  if(at>now+120000)return {text:(labels[kind]||labels.data)+' con fecha futura · revisar',level:'unknown',at,title:full(at)+' · hora local de Euskadi.'};
  return {text:kind==='query'?'Consultado hace '+elapsed(Math.max(0,now-at)):(labels[kind]||labels.data)+' de hace '+elapsed(Math.max(0,now-at)),level:'dated',at,title:full(at)+' · hora local de Euskadi.'+(kind==='query'?' La consulta no indica la fecha de la medición.':'')};
 }
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function html(value,kind='data',now=Date.now()){const d=describe(value,kind,now),at=typeof value==='number'?String(value):value||'';return '<span class="data-age data-age--'+d.level+'" data-age-kind="'+esc(kind)+'" data-age-at="'+esc(at)+'" title="'+esc(d.title)+'">'+esc(d.text)+'</span>';}
 return {parse,elapsed,describe,html};
});
