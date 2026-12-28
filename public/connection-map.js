(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.ConnectionMap=factory();})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const valid=p=>[p?.lat,p?.lon].every(Number.isFinite)&&Math.abs(p.lat)<=85.051128&&Math.abs(p.lon)<=180;
function create(map,L){let group=null,marker=null,accuracyLayer=null,bounds=null,released=false,following=false,lastPosition=null;
 function paint(position,html,autoPan=false){if(!valid(position))throw Error('Esta posición queda fuera de las latitudes que admite el mapa.');if(!group)group=L.layerGroup().addTo(map);const point=[position.lat,position.lon],maxHeight=Math.max(80,Math.min(260,Math.floor((map.getSize?.()?.y||600)/2)-65));if(Number.isFinite(position.accuracy)&&position.accuracy>0){if(accuracyLayer){accuracyLayer.setLatLng(point);accuracyLayer.setRadius(position.accuracy);}else accuracyLayer=L.circle(point,{radius:position.accuracy,color:'#167fbd',weight:1.5,opacity:.65,fillColor:'#269bd2',fillOpacity:.12,dashArray:'4 4',interactive:false}).addTo(group);}else if(accuracyLayer){group.removeLayer(accuracyLayer);accuracyLayer=null;}if(marker){const popup=marker.getPopup();popup.options.autoPan=autoPan;popup.options.maxHeight=maxHeight;marker.setLatLng(point);marker.setPopupContent(html);}else marker=L.marker(point,{icon:L.divIcon({className:'connection-position-pin',html:'<span aria-hidden="true"></span>',iconSize:[26,26],iconAnchor:[13,13],popupAnchor:[0,-14]}),title:'Mi ubicación · posición obtenida por el navegador',alt:'Mi ubicación',zIndexOffset:1000,keyboard:true}).bindPopup(html,{maxWidth:330,maxHeight,autoPan}).addTo(group);lastPosition=position;}
 function center(position,zoom=map.getZoom()){const limit=map.options.maxBounds;if(limit&&!L.latLngBounds(limit).contains([position.lat,position.lon])){if(!released)bounds=limit;map.setMaxBounds(null);released=true;}map.setView([position.lat,position.lon],Math.min(map.options.maxZoom||18,zoom),{animate:false});}
 function show(position,html){paint(position,html,true);center(position,Math.max(map.getZoom(),14));marker.openPopup();}
 function update(position,html){if(group){if(following&&position!==lastPosition&&valid(position))center(position);paint(position,html);}}
 function setFollowing(on){following=!!on&&!!group&&valid(lastPosition);if(following)center(lastPosition);return following;}
 function clear(){if(group)map.removeLayer(group);group=null;marker=null;accuracyLayer=null;lastPosition=null;following=false;if(released)map.setMaxBounds(bounds);bounds=null;released=false;}
 return {show,update,clear,setFollowing,get following(){return following;},get active(){return !!group;}};
}
return {valid,create};
});
