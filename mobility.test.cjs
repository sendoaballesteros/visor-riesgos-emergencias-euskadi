'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),m=require('./mobility.cjs'),{parseSpace}=require('./providers.cjs');
const now=Date.parse('2026-12-26T18:00:00Z');
test('Metro excluye avisos retirados y futuros, conserva la hora original y deduplica',()=>{
 const row={id:1,title_es:'Ascensor de Santutxu fuera de servicio',is_published:'1',created_at:'2026-12-26 15:35:13',publish_start_date:'2026-12-26 15:00:00'};
 const r=m.parseMetro({data:[row,row,{...row,id:2,finished_at:'2026-12-26 16:00:00'},{...row,id:3,is_published:'0'},{...row,id:4,publish_start_date:'2026-12-27 01:00:00'}]},now);
 assert.equal(r.length,1);assert.equal(r[0].category,'access');assert.equal(r[0].publishedAt,row.created_at);assert.equal(r[0].validity,'unconfirmed');
});
test('Un cambio de formato no se interpreta como ausencia de afecciones',()=>{assert.throws(()=>m.parseMetro({data:null}));assert.throws(()=>m.parseDbus('<html>Acceso denegado</html>'));assert.throws(()=>m.parseAlava('<html>Portal</html>'));});
test('Dbus conserva líneas y fecha y excluye promociones del listado',()=>{
 const article=(id,url,title)=>`<article id="post-${id}"><div class="date">18 Diciembre, 2026</div><h2 class="loop-title"><a href="${url}">${title}</a></h2><p>Cambio definitivo</p></article>`;
 const r=m.parseDbus(article(1,'https://dbus.eus/es/avisos/cambio/','Líneas 26-41-B4: modificaciones')+article(2,'https://dbus.eus/es/noticias/premio/','Premio'),now);
 assert.equal(r.length,1);assert.deepEqual(r[0].routes,['26','41','B4']);assert.equal(r[0].publishedAt,'2026-12-18');assert.equal(r[0].validity,'permanent');
});
test('Alavabus distingue intervalos con cambio de año, finalizados y próximos',()=>{
 const row=(id,title)=>`<section class="bloque-aviso"><span class="fecha-aviso">21/12/2026</span><a href="https://alavabus.eus/es/web/alavabus/-/${id}" class="titulo-aviso">${title}</a></section>`;
 const r=m.parseAlava(row(1,'Del 22/12/2026 al 07/01/2027 cambio parada')+row(2,'Del 20/12/2026 al 21/12/2026 desvío')+row(3,'Del 28/12/2026 al 30/12/2026 cambio parada'),now);
 assert.deepEqual(r.map(i=>i.validity),['dated','ended','upcoming']);assert.equal(r[0].end,'2027-01-07');assert.equal(r[0].publishedAt,'2026-12-21');
});
test('Dbus admite la fecha abreviada que publica su listado',()=>{const r=m.parseDbus('<article id="post-1"><div class="date">4 Mar, 2026</div><h2><a href="https://dbus.eus/es/avisos/txara/">Traslado Txara</a></h2></article>',now);assert.equal(r[0].publishedAt,'2026-03-04');});
test('Fallo de un operador conserva los otros y comunica cobertura parcial',async()=>{
 const sources={},loaders={};m.register({sources,loaders,getRemote:async url=>{if(url.includes('dbus.eus'))throw Error('HTTP 503');if(url.includes('cms.metro'))return {text:JSON.stringify({data:[]})};if(url.includes('s3.eu'))return {text:'<Siri><ResponseTimestamp>'+new Date().toISOString()+'</ResponseTimestamp><Situations/></Siri>'};if(url.includes('gtfsrt'))return {text:JSON.stringify({header:{gtfsRealtimeVersion:'2.0',timestamp:Math.floor(Date.now()/1000)},entity:[]})};return {text:'<p>No hay avisos</p>'};}});
 const d=await loaders.mobility();assert.equal(d.schemaVersion,sources.mobility.schemaVersion);assert.equal(d.operators.length,5);assert.equal(d.operators.find(o=>o.id==='dbus').state,'unavailable');assert.equal(d.warnings.length,1);assert.deepEqual(d.items,[]);
});
test('Alavabus retira de la selección actual los eventos de día único y no confunde un nuevo emplazamiento con un cierre',()=>{
 const row=(id,title)=>`<section class="bloque-aviso"><span class="fecha-aviso">15/12/2026</span><a href="https://alavabus.eus/es/web/alavabus/-/${id}" class="titulo-aviso">${title}</a></section>`;
 const r=m.parseAlava(row(1,'20/12/2026. Media Maratón. Afecciones en paradas')+row(2,'21/12/2026 Nueva parada Buesa Arena')+row(3,'Nuevos espacios web de información'),now);
 assert.equal(r.length,2);assert.equal(r[0].validity,'ended');assert.equal(r[1].validity,'unconfirmed');assert.equal(r[1].end,null);
});
test('Kp elimina valores imposibles y futuros, preserva huecos y fecha de cada muestra',()=>{
 const r=parseSpace([{Kp:2,time_tag:'2026-12-25T18:00:00'},{Kp:3,time_tag:'2026-12-26T12:00:00'},{Kp:4,time_tag:'2026-12-26T15:00:00'},{Kp:4,time_tag:'2026-12-26T15:00:00'},{Kp:9,time_tag:'2026-12-27T00:00:00'},{Kp:10,time_tag:'2026-12-26T18:00:00'},{Kp:-1,time_tag:'2026-12-26T18:00:00'},{Kp:'',time_tag:'2026-12-26T18:00:00'}],null,now);
 assert.equal(r.kp.value,4);assert.equal(r.kp.history.length,3);assert.equal(r.kp.history.at(-1).time,'2026-12-26T15:00:00.000Z');assert.equal(r.kp.history[1].value,3);
});
test('Kp no rejuvenece una referencia antigua y rechaza una serie sin datos válidos',()=>{assert.equal(parseSpace([{Kp:3,time_tag:'2026-12-25T00:00:00'}],null,now).kp.outdated,true);assert.throws(()=>parseSpace([{Kp:12,time_tag:'2026-12-26T15:00:00'}],null,now));});
test('Bizkaibus agrupa el mismo aviso por líneas y distingue vigencia futura de publicación',()=>{
 const row=line=>'<PtSituationElement><ValidityPeriod><StartTime>2026-12-27T08:30:00+01:00</StartTime><EndTime>2026-12-27T23:59:00+01:00</EndTime></ValidityPeriod><Summary xml:lang="eu">Aldaketa</Summary><Summary xml:lang="es">Incidencia</Summary><Description xml:lang="eu">Geralekua</Description><Description xml:lang="es">TRASLADO EN BERMEO: Parada trasladada.</Description><LineRef>'+line+'</LineRef></PtSituationElement>',r=m.parseBizkaibus('<Siri><Situations>'+row('3524')+row('3527')+'</Situations></Siri>',now);
 assert.equal(r.items.length,1);assert.deepEqual(r.items[0].routes,['3524','3527']);assert.equal(r.items[0].validity,'upcoming');assert.equal(r.items[0].start,'2026-12-27T07:30:00.000Z');assert.equal(r.items[0].publishedAt,null);assert.match(r.items[0].title,/BERMEO/);assert.equal(r.feedAt,null);assert.equal(r.warnings.length,1);
});
test('Renfe filtra con rutas y estaciones verificadas y conserva fecha de fichero sin inventar fecha individual',()=>{
 const alert=(id,refs)=>({id,alert:{informedEntity:refs,activePeriod:[{start:String(now/1000-3600),end:String(now/1000+3600)}],descriptionText:{translation:[{language:'es',text:'Ascensor fuera de servicio'}]}}}),r=m.parseRenfe({header:{gtfsRealtimeVersion:'2.0',timestamp:String(now/1000)},entity:[alert('bilbao',[{routeId:'60T0001C1'}]),alert('donostia',[{routeId:'61T0001C1'}]),alert('station',[{stopId:'13118'}]),alert('madrid',[{routeId:'10T0001C1'}]),alert('unlocated',[{agencyId:'RENFE'}])]},now);
 assert.equal(r.items.length,3);assert.equal(r.warnings.length,0);assert.equal(r.feedAt,new Date(now).toISOString());assert.deepEqual(r.items[0].routes,['Bilbao · C1']);assert.equal(r.items[0].publishedAt,null);assert.equal(r.items[0].validity,'dated');assert.deepEqual(r.items[2].stops,['Abaroa-San Miguel']);
});
test('La fecha exacta de vigencia distingue avisos de la misma jornada y un fichero antiguo no parece actual',()=>{
 const a=m.item('test','a','Obras','https://example.org',null,'',now,{start:'2026-12-26T19:00:00Z',end:'2026-12-26T20:00:00Z'}),b=m.item('test','b','Obras','https://example.org',null,'',now,{end:'2026-12-26T17:00:00Z'});assert.equal(a.validity,'upcoming');assert.equal(b.validity,'ended');
 const r=m.parseRenfe({header:{gtfsRealtimeVersion:'2.0',timestamp:(now-3600000)/1000},entity:[]},now);assert.equal(r.warnings.length,1);assert.match(r.warnings[0],/15 minutos/);assert.throws(()=>m.parseRenfe({entity:[]}));assert.throws(()=>m.parseBizkaibus('<html>Bloqueado</html>'));
});
