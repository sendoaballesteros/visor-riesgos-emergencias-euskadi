'use strict';
const T=require('./public/territorial-traffic.js');
const parsers={araba:T.parseAraba,donostia:T.parseDonostia,vitoria:T.parseVitoria,arabaWorks:T.parseArabaWorks,bidegi:T.parseBidegi};
async function load(getRemote,boundary,previous={}){const entries=await Promise.all(Object.entries(T.urls).map(async([key,url])=>{try{const r=await getRemote(url,{timeout:15000,maxBytes:1500000}),raw=['arabaWorks','bidegi'].includes(key)?r.text:JSON.parse(r.text);return [key,T.envelope(key,parsers[key](raw,boundary))];}catch(e){const spec=T.specs[key],old=previous?.[key];return [key,{...old,key,source:spec.name,url:spec.url,coverage:spec.coverage,nature:spec.kind,state:old?.data?'stale':'unavailable',fetchedAt:old?.fetchedAt||null,error:{message:e.message},data:old?.data||null}];}}));return Object.fromEntries(entries);}
module.exports={load};
