const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const D=require('./public/share-view-data.js'),I=require('./public/initial-state.js'),L=require('./public/location-data.js'),Q=require('./public/vendor/qrcode-generator-2.0.4.js');
const base='https://example.test/visor/',bilbao={id:'bilbao',name:'Bilbao',lat:43.263,lon:-2.935},donostia={id:'donostia',name:'Donostia',lat:43.318,lon:-1.982},catalog=[bilbao,donostia];
const selection={board:'weather',placeId:'donostia',layers:['radar','traffic','flood'],base:'hibrido',scope:50,territory:'gipuzkoa',municipality:'donostia'};
test('A shared link round-trips the chosen view, keeps the Pages prefix and contains only whitelisted selections',()=>{
 const url=D.build(base+'?tracking=private#old',{...selection,latitude:43.312345,longitude:-1.912345,favoriteCameras:['private-camera'],personalDashboard:{secret:'private-profile'}},'1.7.2'),u=new URL(url);
 assert.equal(u.pathname,'/visor/');assert.equal(u.search,'?v=1.7.2');assert.match(u.hash,/^#vista=1&/);assert.doesNotMatch(url,/private|latitude|longitude|43\.312345|tracking/);assert.deepEqual(D.parse(url).state,D.normalize(selection));
 assert.deepEqual(D.parse(D.build('http://127.0.0.1:8123/',{...selection,layers:[]})).state.layers,[]);
});
test('Invalid and future share formats cannot activate arbitrary modules, layers, external resources or malformed filters',()=>{
 assert.equal(D.parse(base+'#map'),null);assert.equal(D.parse(base),null);const good=D.build(base,selection);
 for(const url of [good.replace('vista=1','vista=9'),good.replace('apartado=weather','apartado=__proto__'),good.replace('localidad=donostia','localidad=%3Cimg%3E'),good.replace('capas=traffic%2Cradar%2Cflood','capas=javascript'),good+'&apartado=map',good.replace('ambito=50','ambito=1e2'),good.replace('fondo=hibrido','fondo=https%3A%2F%2Fother.test'),good+'&padding='+('x'.repeat(4100))])assert.ok(D.parse(url).error,url);
 assert.throws(()=>D.build('javascript:alert(1)',selection));assert.throws(()=>D.build(base,{...selection,layers:['unknown']}));
});
test('A shared session keeps the recipient’s saved view and location mode while unrelated favorites remain editable',()=>{
 const prefs=I.startup({preferredPlaceId:'bilbao',preferredPlaceMode:'nearest',favoriteCameras:['one']}),s=D.session(D.parse(D.build(base,selection)));s.capture(prefs);assert.equal(prefs.preferredPlaceMode,'fixed');prefs.preferredPlaceId='donostia';prefs.layers.radar=true;prefs.personalDashboard={placeId:'donostia'};prefs.favoriteCameras.push('two');
 const saved=s.persisted(prefs);assert.equal(saved.preferredPlaceId,'bilbao');assert.equal(saved.preferredPlaceMode,'nearest');assert.equal(saved.layers.radar,false);assert.equal('personalDashboard' in saved,false);assert.deepEqual(saved.favoriteCameras,['one','two']);saved.layers.radar=true;assert.equal(s.persisted(prefs).layers.radar,false);
 s.accept();assert.equal(s.persisted(prefs).preferredPlaceId,'donostia');assert.equal(D.session(null).persisted(prefs),prefs);assert.equal(I.startup({layers:{radar:true}}).layers.radar,false);
});
test('Private dashboard coordinates are represented only by a public municipality',()=>{
 const selected=D.municipal({id:'my-gps',name:'Mi ubicación',lat:43.319,lon:-1.981},catalog);assert.equal(selected.place.id,'donostia');assert.equal(selected.approximate,true);assert.equal(D.municipal({id:'bilbao'},catalog).approximate,false);assert.equal(D.municipal({lat:100,lon:0},catalog),null);
 const url=D.build(base,{...selection,placeId:selected.place.id});assert.doesNotMatch(url,/43\.319|1\.981|gps|ubicaci/i);
});
test('Warning phenomenon and period round-trip in shared links and capture QR links, without breaking older links',()=>{
 const input={...selection,layers:['meteoWarnings'],warningFilters:{phenomenon:'7',period:'active'}},url=D.build(base,input,'1.7.2');
 assert.deepEqual(D.parse(url).state,D.normalize(input));assert.match(url,/avisoFenomeno=7/);assert.match(url,/avisoPeriodo=active/);
 const capture=require('./public/map-capture.js').interactiveLink(base,input,'1.7.2');assert.deepEqual(D.parse(capture).state.warningFilters,input.warningFilters);
 assert.equal(D.parse(D.build(base,selection)).state.warningFilters,undefined);
 for(const filters of [null,[],{phenomenon:'__proto__',period:'all'},{phenomenon:'7',period:'upcoming'}])assert.throws(()=>D.build(base,{...input,warningFilters:filters}));
});
test('Incomplete, duplicated and unknown warning filters in a link are rejected',()=>{
 const input={...selection,warningFilters:{phenomenon:'10',period:'all'}},url=D.build(base,input);
 for(const bad of [url+'&avisoPeriodo=active',url+'&avisoFenomeno=7',url.replace('avisoPeriodo=all','avisoPeriodo=invalid'),url.replace('avisoFenomeno=10','avisoFenomeno=999'),D.build(base,selection)+'&avisoPeriodo=active'])assert.ok(D.parse(bad).error,bad);
});
test('A shared session protects the recipient’s saved warning filters until preferences are explicitly accepted',()=>{
 const prefs=I.startup({warningFilters:{phenomenon:'1',period:'active'}}),session=D.session(D.parse(D.build(base,{...selection,warningFilters:{phenomenon:'7',period:'all'}})));
 session.capture(prefs);prefs.warningFilters={phenomenon:'7',period:'all'};assert.deepEqual(session.persisted(prefs).warningFilters,{phenomenon:'1',period:'active'});session.accept();assert.deepEqual(session.persisted(prefs).warningFilters,prefs.warningFilters);
});
function fixture(url=base,{ready=true,clipboard=true}={}){
 const nodes=new Map(),events={},mapEvents={},copied=[],layerEvents=[],mapCalls=[],persisted=[],frame={lat:42.99,lon:-2.55,zoom:9},saved={preferredPlaceId:'bilbao',preferredPlaceMode:'nearest',favoriteCameras:['keep']},session=D.session(D.parse(url)),prefs=I.startup(saved),visible=I.layersOff();session.capture(prefs);
 function node(key){if(nodes.has(key))return nodes.get(key);const n={id:key,hidden:false,textContent:'',value:'',children:[],dataset:{},listeners:{},className:'',innerHTML:'',append(...children){this.children.push(...children);},setAttribute(){},removeAttribute(name){delete this[name];},closest(){return null;},addEventListener(type,fn){this.listeners[type]=fn;},querySelector:selector=>node(selector),showModal(){this.open=true;},close(){this.open=false;},focus(){this.focused=true;},select(){this.selected=true;},dispatchEvent(){}};nodes.set(key,n);return n;}
 const radio=['callejero','ortofoto','hibrido'].map(value=>Object.assign(node('radio:'+value),{value})),controls=Object.fromEntries(D.layerKeys.map(key=>{const n=node('layer:'+key);n.dispatchEvent=()=>{visible[key]=n.checked;prefs.layers[key]=n.checked;layerEvents.push([key,n.checked]);if(key==='radar')ctx.radarOn=n.checked;if(key==='flood')ctx.floodOn=n.checked;};return [key,n];}));
 const special={'#radar-toggle':'radar','#flood-toggle':'flood','#storms-toggle':'storms','#seismographs-toggle':'seismographs'},document={createElement:tag=>node('created:'+tag+':'+nodes.size),body:node('body'),querySelector(selector){if(special[selector])return controls[special[selector]];const match=selector.match(/\[data-(?:platform-)?layer="([^"]+)"\]/);return match?controls[match[1]]||null:node(selector);},querySelectorAll:selector=>selector==='input[name="base"]'?radio:[]};
 node('#territory-scope').dispatchEvent=()=>{prefs.scope=Number(node('#territory-scope').value);};
 const P={prefs,currentBoard:'map',modules:D.boards.map(id=>[id,id]),persist:()=>persisted.push(structuredClone(session.persisted(prefs))),board(id){this.currentBoard=id;prefs.board=id;this.persist();},setLayer(key,on){visible[key]=on;prefs.layers[key]=on;}};
 const location={href:url,hash:new URL(url).hash,protocol:new URL(url).protocol,reloads:0,reload(){this.reloads++;}};session.clearLink=()=>{const u=new URL(location.href);u.hash='';location.href=u.href;location.hash='';};
 const ctx={document,Platform:P,ShareViewData:D,SharedViewSession:session,LocationData:L,WeatherLocations:{ready,catalog,find:id=>catalog.find(p=>p.id===id)},LocationPreferences:{preferred:()=>catalog.find(p=>p.id===prefs.preferredPlaceId)||bilbao,apply(id){prefs.preferredPlaceId=prefs.city=prefs.astronomyCity=prefs.customCity=id;P.persist();}},TrafficView:{territory:()=>prefs.trafficTerritory,municipality:()=>prefs.trafficMunicipality,syncTerritory(){}},AppRuntime:{url:p=>new URL(p,base).href,mode:'static'},AppRelease:{version:'1.7.2'},visible,radarOn:false,floodOn:false,map:{getCenter:()=>({lat:frame.lat,lng:frame.lon}),getZoom:()=>frame.zoom,on:(name,fn)=>{mapEvents[name]=fn;},setView(coords,zoom,options){mapEvents.movestart?.();Object.assign(frame,{lat:coords[0],lon:coords[1],zoom});mapCalls.push([coords,zoom,options]);}},setBase:value=>{prefs.base=value;},render(){},navigator:{clipboard:clipboard?{writeText:async text=>{copied.push(text);}}:undefined},location,Event,URL,esc:s=>String(s??'').replace(/[<>&]/g,'_'),addEventListener:(name,fn)=>{events[name]=fn;}};ctx.window=ctx;
 ctx.qrcode=Q;vm.runInNewContext(fs.readFileSync('public/share-view.js','utf8'),ctx);return {P,ctx,session,node,nodes,events,copied,visible,controls,layerEvents,mapCalls,frame,persisted,location,ui:ctx.ShareViewUI};
}
test('Opening a link waits for the municipality catalogue and restores board, locality, special map layers and filters temporarily',()=>{
 const f=fixture(D.build(base,selection),{ready:false});assert.equal(f.P.currentBoard,'map');assert.equal(f.layerEvents.length,0);f.ctx.WeatherLocations.ready=true;f.events['weather-locations-ready']();
 assert.equal(f.P.currentBoard,'weather');assert.equal(f.P.prefs.preferredPlaceId,'donostia');assert.equal(f.P.prefs.base,'hibrido');assert.equal(f.P.prefs.scope,50);assert.equal(f.P.prefs.trafficTerritory,'gipuzkoa');assert.deepEqual(Object.keys(f.visible).filter(k=>f.visible[k]),['traffic','radar','flood']);assert.equal(f.ctx.radarOn,true);assert.equal(f.ctx.floodOn,true);assert.equal(f.mapCalls[0][0][0],donostia.lat);assert.equal(f.persisted.at(-1).preferredPlaceId,'bilbao');assert.equal(f.persisted.at(-1).layers.radar,false);assert.deepEqual(f.persisted.at(-1).favoriteCameras,['keep']);
});
test('The sharing UI applies and re-shares warning filters while preserving saved preferences',()=>{
 const incoming={...selection,board:'map',layers:['meteoWarnings'],warningFilters:{phenomenon:'10',period:'active'}},f=fixture(D.build(base,incoming));assert.deepEqual(f.P.prefs.warningFilters,incoming.warningFilters);
 assert.equal(f.visible.meteoWarnings,true);assert.deepEqual(f.persisted.at(-1).warningFilters,{phenomenon:'all',period:'all'});
 f.ui.open();const link=f.node('#share-view-link').value;assert.deepEqual(D.parse(link).state.warningFilters,incoming.warningFilters);
 assert.equal(D.parse(link).state.layers[0],'meteoWarnings');assert.ok(fs.readFileSync('public/index.html','utf8').indexOf('official-warnings-data.js')<fs.readFileSync('public/index.html','utf8').indexOf('share-view-data.js'));
 const old=fixture(D.build(base,{...incoming,warningFilters:undefined}));assert.deepEqual(old.P.prefs.warningFilters,{phenomenon:'all',period:'all'});
});
test('Sharing uses the displayed weather locality and actual radar state, with a working manual-copy fallback',async()=>{
 const f=fixture(base,{clipboard:false});f.P.currentBoard='weather';f.P.prefs.city='donostia';f.visible.traffic=true;f.ctx.radarOn=true;f.P.prefs.layers.radar=false;f.ui.open();const input=f.node('#share-view-link'),state=D.parse(input.value).state;assert.equal(state.placeId,'donostia');assert.deepEqual(state.layers,['traffic','radar']);await f.ui.copy();assert.equal(input.selected,true);assert.match(f.node('#share-view-result').textContent,/copiar automáticamente/);
 const copied=fixture();copied.ui.open();await copied.ui.copy();assert.equal(copied.copied[0],copied.node('#share-view-link').value);assert.equal(copied.node('#share-view-result').textContent,'Enlace copiado.');
 copied.events['map-place-selected']({detail:{id:'donostia'}});assert.equal(copied.ui.current().state.placeId,'donostia');
});
test('Unknown municipalities are explained without substituting another locality, and leaving removes the share fragment',()=>{
 const f=fixture(D.build(base,{...selection,placeId:'town-48-999'}));assert.equal(f.P.prefs.preferredPlaceId,'bilbao');const banner=[...f.nodes.values()].find(n=>n.className==='shared-view-banner');assert.match(banner.innerHTML,/localidad del enlace no está disponible/);banner.listeners.click({target:{closest:selector=>selector==='#share-view-leave'?{}:null}});assert.equal(f.location.hash,'');assert.equal(f.location.reloads,1);
 const invalid=fixture(base+'#vista=9');assert.equal(invalid.layerEvents.length,0);assert.equal(invalid.session.active,false);
});
test('Explicit preference saving accepts the temporary view, while script order and RESET integration preserve normal startup behavior',()=>{
 const f=fixture(D.build(base,selection));f.events['preferences-updated']();assert.equal(f.session.active,false);assert.equal(f.location.hash,'');assert.equal(f.persisted.at(-1).preferredPlaceId,'donostia');
 const html=fs.readFileSync('public/index.html','utf8');assert.ok(html.indexOf('share-view-data.js')<html.indexOf('platform.js'));assert.ok(html.indexOf('share-view-session.js')<html.indexOf('platform.js'));assert.ok(html.indexOf('share-view.js')>html.indexOf('coast-sync.js'));
 const reset=fs.readFileSync('public/reset-options.js','utf8');assert.match(reset,/SharedViewSession\?\.persisted\(P.prefs\)/);assert.ok(reset.indexOf('SharedViewSession?.clearLink()')<reset.indexOf('location.reload()'));
});
test('Map framing round-trips six-decimal coordinates and fractional zoom without breaking older links',()=>{
 const viewport={lat:43.318123456,lon:-1.982654321,zoom:12.75},url=D.build(base,{...selection,viewport}),state=D.parse(url).state;
 assert.deepEqual(state.viewport,{lat:43.318123,lon:-1.982654,zoom:12.75});assert.deepEqual(D.parse(D.build(base,state)).state,state);assert.equal(D.parse(D.build(base,selection)).state.viewport,undefined);
 for(const viewport of [{lat:39,lon:-8,zoom:6},{lat:47.5,lon:3,zoom:18}])assert.deepEqual(D.parse(D.build(base,{...selection,viewport})).state.viewport,viewport);
});
test('Malformed, partial, duplicated and unsupported map frames are rejected rather than silently moved or clamped',()=>{
 const link=D.build(base,{...selection,viewport:{lat:43.3,lon:-2,zoom:12.25}});
 for(const suffix of ['&lat=43.2','&zoom=13'])assert.ok(D.parse(link+suffix).error);
 for(const [field,value]of [['lat',''],['lat','90'],['lat','38.9'],['lon','-8.1'],['lon','3.1'],['zoom','19'],['zoom','5'],['zoom','12.1'],['zoom','Infinity'],['lon','1e2'],['lat','NaN']]){const u=new URL(link),p=new URLSearchParams(u.hash.slice(1));p.set(field,value);u.hash=p.toString();assert.ok(D.parse(u.href).error,field+' '+value);}
 const partial=new URL(link),p=new URLSearchParams(partial.hash.slice(1));p.delete('zoom');partial.hash=p.toString();assert.ok(D.parse(partial.href).error);assert.throws(()=>D.build(base,{...selection,viewport:null}));
});
test('Sharing captures the map centre and zoom, independently of a private dashboard location',()=>{
 const f=fixture();Object.assign(f.frame,{lat:43.1122334,lon:-2.3344556,zoom:14.25});f.P.currentBoard='personal';f.ctx.PersonalPanel={currentPlace:{id:'my-gps',name:'Mi ubicación',lat:43.319,lon:-1.981}};f.ui.open();const url=f.node('#share-view-link').value,state=D.parse(url).state;
 assert.equal(state.placeId,'donostia');assert.deepEqual(state.viewport,{lat:43.112233,lon:-2.334456,zoom:14.25});assert.doesNotMatch(url,/43\.319|1\.981|my-gps/);assert.match(f.node('#share-view-frame').textContent,/WGS84/);assert.match(f.node('#share-view-frame').textContent,/14\.25/);
});
test('The shared frame is restored after the map becomes visible and is retained when re-sharing from another panel',()=>{
 const viewport={lat:43.17,lon:-2.72,zoom:11.5},f=fixture(D.build(base,{...selection,viewport}));assert.equal(f.P.currentBoard,'weather');assert.equal(f.mapCalls.length,0);assert.deepEqual(JSON.parse(JSON.stringify(f.ui.current().state.viewport)),viewport);
 f.P.board('map');f.events['map-view-ready']();assert.deepEqual(f.frame,viewport);assert.equal(f.mapCalls.at(-1)[2].animate,false);const count=f.mapCalls.length;f.events['map-view-ready']();assert.equal(f.mapCalls.length,count);
 const platform=fs.readFileSync('public/platform.js','utf8');assert.match(platform,/invalidateSize\(\{pan:true,animate:false\}\)/);assert.match(platform,/map-view-ready/);
});
test('An explicit map move takes precedence over a deferred shared frame',()=>{
 const viewport={lat:43.17,lon:-2.72,zoom:11.5},f=fixture(D.build(base,{...selection,viewport}));f.ctx.map.setView([43.35,-3.02],13);f.P.board('map');f.events['map-view-ready']();assert.deepEqual(f.frame,{lat:43.35,lon:-3.02,zoom:13});assert.equal(f.mapCalls.length,1);
});
test('A delayed boundary download draws Euskadi without replacing a shared frame or municipality',async()=>{
 const source=fs.readFileSync('public/app.js','utf8').split(/\r?\n/).find(line=>line.startsWith("fetch(AppRuntime.url('data/euskadi.geojson'))"));
 for(const incoming of [null,{error:'invalid'},D.parse(D.build(base,selection)),D.parse(D.build(base,{...selection,viewport:{lat:43.17,lon:-2.72,zoom:11.5}}))]){
  let release,drawn=0,fitted=0;const waiting=new Promise(resolve=>{release=resolve;}),ctx={AppRuntime:{url:p=>p},fetch:()=>waiting,L:{geoJSON:()=>({addTo(){drawn++;},getBounds:()=>({})})},map:{fitBounds(){fitted++;}},innerWidth:1000,SharedViewSession:{incoming},showMapNotice:message=>assert.fail(message)};ctx.window=ctx;
  const done=vm.runInNewContext(source,ctx);assert.equal(drawn,0);release({json:async()=>({type:'FeatureCollection',features:[]})});await done;assert.equal(drawn,1);assert.equal(fitted,incoming?.state?0:1);
 }
});
test('The QR encodes the exact copyable link and updates when the shared view changes',async()=>{
 const f=fixture(),encoded=[];f.ctx.qrcode=(...args)=>{assert.deepEqual(args,[0,'M']);const code=Q(...args),add=code.addData;code.addData=(url,mode)=>{encoded.push(url);assert.equal(mode,'Byte');add(url,mode);};return code;};
 f.visible.rivers=true;f.ui.open();const first=f.node('#share-view-qr-image').innerHTML;assert.match(first,/<svg /);assert.match(first,/role="img"/);assert.match(first,/Código QR de la vista compartida/);assert.match(first,/fill="white"/);assert.match(first,/fill="black"/);assert.equal(encoded.at(-1),f.node('#share-view-link').value);await f.ui.copy();assert.equal(f.copied.at(-1),encoded.at(-1));
 f.P.currentBoard='weather';f.P.prefs.city='donostia';f.visible.radar=true;f.ctx.radarOn=true;Object.assign(f.frame,{lat:43.18,lon:-2.7,zoom:12.75});f.ui.open();assert.equal(encoded.length,2);assert.notEqual(encoded[0],encoded[1]);assert.notEqual(f.node('#share-view-qr-image').innerHTML,first);assert.deepEqual(D.parse(encoded.at(-1)).state.viewport,{lat:43.18,lon:-2.7,zoom:12.75});assert.equal(D.parse(encoded.at(-1)).state.board,'weather');assert.equal(f.node('#share-view-qr-message').textContent,'');
});
test('QR failure clears the previous image and leaves the dialog and link copying usable',async()=>{
 const f=fixture();f.ui.open();assert.match(f.node('#share-view-qr-image').innerHTML,/<svg /);f.ctx.qrcode=()=>{throw Error('QR unavailable');};f.ui.open();assert.equal(f.node('#share-view-qr-image').innerHTML,'');assert.match(f.node('#share-view-qr-message').textContent,/No se ha podido generar el QR/);assert.equal([...f.nodes.values()].find(n=>n.id==='share-view-dialog').open,true);await f.ui.copy();assert.equal(f.copied.at(-1),f.node('#share-view-link').value);assert.equal(f.node('#share-view-result').textContent,'Enlace copiado.');
});
test('The QR generator is bundled locally and loaded before the sharing UI',()=>{
 const html=fs.readFileSync('public/index.html','utf8'),scripts=[...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m=>m[1]);assert.ok(scripts.findIndex(s=>s.startsWith('./vendor/qrcode-generator-2.0.4.js'))<scripts.findIndex(s=>s.startsWith('./share-view.js')));assert.equal(scripts.filter(s=>s.includes('qrcode-generator')).length,1);assert.match(fs.readFileSync('public/vendor/QRCODE-GENERATOR-LICENSE.txt','utf8'),/Copyright \(c\) 2009 Kazuhiko Arase/);
 const source=fs.readFileSync('public/share-view.js','utf8');assert.doesNotMatch(source,/api\.qrserver|quickchart|chart\.googleapis/);assert.match(source,/sin enviar el enlace a otro servicio/);
});
function downloadFixture(){
 const f=fixture(),canvases=[],downloads=[],urls=[],revoked=[],timers=[],create=f.ctx.document.createElement;
 f.ctx.document.createElement=tag=>{if(tag==='canvas'){const paints=[],context={fillRect(...rect){paints.push({color:this.fillStyle,rect});}},canvas={paints,getContext:()=>context,toBlob(callback,type){this.mime=type;callback(new Blob(['PNG test double'],{type}));}};canvases.push(canvas);return canvas;}const n=create(tag);if(tag==='a'){n.click=()=>downloads.push({href:n.href,filename:n.download});n.remove=()=>{n.removed=true;};}return n;};
 f.ctx.URL=class extends URL{static createObjectURL(blob){const url='blob:test-'+urls.length;urls.push({url,blob});return url;}static revokeObjectURL(url){revoked.push(url);}};f.ctx.setTimeout=(fn,delay)=>timers.push({fn,delay});
 return {...f,canvases,downloads,urls,revoked,timers};
}
test('Downloading the QR offers a named PNG with an opaque white background and releases its temporary URL',async()=>{
 const f=downloadFixture();f.P.currentBoard='weather';f.P.prefs.city='donostia';f.ui.open();assert.equal(f.node('#share-view-download').disabled,false);await f.ui.downloadQR();
 assert.equal(f.canvases.length,1);const canvas=f.canvases[0];assert.equal(canvas.width,canvas.height);assert.ok(canvas.width>=600);assert.equal(canvas.mime,'image/png');assert.deepEqual(canvas.paints[0],{color:'#fff',rect:[0,0,canvas.width,canvas.height]});assert.ok(canvas.paints.slice(1).every(p=>p.color==='#000'&&p.rect[0]>=48&&p.rect[1]>=48&&p.rect[0]+p.rect[2]<=canvas.width-48&&p.rect[1]+p.rect[3]<=canvas.height-48));
 assert.equal(f.downloads.length,1);assert.equal(f.downloads[0].filename,'euskadi-observa-qr-weather-donostia.png');assert.equal(f.downloads[0].href,f.urls[0].url);assert.equal(f.urls[0].blob.type,'image/png');assert.equal(f.node('#share-view-download').disabled,false);assert.equal(f.node('#share-view-result').textContent,'Descarga del QR iniciada.');assert.equal(f.revoked.length,0);f.timers.forEach(t=>t.fn());assert.deepEqual(f.revoked,[f.urls[0].url]);
});
test('QR generation and PNG conversion failures cannot download a stale image and keep copying available',async()=>{
 const f=downloadFixture();f.ui.open();f.ctx.document.createElement=tag=>tag==='canvas'?{getContext:()=>null}:{};await f.ui.downloadQR();assert.equal(f.downloads.length,0);assert.match(f.node('#share-view-result').textContent,/No se ha podido descargar/);assert.equal(f.node('#share-view-download').disabled,false);
 f.ctx.document.createElement=tag=>tag==='canvas'?{getContext:()=>({fillRect(){}}),toBlob:callback=>callback(null)}:{};await f.ui.downloadQR();assert.equal(f.urls.length,0);assert.match(f.node('#share-view-result').textContent,/No se ha podido descargar/);
 f.ctx.qrcode=()=>{throw Error('QR unavailable');};f.ui.open();assert.equal(f.node('#share-view-download').disabled,true);await f.ui.downloadQR();assert.equal(f.downloads.length,0);await f.ui.copy();assert.equal(f.copied.at(-1),f.node('#share-view-link').value);
});
test('An in-flight download keeps its original QR and filename and does not overwrite a reopened dialog status',async()=>{
 const f=downloadFixture();f.ui.open();const create=f.ctx.document.createElement;let finish;f.ctx.document.createElement=tag=>{const n=create(tag);if(tag==='canvas')n.toBlob=callback=>{finish=callback;};return n;};const saving=f.ui.downloadQR();assert.equal(f.node('#share-view-download').disabled,true);await f.ui.downloadQR();assert.equal(f.canvases.length,1);
 f.P.currentBoard='weather';f.P.prefs.city='donostia';f.ui.open();assert.equal(f.node('#share-view-download').disabled,true);finish(new Blob(['PNG test double'],{type:'image/png'}));await saving;assert.equal(f.downloads[0].filename,'euskadi-observa-qr-map-bilbao.png');assert.equal(f.node('#share-view-result').textContent,'');assert.equal(f.node('#share-view-download').disabled,false);
});
const nextTurn=()=>new Promise(resolve=>setImmediate(resolve));
function nativeFixture(){const f=downloadFixture(),shared=[],checked=[];f.ctx.isSecureContext=true;f.ctx.File=File;f.ctx.navigator.canShare=data=>{checked.push(data);return true;};f.ctx.navigator.share=data=>{shared.push(data);return Promise.resolve();};return {...f,shared,checked};}
test('Sharing a link calls the device immediately with the exact displayed URL and WhatsApp preserves the complete fragment',async()=>{
 const f=nativeFixture();f.P.currentBoard='weather';f.P.prefs.city='donostia';f.ctx.radarOn=true;f.ui.open();const expected=f.node('#share-view-link').value,whatsapp=new URL(f.node('#share-view-whatsapp').href);assert.equal(whatsapp.origin,'https://wa.me');assert.equal(whatsapp.searchParams.get('text'),'Euskadi Observa · weather · Donostia\n'+expected);assert.equal(whatsapp.hash,'');assert.equal(f.shared.length,0);
 const pending=f.ui.shareLink();assert.equal(f.shared.length,1);assert.equal(f.shared[0].url,expected);assert.equal(f.shared[0].title,'Euskadi Observa · weather · Donostia');assert.equal(f.shared[0].files,undefined);assert.equal(f.node('#share-view-send-link').disabled,true);await pending;assert.equal(f.node('#share-view-send-link').disabled,false);assert.equal(f.node('#share-view-result').textContent,'Opciones de compartir abiertas.');
});
test('Sharing the QR uses a prepared PNG File and reaches the device without asynchronous work before its share call',async()=>{
 const f=nativeFixture();f.ui.open();assert.equal(f.shared.length,0);assert.equal(f.node('#share-view-send-qr').disabled,true);await nextTurn();assert.equal(f.node('#share-view-send-qr').disabled,false);assert.ok(f.checked.some(data=>Object.keys(data).join()==='files'&&data.files[0] instanceof File));
 const canvases=f.canvases.length,pending=f.ui.shareQR();assert.equal(f.shared.length,1);assert.equal(f.canvases.length,canvases);const data=f.shared[0];assert.equal(data.files.length,1);assert.equal(data.files[0].type,'image/png');assert.equal(data.files[0].name,'euskadi-observa-qr-map-bilbao.png');assert.equal(await data.files[0].text(),'PNG test double');assert.equal(data.url,undefined);await pending;assert.equal(f.downloads.length,0);assert.equal(f.copied.length,0);
});
test('Unavailable or insecure native sharing keeps WhatsApp, copying and PNG download available',async()=>{
 for(const insecure of [false,true]){const f=downloadFixture();if(insecure){f.ctx.isSecureContext=false;f.ctx.File=File;f.ctx.navigator.canShare=()=>true;f.ctx.navigator.share=()=>assert.fail('Cannot use native sharing in an insecure context');}f.ui.open();await f.ui.shareLink();assert.equal(f.copied.at(-1),f.node('#share-view-link').value);assert.equal(f.node('#share-view-send-qr').disabled,true);assert.match(f.node('#share-view-support').textContent,/descarga el QR/);assert.match(f.node('#share-view-result').textContent,/Enlace copiado/);assert.equal(f.node('#share-view-download').disabled,false);assert.match(f.node('#share-view-whatsapp').href,/^https:\/\/wa\.me\//);}
 const manual=fixture(base,{clipboard:false});manual.ui.open();await manual.ui.shareLink();assert.equal(manual.node('#share-view-link').selected,true);assert.match(manual.node('#share-view-result').textContent,/Selecciona el enlace/);
});
test('Link-only sharing and policy failures explain how to attach the QR instead',async()=>{
 const f=nativeFixture();f.ctx.navigator.canShare=data=>!data.files;f.ui.open();await nextTurn();assert.equal(f.node('#share-view-send-qr').disabled,true);assert.match(f.node('#share-view-support').textContent,/Descarga el QR/);await f.ui.shareLink();assert.equal(f.shared[0].url,f.node('#share-view-link').value);
 f.ctx.navigator.canShare=()=>{throw Error('Policy blocked');};f.ui.open();await nextTurn();await f.ui.shareLink();assert.equal(f.shared.length,1);assert.equal(f.copied.at(-1),f.node('#share-view-link').value);assert.equal(f.node('#share-view-send-qr').disabled,true);
});
test('Cancelling native sharing never copies, downloads or redirects to another application',async()=>{
 const f=nativeFixture();f.ctx.navigator.share=()=>Promise.reject(Object.assign(Error('Cancelled'),{name:'AbortError'}));f.ui.open();await nextTurn();await f.ui.shareLink();assert.equal(f.node('#share-view-result').textContent,'No se ha compartido la vista.');await f.ui.shareQR();assert.equal(f.node('#share-view-result').textContent,'No se ha compartido la vista.');assert.equal(f.copied.length,0);assert.equal(f.downloads.length,0);assert.equal(f.urls.length,0);assert.equal(f.node('#share-view-send-link').disabled,false);assert.equal(f.node('#share-view-send-qr').disabled,false);
});
test('A later QR preparation cannot replace the file for a newly opened view',async()=>{
 const f=nativeFixture(),callbacks=[],create=f.ctx.document.createElement;f.ctx.document.createElement=tag=>{const n=create(tag);if(tag==='canvas')n.toBlob=callback=>callbacks.push(callback);return n;};f.ui.open();f.P.currentBoard='weather';f.P.prefs.city='donostia';f.ui.open();assert.equal(callbacks.length,2);callbacks[0](new Blob(['old'],{type:'image/png'}));await nextTurn();assert.equal(f.node('#share-view-send-qr').disabled,true);callbacks[1](new Blob(['new'],{type:'image/png'}));await nextTurn();await f.ui.shareQR();assert.equal(f.shared[0].files[0].name,'euskadi-observa-qr-weather-donostia.png');assert.equal(await f.shared[0].files[0].text(),'new');
});
test('Native sharing prevents duplicate calls and an older completion does not change a reopened dialog',async()=>{
 const f=nativeFixture();let finish;f.ctx.navigator.share=data=>{f.shared.push(data);return new Promise(resolve=>{finish=resolve;});};f.ui.open();await nextTurn();const sharing=f.ui.shareQR();await f.ui.shareLink();await f.ui.shareQR();assert.equal(f.shared.length,1);f.P.currentBoard='weather';f.P.prefs.city='donostia';f.ui.open();assert.equal(f.node('#share-view-send-link').disabled,true);finish();await sharing;assert.equal(f.node('#share-view-result').textContent,'');assert.equal(f.node('#share-view-send-link').disabled,false);
 f.ctx.navigator.share=()=>Promise.reject(Object.assign(Error('Denied'),{name:'NotAllowedError'}));await f.ui.shareLink();assert.match(f.node('#share-view-result').textContent,/Puedes usar WhatsApp o copiar el enlace/);assert.equal(f.copied.length,0);
});
const captured=()=>({blob:new Blob(['map PNG test double'],{type:'image/png'}),filename:'euskadi-observa-mapa-20270101T120000.png',dateLabel:'01/01/2027, 13:00:00 · Europe/Madrid',width:1280,height:1200});
test('A map capture uses actual selected layers, previews a PNG and offers the same image for download and native sharing',async()=>{
 const f=nativeFixture();f.visible.traffic=true;f.ctx.radarOn=true;const calls=[];f.ctx.MapCapture={create:async options=>{calls.push(options);return captured();}};f.ui.open();await f.ui.prepareCapture();assert.equal(calls.length,1);assert.deepEqual([...calls[0].state.layers],['traffic','radar']);assert.equal(calls[0].placeName,'Bilbao');assert.equal(calls[0].map,f.ctx.map);assert.equal(f.node('#share-view-capture-preview').hidden,false);assert.equal(f.node('#share-view-download-capture').disabled,false);assert.equal(f.node('#share-view-send-capture').disabled,false);assert.match(f.node('#share-view-capture-status').textContent,/Europe\/Madrid/);
 f.ui.downloadCapture();assert.equal(f.downloads[0].filename,captured().filename);const sharing=f.ui.shareCapture();assert.equal(f.shared.length,1);assert.equal(f.shared[0].files[0].name,captured().filename);assert.equal(f.shared[0].files[0].type,'image/png');assert.equal(await f.shared[0].files[0].text(),'map PNG test double');await sharing;assert.equal(f.copied.length,0);
 f.ui.open();assert.equal(f.node('#share-view-capture-preview').hidden,true);assert.ok(f.revoked.includes(f.urls[0].url));assert.equal(f.node('#share-view-send-capture').disabled,true);
});
test('The map capture builds its interactive QR from the map at capture time rather than an older dialog link',async()=>{
 const f=downloadFixture(),calls=[];f.ctx.MapCapture={create:async options=>{calls.push(options);return captured();}};f.ui.open();const old=f.node('#share-view-link').value;Object.assign(f.frame,{lat:43.187654,lon:-2.334455,zoom:12.75});f.visible.rivers=true;f.ctx.radarOn=true;await f.ui.prepareCapture();assert.equal(calls[0].baseURL,base);assert.equal(calls[0].version,'1.7.2');const url=require('./public/map-capture.js').interactiveLink(calls[0].baseURL,calls[0].state,calls[0].version);assert.notEqual(url,old);assert.deepEqual(D.parse(url).state.viewport,{lat:43.187654,lon:-2.334455,zoom:12.75});assert.deepEqual(D.parse(url).state.layers,['rivers','radar']);assert.equal(D.parse(url).state.board,'map');
});
test('A blocked map image cannot leave a previous capture available as if it were current',async()=>{
 const f=nativeFixture();f.ctx.MapCapture={create:async()=>captured()};f.ui.open();await f.ui.prepareCapture();f.ui.open();f.ctx.MapCapture.create=async()=>{throw Error('El proveedor no permite incluir la imagen.');};await f.ui.prepareCapture();assert.match(f.node('#share-view-capture-status').textContent,/El proveedor no permite/);assert.equal(f.node('#share-view-capture-preview').hidden,true);assert.equal(f.node('#share-view-send-capture').disabled,true);assert.equal(f.node('#share-view-download-capture').disabled,true);await f.ui.shareCapture();f.ui.downloadCapture();assert.equal(f.shared.length,0);assert.equal(f.downloads.length,0);
});
test('An obsolete capture is discarded, and capturing from another section opens Map before taking the snapshot',async()=>{
 const f=downloadFixture();let finish;f.ctx.MapCapture={create:()=>new Promise(resolve=>{finish=resolve;})};f.ui.open();const old=f.ui.prepareCapture();f.ui.open();finish(captured());await old;assert.equal(f.node('#share-view-capture-preview').hidden,true);assert.equal(f.urls.length,0);
 f.P.currentBoard='weather';f.ctx.requestAnimationFrame=callback=>callback();f.ctx.MapCapture.create=async()=>{assert.equal(f.P.currentBoard,'map');return captured();};await f.ui.prepareCapture();assert.equal(f.node('#share-view-capture-preview').hidden,false);assert.equal(f.node('#share-view-send-capture').disabled,true);assert.equal(f.node('#share-view-download-capture').disabled,false);assert.match(f.node('#share-view-capture-status').textContent,/Descarga la imagen/);
});
test('Cancelling capture sharing does not download or send an alternative',async()=>{
 const f=nativeFixture();f.ctx.MapCapture={create:async()=>captured()};f.ui.open();await f.ui.prepareCapture();f.ctx.navigator.share=()=>Promise.reject(Object.assign(Error('Cancelled'),{name:'AbortError'}));await f.ui.shareCapture();assert.equal(f.node('#share-view-capture-status').textContent,'No se ha compartido la captura.');assert.equal(f.downloads.length,0);assert.equal(f.copied.length,0);assert.equal(f.node('#share-view-send-capture').disabled,false);
 const html=fs.readFileSync('public/index.html','utf8');assert.ok(html.indexOf('html2canvas-1.4.1.min.js')<html.indexOf('./share-view.js?'));assert.ok(html.indexOf('./map-capture.js?')<html.indexOf('./share-view.js?'));
});
