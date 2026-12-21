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
 browser=await browserType.launch(browserName==='chromium'?{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}:browserName==='firefox'?{headless:process.env.ZDD_HEADED!=='1',firefoxUserPrefs:{'webgl.disabled':false,'webgl.force-enabled':true}}:{});
 for(const {name,...profile} of [{name:'desktop',viewport:{width:1280,height:800},deviceScaleFactor:1},{name:'mobile',viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:browserName!=='firefox'}]){
  const context=await browser.newContext(profile),page=await context.newPage(),errors=[];page.setDefaultTimeout(90000);
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|webgl|three\.js|referenceerror|typeerror/i.test(m.text()))errors.push(m.text());});
  try{
   await page.goto(base+'/');
   assert.ok(await page.getByRole('heading',{name:'Zorros del Desierto 3D'}).isVisible());
   assert.equal(await page.evaluate(()=>typeof window.__zdd),'undefined');
   await page.locator('.hero-image').evaluate(el=>el.decode());
   assert.equal(await page.locator('.hero-image').getAttribute('src'),'/photos/estadio-2017.webp');
   assert.equal(await page.locator('.hero-image').evaluate(el=>el.naturalWidth),1280);
   assert.match(await page.locator('.photo-credit').textContent(),/Andre el gigante.*CC BY-SA 4.0/);
   assert.equal(await page.locator('.action-primary').getAttribute('href'),'/3d.html');
   assert.equal(await page.locator('.action-secondary').getAttribute('href'),'/3d.html?modo=avanzado');
   assert.equal(await page.locator('.seat-link').getAttribute('href'),'/3d.html#seat-panel');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await page.screenshot({path:'test-results/'+browserName+'-'+name+'-landing.png'});
   await page.goto(base+'/diagnostico.html');
   const webgl2=await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl2'));
   if(!webgl2){results.push({browser:browserName,profile:name,status:'skipped: WebGL2 unavailable in runner'});if(browserName==='chromium')throw Error('Chromium WebGL2 unavailable');continue;}
   // Independent interior references must render without loading the stadium
   // and support both scenes, camera changes and zoom on desktop and mobile.
   await page.goto(base+'/interiores.html');
   await page.waitForFunction(()=>window.__zddRooms?.ready,{},{timeout:120000});
   assert.equal(await page.evaluate(()=>window.__zddRooms.current),'local');
   assert.equal(await page.evaluate(()=>typeof window.__zdd),'undefined');
   assert.ok(await page.evaluate(()=>window.__zddRooms.counts>50&&document.documentElement.scrollWidth<=innerWidth+1));
   await page.screenshot({path:'test-results/'+browserName+'-'+name+'-interior-local.png'});
   const oldFov=await page.evaluate(()=>window.__zddRooms.camera.fov);
   await page.locator('#room-plus').evaluate(e=>e.click());
   assert.ok(await page.evaluate(fov=>window.__zddRooms.camera.fov<fov,oldFov));
   const roomFrame=await page.evaluate(()=>window.__zddRooms.frame);
   await page.locator('#room-select').selectOption('prensa');
   await page.waitForFunction(n=>window.__zddRooms.current==='prensa'&&window.__zddRooms.frame>n,roomFrame,{timeout:120000});
   assert.ok((await page.locator('#room-name').textContent()).includes('Mario Lira Solas'));
   await page.screenshot({path:'test-results/'+browserName+'-'+name+'-interior-prensa.png'});
   for(const room of ['visita','banos','pasillo']){
    const previous=await page.evaluate(()=>window.__zddRooms.frame);
    await page.locator('#room-select').selectOption(room);
    await page.waitForFunction(([id,n])=>window.__zddRooms.current===id&&window.__zddRooms.frame>n,[room,previous],{timeout:120000});
    assert.ok(await page.evaluate(()=>window.__zddRooms.counts>50));
    const mirror=await page.evaluate(()=>({mode:window.__zddRooms.mirrorMode,count:window.__zddRooms.mirrorCount}));
    if(room==='banos'){assert.ok(['reflection','matte'].includes(mirror.mode));assert.equal(mirror.count,mirror.mode==='reflection'?1:0);}else assert.equal(mirror.mode,'none');
    await page.screenshot({path:'test-results/'+browserName+'-'+name+'-interior-'+room+'.png'});
   }
   await page.goto(base+'/?calidad=low&partido=0');
   await page.waitForFunction(()=>window.__zdd?.performance?.calls>0,{},{timeout:120000});
   assert.ok(page.url().includes('/3d.html?calidad=low&partido=0'));
   const initial=await page.evaluate(()=>({version:window.__zdd.version,seatTotal:window.__zdd.seatTotal,geometry:window.__zdd.geometryAudit,performance:window.__zdd.performance,firstFrameMs:window.__zdd.firstFrameMs}));
   assert.equal(initial.seatTotal,6685);
   const services=await page.evaluate(()=>({rear:window.__zdd.pacificoRear,lower:window.__zdd.exteriorDetails.pacificoServiceFurnishings,ads:window.__zdd.advertisingBoards,parts:window.__zdd.advertisingBoardParts}));assert.ok(services.rear.serviceRooms>=10&&services.rear.serviceFurnishings>100&&services.lower>0&&services.ads>35&&services.parts>services.ads*8);
   const exterior=await page.evaluate(()=>({trees:window.__zdd.surroundings.treeDetails,street:window.__zdd.surroundings.streetSurfaces}));assert.equal(exterior.trees.historical.batches,2);assert.ok(exterior.trees.backgroundCards>500);assert.equal(exterior.street.raisedJunctions,0);assert.equal(initial.geometry.invalid,0,'invalid architecture primitives');
   const keys=await page.locator('[data-view]').evaluateAll(es=>es.map(e=>e.dataset.view));assert.equal(keys.length,76);
   const click=selector=>page.locator(selector).evaluate(el=>el.click());
   const change=(selector,value)=>page.locator(selector).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}));},value);
   await page.locator('.club-crest').evaluate(el=>el.decode());
   await change('#club-kit','away');await page.waitForFunction(()=>window.__zdd.clubKit==='away');await change('#club-kit','home');await page.waitForFunction(()=>window.__zdd.clubKit==='home');
   const frame=()=>page.evaluate(()=>window.__zdd.renderedFrames);
   const after=async(before)=>page.waitForFunction(n=>window.__zdd.renderedFrames>n,before,{timeout:120000});
   // R110: exercise the visible controls, including touch-sized landscape layout.
   await page.waitForSelector('#arrival',{state:'detached'});
   for(const viewport of [profile.viewport,{width:844,height:390},profile.viewport]){
    await page.setViewportSize(viewport);
    await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
    const layout=await page.evaluate(()=>{
     const rect=s=>document.querySelector(s).getBoundingClientRect();
     const c=rect('#view'),a=rect('.tour-brand'),b=rect('.stage-toolbar'),d=rect('.tour-tools'),e=rect('.tour-dock');
     return Math.abs(c.width-innerWidth)<2&&Math.abs(c.height-innerHeight)<2&&e.left>=0&&e.right<=innerWidth+1&&e.bottom<=innerHeight+1&&
      (a.right<=b.left||a.bottom<=b.top)&&(b.right<=d.left||d.bottom<=b.top);
    });
    assert.ok(layout,'Shell bounds '+JSON.stringify(viewport));
   }
   await page.locator('#header-seats').click();
   assert.ok(await page.locator('dialog[open] #go').isVisible());
   await page.locator('#dismiss').click();
   await page.locator('dialog.visitor-panel').waitFor({state:'hidden',timeout:15000});
   await page.locator('#options').click();
   assert.ok(await page.locator('dialog[open] #hour').isVisible());
   await page.locator('#dismiss').click();
   await page.locator('dialog.visitor-panel').waitFor({state:'hidden',timeout:15000});
   await click('#map-toggle');await click('#nav-toggle');
   assert.equal(await page.locator('#mini-map').isVisible(),false);
   await click('#orbit');
   assert.equal(await page.locator('#orbit').getAttribute('aria-pressed'),'true');
   await click('[data-place="vip"]');assert.equal(await page.locator('#view-picker').inputValue(),'vip');
   await click('[data-place="general"]');
   await click('#nav-toggle');
   assert.ok(await page.locator('#radar').isVisible());
   await click('#radar');
   assert.ok(await page.locator('#mini-map').isVisible());
   await click('#map-toggle');
   assert.ok(await page.locator('#joystick').isVisible());
   await click('#ground-step');
   assert.equal(await page.locator('#view-picker').inputValue(),'exterior');
   assert.equal(await page.locator('#nav-mode').inputValue(),'walk');
   await click('#ground-step');await click('#orbit');
   await click('[data-place="general"]');
   await page.waitForFunction(()=>!document.querySelector('.stage').classList.contains('arriving'));
   await page.screenshot({path:'test-results/'+browserName+'-'+name+'-aerial.png'});
   await click('#transitions');
   console.log('R116 navigation OK',browserName,name);
   const samples=[];
   assert.equal(await page.locator('#view-picker option').count(),9);
   assert.equal(await page.locator('#advanced-mode').getAttribute('open'),null);
   assert.equal(await page.locator('#advanced-views').getAttribute('open'),null);
   assert.ok(await page.locator('#nav-toggle').isVisible());assert.ok(await page.locator('#map-toggle').isVisible());
   assert.equal(await page.locator('#nav-panel').isVisible(),false);
   assert.equal(await page.locator('#overview-hotspots button').count(),7);
   assert.equal(await page.locator('#overview-hotspots button:visible').count(),7);
   const markers=await page.locator('#overview-hotspots button').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {key:e.dataset.sector,x:r.left,y:r.top,w:r.width,h:r.height};}));
   for(const [i,a] of markers.entries())for(const b of markers.slice(i+1))assert.ok(a.x+a.w<=b.x+1||b.x+b.w<=a.x+1||a.y+a.h<=b.y+1||b.y+b.h<=a.y+1,'overview markers overlap: '+a.key+' / '+b.key);
   await click('[data-sector="cancha"]');assert.equal(await page.locator('#overview-hotspots').isVisible(),false);
   assert.equal(await page.locator('#view-picker').inputValue(),'cancha');
   // Movement works without opening advanced mode and stays reachable in locality views.
   await click('#nav-toggle');assert.ok(await page.locator('#joystick').isVisible());
   const beforeMove=await page.evaluate(()=>window.__zdd.cameraState.position);
   await click('[data-move="up"]');const afterMove=await page.evaluate(()=>window.__zdd.cameraState.position);
   assert.ok(afterMove[1]>beforeMove[1]+.01,'basic movement control did not translate camera');
   await click('#nav-reset');await click('#nav-toggle');assert.equal(await page.locator('#nav-panel').isVisible(),false);
   await click('#map-toggle');assert.ok(await page.locator('#mini-map').isVisible());await click('#map-toggle');
   assert.equal(await page.locator('#advanced-mode').getAttribute('open'),null);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await click('#overview-return');assert.equal(await page.locator('#overview-hotspots').isVisible(),true);
   await click('[data-sector="andes"]');assert.equal(await page.locator('#view-picker').inputValue(),'andes');
   await change('#view-picker','vip');assert.ok(await page.locator('#nav-toggle').isVisible());await click('#nav-toggle');assert.ok(await page.locator('#joystick').isVisible());await click('#nav-toggle');
   await page.locator('#advanced-mode').evaluate(el=>{el.open=true;el.dispatchEvent(new Event('toggle'));});
   assert.ok(await page.locator('#nav-toggle').isVisible());
   await click('#nav-toggle');assert.ok(await page.locator('#joystick').isVisible());await click('#nav-toggle');assert.equal(await page.locator('#nav-panel').isVisible(),false);
   await change('#view-picker','pacifico');
   const pacEye=await page.evaluate(()=>window.__zdd.cameraState.position);
   assert.ok(Math.abs(pacEye[0])>17&&pacEye[2]>-49&&pacEye[1]<7.6,'Pacífico camera must be in public seats, not in VIP');
   await click('[data-view="palcos"]');
   const palcoEye=await page.evaluate(()=>window.__zdd.cameraState.position);
   assert.ok(palcoEye[1]>10.5&&palcoEye[2]<-53.2&&palcoEye[2]>-54.6,'Palcos camera must start at the glazed walkway');
   await change('#view-picker','cancha');assert.ok((await page.locator('#location').textContent()).includes('Cancha'));
   // Dispatch controls directly to avoid actionability delays on software GPUs.
   // Require an actual rendered frame following every camera change.
   // Each Playwright round trip used to trigger several extra software GPU
   // frames. Keep the same 76 real buttons, render checks and both viewports.
   const views=await page.evaluate(async keys=>{
    const result=[],app=window.__zdd;
    for(const key of keys){
     const before=app.renderedFrames;
     document.querySelector('[data-view="'+key+'"]').click();
     const deadline=performance.now()+120000;
     while(app.renderedFrames<=before){
      if(performance.now()>deadline)throw Error('No rendered frame for '+key);
      await new Promise(resolve=>requestAnimationFrame(resolve));
     }
     if(document.querySelector('#location').textContent.includes('undefined'))throw Error('Missing label for '+key);
     result.push({key,...app.renderCounts});
    }
    return result;
   },keys);
   assert.equal(views.length,keys.length);
   samples.push(...views);
   await click('[data-view="andes"]');await click('#map-toggle');assert.ok(await page.locator('#mini-map').isVisible());await click('#map-toggle');
   await click('#match');await change('#hour','night');await after(await frame());
   await change('#hour','day');await change('#quality','auto');await click('#eco');
   await page.waitForFunction(()=>window.__zdd.performance?.eco===true&&window.__zdd.performance?.match===true,{}, {timeout:120000});
   const final=await page.evaluate(()=>({...window.__zdd.performance,farBatches:window.__zdd.crowdFarBatches,originalBatches:window.__zdd.crowdOriginalBatches}));
   assert.ok(final.farBatches<final.originalBatches);
   // Opt-in photographic path must render with a valid depth target, or
   // explicitly fall back on hardware lacking the required HDR buffers.
   if(await page.locator('#eco').isChecked())await click('#eco');
   await change('#quality','high');await click('[data-view="frenteAndes"]');await after(await frame());await after(await frame());
   const photo=await page.evaluate(()=>window.__zdd.photoFinish);
   assert.equal(photo.enabled,true);assert.ok(photo.active||!photo.supported);
   if(photo.active)assert.ok(photo.passes===2&&photo.width*photo.height<=(name==='mobile'?1800000:3000000)+5000);
   await page.screenshot({path:'test-results/'+browserName+'-'+name+'-photographic.png'});

   // Controlled comparison: same camera, same low quality, same hour, no adaptive resolution.
   await change('#quality','low');await change('#hour','day');await click('[data-view="andes"]');
   if(await page.locator('#eco').isChecked())await click('#eco');
   const sampleState=async(active)=>{
    const startFrame=await frame();const current=await page.locator('#match').getAttribute('aria-pressed');
    if((current==='true')!==active)await click('#match');
    await page.waitForFunction(({active,startFrame})=>window.__zdd.performance?.quality==='low'&&window.__zdd.performance?.eco===false&&window.__zdd.performance?.match===active&&window.__zdd.performance?.frame>startFrame,{active,startFrame},{timeout:120000});
    return page.evaluate(()=>({...window.__zdd.performance,cache:window.__zdd.crowdCache,urban:window.__zdd.surroundings.urbanStats}));
   };
   const empty=await sampleState(false);assert.equal(empty.cache.cached,0,'hidden match must release detailed instances');
   assert.equal(await page.evaluate(()=>window.__zdd.matchAmbience.active),false);
   const full=await sampleState(true);
   const ambience=await page.evaluate(()=>window.__zdd.matchAmbience);assert.equal(ambience.active,true);assert.ok(ambience.suite>0&&ambience.security>0&&ambience.batches<=5&&ambience.flags<=23&&ambience.southFlags>=12&&ambience.southBanners>=9&&ambience.paperRibbons===38);
   const south=ambience.southCrowd;assert.equal(south.length,3);assert.ok(south[0].occupied/south[0].places>south[1].occupied/south[1].places&&south[1].occupied/south[1].places>south[2].occupied/south[2].places);
   assert.equal(full.pixels,empty.pixels);assert.ok(full.triangles>=empty.triangles);
   await writeFile('test-results/'+browserName+'-'+name+'-controlled.json',JSON.stringify({empty,full},null,2));
   // Fixed low-quality comparison set; no adaptive pixel changes or cinema transitions.
   // These are actual browser captures, not photographic references or a fidelity score.
   const referenceViews=[['monumento','day'],['zorroFrontal','day'],['mineral','day'],['salonPalcos','day'],['plazaPacifico','day'],['andes','day'],['andes','evening'],['andes','night'],['cancha','evening'],['cancha','night'],['frentePacifico','day'],['pacifico','day'],['vip','day'],['palcos','day'],['casetaRadio','day'],['pasarelaPalcos','day'],['detalleVIP','day'],['escaleraCancha','day'],['bancaLocal','day'],['pasilloVIP','day'],['posteriorPacifico','day'],['pasilloPacifico','day'],['pasilloPacifico','night'],['escaleraPosteriorPacifico','day'],['ascensoresPacifico','day'],['bajoPacifico','day'],['escaleraNortePacifico','day'],['serviciosSur','day'],['serviciosNorte','day'],['serviciosAndes','day'],['exterioresMatta','day'],['rejasPacifico','day'],['equipaciones','day'],['panelesSur','day'],['panelesNorte','day'],['escalerasAndes','day'],['escalerasSur','day'],['escalerasNorte','day'],['entornoAereo','day']];
   const captures=[];
   const saveCapture=async(file,capture)=>{const {png,state}=capture??await page.evaluate(()=>window.__zdd.captureFrame());assert.ok(png.startsWith('data:image/png;base64,'));const bytes=Buffer.from(png.split(',')[1],'base64');assert.ok(bytes.length>1024);assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');await writeFile('test-results/'+file,bytes);return state;};
   for(const hour of ['morning','afternoon','quiet','night']){
    await change('#hour',hour);await click('[data-view="cancha"]');await after(await frame());
    const state=await saveCapture(browserName+'-'+name+'-light-'+hour+'.png');
    const lights=await page.evaluate(()=>window.__zdd.lighting);
    assert.equal(state.hour,hour);assert.equal(state.match,hour!=='quiet');
    assert.equal(lights.banks>0,hour==='night');
    assert.equal(lights.sun>0,['morning','afternoon'].includes(hour));
    assert.ok(lights.indirect>0);
   }
   console.log('R124 lighting OK',browserName,name);
   for(const [key,hour] of referenceViews){
    // Capture the diagnostics from the same frame as the screenshot.
    const {capture,bounce,lowLight,shadows}=await page.evaluate(async({key,hour})=>{
     const app=window.__zdd,select=document.querySelector('#hour');
     if(select.value!==hour){select.value=hour;select.dispatchEvent(new Event('change',{bubbles:true}));}
     document.querySelector('[data-view="'+key+'"]').click();
     const target=app.renderedFrames+2,deadline=performance.now()+120000;
     while(app.renderedFrames<target){
      if(performance.now()>deadline)throw Error('No reference frame for '+key);
      await new Promise(resolve=>requestAnimationFrame(resolve));
     }
     return {capture:app.captureFrame(),bounce:app.concourseLighting,lowLight:app.turfLowLight,shadows:app.playerShadows};
    },{key,hour});
    const file=browserName+'-'+name+'-ref-'+key+'-'+hour+'.png';
    const state=await saveCapture(file,capture);
    assert.ok(bounce.count>100);assert.equal(bounce.active,hour!=='day');
    assert.equal(lowLight,hour==='night'?1:hour==='evening'?.72:0);
    assert.equal(shadows.mode,hour);assert.ok(shadows.count>=25&&shadows.count<=100);
    if(name==='mobile'&&key==='cancha'){assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.ok(await page.evaluate(()=>{const bar=document.querySelector('.stage-toolbar').getBoundingClientRect(),button=document.getElementById('fullscreen').getBoundingClientRect();return bar.left>=0&&button.right<=innerWidth+1;}));}assert.equal(state.hour,hour);assert.equal(state.quality,'low');assert.equal(state.eco,false);assert.equal(state.match,true);
    captures.push({file,key,...state});
    await writeFile('test-results/'+browserName+'-'+name+'-references.json',JSON.stringify(captures,null,2));
   }
   await writeFile('test-results/'+browserName+'-'+name+'-references.json',JSON.stringify(captures,null,2));

   // The three photographic mosaics need dedicated unoccupied front views.
   // Switch the crowd off only for these captures, then restore match mode.
   await click('#match');await page.waitForFunction(()=>!window.__zdd.matchAmbience.active);
   await change('#hour','day');
   for(const key of ['frenteAndes','frontalNorte','frontalSur']){
    const before=await frame();await click('[data-view="'+key+'"]');await after(before);await after(await frame());
    const state=await saveCapture(browserName+'-'+name+'-mosaic-'+key+'.png');
    assert.equal(state.match,false);assert.equal(state.hour,'day');
   }
   await click('#match');await page.waitForFunction(()=>window.__zdd.matchAmbience.active);
   await writeFile('test-results/'+browserName+'-'+name+'-views.json',JSON.stringify(samples,null,2));
   await saveCapture(browserName+'-'+name+'.png');
   // Select actual occupied seats through the same form as a visitor.
   const seats=await page.evaluate(()=>window.__zdd.occupiedSeatSamples);
   for(const tab of ['andes','pacifico','vip']){
    assert.ok(seats[tab],tab+' must have an occupied sample');
    const [t,sector,row,n]=seats[tab].split(':');
    await change('#tribune',t);await change('#sector',sector);await change('#row',row);await change('#seat',n);
    const before=await frame();await click('#go');await after(before);
    const state=await page.evaluate(()=>window.__zdd.seatSelection);
    assert.equal(state.id,seats[tab]);assert.equal(state.occupied,true);assert.ok(state.suppressed>=2);
    await click('[data-view="cancha"]');await after(await frame());
    assert.deepEqual(await page.evaluate(()=>window.__zdd.seatSelection),{id:null,occupied:false,suppressed:0});
   }
   // Repeated match toggles at the same view: shared geometry may remain cached,
   // but detailed instance batches must release and texture counts must stabilize.
   await click('[data-view="andes"]');await change('#hour','day');await after(await frame());
   const cycles=[];for(let i=0;i<3;i++){const off=await sampleState(false);assert.equal(off.cache.cached,0);const on=await sampleState(true);cycles.push({off,on});}
   assert.equal(cycles[2].off.textures,cycles[1].off.textures);assert.equal(cycles[2].off.geometries,cycles[1].off.geometries);
   await writeFile('test-results/'+browserName+'-'+name+'-cycles.json',JSON.stringify(cycles,null,2));
   // Full-scene diagnostic: record any route blocked by surrounding architecture.
   // Isolated geometric traversal is a hard unit-test requirement; unresolved
   // scene-specific obstacles remain visible in this artifact for correction.
   const walking=await page.evaluate(()=>window.__zdd.auditWalking());
   assert.equal(walking.total,initial.seatTotal===6685?walking.stairs.length+2:0);assert.equal(walking.benches.length,2);assert.ok(walking.stairs.length>=16);
   await writeFile('test-results/'+browserName+'-'+name+'-walking.json',JSON.stringify(walking,null,2));
   assert.deepEqual(errors,[]);results.push({browser:browserName,profile:name,status:'passed',initial,final,cameras:keys.length});
  }catch(e){results.push({browser:browserName,profile:name,status:'failed',error:e.message,errors});await page.screenshot({path:'test-results/'+browserName+'-'+name+'-failure.png'}).catch(()=>{});throw e;}
  finally{await context.close();}
 }
}finally{await writeFile('test-results/'+browserName+'.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));if(browser)await browser.close();server.kill();}


