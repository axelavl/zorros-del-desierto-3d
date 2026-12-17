// Read-only deployment check. Do not stop at an absent version manifest.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {deploymentIssues} from './live-status.mjs';
const pkg=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
const base=new URL(process.env.ZDD_PUBLIC_URL||'https://zorros-del-desierto-3d.axel-valenzuela.workers.dev/');
const expected=process.env.ZDD_EXPECTED_VERSION||pkg.version;
const sourceViewer=await readFile(new URL('../3d.html',import.meta.url),'utf8');
const expectedViews=(sourceViewer.match(/data-view="/g)||[]).length;
const report={url:base.href,expected,checks:[],issues:[]};
async function get(path){
 try{
  const url=new URL(path,base);assert.equal(url.origin,base.origin);
  const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(20000)});
  const type=response.headers.get('content-type')||'',body=await response.text();
  report.checks.push({path,status:response.status,type,finalUrl:response.url});
  assert.equal(new URL(response.url).origin,base.origin,'unexpected redirect');
  if(!response.ok){report.issues.push(path+' HTTP '+response.status);return null;}
  return {body,type};
 }catch(e){report.issues.push(path+': '+e.message);return null;}
}
const manifestResponse=await get('/version.json');let manifest=null;
if(manifestResponse)try{manifest=JSON.parse(manifestResponse.body);if(!manifest||typeof manifest!=='object')manifest=null;}catch{}
const home=await get('/'),viewer=await get('/3d.html'),interior=await get('/interiores.html');
const crest=await get('/branding/cobreloa.svg');if(crest&&!crest.body.includes('<svg'))report.issues.push('escudo inválido');
const assessment=deploymentIssues(expected,manifest,viewer?.body);
report.deployed=manifest?.version||assessment.observed||null;report.revision=manifest?.revision||null;
report.versionSource=manifest?'manifest':assessment.observed?'viewer-html':'unknown';report.observedViewerVersion=assessment.observed;
report.issues.push(...assessment.issues);
function check(label,fn){try{fn();}catch(e){report.issues.push(label+': '+e.message);}}
if(home)check('portada',()=>{assert.match(home.body,/href="\/3d\.html"/);assert.match(home.body,/href="\/3d\.html#seat-panel"/);assert.match(home.body,/src="\/photos\/estadio-2017\.webp"/);assert.match(home.body,/Andre el gigante/);});
const cover=await get('/photos/estadio-2017.webp');if(cover)check('fotografía de portada',()=>assert.match(cover.type,/image\/webp/i));
if(viewer)check('visor',()=>{assert.match(viewer.body,/id="view"/);assert.match(viewer.body,/id="seat-panel"/);assert.match(viewer.body,/href="\/interiores\.html"/);assert.equal((viewer.body.match(/data-view="/g)||[]).length,expectedViews);});
for(const path of ['/visual.html','/diagnostico.html']){const response=await get(path);if(response)check(path,()=>assert.match(response.type,/text\/html/i));}
const assets=new Set();
if(interior)check('interiores',()=>{assert.match(interior.body,/id="room-view"/);assert.match(interior.body,/id="room-select"/);for(const id of ["visita","banos","pasillo"])assert.ok(interior.body.includes('value="'+id+'"'));});
for(const html of [home?.body,viewer?.body,interior?.body].filter(Boolean)){
 const paths=[...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)].map(m=>m[1]);
 check('recursos compilados',()=>assert.ok(paths.some(p=>p.endsWith('.js'))));
 paths.forEach(p=>assets.add(p));
}
for(const path of assets){const response=await get(path);if(response)check(path,()=>assert.ok(!/text\/html/i.test(response.type)&&response.body.length>100,'invalid asset'));}
report.status=report.issues.length?'failed':'passed';if(report.issues.length)process.exitCode=1;
console.log(JSON.stringify(report,null,2));


