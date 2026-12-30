'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const CONFIG=Object.freeze({origin:'https://zenodo.org',conceptId:'25657970',conceptDoi:'10.5281/zenodo.25657970',repository:'sendoaballesteros/visor-riesgos-emergencias-euskadi'});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function version(s){const m=/^(?:v)?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(String(s));if(!m)throw Error('Se requiere una versión estable vX.Y.Z.');return m.slice(1).join('.');}
function compare(a,b){const x=version(a).split('.').map(Number),y=version(b).split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return Math.sign(x[i]-y[i]);return 0;}
function family(record){if(String(record?.conceptrecid)!==CONFIG.conceptId||record.conceptdoi&&record.conceptdoi!==CONFIG.conceptDoi)throw Error('Zenodo devolvió otra familia de versiones. No se realizará ninguna escritura.');return record;}
function apiURL(value){const u=new URL(value,CONFIG.origin);if(u.origin!==CONFIG.origin||!u.pathname.startsWith('/api/')||u.username||u.password||u.search||u.hash)throw Error('Enlace de API de Zenodo no permitido.');return u.href;}
function depositionId(url){const m=/^\/api\/deposit\/depositions\/(\d+)$/.exec(new URL(apiURL(url)).pathname);if(!m)throw Error('Enlace de borrador de Zenodo no reconocido.');return m[1];}
function marker(plan){return `Euskadi Observa · GitHub ${plan.tag} · commit ${plan.commit}`;}
function makePlan({root,tag,commit,publishedAt,notes=''}){const v=version(tag),meta=JSON.parse(fs.readFileSync(path.join(root,'.zenodo.json'),'utf8')),release=require(path.join(root,'public/release.js'));
 if(!/^[a-f0-9]{40}$/.test(commit))throw Error('Commit de publicación no válido.');
 if(meta.version!==v||release.version!==v||release.doi!==CONFIG.conceptDoi||meta.upload_type!=='software'||meta.license!=='MIT'||meta.doi)throw Error('El tag, release.js y .zenodo.json no coinciden o cambian el DOI/licencia.');
 if(!meta.creators?.length||!meta.creators.every(c=>c.name&&c.affiliation))throw Error('Faltan autoría o afiliación en .zenodo.json.');
 const date=String(publishedAt||release.date).slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date)))throw Error('Fecha de publicación no válida.');
 return {version:v,tag:'v'+v,commit,date,notes,metadata:meta,filename:`Euskadi-Observa-v${v}.zip`};
}
function metadata(plan){const m=plan.metadata,releaseURL=`https://github.com/${CONFIG.repository}/releases/tag/${plan.tag}`;
 return {title:m.title,upload_type:'software',access_right:'open',creators:m.creators,keywords:m.keywords,language:m.language,license:'MIT',version:plan.version,publication_date:plan.date,notes:marker(plan),
 description:`<p>${esc(m.description)}</p><h2>Versión ${esc(plan.version)}</h2><p>El archivo contiene el código y la documentación del commit ${plan.commit}. Las copias de datos incluidas conservan sus fechas; este depósito no se actualiza en tiempo real.</p><p>Código original: MIT. Documentación y divulgación originales: CC BY 4.0. Materiales de terceros: condiciones propias. El visor no sustituye a los avisos oficiales ni al 112.</p><p><a href="${releaseURL}">Release en GitHub</a> · <a href="https://sendoaballesteros.github.io/visor-riesgos-emergencias-euskadi/">Abrir el visor</a></p><pre>${esc(plan.notes||'Consultar las notas incluidas en el archivo y la release.')}</pre>`,
 related_identifiers:[...(m.related_identifiers||[]).filter(r=>r.identifier!==CONFIG.conceptDoi),{identifier:releaseURL,relation:'isIdenticalTo',scheme:'url'}]};
}
function client(token,fetchImpl=fetch){return async function request(url,{method='GET',json,body,authenticated=false}={}){url=apiURL(url);if(authenticated&&!token)throw Error('Falta el secreto ZENODO_ACCESS_TOKEN.');const headers={'User-Agent':`Euskadi-Observa/zenodo-release (+https://github.com/${CONFIG.repository})`,Accept:'application/json'};if(authenticated)headers.Authorization='Bearer '+token;if(json!==undefined){headers['Content-Type']='application/json';body=JSON.stringify(json);}else if(body)headers['Content-Type']='application/octet-stream';
  for(let redirects=0;;redirects++){let r;try{r=await fetchImpl(url,{method,headers,body,redirect:'manual',signal:AbortSignal.timeout(60000)});}catch{throw Error(`No se pudo completar ${method} ${new URL(url).pathname}. Comprobar el estado en Zenodo antes de reintentar.`);}
  // El DOI general redirige al registro más reciente. Solo se sigue sin credenciales.
  if([301,302,303,307,308].includes(r.status)&&!authenticated&&method==='GET'&&redirects<4){const target=r.headers.get('location');if(!target)throw Error('Redirección pública sin destino.');url=apiURL(new URL(target,url).href);continue;}
  if(!r.ok)throw Error(`Zenodo respondió HTTP ${r.status} a ${method} ${new URL(url).pathname}. No se continúa ni se publica otra familia.`);
  if(r.status===204)return null;return r.json();}
 };}
