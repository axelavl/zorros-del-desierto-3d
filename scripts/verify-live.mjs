// Read-only deployment check. A successful build or Git push is not a deployment.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const pkg=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
const base=new URL(process.env.ZDD_PUBLIC_URL||'https://zorros-del-desierto-3d.axel-valenzuela.workers.dev/');
const expected=process.env.ZDD_EXPECTED_VERSION||pkg.version;
const report={url:base.href,expected,checks:[]};
async function get(path){
 const url=new URL(path,base);assert.equal(url.origin,base.origin);
 const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(20000)});
 assert.ok(response.ok,path+' HTTP '+response.status);assert.equal(new URL(response.url).origin,base.origin,'unexpected redirect');
 const type=response.headers.get('content-type')||'',body=await response.text();
 report.checks.push({path,status:response.status,type});return {body,type};
}
try{
 const manifest=JSON.parse((await get('/version.json')).body);report.deployed=manifest.version;report.revision=manifest.revision;
 assert.equal(manifest.version,expected,'deployed version differs from expected');assert.equal(manifest.seats,6685);
 const home=await get('/');assert.match(home.body,/href="\/3d\.html"/);assert.match(home.body,/href="\/3d\.html#seat-panel"/);
 const viewer=await get('/3d.html');assert.ok(viewer.body.includes(expected));assert.match(viewer.body,/id="view"/);assert.match(viewer.body,/id="seat-panel"/);
 assert.equal((viewer.body.match(/data-view="/g)||[]).length,50);
 for(const path of ['/visual.html','/diagnostico.html'])assert.match((await get(path)).type,/text\/html/i);
 for(const html of [home.body,viewer.body]){const assets=[...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)].map(m=>m[1]);assert.ok(assets.some(p=>p.endsWith('.js')));for(const path of new Set(assets)){const {type,body}=await get(path);assert.ok(!/text\/html/i.test(type)&&body.length>100,'invalid asset '+path);}}
 report.status='passed';
}catch(e){report.status='failed';report.error=e.message;process.exitCode=1;}
console.log(JSON.stringify(report,null,2));
