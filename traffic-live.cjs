'use strict';
const https=require('node:https'),core=require('./core.cjs');
const URL='https://apps.trafikoa.euskadi.eus/servicios/IncidenciasTDT/IncidenciasTrafikoTDTGeo';
// Some runners cannot complete the native fetch connection. Use a separate IPv4
// transport, preserving certificate verification, status checks and a body limit.
function ipv4(url=URL,{timeout=25000,maxBytes=1000000}={}){return new Promise((resolve,reject)=>{
 const req=https.get(url,{family:4,headers:{'User-Agent':'Euskadi-Observa/'+require('./public/release.js').version,Accept:'application/xml'}},res=>{
  if(res.statusCode!==200){res.resume();reject(new Error('Tráfico HTTP '+res.statusCode));return;}
  const chunks=[];let size=0;res.on('data',chunk=>{size+=chunk.length;if(size>maxBytes)res.destroy(new Error('Respuesta de tráfico demasiado grande'));else chunks.push(chunk);});res.on('error',reject);res.on('end',()=>resolve({text:Buffer.concat(chunks).toString('utf8'),lastModified:res.headers['last-modified']||null,finalUrl:url}));
 });const timer=setTimeout(()=>req.destroy(new Error('Tiempo agotado al consultar tráfico')),timeout);req.on('close',()=>clearTimeout(timer));req.on('error',reject);
});}
async function load(getRemote,boundary,secondary=ipv4,reports){const failures=[];for(const[method,get]of [['Consulta principal',()=>getRemote(URL,{timeout:25000})],['Conexión alternativa IPv4',()=>secondary(URL)]]){try{const r=await get(),parsed=core.parseTraffic(r.text,boundary);return {...parsed,origin:{name:'Trafikoa · Gobierno Vasco',url:URL,method,fallback:failures.length>0,failures},lastModified:r.lastModified||null,scope:'Incidencias activas publicadas por Trafikoa. La fecha de inicio de una incidencia no es la fecha de renovación del listado.'};}catch(e){failures.push({method,message:e.message,code:e.cause?.code||e.code||null});}}if(reports){try{const data=await reports();return {...data,origin:{...data.origin,failures}};}catch(e){failures.push({method:'API oficial de respaldo',message:e.message});}}const error=new Error('No se pudo consultar Trafikoa: '+failures.map(f=>f.method+' · '+f.message+(f.code?' ('+f.code+')':'')).join('; '));error.attempts=failures;throw error;}
module.exports={URL,ipv4,load};
