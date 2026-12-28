(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.MunicipalOptions=factory();})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const collator=new Intl.Collator('es',{sensitivity:'base',numeric:true}),names=['Bizkaia','Gipuzkoa','Araba/Álava','Provincia no indicada'];
function province(value){const s=String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();return /bizkaia|vizcaya/.test(s)?0:/gipuzkoa|guipuzcoa/.test(s)?1:/araba|alava/.test(s)?2:3;}
function groups(items){const unique=[...new Map((items||[]).filter(p=>p&&p.id!=null&&typeof p.name==='string').map(p=>[String(p.id),p])).values()];return names.map((name,index)=>({name,items:unique.filter(p=>province(p.province)===index).sort((a,b)=>collator.compare(a.name,b.name)||collator.compare(String(a.id),String(b.id)))})).filter(g=>g.items.length);}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function html(items,selected){return groups(items).map(g=>`<optgroup label="${g.name}">${g.items.map(p=>`<option value="${esc(p.id)}" ${String(p.id)===String(selected)?'selected':''}>${esc(p.label||p.name)}</option>`).join('')}</optgroup>`).join('');}
return {province,groups,html};
});
