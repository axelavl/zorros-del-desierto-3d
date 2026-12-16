// Real WebGL smoke tests of the built site. Software GPU timings are not phone benchmarks.
import {chromium,firefox,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
const base='http://127.0.0.1:4173',browserName=process.env.ZDD_BROWSER||'chromium';
const browserType={chromium,firefox,webkit}[browserName];if(!browserType)throw Error('Unknown browser');
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'inherit'});
let browser;const results=[];
await mkdir('test-results',{recursive:true});
try{
 for(let i=0;i<60;i++){try{if((await fetch(base)).ok)break;}catch{}if(i===59)throw Error('Preview server unavailable');await new Promise(r=>setTimeout(r,500));}
 browser=await browserType.launch(browserName==='chromium'?{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
 for(const {name,...profile} of [{name:'desktop',viewport:{width:1280,height:800},deviceScaleFactor:1},{name:'mobile',viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:browserName!=='firefox'}]){
  const context=await browser.newContext(profile),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|webgl|three\.js|referenceerror|typeerror/i.test(m.text()))errors.push(m.text());});
  try{
   await page.goto(base+'/diagnostico.html');
   const webgl2=await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl2'));
   if(!webgl2){results.push({browser:browserName,profile:name,status:'unsupported WebGL2 in runner'});if(browserName==='chromium')throw Error('Chromium WebGL2 unavailable');continue;}
   await page.goto(base+'/?calidad=low&partido=0');
   await page.waitForFunction(()=>window.__zdd?.performance?.calls>0,{},{timeout:120000});
   const initial=await page.evaluate(()=>({version:window.__zdd.version,seatTotal:window.__zdd.seatTotal,geometry:window.__zdd.geometryAudit,performance:window.__zdd.performance,firstFrameMs:window.__zdd.firstFrameMs}));
   assert.equal(initial.seatTotal,6685);assert.equal(initial.geometry.invalid,0,'invalid architecture primitives');
   const keys=await page.locator('[data-view]').evaluateAll(es=>es.map(e=>e.dataset.view));assert.equal(keys.length,48);
   for(const key of keys){await page.locator('[data-view="'+key+'"]').click();assert.ok(!(await page.locator('#location').textContent()).includes('undefined'));}
   await page.locator('[data-view="andes"]').click();await page.locator('#map-toggle').click();assert.ok(await page.locator('#mini-map').isVisible());await page.locator('#map-toggle').click();
   await page.locator('#match').click();await page.locator('#hour').selectOption('night');await page.waitForTimeout(2200);
   await page.locator('#hour').selectOption('day');await page.locator('#quality').selectOption('auto');await page.waitForTimeout(2200);
   await page.locator('#eco').check();await page.waitForTimeout(2200);
   const final=await page.evaluate(()=>window.__zdd.performance);
   await page.screenshot({path:'test-results/'+browserName+'-'+name+'.png'});
   assert.deepEqual(errors,[]);results.push({browser:browserName,profile:name,status:'passed',initial,final,cameras:keys.length});
  }catch(e){results.push({browser:browserName,profile:name,status:'failed',error:e.message,errors});await page.screenshot({path:'test-results/'+browserName+'-'+name+'-failure.png'}).catch(()=>{});throw e;}
  finally{await context.close();}
 }
}finally{await writeFile('test-results/'+browserName+'.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));if(browser)await browser.close();server.kill();}
