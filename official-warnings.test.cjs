'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const D=require('./public/official-warnings-data.js'),B=require('./official-warnings.cjs'),I=require('./public/initial-state.js'),Share=require('./public/share-view-data.js');
const now=Date.parse('2027-01-02T12:00:00Z'),url='https://feeds.meteoalarm.org/api/v1/warnings/feeds-spain/12345678-1234-1234-1234-123456789abc';
function feed(entries=''){return '<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom" xmlns:cap="urn:oasis:names:tc:emergency:cap:1.2"><updated>2027-01-02T11:59:00Z</updated>'+entries+'</feed>';}
function entry(name='Bizkaia litoral',extra=''){return '<entry><cap:identifier>one</cap:identifier><cap:areaDesc>'+name+'</cap:areaDesc><cap:status>Actual</cap:status><cap:scope>Public</cap:scope><link type="application/cap+xml" href="'+url+'"/>'+extra+'</entry>';}
function cap({id='one',type='Alert',reference='',level=2,from='2027-01-02T11:00:00+00:00',to='2027-01-02T14:00:00+00:00',language='es-ES',area='Bizkaia litoral',sent='2027-01-02T10:00:00+00:00',status='Actual'}={}){
 return '<alert xmlns="urn:oasis:names:tc:emergency:cap:1.2"><identifier>'+id+'</identifier><sender>http://www.aemet.es</sender><sent>'+sent+'</sent><status>'+status+'</status><msgType>'+type+'</msgType><scope>Public</scope><references>'+reference+'</references>'+(type==='Cancel'?'':'<info><language>'+language+'</language><event>Aviso de prueba</event><severity>Moderate</severity><urgency>Expected</urgency><certainty>Likely</certainty><onset>'+from+'</onset><expires>'+to+'</expires><senderName>AEMET</senderName><headline>Texto original &amp; prueba</headline><description><![CDATA[Descripción <literal>.]]></description><instruction>Recomendación de prueba.</instruction><parameter><valueName>awareness_level</valueName><value>'+level+'; test</value></parameter><area><areaDesc>'+area+'</areaDesc></area></info>')+'</alert>';
}
const item=options=>D.parseCAP(cap(options),now).items[0],source=items=>({key:'meteoWarnings',fetchedAt:new Date(now-60000).toISOString(),state:'available',data:{schemaVersion:1,items,warnings:[]}});
test('Atom accepts a confirmed empty feed and exact official Basque zones, rejecting HTML and unexpected sources',()=>{
 assert.equal(D.parseFeed(feed(),now).entries.length,0);assert.equal(D.parseFeed(feed(entry()),now).entries[0].zoneId,'754801');
 assert.equal(D.parseFeed(feed(entry('Costa - Gipuzkoa litoral')),now).entries[0].zoneId,'752001C');
 assert.equal(D.parseFeed(feed(entry('Madrid')),now).entries.length,0);
 assert.match(D.parseFeed(feed(entry('Bizkaia desconocida')),now).warnings[0],/sin correspondencia/);
 assert.throws(()=>D.parseFeed('<html>Sin servicio</html>',now));assert.throws(()=>D.parseFeed(feed().replace('11:59:00','13:00:00'),now));
 assert.equal(D.parseFeed(feed(entry().replace(url,'https://evil.test/payload')),now).entries.length,0);
 for(const bad of ['http://feeds.meteoalarm.org/api/v1/warnings/feeds-spain/12345678-1234-1234-1234-123456789abc',url+'?x=1',url+'#test','https://user:pass@feeds.meteoalarm.org'+new URL(url).pathname])assert.equal(D.capURL(bad),null);
});
test('CAP preserves Spanish text, issuer, warning level and explicit times; English duplicates do not create warnings',()=>{
 const xml=cap(),data=D.parseCAP(xml.replace('</alert>',xml.match(/<info>[\s\S]*<\/info>/)[0].replace('es-ES','en-GB')+'</alert>'),now);
 assert.equal(data.items.length,1);const i=data.items[0];assert.equal(i.original.headline,'Texto original & prueba');assert.equal(i.original.description,'Descripción <literal>.');assert.equal(i.original.instruction,'Recomendación de prueba.');assert.equal(i.original.senderName,'AEMET');assert.equal(i.onset,'2027-01-02T11:00:00.000Z');assert.equal(i.level,2);
});
test('Invalid CAP dates, sender, missing Spanish text and unsupported levels cannot become a no-warning result',()=>{
 for(const change of [{language:'en-GB'},{level:9},{from:'2027-01-02T11:00:00'},{from:'2027-02-31T11:00:00Z'},{to:'2027-01-02T09:00:00Z'},{sent:'2027-01-02T13:00:00Z'}])assert.throws(()=>D.parseCAP(cap(change),now));
 assert.throws(()=>D.parseCAP(cap().replace('http://www.aemet.es','https://other.test'),now));assert.throws(()=>D.parseCAP('<!DOCTYPE alert>'+cap(),now));
 assert.equal(D.parseCAP(cap({status:'Test'}),now).items.length,0);
});
test('Update and Cancel remove their referenced warning, and duplicated Atom messages do not multiply warnings',()=>{
 const a=D.parseCAP(cap(),now),b=D.parseCAP(cap({id:'two',type:'Update',reference:'http://www.aemet.es,one,2027-01-02T10:00:00Z',level:3}),now),c=D.parseCAP(cap({id:'three',type:'Cancel',reference:'http://www.aemet.es,two,2027-01-02T10:00:00Z'}),now);
 assert.equal(D.combine([a,a]).length,1);assert.deepEqual(D.combine([a,b]).map(i=>i.level),[3]);assert.equal(D.combine([a,b,c]).length,0);
});
test('Validity is end-exclusive, with current levels taking priority over a more severe future warning',()=>{
 const yellow=item(),future=item({id:'future',level:4,from:'2027-01-02T13:00:00Z'}),expired=item({id:'old',from:'2027-01-01T10:00:00Z',to:'2027-01-02T12:00:00Z'});
 const d=D.describe(source([yellow,future,expired]),now);assert.equal(d.byZone.length,1);assert.equal(d.byZone[0].level,2);assert.equal(d.byZone[0].phase,'active');assert.equal(d.active,1);assert.equal(d.upcoming,1);assert.equal(D.phase(expired,now),'expired');assert.equal(D.phase(yellow,Date.parse(yellow.onset)),'active');
 const next=D.describe(source([future]),now);assert.equal(next.byZone[0].level,4);assert.equal(next.byZone[0].phase,'upcoming');
 assert.equal(D.describe(source([yellow,item({id:'orange',level:3})]),now).byZone[0].level,3);
 assert.deepEqual(Object.keys(D.levels),['2','3','4']);
});
test('Data is not coloured on failed, old, absent or invalid queries; a fresh empty response is distinguished',()=>{
 const s=source([item()]);assert.equal(D.describe(s,now).fresh,true);
 for(const bad of [{...s,error:{message:'Offline'}},{...s,fetchedAt:new Date(now-600000).toISOString()},{...s,fetchedAt:new Date(now+180000).toISOString()},{...s,data:null}]){const d=D.describe(bad,now);assert.equal(d.fresh,false);assert.equal(d.byZone.length,0);assert.doesNotMatch(d.status,/Sin avisos vigentes/);}
 assert.match(D.describe(source([]),now).status,/Sin avisos vigentes/);
 const partial=source([]);partial.data.warnings=['No se pudo leer un aviso'];assert.match(D.describe(partial,now).status,/parcial/);assert.doesNotMatch(D.describe(partial,now).status,/Sin avisos/);
});
test('Collector only requests matching Basque CAPs once, including multiple areas, with bounded concurrency',async()=>{
 const requested=[],pool=async(items,limit,fn)=>{assert.equal(limit,3);return Promise.all(items.map(fn));},xml=cap().replace('</info>','<area><areaDesc>Bizkaia interior</areaDesc></area></info>');
 const data=await B.collect(async target=>{requested.push(target);return {text:target===D.FEED?feed(entry()+entry('Bizkaia interior')+entry('Madrid')):xml,finalUrl:target};},pool,now);
 assert.deepEqual(requested,[D.FEED,url]);assert.equal(data.items.length,2);assert.equal(data.warnings.length,0);assert.equal(data.items[0].capUrl,url);assert.equal(data.latestIssuedAt,'2027-01-02T10:00:00.000Z');
});
test('Collector rejects broken CAP responses and unexpected redirects, while retaining explicit partial failures',async()=>{
 const pool=(items,limit,fn)=>Promise.all(items.map(fn));
 await assert.rejects(B.collect(async target=>({text:target===D.FEED?feed(entry()):'<html>Unavailable</html>',finalUrl:target}),pool,now),/ningún aviso/);
 await assert.rejects(B.collect(async()=>({text:feed(),finalUrl:'https://other.test/'}),pool,now),/Redirección/);
 const empty=await B.collect(async()=>({text:feed()}),pool,now);assert.equal(empty.confirmedEmpty,true);
 const partial=await B.collect(async()=>({text:feed(entry('Bizkaia desconocida'))}),pool,now);assert.equal(partial.confirmedEmpty,false);assert.equal(partial.warnings.length,1);
});
test('Official zone geometry uses nine unique WGS84 zones and keeps the coastal areas separate from land',()=>{
 const json=JSON.parse(fs.readFileSync(path.join(__dirname,'public/data/aemet-warning-zones.geojson'))),ids=json.features.map(f=>f.id).sort();
 assert.deepEqual(ids,D.zones.map(([id])=>id).sort());assert.equal(new Set(ids).size,9);assert.equal(json.sourceCRS,'EPSG:32630');assert.match(json.license,/AEMET/);
 function coordinates(c){if(typeof c[0]==='number'){assert.ok(c[0]>-4&&c[0]<-1);assert.ok(c[1]>42&&c[1]<44);return;}c.forEach(coordinates);}
 for(const f of json.features){assert.ok(['Polygon','MultiPolygon'].includes(f.geometry.type));coordinates(f.geometry.coordinates);assert.equal(f.properties.coastal,f.id.endsWith('C'));}
 const core=require('./core.cjs');for(const [lon,lat,id]of [[-2.935,43.263,'754802'],[-1.982,43.318,'752001'],[-2.672,42.85,'750102'],[-3.01,43.35,'754801']])assert.equal(core.insideBoundary(lat,lon,{type:'FeatureCollection',features:json.features.filter(f=>f.id===id)}),true);
});
test('The new layer starts off, is cleared by RESET and round-trips through shared links',()=>{
 assert.equal(I.defaults().layers.meteoWarnings,false);assert.equal(I.startup({layers:{meteoWarnings:true}}).layers.meteoWarnings,false);
 assert.equal(I.selectiveReset({layers:{meteoWarnings:true}},{map:true}).layers.meteoWarnings,false);
 const link=Share.build('https://example.test/visor/',{board:'map',placeId:'bilbao',layers:['meteoWarnings'],base:'callejero',scope:150,territory:'all',municipality:'all',viewport:{lat:43.2,lon:-2.9,zoom:10}},'1.7.2');assert.deepEqual(Share.parse(link).state.layers,['meteoWarnings']);
});
test('Phenomenon filtering uses the official CAP code, independently of the warning text and language',()=>{
 const reading=code=>({original:{event:'Viento en el litoral',parameters:{awareness_type:code}}});
 for(const [code,id]of [['1; Wind','1'],['7; coastalevent','7'],['10; Rain','10'],['12; flooding','12'],['13; rain-flood','13'],['14; Marine-Hazard','14'],['15; Drought','15']])assert.equal(D.phenomenon(reading(code)),id);
 for(const code of [undefined,'','11; unknown','99; New type','1abc; broken'])assert.equal(D.phenomenon(reading(code)),'other');
 assert.equal(D.phenomenon({original:{event:'Aviso de viento'}}),'other');
 assert.deepEqual(D.normalizeFilters(),{phenomenon:'all',period:'all'});
 for(const invalid of [null,[],{phenomenon:'__proto__'},{phenomenon:1},{period:'upcoming'}])assert.throws(()=>D.normalizeFilters(invalid,true));
 assert.deepEqual(D.normalizeFilters({phenomenon:'removed',period:'wrong'}),{phenomenon:'all',period:'all'});
});
test('Combined phenomenon and period filters determine polygon levels, popup items and counters without changing the source',()=>{
 const typed=(options,code)=>{const value=item(options);value.original.parameters.awareness_type=code;return value;};
 const rain=typed({id:'rain'},'10; Rain'),wind=typed({id:'wind',level:4},'1; Wind'),futureRain=typed({id:'future-rain',level:3,from:'2027-01-02T13:00:00Z'},'10; Rain'),s=source([rain,wind,futureRain]),before=JSON.stringify(s);
 const rainAll=D.describe(s,now,{phenomenon:'10',period:'all'});assert.equal(rainAll.byZone[0].level,2);assert.deepEqual(rainAll.byZone[0].items.map(i=>i.identifier),['rain','future-rain']);assert.equal(rainAll.active,1);assert.equal(rainAll.upcoming,1);
 const rainActive=D.describe(s,now,{phenomenon:'10',period:'active'});assert.deepEqual(rainActive.byZone[0].items.map(i=>i.identifier),['rain']);assert.equal(rainActive.upcoming,0);assert.equal(rainActive.hiddenUpcoming,1);
 const windOnly=D.describe(s,now,{phenomenon:'1',period:'active'});assert.equal(windOnly.byZone[0].level,4);assert.deepEqual(windOnly.byZone[0].items.map(i=>i.identifier),['wind']);assert.equal(JSON.stringify(s),before);
});
test('An empty filtered result is explained without confusing it with unavailable or partial data',()=>{
 const future=item({from:'2027-01-02T13:00:00Z'});future.original.parameters.awareness_type='7; coastalevent';const s=source([future]),f={phenomenon:'7',period:'active'};
 const d=D.describe(s,now,f);assert.equal(d.byZone.length,0);assert.equal(d.active,0);assert.equal(d.upcoming,0);assert.match(d.status,/seleccionados/);assert.match(d.status,/1 aviso próximo/);
 assert.match(D.describe(s,now,{phenomenon:'10',period:'all'}).status,/seleccionados/);
 assert.match(D.describe({...s,error:{message:'Offline'}},now,f).status,/pendiente o antigua/);
 assert.match(D.describe({...s,state:'partial'},now,f).status,/parcial/);
 assert.match(D.describe({data:null},now,f).status,/Sin datos/);
});
test('A map RESET restores both warning filters, while a settings-only RESET preserves them',()=>{
 const saved={warningFilters:{phenomenon:'7',period:'active'},layers:{meteoWarnings:true}};
 assert.deepEqual(I.selectiveReset(saved,{map:true}).warningFilters,{phenomenon:'all',period:'all'});
 assert.deepEqual(I.selectiveReset(saved,{settings:true}).warningFilters,saved.warningFilters);
 assert.equal(I.defaults().layers.meteoWarnings,false);
});
