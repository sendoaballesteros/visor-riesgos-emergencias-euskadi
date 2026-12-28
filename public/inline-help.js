'use strict';
window.InlineHelp={create({definitions,attribute,id,buttonClass='pollutant-help-button',credit=''}){
 const tip=document.createElement('div');tip.id=id;tip.className='pollutant-help-popover';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.append(tip);
 let active=null,pinned=false,leaveTimer=null;const selector='['+attribute+']';
 function close(){clearTimeout(leaveTimer);if(active){active.setAttribute('aria-expanded','false');active.removeAttribute('aria-describedby');}active=null;pinned=false;tip.hidden=true;}
 function position(){if(!active?.isConnected){close();return;}const r=active.getBoundingClientRect(),box=tip.getBoundingClientRect(),width=document.documentElement.clientWidth,height=innerHeight;tip.style.left=Math.max(12,Math.min(width-box.width-12,r.left))+'px';tip.style.top=(r.bottom+8+box.height<=height-12?r.bottom+8:Math.max(12,r.top-box.height-8))+'px';}
 function open(button,pin=false){const d=definitions[button.getAttribute(attribute)];if(!d)return;clearTimeout(leaveTimer);if(active&&active!==button){active.setAttribute('aria-expanded','false');active.removeAttribute('aria-describedby');}const host=button.closest('dialog[open]')||document.body;if(tip.parentElement!==host)host.append(tip);active=button;pinned=pin;tip.innerHTML='<strong>'+esc(d.name)+'</strong><p>'+esc(d.text)+'</p><small>'+esc(d.credit||credit)+'</small>';tip.hidden=false;button.setAttribute('aria-expanded','true');button.setAttribute('aria-describedby',tip.id);position();}
 const delayedClose=()=>{clearTimeout(leaveTimer);if(!pinned)leaveTimer=setTimeout(close,180);};
 document.addEventListener('pointerover',e=>{const b=e.target.closest?.(selector);if(b&&e.pointerType!=='touch'&&active!==b&&!pinned)open(b);});
 document.addEventListener('pointerout',e=>{const b=e.target.closest?.(selector);if(b===active&&!b?.contains(e.relatedTarget)&&!tip.contains(e.relatedTarget))delayedClose();});
 tip.addEventListener('pointerenter',()=>clearTimeout(leaveTimer));tip.addEventListener('pointerleave',delayedClose);
 document.addEventListener('focusin',e=>{const b=e.target.closest?.(selector);if(b&&active!==b)open(b);});document.addEventListener('focusout',e=>{if(e.target===active&&!tip.contains(e.relatedTarget))close();});
 document.addEventListener('click',e=>{const b=e.target.closest?.(selector);if(b){if(active===b&&pinned)close();else open(b,true);}else if(!tip.contains(e.target))close();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){close();e.stopPropagation();}});window.addEventListener('resize',()=>{if(active)position();});document.addEventListener('scroll',e=>{if(active&&e.target!==tip)close();},true);
 new MutationObserver(()=>{if(active&&!active.isConnected)close();}).observe(document.body,{childList:true,subtree:true});
 return {close,label(key,text){return `<button type="button" class="${buttonClass}" ${attribute}="${esc(key)}" aria-label="${esc(text)}: ver explicación" aria-expanded="false" aria-controls="${id}">${esc(text)} <span aria-hidden="true">ⓘ</span></button>`;}};
}};
