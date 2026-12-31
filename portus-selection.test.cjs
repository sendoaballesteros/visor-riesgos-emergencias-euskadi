const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const D=require('./public/portus-data.js'),I=require('./public/initial-state.js'),catalog=require('./public/data/portus-catalog.json');
const bilbao={id:'bilbao',name:'Bilbao',lat:43.263,lon:-2.935},donostia={id:'donostia',name:'Donostia',lat:43.318,lon:-1.982};

test('Portus chooses geographic proximity from catalogue coordinates and preserves valid manual choices',()=>{
 assert.equal(D.selectZone(catalog.forecasts,bilbao,null,'11120').id,'21117');
 assert.equal(D.selectZone(catalog.forecasts,donostia,null,'11120').id,'21104');
 assert.equal(D.selectZone(catalog.stations,donostia,null,'2136').id,'3115');
 assert.equal(D.selectZone(catalog.forecasts,donostia,'11120','21117').id,'11120');
 const zones=[{id:'far',name:'Bilbao',lat:44,lon:-3,model:bilbao},{id:'missing',lat:null,lon:-2.935},{id:'near',lat:43.264,lon:-2.935,model:{lat:50,lon:0}}];
 assert.equal(D.selectZone(zones,bilbao,'removed','far').id,'near');
 for(const point of [null,{lat:null,lon:0},{lat:100,lon:0}])assert.equal(D.selectZone(zones,point,null,'far').id,'far');
 assert.equal(D.selectZone([],bilbao,null,'far'),null);
});

function fixture(saved={}){
 let reference=saved.preferredPlaceId==='donostia'?donostia:bilbao;
 const events={},documentEvents={},P={prefs:I.startup(saved),currentBoard:'coast',persist(){},requestRender(){}},sources={portus:{data:{catalog,metadata:{}}}},window={LocationPreferences:{preferred:()=>reference},addEventListener:(name,fn)=>{events[name]=fn;}};
 vm.runInNewContext(fs.readFileSync('public/portus-panel.js','utf8'),{window,Platform:P,BoardViews:{afterRender(){},sourceNote:()=>''},PortusData:D,sources,sourceLabels:{},sourceLinks:{},esc:s=>String(s??''),dateTime:s=>s||'Sin fecha',fmt:(n,d)=>Number(n).toFixed(d),document:{addEventListener:(name,fn)=>{documentEvents[name]=fn;}}});
 return {P,sources,html:()=>window.PortusPanel.section(),selected(){return this.html().match(/<select id="portus-zone">([\s\S]*?)<\/select>/)[1].match(/<option value="([^"]+)" selected>/)?.[1];},change(id,value){documentEvents.change({target:{id,value}});},useReference(point){reference=point;P.prefs.preferredPlaceId=point.id;events['preferred-location-changed']({detail:{id:point.id}});}};
}

test('Opening Portus uses the saved reference instead of yesterday’s manual zone, with all selector options retained',()=>{
 const f=fixture({preferredPlaceId:'donostia',portusZone:'11120',portusStation:'2136',favoriteCameras:['keep']});
 assert.equal(f.selected(),'21104');assert.match(f.html(),/Localidad de referencia: Donostia/);
 assert.equal((f.html().match(/<select id="portus-zone">([\s\S]*?)<\/select>/)[1].match(/<option /g)||[]).length,36);
 assert.deepEqual(f.P.prefs.favoriteCameras,['keep']);
 f.change('portus-mode','measurement');assert.equal(f.selected(),'3115');
});

test('Manual Portus selections survive source refreshes and mode changes, then follow a changed reference in both modes',()=>{
 const f=fixture({preferredPlaceId:'donostia'});
 f.change('portus-zone','11120');assert.equal(f.selected(),'11120');
 f.sources.portus=structuredClone(f.sources.portus);assert.equal(f.selected(),'11120');
 f.change('portus-mode','measurement');assert.equal(f.selected(),'3115');
 f.change('portus-zone','2136');assert.equal(f.selected(),'2136');
 f.change('portus-mode','prediction');assert.equal(f.selected(),'11120');
 f.useReference(bilbao);assert.equal(f.selected(),'21117');
 f.change('portus-mode','measurement');assert.equal(f.selected(),'4132');
 f.useReference(donostia);assert.equal(f.selected(),'3115');
});
