'use strict';
(()=>{
 const host=document.createElement('div');host.id='version-notice';host.className='version-notice';host.hidden=true;host.setAttribute('role','status');document.querySelector('#app-header').append(host);
 let shownVersion=null;
 const checker=VersionCheck.create({current:AppRelease.version,read:async()=>{await AppRuntime.ready;const response=await fetch(AppRuntime.url('version.json'),{cache:'no-store',signal:AbortSignal.timeout(8000)});if(!response.ok)throw Error('Versión no disponible');return response.json();},onChange:state=>{host.hidden=!state.visible;if(!state.visible||shownVersion===state.available)return;shownVersion=state.available;host.innerHTML='<span>Disponible la versión <strong>'+state.available+'</strong>. Estás usando '+state.current+'.</span><button type="button" data-version-reload>Recargar conservando preferencias</button><button type="button" class="version-dismiss" data-version-dismiss aria-label="Cerrar aviso de nueva versión">×</button>';},onReload:version=>{Platform.persist();const target=new URL(location.href);target.searchParams.set('v',version);location.replace(target.href);}});
 host.addEventListener('click',e=>{if(e.target.closest('[data-version-dismiss]'))checker.dismiss();if(e.target.closest('[data-version-reload]'))checker.reload();});
 let lastCheck=0;function check(){if(document.hidden||Date.now()-lastCheck<30000)return;lastCheck=Date.now();checker.check();}
 setInterval(check,300000);document.addEventListener('visibilitychange',check);window.addEventListener('focus',check);check();
})();
