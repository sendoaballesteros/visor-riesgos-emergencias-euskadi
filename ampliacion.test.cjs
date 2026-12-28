const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const domain=require('./public/domain.js'),core=require('./core.cjs'),providers=require('./providers.cjs'),connectors=require('./connectors.cjs');
const boundary=JSON.parse(fs.readFileSync(path.join(__dirname,'public/data/euskadi.geojson')));
test('lecturas de servidor y estático conservan ceros y descartan centinelas marinos',()=>{
 const raw={a:{name:'significant_height',data:{s:{'12:00':-7999,'12:10':0,'12:20':null}}},b:{name:'max_speed',data:{s:{'12:00':2}}},c:{name:'sea_temperature',data:{s:{'12:00':-7999}}}};
 assert.deepEqual(domain.readings(raw,'2026-12-26'),core.parseReadings(raw,'2026-12-26'));assert.equal(domain.readings(raw,'2026-12-26').measurements.length,2);assert.equal(domain.readings(raw,'2026-12-26').measurements[0].value,0);
});
test('UVI clasifica límites y distingue ausencia de cero',()=>{
 assert.equal(domain.uv(null).rank,null);assert.equal(domain.uv(0).rank,0);for(const[n,rank]of [[3,1],[6,2],[8,3],[11,4]])assert.equal(domain.uv(n).rank,rank);
});
test('La tarjeta de Euskalmet conserva el mayor nivel oficial publicado',()=>{const now=Date.parse('2026-12-27T21:00:00Z'),source=levels=>({state:'available',fetchedAt:new Date(now).toISOString(),data:{items:levels.map(level=>({level}))}});for(const[levels,expected]of [[['yellow'],'yellow'],[['yellow','orange'],'orange'],[['orange','red','yellow'],'red']]){const r=domain.weatherAlerts(source(levels),now);assert.equal(r.className,expected);assert.equal(r.level,expected);}assert.equal(domain.weatherAlerts(source(['desconocido']),now).className,'unknown');});
test('La tarjeta de Euskalmet no colorea una copia antigua o fallida como aviso actual',()=>{const now=Date.parse('2026-12-27T21:00:00Z'),s={state:'available',fetchedAt:new Date(now).toISOString(),data:{items:[{level:'red'}]}};for(const changed of [{...s,state:'stale'},{...s,state:'error'},{...s,fetchedAt:new Date(now-660000).toISOString()},{...s,fetchedAt:new Date(now+180000).toISOString()},{...s,fetchedAt:null}])assert.equal(domain.weatherAlerts(changed,now).className,'unknown');assert.equal(domain.weatherAlerts(null,now).className,'unknown');assert.equal(domain.weatherAlerts({...s,data:{items:[],confirmedNone:true}},now).className,'clear');assert.equal(domain.weatherAlerts({...s,data:{items:[]}},now).className,'unknown');});
test('tráfico sin referencia, futuro o antiguo se dibuja desconocido',()=>{
 const now=Date.now(),p={speed:20,freeFlowSpeed:100,observedAt:new Date(now).toISOString()};assert.equal(domain.traffic(p,now).code,'heavy');assert.equal(domain.traffic({...p,freeFlowSpeed:null},now).code,'unknown');assert.equal(domain.traffic({...p,observedAt:new Date(now-660000).toISOString()},now).code,'unknown');assert.equal(domain.traffic({...p,observedAt:new Date(now+120000).toISOString()},now).code,'unknown');
});
test('DEA no transforma un horario libre o ausente en acceso confirmado',()=>{
 assert.equal(domain.availability({hours:'24 horas'}).code,'24h');assert.equal(domain.availability({hours:'L-V 9:00-20:00'}).code,'unknown');assert.equal(domain.availability({}).code,'unknown');assert.equal(domain.availability({hours:'24 horas',temporaryUnavailable:true}).code,'unavailable');
});
test('horario Europe/Madrid respeta el salto y la repetición DST',()=>{
 const f=t=>new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(new Date(t));assert.equal(f('2026-03-29T00:59:59Z'),'01:59:59');assert.equal(f('2026-03-29T01:00:00Z'),'03:00:00');assert.equal(f('2026-10-25T00:30:00Z'),'02:30:00');assert.equal(f('2026-10-25T01:30:00Z'),'02:30:00');
});
test('ámbito sísmico admite entorno explícito y sigue rechazando fechas futuras',()=>{
 const now=Date.now(),raw={ign:[['a',now-1000,42.8125,-1.6458,1.5],['b',now+1000,42.85,-2.67,1]]};assert.equal(providers.parseQuakes(raw,boundary,now).items.length,0);const regional=providers.parseQuakes(raw,boundary,now,150).items;assert.equal(regional.length,1);assert.equal(regional[0].inside,false);assert.ok(regional[0].distanceKm>0&&regional[0].distanceKm<150);
});
test('V16 conserva solo referencias explícitas activas y con fechas coherentes',()=>{
 const now=Date.now(),record=(ref,start,status='active')=>`<sit:situationRecord><sit:situationRecordCreationReference>${ref}</sit:situationRecordCreationReference><com:overallStartTime>${new Date(start).toISOString()}</com:overallStartTime><com:validityStatus>${status}</com:validityStatus><loc:latitude>42.85</loc:latitude><loc:longitude>-2.67</loc:longitude></sit:situationRecord>`;
 const r=connectors.parseV16(record('V16_a',now-10000)+record('V16_b',now+120000)+record('otro',now-10000)+record('V16_c',now-10000,'suspended'),core,boundary,now);assert.equal(r.items.length,1);assert.equal(r.items[0].id,'V16_a');assert.equal(r.futureRecords,1);
});
test('CSV vacío conserva esquema y observación astronómica exige datos',()=>{
 assert.equal(connectors.parseCsv('latitude,longitude,acq_date\n').records.length,0);assert.equal(domain.observing({},-20,.2).score,null);assert.equal(domain.observing({cloud_cover:0,visibility:20000,relative_humidity_2m:50,precipitation:0,wind_gusts_10m:5},5,.2).score,0);
});
function alertsFixture(){const elements=new Map(),storage=new Map(),sources={},records=[];const elem=()=>({textContent:'',className:'',append(){},querySelectorAll(){return[];}});const context={console,Date,JSON,Number,Math,Set,Map,Array,String,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},sources,sourceLinks:{quakes:'https://example.org',space:'https://www.swpc.noaa.gov/'},MapDomain:domain,Platform:{prefs:{minSeverity:1,categories:{},sound:false,notifications:false},currentBoard:'map',inScope:q=>q.inside===true,requestRender(){}},BoardViews:{},document:{addEventListener(){},createElement:elem},window:{addEventListener(){}},$:s=>{if(!elements.has(s))elements.set(s,elem());return elements.get(s);},esc:s=>String(s??''),dateTime:s=>s,fmt:String};vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(__dirname,'public/alert-center.js'),'utf8'),context);return {center:context.window.AlertCenter,sources};}
test('alertas deduplican, conservan lectura y no resuelven por fallo de fuente',()=>{
 const {center,sources}=alertsFixture(),now=Date.now();sources.quakes={state:'available',fetchedAt:new Date(now).toISOString(),data:{items:[{id:'q',inside:true,time:new Date(now-1000).toISOString(),magnitude:1.5,place:'Prueba de unidad',url:'https://example.org'}]}};center.update();assert.equal(center.records.length,1);center.records[0].read=true;center.update();assert.equal(center.records.length,1);assert.equal(center.records[0].read,true);sources.quakes.state='stale';center.update();assert.equal(center.records[0].status,'unconfirmed');sources.quakes.state='available';sources.quakes.data.items=[];center.update();assert.equal(center.records[0].status,'resolved');
});
test('indicadores NOAA antiguos no disparan avisos S/R',()=>{
 const {center,sources}=alertsFixture();sources.spaceScales={state:'available',fetchedAt:new Date().toISOString(),data:{scales:{'0':{DateStamp:'2020-01-01',TimeStamp:'00:00:00',S:{Scale:'5'},R:{Scale:'5'}}}}};center.update();assert.equal(center.records.length,0);
});
