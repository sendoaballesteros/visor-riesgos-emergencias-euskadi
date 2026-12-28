(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.ConnectionRefresh=factory();})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const interval=300000;
function create({geolocation,secure,parse,onChange=()=>{},now=Date.now,setTimer=setTimeout,clearTimer=clearTimeout}){
 let state={position:null,busy:false,error:'',automatic:false,lastAttempt:null,nextAt:null},timer=null,version=0;const waiters=[];
 function notify(){onChange({...state});if(!state.busy)for(const waiter of waiters.splice(0)){if(state.position&&!state.error)waiter.resolve(state.position);else waiter.reject(new Error(state.error||'La consulta de ubicación se ha cancelado.'));}}
 function stop(){if(timer!==null)clearTimer(timer);timer=null;state.nextAt=null;}
 function schedule(){stop();if(state.automatic){state.nextAt=now()+interval;timer=setTimer(()=>{timer=null;state.nextAt=null;request(true);},interval);}}
 function request(automatic=false){
  if(state.busy||automatic&&!state.automatic)return false;
  stop();
  if(!secure||!geolocation?.getCurrentPosition){state.automatic=false;state.error='La geolocalización requiere HTTPS y un navegador compatible.';notify();return false;}
  state.busy=true;state.error='';state.lastAttempt=now();const token=++version;notify();
  const failure=e=>{if(token!==version)return;state.busy=false;if(e?.code===1)state.automatic=false;state.error=e?.code===1?'No se ha autorizado la ubicación. La renovación automática está detenida.':e?.code===3?'La consulta de ubicación ha agotado el tiempo de espera.':'El dispositivo no ha podido proporcionar una ubicación.';schedule();notify();};
  try{geolocation.getCurrentPosition(raw=>{if(token!==version)return;state.busy=false;try{const position=parse(raw);state.position=position;state.error='';state.automatic=true;}catch(e){state.error=e.message||'La posición recibida no es válida.';}schedule();notify();},failure,{enableHighAccuracy:false,timeout:12000,maximumAge:0});}catch{failure({code:2});}
  return true;
 }
 function forget(){version++;stop();state={position:null,busy:false,error:'',automatic:false,lastAttempt:null,nextAt:null};notify();}
 function resume(){if(state.automatic&&!state.busy&&state.nextAt!==null&&now()>=state.nextAt)request(true);}
 function locate(){return new Promise((resolve,reject)=>{waiters.push({resolve,reject});request();});}
 return {request,forget,resume,locate,get state(){return {...state};}};
}
return {interval,create};
});
