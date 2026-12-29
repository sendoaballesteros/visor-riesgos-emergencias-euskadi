'use strict';
const fs=require('node:fs/promises'),path=require('node:path');
const root=path.resolve(__dirname,'..');
process.env.EUSKADI_CACHE_DIR=process.env.EUSKADI_CACHE_DIR||path.join(root,'.runtime-cache');
const backend=require('../server.cjs');
const output=path.resolve(root,process.env.EUSKADI_DATA_DIR||'public/data/live');
const origin=process.env.EUSKADI_COLLECT_FROM_URL;
async function local(pathname){const url=new URL(pathname,origin);if(!['127.0.0.1','localhost'].includes(url.hostname))throw new Error('El modo de prueba HTTP solo admite el servidor local');const r=await fetch(url,{signal:AbortSignal.timeout(60000)});if(!r.ok)throw new Error('HTTP '+r.status);return r.json();}
(async()=>{
 await fs.mkdir(output,{recursive:true});for(const name of await fs.readdir(output))if(/^[a-zA-Z0-9_-]+\.json$/.test(name)&&name!=='manifest.json'&&!backend.sources[name.slice(0,-5)])await fs.unlink(path.join(output,name));const metadata=[];
 await backend.pool(Object.keys(backend.sources),4,async key=>{
  try{const r=await(origin?local('/api/data?source='+key):backend.resource(key));await fs.writeFile(path.join(output,key+'.json'),JSON.stringify(r));metadata.push({key,state:r.state,source:r.source,fetchedAt:r.fetchedAt,error:r.error?.message||null});console.log(key,r.state,r.data?.origin?.method||'',r.error?.message||'');}
  catch(e){const spec=backend.sources[key],r={key,source:spec.name,url:spec.url,state:'unavailable',label:'Sin datos',expectedIntervalMs:spec.ttl,fetchedAt:null,attemptedAt:new Date().toISOString(),error:{message:e.message},data:null};await fs.writeFile(path.join(output,key+'.json'),JSON.stringify(r));metadata.push({key,state:'unavailable',error:e.message});console.log(key,'unavailable');}
 });
 // Station series make the four-card hydrology view usable when browser CORS fails.
 const hydraulic=JSON.parse(await fs.readFile(path.join(output,'hydrology.json'),'utf8')).data?.items||[];
 const targets=[...new Set(['C03A','C040','C007',...hydraulic.map(s=>s.id)])].map(id=>['stations',id]);targets.push(['air','55']);
 await backend.pool(targets,4,async([kind,id])=>{
  try{const r=await(origin?local('/api/'+(kind==='stations'?'station':'air')+'/'+id):kind==='stations'?backend.station(id):backend.airStation(id));await fs.mkdir(path.join(output,kind),{recursive:true});await fs.writeFile(path.join(output,kind,id+'.json'),JSON.stringify(r));}catch(e){console.log('detail',id,e.message);}
 });
 // Only short records from already verified public channels are published.
 const seismic=JSON.parse(await fs.readFile(path.join(output,'seismicStations.json'),'utf8')).data?.items||[],waveDir=path.join(output,'seismic-waveforms');await fs.mkdir(waveDir,{recursive:true});
 await backend.pool(seismic.filter(s=>s.recordAvailable).flatMap(s=>['Z','N','E'].filter(c=>s.channels.some(ch=>ch.code.endsWith(c))).map(component=>({station:s.id,component}))),3,async p=>{try{let buffer;if(origin){const r=await fetch(new URL('/api/seismic/waveform?'+new URLSearchParams({...p,minutes:5}),origin),{signal:AbortSignal.timeout(45000)});if(!r.ok)throw Error('HTTP '+r.status);buffer=Buffer.from(await r.arrayBuffer());}else buffer=(await backend.seismicWaveform(new URLSearchParams({...p,minutes:5}))).buffer;require('../public/mseed-info.js').parse(buffer);await fs.writeFile(path.join(waveDir,p.station+'-'+p.component+'.mseed'),buffer);}catch(e){console.log('waveform',p.station,p.component,e.message);}});
 await fs.writeFile(path.join(output,'manifest.json'),JSON.stringify({version:require('../public/release.js').version,generatedAt:new Date().toISOString(),scheduled:true,sources:metadata,notice:'Archivos de actualización periódica. GitHub Actions puede retrasar o no ejecutar una recogida. No garantiza monitorización continua.'},null,2));
 console.log('Datos generados en',output);
})().catch(e=>{console.error(e.message);process.exitCode=1;});
