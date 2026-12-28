'use strict';
window.HeaderLayout=(()=>{
 const P=Platform,header=document.querySelector('#app-header'),context=header.querySelector('.contextbar'),button=document.createElement('button');context.id='header-context-information';button.id='header-compact-toggle';button.type='button';button.className='header-button header-compact-toggle';button.setAttribute('aria-controls',context.id);header.querySelector('.header-actions').append(button);
 function apply(){const compact=P.prefs.headerCompact===true;document.documentElement.classList.toggle('header-compact',compact);button.setAttribute('aria-expanded',String(!compact));button.setAttribute('aria-label',compact?'Ampliar panel superior':'Reducir panel superior');button.title=compact?'Ampliar panel superior':'Reducir panel superior: conserva reloj, meteorología resumida y avisos Euskalmet';button.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="'+(compact?'m5 7 5 5 5-5':'m5 12 5-5 5 5')+'"/></svg><span>'+(compact?'Ampliar':'Reducir')+'</span>';}
 button.addEventListener('click',()=>{P.prefs.headerCompact=P.prefs.headerCompact!==true;P.persist();apply();});apply();return {apply};
})();
