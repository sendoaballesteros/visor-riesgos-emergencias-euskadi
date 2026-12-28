'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),C=require('./public/comms-data.js');
test('NOAA color retains each official level including zero',()=>{for(let n=0;n<=5;n++){const r=C.scale(String(n),true);assert.equal(r.value,n);assert.equal(r.className,'comm-level-'+n);assert.equal(r.label,C.labels[n]);}});
test('NOAA absent or invalid levels remain unknown instead of becoming zero',()=>{for(const v of [null,undefined,'',false,[],{},-1,6,'G3','2.3',NaN]){const r=C.scale(v,true);assert.equal(r.valid,false);assert.equal(r.className,'comm-unknown');}});
test('old NOAA references retain their number with neutral color',()=>{const r=C.scale(5,false);assert.equal(r.value,5);assert.equal(r.className,'comm-unknown');assert.match(r.label,/antiguo/);});
