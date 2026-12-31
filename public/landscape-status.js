'use strict';
window.LandscapeStatus=(()=>{
 function html(info){const s=LandscapeImage.status(info),time=t=>t?'<time datetime="'+esc(t)+'">'+esc(dateTime(t))+' · hora local</time>':'No disponible',line=(name,t)=>'<div><dt>'+name+'</dt><dd>'+time(t)+'</dd></div>';return '<div class="webcam-status webcam-status--'+s.level+'" role="status"><strong>'+(s.level==='recent'?'◷ ':'⚠ ')+esc(s.title)+'</strong><span>'+esc(s.message)+'</span><dl>'+line('Captura',s.captureAt)+line('Modificación del archivo',s.modifiedAt)+line(info.metadataError?'Última comprobación válida':'Comprobación de la fecha',s.checkedAt)+'</dl></div>';}
 return {html};
})();
