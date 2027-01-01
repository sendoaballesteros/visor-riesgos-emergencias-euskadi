'use strict';
// Development tool only. Runtime and GitHub Pages use the checked-in GeoJSON.
// npm install --ignore-scripts --no-save proj4@2.23.1 shapefile@0.6.6
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const SOURCE='https://www.aemet.es/documentos/es/eltiempo/prediccion/avisos/plan_meteoalerta/AEMET-meteoalerta-delimitacion-zonas.zip';
async function prepare(zip,toolRoot){
 const dependency=name=>require(toolRoot?path.resolve(toolRoot,'node_modules',name):name),shapefile=dependency('shapefile'),proj4=dependency('proj4');
 const names=cp.execFileSync('tar',['-tf',zip],{encoding:'utf8',windowsHide:true}).trim().split(/\r?\n/);
 const read=name=>cp.execFileSync('tar',['-xOf',zip,name],{windowsHide:true,maxBuffer:64000000});
 const features=[];
 for(const name of names.filter(n=>/\.shp$/.test(n))){
  const stem=name.slice(0,-4),projection=read(stem+'.prj').toString('utf8'),data=await shapefile.read(read(name),read(stem+'.dbf'),{encoding:'windows-1252'});
  function transform(coordinates){return typeof coordinates[0]==='number'?proj4(projection,'EPSG:4326',coordinates).map(n=>Number(n.toFixed(6))):coordinates.map(transform);}
  for(const f of data.features.filter(f=>String(f.properties.COD_CCAA)==='75')){
   const p=f.properties;features.push({type:'Feature',id:String(p.COD_Z),properties:{id:String(p.COD_Z),name:p.NOM_Z,province:p.NOM_PROV,coastal:String(p.COD_Z).endsWith('C')},geometry:{...f.geometry,coordinates:transform(f.geometry.coordinates)}});
  }
 }
 features.sort((a,b)=>a.id.localeCompare(b.id));if(features.length!==9)throw Error('Se esperaban nueve zonas oficiales de Euskadi');
 const output={type:'FeatureCollection',name:'Zonas Meteoalerta de Euskadi · AEMET',source:SOURCE,sourceSHA256:crypto.createHash('sha256').update(fs.readFileSync(zip)).digest('hex'),sourceCRS:'EPSG:32630',coordinateSystem:'OGC:CRS84 (longitud, latitud)',conversion:'proj4 2.23.1; shapefile 0.6.6; precisión de 6 decimales, sin simplificación',license:'© AEMET. Uso y reproducción autorizados citando a AEMET como autora.',features};
 const target=path.resolve(__dirname,'../public/data/aemet-warning-zones.geojson');fs.writeFileSync(target,JSON.stringify(output));return {file:target,zones:features.map(f=>[f.id,f.properties.name]),bytes:fs.statSync(target).size};
}
if(require.main===module)prepare(path.resolve(process.argv[2]||''),process.argv[3]).then(r=>console.log(JSON.stringify(r))).catch(error=>{console.error(error.message);process.exitCode=1;});
module.exports={prepare,SOURCE};
