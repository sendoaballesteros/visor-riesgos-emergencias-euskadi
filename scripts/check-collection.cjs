'use strict';
const fs=require('node:fs'),path=require('node:path'),dir=path.join(__dirname,'../public/data/live');
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'))),traffic=JSON.parse(fs.readFileSync(path.join(dir,'traffic.json')));
const lines=['## Estado de las fuentes','',`Publicación: ${manifest.generatedAt}`,'','| Fuente | Estado | Consulta válida |','| --- | --- | --- |',...manifest.sources.map(s=>`| ${s.key} | ${s.state} | ${s.fetchedAt||'Sin dato'} |`)];
if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,lines.join('\n')+'\n');
console.log('Tráfico',traffic.state,traffic.fetchedAt,traffic.data?.origin?.method,traffic.error||'');
for(const[key,s]of Object.entries(traffic.data?.territorial||{}))console.log('Tráfico territorial',key,s.state,'consulta',s.fetchedAt,'registros',s.data?.total??s.data?.items?.length??'sin datos',s.error?.message||'');
if(!traffic.data||!['available','partial'].includes(traffic.state)){console.error('::warning::Tráfico no se ha renovado. Se conserva la última copia y su fecha; revisar el proveedor.');}
(async()=>{const backend=require('../server.cjs'),A=require('../public/active-traffic.js');try{const r=await backend.getRemote(A.BIZ_URL,{timeout:15000,maxBytes:1000000}),data=A.parseBizkaia(A.decode(r.text),backend.boundary);console.log('Bizkaimove verificado desde el recolector:',data.total,'avisos actuales;',data.items.filter(A.roadClosed).length,'cierres de sentido o calzada');}catch(e){console.error('::warning::La consulta directa a Bizkaimove desde este recolector falló: '+e.message);}})();
