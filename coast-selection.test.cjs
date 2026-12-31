const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const I=require('./public/initial-state.js'),L=require('./public/location-data.js'),C=require('./coastal.cjs');
const bilbao={id:'bilbao',name:'Bilbao',lat:43.263,lon:-2.935},donostia={id:'donostia',name:'Donostia',lat:43.318,lon:-1.982};
function fixture(saved={}){
 let reference=saved.preferredPlaceId==='donostia'?donostia:bilbao;
 const events={},documentEvents={},P={prefs:I.startup(saved),currentBoard:'coast',persist(){},requestRender(){}},B={intro:()=>'',sourceNote:()=>'',card:(t,body)=>body,plot:()=>''};
 const sources={coastal:{data:{items:structuredClone(C.zones)}},sea:{data:{items:[{id:'B090',name:'Puerto de Bilbao',lat:43.3774903,lon:-3.08474,measurements:[{key:'mean_speed',value:0}]},{id:'B096',name:'Puerto de Pasaia',lat:43.3370283,lon:-1.92752,measurements:[{key:'mean_speed',value:0}]}]}}};
 const window={LocationPreferences:{preferred:()=>reference},addEventListener:(name,fn)=>{events[name]=fn;}};
 vm.runInNewContext(fs.readFileSync('public/coast-panel.js','utf8'),{window,Platform:P,BoardViews:B,LocationData:L,sources,sourceLabels:{},sourceLinks:{},esc:s=>String(s??''),dateTime:s=>s||'Sin fecha',fmt:(n,d)=>Number(n).toFixed(d),document:{addEventListener:(name,fn)=>{documentEvents[name]=fn;}}});
 return {P,sources,html:()=>B.coast(),selected(){return this.html().match(/<select id="coast-zone"[^>]*>([\s\S]*?)<\/select>/)[1].match(/<option value="([^"]+)" selected>/)?.[1];},change(id,value){documentEvents.change({target:{id,value}});},useReference(point){reference=point;P.prefs.preferredPlaceId=point.id;events['preferred-location-changed']({detail:{id:point.id}});}};
}
test('Other coastal predictions and platforms initially follow the reference across both data groups',()=>{
 const f=fixture({preferredPlaceId:'donostia',coastZone:'model:bilbao'});assert.equal(f.selected(),'observed:B096');assert.match(f.html(),/Localidad de referencia: Donostia/);
 const options=f.html().match(/<select id="coast-zone"[^>]*>([\s\S]*?)<\/select>/)[1];assert.equal((options.match(/<option /g)||[]).length,13);assert.match(options,/Predicción por zonas/);assert.match(options,/Mediciones de plataformas/);
 f.sources.sea.data.items=[];assert.equal(f.selected(),'model:pasaia');
 f.sources.coastal.data.items=[];assert.equal(f.selected(),undefined);assert.match(f.html(),/Sin zonas con datos/);
});
test('A manual coastal zone survives source refresh and changing the forecast interval, then follows a new reference',()=>{
 const f=fixture({preferredPlaceId:'donostia'});f.change('coast-zone','model:lekeitio');assert.equal(f.selected(),'model:lekeitio');
 f.sources.coastal=structuredClone(f.sources.coastal);f.change('coast-window','48');assert.equal(f.selected(),'model:lekeitio');assert.equal(f.P.prefs.coastWindow,48);
 f.useReference(bilbao);assert.equal(f.selected(),'observed:B090');f.sources.sea.data.items=[];assert.equal(f.selected(),'model:bilbao');
 f.change('coast-zone','model:lekeitio');f.sources.coastal.data.items=f.sources.coastal.data.items.filter(s=>s.id!=='lekeitio');assert.equal(f.selected(),'model:bilbao');
});
