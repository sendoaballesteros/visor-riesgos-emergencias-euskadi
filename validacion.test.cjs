const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const core=require('./core.cjs');
const providers=require('./providers.cjs');
const boundary=JSON.parse(fs.readFileSync(path.join(__dirname,'public/data/euskadi.geojson'),'utf8'));
test('el filtro geográfico incluye las capitales y excluye Pamplona y Treviño',()=>{
 for(const p of [[43.263,-2.935],[42.85,-2.672],[43.318,-1.982]])assert.equal(core.insideBoundary(...p,boundary),true);
 assert.equal(core.insideBoundary(42.8125,-1.6458,boundary),false);
 assert.equal(core.insideBoundary(42.735,-2.747,boundary),false);
 assert.equal(core.insideBoundary(0,0,boundary),false);
});
test('las coordenadas nulas se conservan como incidencia sin punto',()=>{
 const x='<raiz><incidenciaGeolocalizada><tipo>Obras</tipo><carretera>N-1</carretera><latitud>0</latitud><longitud>0</longitud></incidenciaGeolocalizada></raiz>';
 const r=core.parseTraffic(x,boundary);assert.equal(r.total,1);assert.equal(r.unlocated,1);assert.equal(r.items[0].mapped,false);
});
test('el estado de un puerto no se clasifica como accidente',()=>{
 const x='<raiz><incidenciaGeolocalizada><tipo>Puertos de montaña</tipo><carretera>A-1</carretera><nivel>Abierto</nivel><latitud>42.85</latitud><longitud>-2.672</longitud></incidenciaGeolocalizada></raiz>';
 assert.equal(core.parseTraffic(x,boundary).items[0].category,'ports');
});
test('cero es una lectura válida y el viento se convierte de m/s a km/h',()=>{
 const r=core.parseReadings({a:{name:'mean_speed',data:{s:{'09:00':2,'09:10':0,'09:20':null}}},b:{name:'temperature',data:{s:{'09:00':0}}}},'2026-12-26');
 const wind=r.measurements.find(m=>m.key==='mean_speed');assert.equal(wind.value,0);assert.equal(wind.history[0].value,7.2);assert.equal(wind.time,'09:10');assert.equal(r.measurements.find(m=>m.key==='temperature').value,0);
});
test('pasarelas: filtra red, territorio y distingue estado ausente',()=>{
 const make=(id,online,tenantID='ttn')=>({id,netID:'000013',tenantID,location:{latitude:43.263,longitude:-2.935},...(online===undefined?{}:{online})});
 const r=core.normalizeGateways([make('a',true),make('b',false),make('c',undefined),make('d',true,'otra')],boundary);
 assert.equal(r.total,3);assert.equal(r.online,1);assert.equal(r.offline,1);assert.equal(r.unknown,1);
});
test('un fallo de consulta nunca se presenta como dato fresco',()=>{
 const now=Date.now(),e={data:{items:[]},fetchedAt:new Date(now).toISOString(),error:{message:'Error'}};assert.equal(core.resourceState(e,60000,now).state,'stale');assert.equal(core.resourceState({},60000,now).state,'unavailable');
});
test('el XML solar conserva ausencias y convierte correctamente GMT',()=>{
 const r=core.parseSolar('<solar><solardata><updated>26 Dec 2026 0900 GMT</updated><muf>NoRpt</muf><solarwind>459.2</solarwind><band name="20m" time="day">Good</band></solardata></solar>');assert.equal(r.publishedAt,'2026-12-26T09:00:00.000Z');assert.equal(r.muf,null);assert.equal(r.solarWind,459.2);assert.equal(r.bands[0].condition,'Good');
});
test('la caché conserva la respuesta anterior y marca el fallo',async()=>{
 const {resource}=require('./server.cjs');const key='check-fallback-'+process.pid;const spec={ttl:1,name:'Prueba local',url:'about:blank'};
 await resource(key,{spec,loader:async()=>({value:42})});await new Promise(r=>setTimeout(r,6));
 const result=await resource(key,{spec,loader:async()=>{throw new Error('Fallo simulado sin petición externa');}});
 assert.equal(result.data.value,42);assert.equal(result.state,'stale');assert.match(result.label,/Copia guardada/);
});
test('el intervalo solar se respeta después de cargar una caché persistida',async()=>{
 const key='check-hourly-'+process.pid,cache=path.resolve(__dirname,'../../work/mapa-cache');fs.mkdirSync(cache,{recursive:true});
 fs.writeFileSync(path.join(cache,key+'.json'),JSON.stringify({attemptedAt:new Date().toISOString(),error:{message:'Intento anterior fallido'}}));
 let calls=0;const {resource}=require('./server.cjs');const result=await resource(key,{spec:{ttl:3600000,minAttempt:3600000,name:'Prueba',url:'about:blank'},loader:async()=>{calls++;return{};}});
 assert.equal(calls,0);assert.equal(result.state,'unavailable');
});
test('el radar admite rutas firmadas actuales y rechaza servidores ajenos',()=>{
 const data={host:'https://tilecache.rainviewer.com',generated:1798279200,radar:{past:[{time:1798279200,path:'/v2/radar/ffadec8ef499'}],nowcast:[{time:1798279800,path:'/v2/radar/future1'}]}};
 const r=providers.parseRadar(data);assert.equal(r.frames.length,1);assert.equal(r.forecast,false);assert.equal(r.latestAt,'2026-12-26T10:00:00.000Z');assert.throws(()=>providers.parseRadar({...data,host:'https://otro.example'}));
});
test('un portal de bomberos bloqueado nunca se interpreta como cero salidas',()=>{
 assert.throws(()=>providers.parseFire('<html><script src="/TSPD/test"></script>Please enable JavaScript. Your support ID is:</html>'),/comprobación/);
 const html='<section id="portlet_IYBIWBOC"><strong>3</strong><strong>6662</strong><ul id="_IYBIWBOC_salidas"><li><h3>FUGA DE GAS - GUEÑES</h3></li></ul></section>';
 const r=providers.parseFire(html);assert.equal(r.total,1);assert.equal(r.sinceEight,3);assert.equal(r.items[0].place,'GUEÑES');
});
test('mareas: las filas nulas y el nivel antiguo no dan un estado actual',()=>{
 const now=Date.parse('2026-12-26T10:00:00Z'),raw={table:{columnNames:['time','a_sT_15'],rows:[['2026-12-26T07:00:00Z',2000],['2026-12-26T07:30:00Z',1000],['2026-12-26T09:30:00Z',null]]}};
 const r=providers.parseErddap(raw,now);assert.equal(r.level,1);assert.equal(r.observedAt,'2026-12-26T07:30:00Z');assert.equal(r.outdated,true);assert.equal(r.trend,'Sin estado actual');
});
test('mareas: la tendencia requiere datos recientes separados 20 minutos',()=>{
 const now=Date.parse('2026-12-26T10:00:00Z'),r=providers.tideSummary([{time:'2026-12-26T09:30:00Z',value:1},{time:'2026-12-26T09:50:00Z',value:1.2}],now);assert.equal(r.trend,'Subiendo');
});
test('Puertos: conserva solo medidas válidas y las fechas UTC',()=>{
 const ascii='Dataset {}\n-------------------\nTIME[3]\n28118, 28118.00694444444, 28118.01388888889\n\nSLEV[3][1]\n[0], 1.1\n[1], 99999.0\n[2], 1.3\n\nSLEV_QC[3][1]\n[0], 1\n[1], 9\n[2], 4\n\n';
 const r=providers.parsePuertosAscii(ascii,Date.parse('2026-12-26T00:30:00Z'));assert.equal(r.history.length,1);assert.equal(r.level,1.1);assert.equal(r.observedAt,'2026-12-26T00:00:00.000Z');
});
test('aire: ignora mediciones futuras, conserva ceros y el índice publicado',()=>{
 const raw=[{date:'2026-12-26T08:00:00Z',station:[{id:'55',airQualityStation:'Buena',measurements:[{name:'CO',value:0,unit:'mg/m3'},{name:'NO2',value:null}]}]},{date:'2026-12-26T22:00:00Z',station:[{id:'55',measurements:[{name:'CO',value:50}]}]}];
 const r=providers.parseAirReadings(raw,'55',Date.parse('2026-12-26T10:00:00Z'));assert.equal(r.quality,'Buena');assert.equal(r.measurements.length,1);assert.equal(r.measurements[0].value,0);
});
test('avisos: un fichero desconocido o vacío nunca significa ausencia de alertas',()=>{
 assert.throws(()=>providers.parseAlerts('Error'));assert.throws(()=>providers.parseAlerts(''));
 assert.equal(providers.parseAlerts('<div class="widget-meteoadversa without-alerts">No hay meteoalertas para los próximos 3 días</div>').confirmedNone,true);
 const alert=providers.parseAlerts('<div class="widget-meteoadversa">Alerta naranja. Viento. 26/12, 12:00–18:00.</div>');assert.equal(alert.items[0].level,'orange');assert.match(alert.items[0].text,/12:00/);
});
test('sismos: aplica ventana de 24 horas, límite territorial y tiempos futuros',()=>{
 const now=Date.parse('2026-12-26T10:00:00Z'),make=(id,time,lat=43.263,lon=-2.935)=>[id,time,lat,lon,1.7,'mbLg','','Bilbao',null,null,null,null,5,0];
 const r=providers.parseQuakes({ign:[make('a',now-3600000),make('viejo',now-86400001),make('futuro',now+1),make('fuera',now-1000,42.81,-1.64)]},boundary,now);assert.equal(r.total,1);assert.equal(r.items[0].id,'a');
});
test('NOAA: G3 reciente avisa; datos antiguos y actividad fuera de Euskadi no',()=>{
 const now=Date.parse('2026-12-26T10:00:00Z'),kp=[{time_tag:'2026-12-26T09:00:00',Kp:7}],aurora={'Observation Time':'2026-12-26T09:40:00Z','Forecast Time':'2026-12-26T10:30:00Z',coordinates:[[357,43,0],[358,43,0],[0,70,95]]};
 const r=providers.parseSpace(kp,aurora,now);assert.equal(r.alertGeomagnetic,true);assert.equal(r.alertAuroral,false);assert.equal(r.aurora.score,0);
 const old=providers.parseSpace(kp,aurora,now+86400000);assert.equal(old.alertGeomagnetic,false);assert.equal(old.alertAuroral,false);
 const local=providers.parseSpace(null,{...aurora,coordinates:[[357,43,15]]},now);assert.equal(local.alertAuroral,true);
});
