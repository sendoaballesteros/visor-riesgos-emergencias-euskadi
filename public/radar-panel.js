'use strict';
window.RadarPanel=(()=>{
 const panel=$('#radar-controls'),bar=panel.querySelector('.radar-top'),sidebar=$('.sidebar');
 const handle=document.createElement('button');handle.type='button';handle.id='radar-drag';handle.className='radar-drag';handle.textContent='⠿ Mover';handle.title='Arrastra el panel por toda la ventana. Con teclado: flechas para mover, Mayús para pasos mayores y Inicio para recolocar.';handle.setAttribute('aria-label','Mover panel del radar. Usa las flechas o arrastra');bar.prepend(handle);
 const actions=document.createElement('div');actions.className='radar-panel-actions';actions.innerHTML='<button id="radar-dock" type="button" class="text-action">Al lateral</button><button id="radar-reset" type="button" class="text-action">Recolocar</button>';bar.after(actions);
 let state={mode:'floating',...(Platform.prefs.radarPanel||{})},drag=null;
 const save=()=>{Platform.prefs.radarPanel={...state};Platform.persist();};
 function position(left,top){const r=panel.getBoundingClientRect();state.left=Math.max(0,Math.min(left,Math.max(0,innerWidth-r.width)));state.top=Math.max(0,Math.min(top,Math.max(0,innerHeight-r.height)));panel.style.left=state.left+'px';panel.style.top=state.top+'px';}
 function floating(){if(panel.parentElement!==document.body)document.body.append(panel);state.mode='floating';panel.classList.remove('radar-docked');panel.classList.add('radar-floating');panel.style.width=Math.max(260,Math.min(state.width||535,innerWidth-16))+'px';$('#radar-dock').textContent='Al lateral';}
 function reset(){floating();const r=$('.map-stage').getBoundingClientRect();position(r.left+45,Math.max(r.top+20,r.bottom-panel.offsetHeight-65));save();}
 function dock(){state.mode='docked';panel.classList.remove('radar-floating');panel.classList.add('radar-docked');panel.style.removeProperty('width');panel.style.removeProperty('left');panel.style.removeProperty('top');sidebar.prepend(panel);sidebar.scrollTop=0;$('#radar-dock').textContent='Flotante';save();}
 function sync(){panel.hidden=!radarOn||Platform.currentBoard!=='map';if(panel.hidden)return;if(state.mode==='docked'){if(panel.parentElement!==sidebar)dock();}else{if(panel.parentElement!==document.body)floating();if(Number.isFinite(state.left)&&Number.isFinite(state.top))position(state.left,state.top);else reset();}}
 handle.addEventListener('pointerdown',e=>{if(e.button!==0)return;const r=panel.getBoundingClientRect();state.width=r.width;floating();position(r.left,r.top);drag={id:e.pointerId,x:e.clientX-state.left,y:e.clientY-state.top};handle.setPointerCapture(e.pointerId);handle.classList.add('dragging');e.preventDefault();});
 handle.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)position(e.clientX-drag.x,e.clientY-drag.y);});
 function finish(e){if(drag?.id!==e.pointerId)return;drag=null;handle.classList.remove('dragging');state.width=panel.getBoundingClientRect().width;save();}
 handle.addEventListener('pointerup',finish);handle.addEventListener('pointercancel',finish);
 handle.addEventListener('keydown',e=>{if(e.key==='Home'){e.preventDefault();reset();return;}const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!delta)return;e.preventDefault();const r=panel.getBoundingClientRect();state.width=r.width;floating();position(r.left+delta[0]*(e.shiftKey?40:12),r.top+delta[1]*(e.shiftKey?40:12));save();});
 $('#radar-dock').addEventListener('click',()=>state.mode==='docked'?reset():dock());$('#radar-reset').addEventListener('click',reset);
 window.addEventListener('resize',()=>{if(!panel.hidden&&state.mode==='floating'){panel.style.width=Math.min(state.width||535,innerWidth-16)+'px';position(state.left||0,state.top||0);}});
 const observer=new ResizeObserver(()=>{if(!panel.hidden&&state.mode==='floating'&&!drag){state.width=panel.getBoundingClientRect().width;position(state.left||0,state.top||0);}});observer.observe(panel);
 sync();return {sync};
})();
