'use strict';
// Recalculate against the map, including when the upper panel changes its height.
(()=>{
 const defaults=new WeakMap();let opened=null,queued=false;
 function fit(){queued=false;if(!opened?.getElement())return;const size=map.getSize(),base=defaults.get(opened),width=Math.max(32,size.x-88);Object.assign(opened.options,{maxWidth:Math.min(base.maxWidth,width),minWidth:Math.min(base.minWidth,width),maxHeight:Math.max(32,size.y-96),autoPan:true,keepInView:true,autoPanPaddingTopLeft:L.point(14,14),autoPanPaddingBottomRight:L.point(14,14)});opened.update();}
 function schedule(){if(!queued){queued=true;requestAnimationFrame(fit);}}
 map.on('popupopen',e=>{opened=e.popup;if(!defaults.has(opened))defaults.set(opened,{maxWidth:opened.options.maxWidth||380,minWidth:opened.options.minWidth||50});fit();opened.getElement()?.addEventListener('load',schedule,true);});
 map.on('popupclose',e=>{e.popup.getElement()?.removeEventListener('load',schedule,true);if(opened===e.popup)opened=null;});
 map.on('resize moveend',schedule);new ResizeObserver(schedule).observe(map.getContainer());
})();
