'use strict';
window.TrafficJSONP=(()=>{
 let sequence=0;const pending=new Map();
 function request(type){if(pending.has(type))return pending.get(type);const task=new Promise((resolve,reject)=>{
  const callback='eoBizkaiaTraffic_'+Date.now()+'_'+sequence++,script=document.createElement('script');let timer;
  const clean=()=>{clearTimeout(timer);delete window[callback];script.remove();pending.delete(type);};
  window[callback]=data=>{clean();resolve(data);};script.charset='ISO-8859-1';script.src=ActiveTraffic.BIZ_URL.replace('solicitud=2','solicitud='+type)+'&callback='+callback;
  script.onerror=()=>{clean();reject(Error('No se pudo consultar Bizkaimove'));};timer=setTimeout(()=>{clean();reject(Error('Tiempo agotado al consultar Bizkaimove'));},15000);document.head.append(script);
 });pending.set(type,task);return task;}
 return {bizkaia:()=>request(2),ports:()=>request(3)};
})();