function draftCheck(d){family(d);if(d.submitted!==false||d.state==='done'||!/^\d+$/.test(String(d.id)))throw Error('El depósito no es un borrador modificable.');return d;}
function fileName(f){return f.filename||f.name||f.key;}
function checksum(f){return String(f.checksum||'').replace(/^md5:/,'').toLowerCase();}
function verifyFile(d,archive,plan){if(d.files?.length!==1)throw Error('El borrador debe contener exactamente el ZIP de esta release.');const f=d.files[0];if(fileName(f)!==plan.filename||checksum(f)!==archive.md5||Number(f.filesize??f.size)!==archive.bytes.length)throw Error('El ZIP depositado no coincide en nombre, tamaño o checksum. No se publicará.');}
async function publish(plan,{request,archive,checkOnly=false}){
 const latest=family(await request('/api/records/'+CONFIG.conceptId));if(!/^\d+$/.test(String(latest.id)))throw Error('Registro publicado sin identificador válido.');
 const order=compare(plan.version,latest.metadata?.version);
 if(order<0)throw Error('La release es anterior a la última versión de Zenodo. No se alterará el orden de las versiones.');
 if(checkOnly){const authenticated=family(await request('/api/deposit/depositions/'+latest.id,{authenticated:true}));if(authenticated.submitted!==true||String(authenticated.id)!==String(latest.id))throw Error('La lectura autenticada no corresponde al registro publicado.');return {status:order===0?'already-published':'ready',authentication:'verified',operation:'read-only',version:plan.version,recordId:latest.id,doi:latest.doi,conceptDoi:CONFIG.conceptDoi};}
 if(order===0)return {status:'already-published',version:plan.version,recordId:latest.id,doi:latest.doi,conceptDoi:CONFIG.conceptDoi};
 if(!archive?.bytes?.length||!archive.md5)throw Error('Falta el archivo ZIP verificado.');
 const baseURL='/api/deposit/depositions/'+latest.id,base=family(await request(baseURL,{authenticated:true}));if(base.submitted!==true)throw Error('El registro base no está publicado.');
 let draftURL=base.links?.latest_draft,created=false,draft;
 if(draftURL&&depositionId(draftURL)!==String(latest.id)){draft=draftCheck(await request(draftURL,{authenticated:true}));if(draft.metadata?.notes!==marker(plan)||draft.metadata?.version!==plan.version)throw Error('Hay un borrador ajeno a esta release. Revisarlo manualmente; no se modificará.');}
 else {const changed=family(await request(baseURL+'/actions/newversion',{method:'POST',authenticated:true}));draftURL=changed.links?.latest_draft;if(!draftURL||depositionId(draftURL)===String(latest.id))throw Error('Zenodo no identificó el nuevo borrador.');draft=draftCheck(await request(draftURL,{authenticated:true}));created=true;}
 const draftId=String(draft.id),expected='/api/deposit/depositions/'+draftId;if(depositionId(draftURL)!==draftId)throw Error('Identificador de borrador incoherente.');
 // Solo se retiran copias heredadas del borrador recién creado, nunca archivos publicados.
 if(created){for(const f of draft.files||[]){if(!/^[a-zA-Z0-9-]+$/.test(String(f.id)))throw Error('Identificador de archivo de borrador desconocido.');await request(expected+'/files/'+f.id,{method:'DELETE',authenticated:true});}draft.files=[];}
 else if((draft.files||[]).some(f=>fileName(f)!==plan.filename))throw Error('El borrador contiene otros archivos; se conserva sin cambios.');
 draft=draftCheck(await request(expected,{method:'PUT',json:{metadata:metadata(plan)},authenticated:true}));
 if(!draft.files?.length){const bucket=apiURL(draft.links?.bucket);if(!/^\/api\/files\/[a-zA-Z0-9-]+$/.test(new URL(bucket).pathname))throw Error('Bucket de Zenodo no reconocido.');await request(bucket+'/'+plan.filename,{method:'PUT',body:archive.bytes,authenticated:true});}
 draft=draftCheck(await request(expected,{authenticated:true}));if(draft.metadata?.version!==plan.version||draft.metadata?.notes!==marker(plan))throw Error('Zenodo no ha conservado los metadatos de esta release.');verifyFile(draft,archive,plan);
 const result=family(await request(expected+'/actions/publish',{method:'POST',authenticated:true}));if(result.submitted!==true||String(result.id)!==draftId)throw Error('Zenodo no confirmó la publicación. Revisar el borrador antes de reintentar.');
 const record=family(await request('/api/records/'+draftId));if(record.metadata?.version!==plan.version||!record.doi)throw Error('No se pudo verificar el registro público.');verifyFile(record,archive,plan);
 return {status:'published',version:plan.version,recordId:record.id,doi:record.doi,conceptDoi:CONFIG.conceptDoi,commit:plan.commit,filename:plan.filename,sha256:archive.sha256};
}
function packageRelease(root,plan,outDir){const files=cp.execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean);if(files.some(f=>/(^|\/)(?:\.env(?:\..*)?|\.runtime-cache|node_modules|work)(?:\/|$)/.test(f)||/\.(?:pem|key|log)$/i.test(f)))throw Error('El repositorio contiene archivos que no deben archivarse. Revisar la distribución.');fs.mkdirSync(outDir,{recursive:true});const archivePath=path.join(outDir,plan.filename);cp.execFileSync('git',['archive','--format=zip','--prefix=Euskadi-Observa-v'+plan.version+'/','--output='+archivePath,plan.commit],{cwd:root});const bytes=fs.readFileSync(archivePath);return {path:archivePath,bytes,md5:crypto.createHash('md5').update(bytes).digest('hex'),sha256:crypto.createHash('sha256').update(bytes).digest('hex')};}
function report(result,outDir){fs.mkdirSync(outDir,{recursive:true});fs.writeFileSync(path.join(outDir,'zenodo-publication.json'),JSON.stringify(result,null,2)+'\n');const lines=['## Zenodo','',`Estado: ${result.status}`,`Versión: ${result.version}`,`DOI general: https://doi.org/${CONFIG.conceptDoi}`,result.doi?`Registro: https://doi.org/${result.doi}`:'Se creará una nueva versión de la familia existente.',...(result.authentication==='verified'?['Conexión autenticada: verificada.']:[]),...(result.operation==='read-only'?['Comprobación de solo lectura. Sin cambios en Zenodo.']:[]),''];if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,lines.join('\n')+'\n');console.log(lines.join('\n'));}
async function main(){const root=path.resolve(process.env.ZENODO_SOURCE_DIR||path.join(__dirname,'..')),args=process.argv.slice(2),checkOnly=args.includes('--check'),event=process.env.GITHUB_EVENT_PATH?JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH)):null;
 if(process.env.GITHUB_REPOSITORY&&process.env.GITHUB_REPOSITORY!==CONFIG.repository)throw Error('Repositorio distinto al autorizado.');
 if(event?.release&&(event.release.draft||event.release.prerelease))throw Error('Las releases de prueba o borrador no se publican en Zenodo.');
 const rawTag=event?.release?.tag_name||process.env.ZENODO_TAG;if(!rawTag)throw Error('Indicar ZENODO_TAG=vX.Y.Z.');
 const checkingMain=checkOnly&&rawTag==='main',commit=cp.execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),tag=checkingMain?'v'+require(path.join(root,'public/release.js')).version:'v'+version(rawTag);if(!checkingMain&&rawTag!==tag)throw Error('El tag debe tener el formato vX.Y.Z.');
 if(!checkingMain){const tagged=cp.execFileSync('git',['rev-parse','--verify','refs/tags/'+tag+'^{commit}'],{cwd:root,encoding:'utf8'}).trim();if(tagged!==commit)throw Error('El checkout no corresponde al commit exacto del tag.');}
 cp.execFileSync('git',['merge-base','--is-ancestor',commit,'origin/main'],{cwd:root});
 const plan=makePlan({root,tag,commit,publishedAt:event?.release?.published_at,notes:event?.release?.body||fs.readFileSync(path.join(root,'VERSION_'+version(tag)+'.md'),'utf8')}),outDir=path.resolve(process.env.RUNNER_TEMP||path.join(root,'work'),'zenodo-release');
 const archive=checkOnly?null:packageRelease(root,plan,outDir),result=await publish(plan,{request:client(process.env.ZENODO_ACCESS_TOKEN),archive,checkOnly});report(result,outDir);
}
if(require.main===module)main().catch(e=>{const token=process.env.ZENODO_ACCESS_TOKEN;console.error(token?e.message.replaceAll(token,'[secreto]'):e.message);process.exitCode=1;});
module.exports={CONFIG,version,compare,family,apiURL,depositionId,marker,makePlan,metadata,client,draftCheck,verifyFile,publish,packageRelease};
