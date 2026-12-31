'use strict';
(()=>{
 function update(){if(document.hidden)return;for(const node of document.querySelectorAll('[data-age-kind]')){const raw=node.dataset.ageAt,value=/^-?\d+(?:\.\d+)?$/.test(raw)?Number(raw):raw,d=DataAge.describe(value,node.dataset.ageKind);node.textContent=d.text;node.title=d.title;node.className='data-age data-age--'+d.level;}}
 setInterval(update,60000);document.addEventListener('visibilitychange',update);
})();
