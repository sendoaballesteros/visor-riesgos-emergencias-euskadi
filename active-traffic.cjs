'use strict';
const A=require('./public/active-traffic.js'),T=require('./traffic-live.cjs'),R=require('./public/traffic-reports.js');
async function load(getRemote,boundary,previous={}){
 const values=await Promise.all([
  (async()=>{try{const data=await T.load(getRemote,boundary,undefined,()=>R.load(async url=>JSON.parse((await getRemote(url)).text),boundary));return {source:data.mode==='recent-reports'?'Open Data Euskadi · registro reciente':'Trafikoa · Gobierno Vasco',url:data.queriedUrl||T.URL,state:data.mode==='recent-reports'?'partial':'available',fetchedAt:new Date().toISOString(),data,error:null};}catch(e){return {source:'Trafikoa / Open Data Euskadi',url:T.URL,state:'unavailable',fetchedAt:null,error:{message:e.message},data:null};}})(),
  (async()=>{try{const response=await getRemote(A.BIZ_URL,{timeout:15000,maxBytes:1000000}),data=A.parseBizkaia(A.decode(response.text),boundary);return A.bizEnvelope(data);}catch(e){return {source:'Bizkaimove',url:A.BIZ_URL,state:'unavailable',fetchedAt:null,error:{message:e.message},data:null};}})(),
  require('./territorial-traffic.cjs').load(getRemote,boundary,previous.territorial)
 ]);
 const result=A.combine(values[0],values[1],Date.now(),values[2]);if(result.state==='unavailable')throw Error('Ninguna fuente de tráfico disponible');return result.data;
}
module.exports={load};
