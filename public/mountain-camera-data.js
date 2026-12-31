(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./landscape-image.js'));else root.MountainCameraData=factory(root.LandscapeImage);})(typeof window!=='undefined'?window:globalThis,function(I){
'use strict';
const radiusKm=30;
function point(p){return p&&typeof p.lat==='number'&&typeof p.lon==='number'&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&Math.abs(p.lat)<=90&&Math.abs(p.lon)<=180;}
function distance(a,b){if(!point(a)||!point(b))return null;const r=Math.PI/180,dlat=(b.lat-a.lat)*r,dlon=(b.lon-a.lon)*r,h=Math.sin(dlat/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dlon/2)**2;return 6371*2*Math.atan2(Math.sqrt(h),Math.sqrt(Math.max(0,1-h)));}
function select(catalog,mountain,{mode='local',radius=radiusKm,limit=3}={}){if(!mountain?.id)return {items:[],fallback:[],mode:'none',radiusKm:radius};const seen=new Set(),usable=(catalog||[]).filter(c=>{if(!c?.id||seen.has(c.id)||!I.canPreview(c,mode))return false;seen.add(c.id);return true;}).map(c=>({...c,distanceKm:distance(mountain,c.location)})),sort=(a,b)=>(a.distanceKm??Infinity)-(b.distanceKm??Infinity)||a.id.localeCompare(b.id),zone=usable.filter(c=>c.mountainIds?.includes(mountain.id)).sort(sort),near=usable.filter(c=>!c.mountainIds?.includes(mountain.id)&&c.distanceKm!=null&&c.distanceKm<=radius).sort(sort).slice(0,limit);return {items:zone.length?zone:near,fallback:zone.length?near:[],mode:zone.length?'zone':near.length?'nearby':'none',radiusKm:radius};}
return {radiusKm,point,distance,select};
});
