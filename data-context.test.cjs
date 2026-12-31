const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const A=require('./public/data-age.js'),V=require('./public/version-check.js'),now=Date.parse('2026-12-31T13:00:00Z');
test('Data age separates observation time, successful query and forecast validity',()=>{
 const t='2026-12-31T12:48:00Z';assert.equal(A.describe(t,'observation',now).text,'Medición de hace 12 min');assert.equal(A.describe(t,'query',now).text,'Consultado hace 12 min');assert.match(A.describe(t,'query',now).title,/no indica la fecha de la medición/);
 const forecast=A.describe(t,'forecast',now);assert.match(forecast.text,/Predicción válida para/);assert.doesNotMatch(forecast.text,/hace/);assert.match(A.describe('2027-01-01T13:00:00Z','forecast-end',now).text,/dentro de 1 día/);assert.match(A.describe(t,'forecast-end',now).text,/terminado hace 12 min/);
});
test('Missing timezone, invalid calendars and future observation dates are never given a reassuring age',()=>{
 for(const t of [null,'','2026-12-31T12:00','2026-02-31T12:00:00Z','2026-12-31T25:00:00Z']){assert.equal(A.parse(t),null);assert.equal(A.describe(t,'observation',now).level,'unknown');}
 assert.match(A.describe('2026-12-31T14:00:00Z','observation',now).text,/fecha futura/);assert.match(A.describe(null,'unknown-zone',now).text,/no calculable/);
 assert.equal(A.parse('Thu, 31 Dec 2026 13:00:00 GMT'),now);assert.equal(A.parse('Tue, 31 Feb 2026 13:00:00 GMT'),null);assert.match(A.describe('Thu, 31 Dec 2026 12:48:00 GMT','file',now).text,/Modificación del archivo de hace 12 min/);
 assert.equal(A.describe('2026-12-30','daily',now).text,'Dato diario del 30/12/2026');assert.equal(A.describe('2026-02-31','daily',now).level,'unknown');assert.equal(A.parse('2026-03-29T03:30:00+02:00')-A.parse('2026-03-29T01:30:00+01:00'),3600000);
 assert.doesNotMatch(A.html('\"><img src=x onerror=alert(1)>','query',now),/<img/);
});
test('Version notifications compare numeric stable versions and ignore malformed or older releases',()=>{
 assert.equal(V.newer('1.7.9','1.7.10'),true);assert.equal(V.newer('1.7.0','1.6.99'),false);assert.equal(V.newer('1.7.0','1.7.0'),false);
 for(const v of ['v1.8.0','1.8.0-beta','01.8.0','<script>','9999999999999999999.1.0',null])assert.equal(V.newer('1.7.0',v),false);
 assert.equal(require('./public/version.json').version,require('./public/release.js').version);
});
test('Version checking tolerates a failed request, dismissal and old cached responses; only a newer version reopens the notice',async()=>{
 let result=null,reads=0,reloaded=null;const c=V.create({current:'1.7.0',read:async()=>{reads++;if(result instanceof Error)throw result;return result;},onReload:v=>{reloaded=v;}});
 result=Error('Offline');await c.check();assert.equal(c.state.visible,false);result={version:'1.7.1'};await c.check();assert.equal(c.state.visible,true);c.dismiss();await c.check();assert.equal(c.state.visible,false);
 result={version:'1.6.7'};await c.check();assert.equal(c.state.available,'1.7.1');assert.equal(c.state.visible,false);result={version:'1.8.0'};await c.check();assert.equal(c.state.visible,true);c.reload();assert.equal(reloaded,'1.8.0');assert.equal(reads,5);
});
test('Concurrent version checks share one network request',async()=>{
 let finish,reads=0;const c=V.create({current:'1.7.0',read:()=>{reads++;return new Promise(r=>{finish=r;});}}),first=c.check();await c.check();assert.equal(reads,1);finish({version:'1.8.0'});await first;assert.equal(c.state.visible,true);
});
test('The version notice reloads the same viewer with a cache-busting version and preserves preferences',async()=>{
 let clock=now,version='1.7.1',fetchOptions,target,saved;const handlers={},prefs={preferredPlaceId:'donostia',favoriteCameras:['keep'],personalOnlyFavorites:true},host={hidden:true,setAttribute(){},addEventListener:(name,fn)=>{handlers[name]=fn;}},document={hidden:false,createElement:()=>host,querySelector:()=>({append(){}}),addEventListener:(name,fn)=>{handlers[name]=fn;}};
 vm.runInNewContext(fs.readFileSync('public/version-notice.js','utf8'),{document,window:{addEventListener:(name,fn)=>{handlers[name]=fn;}},VersionCheck:V,AppRelease:{version:'1.7.0'},AppRuntime:{ready:Promise.resolve(),url:p=>'https://example.test/visor/'+p},fetch:async(url,options)=>{fetchOptions={url,...options};return {ok:true,json:async()=>({version})};},AbortSignal,URL,Date:{now:()=>clock},setInterval(){},Platform:{persist:()=>{saved=structuredClone(prefs);}},location:{href:'https://example.test/visor/?theme=dark#map',replace:url=>{target=url;}}});
 await new Promise(setImmediate);assert.equal(host.hidden,false);assert.match(host.innerHTML,/Recargar conservando preferencias/);assert.equal(fetchOptions.cache,'no-store');assert.equal(fetchOptions.url,'https://example.test/visor/version.json');
 handlers.click({target:{closest:s=>s==='[data-version-dismiss]'?{}:null}});assert.equal(host.hidden,true);clock+=300001;version='1.8.0';handlers.focus();await new Promise(setImmediate);assert.equal(host.hidden,false);
 handlers.click({target:{closest:s=>s==='[data-version-reload]'?{}:null}});assert.deepEqual(saved,prefs);const u=new URL(target);assert.equal(u.origin,'https://example.test');assert.equal(u.pathname,'/visor/');assert.equal(u.searchParams.get('v'),'1.8.0');assert.equal(u.searchParams.get('theme'),'dark');assert.equal(u.hash,'#map');
});
test('Returning to the reference resets the selected panel without changing the saved reference, favorites or unrelated choices',()=>{
 const prefs={preferredPlaceId:'donostia',coastZone:'model:lekeitio',portusZone:'11120',portusStation:'2136',favoriteCameras:['keep'],city:'bilbao',astronomyCity:'bilbao',proximity:{traffic:{placeId:'bilbao',enabled:false}}},ensured=[],calls=[],P={prefs,persist(){},requestRender(){}},window={LocationPreferences:{preferred:()=>({id:'donostia',name:'Donostia'})},WeatherLocations:{ensure:id=>ensured.push(id)},PersonalPanel:{usePreferredPlace:id=>calls.push(id)}};
 vm.runInNewContext(fs.readFileSync('public/reference-actions.js','utf8'),{window,Platform:P,BoardViews:{afterRender(){}},LocationPreferences:{resetEnvironment:()=>calls.push('environment')},document:{addEventListener(){}}});
 const reset=window.ReferenceActions.restore;reset('coast');assert.equal(prefs.coastZone,null);assert.equal(prefs.portusZone,'11120');reset('portus');assert.equal(prefs.portusZone,null);assert.equal(prefs.portusStation,null);reset('weather');reset('astronomy');assert.equal(prefs.city,'donostia');assert.equal(prefs.astronomyCity,'donostia');assert.deepEqual(ensured,['donostia','donostia']);reset('proximity:traffic');assert.equal(prefs.proximity.traffic.placeId,'donostia');assert.equal(prefs.proximity.traffic.enabled,true);reset('environment');reset('personal');assert.deepEqual(calls,['environment','donostia']);assert.equal(prefs.preferredPlaceId,'donostia');assert.deepEqual(prefs.favoriteCameras,['keep']);
});
