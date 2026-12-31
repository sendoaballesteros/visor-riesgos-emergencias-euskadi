'use strict';
window.CoastSync=(()=>{
 const P=Platform,B=BoardViews,D=CoastSyncData,coast=B.coast;let anchor=null,lastPlan=null;
 const lists=()=>D.catalogs(sources),reference=()=>window.LocationPreferences?.preferred(),kind=()=>P.prefs.portusMode==='measurement'?'measurement':'prediction';
 function reconcile(){if(!P.prefs.coastSync){lastPlan=null;return;}if(!anchor)anchor=reference();const plan=D.plan(lists(),anchor);lastPlan=plan;for(const [field,type]of [['portusZone','prediction'],['portusStation','measurement'],['coastZone','coast']])if(plan[type])P.prefs[field]=plan[type].id;}
 function save(){P.persist();if(P.currentBoard==='coast')P.requestRender();}
 function enable(checked){P.prefs.coastSync=checked===true;P.prefs.coastSyncConfigured=true;if(P.prefs.coastSync){const current=window.PortusPanel?.selection(),selected=current?.zone,options=lists(),other=options.coast.find(s=>s.id===P.prefs.coastZone);anchor=D.valid(selected)?{...selected,kind:kind()}:D.valid(other)?{...other,kind:'coast'}:reference();reconcile();}else {anchor=null;lastPlan=null;}save();}
 function useReference(){if(!P.prefs.coastSync)return;anchor=reference();reconcile();}
 function controls(){const linked=P.prefs.coastSync===true,active=lastPlan?.[kind()],other=lastPlan?.coast,km=D.distance(active,other),missing=[!active?'Portus':null,!other?'Otras predicciones y plataformas costeras':null].filter(Boolean);let status='';if(linked){if(!lastPlan?.point)status='No hay coordenadas válidas para sincronizar las zonas.';else if(missing.length)status='Sin ubicaciones disponibles en '+missing.join(' y ')+'. Se completará la sincronización cuando se reciban datos.';else status='Portus: '+active.name+' · Otra zona: '+other.name+' · '+fmt(km,1)+' km entre ubicaciones.';}
  return '<section class="coast-sync-panel" aria-label="Sincronización de zonas costeras"><label class="coast-sync-option"><input type="checkbox" id="coast-sync" '+(linked?'checked':'')+' aria-describedby="coast-sync-help"><strong>Sincronizar zonas de Costa</strong></label><p id="coast-sync-help">Al activar se toma la zona de Portus actual. Cambiar una zona selecciona la ubicación disponible más cercana en el otro bloque, en línea recta. Desactiva la opción para elegirlas por separado.</p>'+(status?'<p class="coast-sync-status" role="status">'+esc(status)+'</p>':'')+(linked?'<small>Las ubicaciones pueden diferir. Cada fuente conserva su tipo de dato, parámetros y fechas.</small>':'')+'</section>';
 }
 B.coast=()=>{reconcile();return coast();};
 document.addEventListener('change',e=>{const t=e.target;if(t.id==='coast-sync'){enable(t.checked);return;}if(!P.prefs.coastSync||!['portus-zone','portus-mode','coast-zone'].includes(t.id))return;if(t.id!=='portus-mode'){const type=t.id==='coast-zone'?'coast':kind(),selected=lists()[type].find(s=>s.id===t.value);if(D.valid(selected))anchor={...selected,kind:type};}reconcile();save();});
 window.addEventListener('preferred-location-changed',()=>{anchor=reference();if(P.prefs.coastSync){reconcile();save();}});
 return {controls,useReference};
})();
