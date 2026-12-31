const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const D=require('./public/coast-sync-data.js'),L=require('./public/location-data.js'),I=require('./public/initial-state.js'),C=require('./coastal.cjs'),PortusData=require('./public/portus-data.js'),catalog=require('./public/data/portus-catalog.json');
const bilbao={id:'bilbao',name:'Bilbao',lat:43.263,lon:-2.935},donostia={id:'donostia',name:'Donostia',lat:43.318,lon:-1.982};
test('Linked coastal selections preserve their origin, use catalogue coordinates and resolve equal distances deterministically',()=>{
 const point={id:'chosen',name:'Origin',lat:43,lon:-2,kind:'prediction'},lists={prediction:[{...point},{id:'a',lat:43,lon:-2}],measurement:[{id:'far',lat:45,lon:-3},{id:'near',lat:43.01,lon:-2}],coast:[{id:'bad',lat:null,lon:-2},{id:'model:a',lat:43.02,lon:-2,model:{lat:50,lon:0}}]},r=D.plan(lists,point);
 assert.equal(r.prediction.id,'chosen');assert.equal(r.measurement.id,'near');assert.equal(r.coast.id,'model:a');assert.equal(D.nearest(lists.prediction.reverse(),point).id,'a');assert.equal(D.plan({prediction:[],measurement:[],coast:[]},point).coast,null);assert.equal(D.plan(lists,{lat:null,lon:0}).point,null);
});
function fixture(saved={}){
 let reference=bilbao;const events={},documentEvents={},P={prefs:I.startup({coastSync:false,coastSyncConfigured:true,...saved}),currentBoard:'coast',persist(){},requestRender(){}},B={afterRender(){},intro:()=>'',sourceNote:()=>'',card:(t,body)=>body,plot:()=>''},sources={portus:{data:{catalog:structuredClone(catalog),metadata:{}}},coastal:{data:{items:structuredClone(C.zones)}},sea:{data:{items:[{id:'B090',name:'Puerto de Bilbao',lat:43.3774903,lon:-3.08474,measurements:[{key:'mean_speed',value:0}]},{id:'B096',name:'Puerto de Pasaia',lat:43.3370283,lon:-1.92752,measurements:[{key:'mean_speed',value:0}]}]}}},window={LocationPreferences:{preferred:()=>reference},addEventListener:(name,fn)=>{(events[name]||=[]).push(fn);}},document={addEventListener:(name,fn)=>{(documentEvents[name]||=[]).push(fn);}};
 const context={window,document,Platform:P,BoardViews:B,LocationData:L,PortusData,CoastSyncData:D,sources,sourceLabels:{},sourceLinks:{},esc:s=>String(s??''),dateTime:s=>s||'Sin fecha',fmt:(n,d)=>Number(n).toFixed(d)};
 for(const p of ['coast-panel','portus-panel','reference-actions','coast-sync'])vm.runInNewContext(fs.readFileSync('public/'+p+'.js','utf8'),context);
 return {P,B,window,sources,render:()=>B.coast(),change(id,value,checked){for(const fn of documentEvents.change||[])fn({target:{id,value,checked}});},useReference(point){reference=point;P.prefs.preferredPlaceId=point.id;for(const fn of events['preferred-location-changed']||[])fn({detail:{id:point.id}});}};
}
test('Independent coastal selections can be linked from the currently selected Portus location, with changes working in both directions',()=>{
 const f=fixture();f.change('coast-zone','model:lekeitio');f.change('portus-zone','21117');assert.equal(f.P.prefs.coastZone,'model:lekeitio');
 f.change('coast-sync',null,true);assert.equal(f.P.prefs.portusZone,'21117');assert.equal(f.P.prefs.coastZone,'observed:B090');
 f.change('coast-zone','model:hondarribia');assert.equal(f.P.prefs.coastZone,'model:hondarribia');assert.match(catalog.forecasts.find(z=>z.id===f.P.prefs.portusZone).name,/Hondarribia/);
 f.change('portus-zone','21117');assert.equal(f.P.prefs.portusZone,'21117');assert.equal(f.P.prefs.coastZone,'observed:B090');assert.match(f.render(),/Sincronizar zonas de Costa/);assert.match(f.render(),/km entre ubicaciones/);
});
test('Turning the link off preserves both visible selections and restores independent controls',()=>{
 const f=fixture();f.change('coast-sync',null,true);f.change('coast-zone','model:hondarribia');const before={portus:f.P.prefs.portusZone,coast:f.P.prefs.coastZone};f.change('coast-sync',null,false);assert.equal(f.P.prefs.portusZone,before.portus);assert.equal(f.P.prefs.coastZone,before.coast);
 f.change('coast-zone','model:lekeitio');assert.equal(f.P.prefs.portusZone,before.portus);f.change('portus-zone','21117');assert.equal(f.P.prefs.coastZone,'model:lekeitio');
});
test('Refresh, Portus mode changes, return-to-reference and missing catalogues keep the link coherent without feedback loops',()=>{
 const f=fixture();f.change('coast-sync',null,true);f.change('coast-zone','model:hondarribia');const before=f.P.prefs.portusZone;f.sources.portus=structuredClone(f.sources.portus);for(let n=0;n<3;n++)f.render();assert.equal(f.P.prefs.portusZone,before);assert.equal(f.P.prefs.coastZone,'model:hondarribia');
 f.change('portus-mode','measurement');assert.equal(f.P.prefs.coastZone,'model:hondarribia');f.window.ReferenceActions.restore('coast');assert.equal(f.P.prefs.portusZone,'21117');assert.equal(f.P.prefs.coastZone,'observed:B090');
 f.useReference(donostia);assert.equal(f.P.prefs.portusZone,'21104');assert.equal(f.P.prefs.coastZone,'observed:B096');f.sources.portus.data.catalog.stations=[];assert.match(f.render(),/Sin ubicaciones disponibles en Portus/);f.sources.portus.data.catalog.stations=structuredClone(catalog.stations);assert.doesNotMatch(f.render(),/Sin ubicaciones disponibles en Portus/);
});
test('The link preference persists, validates its type and is reset only with settings',()=>{
 assert.equal(I.defaults().coastSync,true);assert.equal(I.startup({}).coastSync,true);assert.equal(I.startup({coastSync:false}).coastSync,true);assert.equal(I.startup({coastSync:'true'}).coastSync,true);
 const f=fixture({coastSyncConfigured:false,coastSync:false});assert.equal(f.P.prefs.coastSync,true);assert.match(f.render(),/id="coast-sync" checked/);f.change('coast-sync',null,false);assert.equal(f.P.prefs.coastSyncConfigured,true);assert.equal(I.startup(JSON.parse(JSON.stringify(f.P.prefs))).coastSync,false);
 const saved={coastSync:false,coastSyncConfigured:true};assert.equal(I.selectiveReset(saved,{map:true}).coastSync,false);assert.equal(I.selectiveReset(saved,{settings:true}).coastSync,true);assert.equal(I.selectiveReset(saved,{settings:true}).coastSyncConfigured,false);
});
