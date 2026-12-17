// A minimal real-WebGL color regression: the turf must render green in BOTH
// quality modes. A full-stadium test alone may otherwise miss an invisible mesh.
import { chromium } from 'playwright';
import { build } from 'esbuild';
import assert from 'node:assert/strict';
let browser;
try{
 browser=await chromium.launch({...(process.env.ZDD_CHROMIUM?{executablePath:process.env.ZDD_CHROMIUM}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:340,height:220}}),errors=[];
 page.on('console',m=>{if(m.type()==='error'&&/shader|webgl|three\.js/i.test(m.text()))errors.push(m.text());});
 const bundle=await build({stdin:{contents:`import * as T from 'three';
 import {finishWindows} from './src/urban-light.js';
 import {addPacificoTrees} from './src/pacifico-landscape.js';
 import {closeTurf} from './src/close-turf.js';
 import {weatherMaterial} from './src/weathering.js';
 import {surfaceTexture,addLandscape} from './src/atmosphere.js';
 import {createPlayers} from './src/players.js';
 import {addPitchDetails} from './src/pitch-detail.js';
 import {STRIPE_COLORS,turfLowLight} from './src/pitch-finish.js';
 import {floodlightProfile,floodlightTarget} from './src/twilight.js';
 import {visualLight} from './src/visual-finish.js';
 import {applyCrowdMovement} from './src/south-support.js';
 import {createAthleteShadows} from './src/athlete-shadows.js';
 import {createCanopyTexture} from './src/tree-canopy.js';
 import {advertisingLayout} from './src/advertising-layout.js';
 import {addMatchDetails} from './src/match-details.js';
 import {Reflector} from 'three/addons/objects/Reflector.js';
 import {createPhotoPipeline} from './src/photo-pipeline.js';
 import {buildRelief,applyRelief} from './src/surface-relief.js';
 globalThis.__turfTest=()=>{
  const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:false});
  renderer.setSize(240,100);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
  const light=visualLight('day');renderer.toneMappingExposure=light.exposure;
  const scene=new T.Scene();scene.background=new T.Color(0x989898);
  scene.add(new T.HemisphereLight(0xe9f4ff,0xa28a6a,light.hemi));
  const sun=new T.DirectionalLight(0xfff1e3,light.sun);sun.position.set(-72,95,40);scene.add(sun);
  const texture=surfaceTexture(T,renderer,'grass');texture.repeat.set(8,52);
  const detail={value:0};
  for(let i=0;i<2;i++){
   const material=new T.MeshStandardMaterial({color:STRIPE_COLORS[i],roughness:.97,map:texture,bumpMap:texture,bumpScale:.012});
   weatherMaterial(material,'grass',detail);
   const stripe=new T.Mesh(new T.BoxGeometry(105/13,.1,68),material);stripe.position.set((i-.5)*105/13,.11,0);scene.add(stripe);
  }
  const camera=new T.OrthographicCamera(-9,9,38,-38,.1,100);camera.position.set(0,25,0);camera.up.set(0,0,-1);camera.lookAt(0,0,0);
  const rgba=new Uint8Array(4),pixels=[];
  for(const q of [0,1]){
   detail.value=q;renderer.render(scene,camera);
   const gl=renderer.getContext();
   for(const x of [64,176]){gl.readPixels(x,50,1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba);pixels.push({quality:q,stripe:x,r:rgba[0],g:rgba[1],b:rgba[2]});}
  }
  // Reproduce the reported low-angle white glare, not just the aerial turf
  // check. Use all eight broad stadium banks and a deliberately glossy
  // synthetic roughness map as a stress test of the optional PBR path.
  const fieldScene=new T.Scene();fieldScene.background=new T.Color(0x0c121b);
  const fieldHemi=new T.HemisphereLight(0xc4dcff,0xa28a6a,.28),fieldSun=new T.DirectionalLight(0xffc08c,0);
  fieldSun.position.set(-34,12,-110);fieldScene.add(fieldHemi,fieldSun);
  const banks=[];for(const side of [-1,1])for(const u of [-40.5,-13.5,13.5,40.5]){
   const lamp=new T.SpotLight(0xeef3ff,1,165,.70,.72,2);lamp.position.set(u,side===-1?24.43:24.59,side*(side===-1?56.82:55.74));lamp.target.position.set(...floodlightTarget(side,u));fieldScene.add(lamp,lamp.target);banks.push(lamp);
  }
  const lowLight={value:1},fieldMats=STRIPE_COLORS.map(c=>{
   const m=new T.MeshStandardMaterial({color:c,roughness:.97,map:texture,bumpMap:texture,bumpScale:.008});weatherMaterial(m,'grass',detail,undefined,lowLight);return m;
  });
  for(let i=0;i<13;i++){const tile=new T.Mesh(new T.BoxGeometry(105/13,.1,68),fieldMats[i%2]);tile.position.set(-52.5+(i+.5)*105/13,.11,0);fieldScene.add(tile);}
  const groundCam=new T.PerspectiveCamera(57,240/100,.12,150);groundCam.position.set(0,1.9,32);groundCam.lookAt(0,1.2,-32);groundCam.updateMatrixWorld();
  const gloss=new T.DataTexture(new Uint8Array([48,48,48,255]),1,1);gloss.needsUpdate=true;
  const groundPixels=[];
  for(const mode of ['evening','night']){
   const profile=floodlightProfile(mode),ambient=visualLight(mode);lowLight.value=turfLowLight(mode);fieldHemi.intensity=ambient.hemi;fieldSun.intensity=ambient.sun;renderer.toneMappingExposure=ambient.exposure;
   for(const lamp of banks){lamp.intensity=profile.intensity;lamp.angle=profile.angle;lamp.penumbra=profile.penumbra;}
   for(const mapped of [false,true]){
    for(const m of fieldMats){m.roughnessMap=mapped?gloss:null;m.needsUpdate=true;}
    for(const q of [0,1]){
     detail.value=q;renderer.render(fieldScene,groundCam);const gl=renderer.getContext();
     for(const z of [-27,-14,3,17])for(const x of [-7,3,12]){
      const projected=new T.Vector3(x,.16,z).project(groundCam),px=Math.floor((projected.x+1)*120),py=Math.floor((projected.y+1)*50);
      if(px<1||px>=239||py<1||py>=99)continue;
      gl.readPixels(px,py,1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba);groundPixels.push({mode,mapped,q,x,z,r:rgba[0],g:rgba[1],b:rgba[2]});
     }
    }
   }
  }
  // Compile the same movement injection used on the actual distant and
  // detailed instanced crowd. A broken shader must not silently hide fans.
  const crowdScene=new T.Scene();crowdScene.background=new T.Color(0x989898);
  crowdScene.add(new T.HemisphereLight(0xe9f4ff,0xa28a6a,light.hemi));
  const frontSun=new T.DirectionalLight(0xfff1e3,light.sun);frontSun.position.set(-35,70,50);crowdScene.add(frontSun);
  const time={value:0},motion={value:0},crowdMaterial=new T.MeshStandardMaterial({color:0xffffff,roughness:.88});
  crowdMaterial.onBeforeCompile=shader=>applyCrowdMovement(shader,time,motion);
  const bodies=new T.InstancedMesh(new T.BoxGeometry(.46,1.8,.35).translate(0,.90,0),crowdMaterial,2);
  const dummy=new T.Object3D();for(let i=0;i<2;i++){dummy.position.set(-65+(i-.5),0,0);dummy.updateMatrix();bodies.setMatrixAt(i,dummy.matrix);bodies.setColorAt(i,new T.Color(0xe87529));}
  bodies.computeBoundingSphere();crowdScene.add(bodies);
  const cc=new T.OrthographicCamera(-1.2,1.2,1.2,-1.2,.1,50);cc.position.set(-65,1.1,4);cc.lookAt(-65,1.1,0);
  const crowdPixels=[];
  for(const q of [0,1]){motion.value=q;time.value=1.2;renderer.render(crowdScene,cc);const gl=renderer.getContext();
   for(const x of [70,170]){gl.readPixels(x,45,1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba);crowdPixels.push({quality:q,x,r:rgba[0],g:rgba[1],b:rgba[2]});}
  }
  const grassScene=new T.Scene(),blades=closeTurf(T,grassScene);
  grassScene.add(new T.HemisphereLight(0xffffff,0x999999,2));
  const bladeCam=new T.PerspectiveCamera(57,2.4,.05,15);bladeCam.position.set(2,.49,3);bladeCam.lookAt(2,.16,2);
  blades.configure('high',true);blades.update(bladeCam.position);renderer.render(grassScene,bladeCam);
  const bladePixels=new Uint8Array(240*100*4),bladeGL=renderer.getContext();
  bladeGL.readPixels(0,0,240,100,bladeGL.RGBA,bladeGL.UNSIGNED_BYTE,bladePixels);
  let visibleBlades=0;
  for(let i=0;i<bladePixels.length;i+=4)if(bladePixels[i+1]>bladePixels[i]+5)visibleBlades++;
  blades.configure('low',true);
  // Actual instanced alpha, gradient and direction in each light mode.
  const shadowScene=new T.Scene(),floor=new T.Mesh(new T.PlaneGeometry(12,12).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x77974f,toneMapped:false}));
  floor.position.y=.16;shadowScene.add(floor);
  const shadowGroup=new T.Group();shadowScene.add(shadowGroup);
  const shadowSystem=createAthleteShadows(T,shadowGroup,1);
  const shadowCam=new T.OrthographicCamera(-3,3,1.25,-1.25,.1,20);shadowCam.position.set(0,8,0);shadowCam.up.set(0,0,-1);shadowCam.lookAt(0,0,0);shadowCam.updateMatrixWorld();
  const syntheticBanks=[[-12,24,-56],[-12,24,56]],shadowSamples=[];
  for(const mode of ['day','evening','night']){
   shadowSystem.setHour(mode,[-72,95,40],syntheticBanks);shadowSystem.begin();shadowSystem.add(0,0,1.8);shadowSystem.finish();
   renderer.render(shadowScene,shadowCam);const gl=renderer.getContext(),sample=(x,y)=>{gl.readPixels(x,y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba);return rgba[1];};
   shadowSamples.push({mode,count:shadowSystem.count,contact:sample(120,50),bare:sample(15,12)});
  }
  // Compile real roof map/bump/alpha and steel weathering together, ensuring
  // no shader errors and valid non-background pixels from both materials.
  const arch=new T.Scene();arch.background=new T.Color(0x111111);arch.add(new T.HemisphereLight(0xffffff,0x808080,2));
  const roofTex=surfaceTexture(T,renderer,'roof'),roofMat=new T.MeshStandardMaterial({color:0xb27b59,roughness:.88,map:roofTex,bumpMap:roofTex,bumpScale:.018,alphaMap:new T.DataTexture(new Uint8Array([255,255,255,255]),1,1),alphaTest:.45,side:T.DoubleSide});
  roofMat.alphaMap.needsUpdate=true;applyRelief(roofMat,buildRelief(T,roofTex,'roof'));weatherMaterial(roofMat,'roof',detail);
  const steelMat=new T.MeshStandardMaterial({color:0xc1c9cd,roughness:.76,metalness:.23});weatherMaterial(steelMat,'steel',detail);
  for(const [m,x] of [[roofMat,-1.4],[steelMat,1.4]]){const panel=new T.Mesh(new T.BoxGeometry(2.3,2,1),m);panel.position.x=x;arch.add(panel);}
  const archCam=new T.OrthographicCamera(-3,3,1.25,-1.25,.1,50);archCam.position.set(0,2,7);archCam.lookAt(0,0,0);
  const archPixels=[];
  for(const q of [0,1]){detail.value=q;renderer.render(arch,archCam);const gl=renderer.getContext();for(const x of [64,176]){gl.readPixels(x,50,1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba);archPixels.push({q,x,r:rgba[0],g:rgba[1],b:rgba[2]});}}
  const roadScene=new T.Scene();roadScene.background=new T.Color(0x111111);roadScene.add(new T.HemisphereLight(0xffffff,0x808080,2));
  const asphalt=new T.MeshStandardMaterial({color:0x656662,roughness:.96}),walk=new T.MeshStandardMaterial({color:0xb4b0a5,roughness:.96});
  applyRelief(walk,buildRelief(T,surfaceTexture(T,renderer,'concrete'),'concrete'));weatherMaterial(asphalt,'asphalt',detail);weatherMaterial(walk,'concrete',detail);
  for(const [m,x] of [[asphalt,-1.4],[walk,1.4]]){const panel=new T.Mesh(new T.BoxGeometry(2.3,2,1),m);panel.position.x=x;roadScene.add(panel);}
  const street=[];
  for(const q of [0,1]){detail.value=q;renderer.render(roadScene,archCam);const gl=renderer.getContext();for(const x of [64,176]){gl.readPixels(x,50,1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba);street.push({q,x,r:rgba[0],g:rgba[1],b:rgba[2]});}}
  // Foliage must contain both green leaves and transparent gaps in a real render.
  const treeScene=new T.Scene();treeScene.background=new T.Color(0x111111);
  const rng=i=>{const n=Math.sin(i*29.13)*43758.5453;return n-Math.floor(n);};
  const foliage=new T.MeshBasicMaterial({map:createCanopyTexture(T,rng),alphaTest:.32,side:T.DoubleSide,toneMapped:false});
  treeScene.add(new T.Mesh(new T.PlaneGeometry(2,2),foliage));
  const treeCam=new T.OrthographicCamera(-2.4,2.4,1,-1,.1,20);treeCam.position.z=4;treeCam.lookAt(0,0,0);
  renderer.render(treeScene,treeCam);const gl=renderer.getContext(),drawn=new Uint8Array(240*100*4);gl.readPixels(0,0,240,100,gl.RGBA,gl.UNSIGNED_BYTE,drawn);
  let green=0,gaps=0;
  for(let y=8;y<92;y++)for(let x=78;x<162;x++){const i=(y*240+x)*4;if(drawn[i+1]>drawn[i]+4&&drawn[i+1]>drawn[i+2]+8)green++;if(drawn[i]<25&&drawn[i+1]<25)gaps++;}
  const grove=new T.Scene();grove.add(new T.HemisphereLight(0xffffff,0x909080,2));
  addPacificoTrees(T,grove,rng);
  const groveCam=new T.PerspectiveCamera(48,2.4,.1,120);groveCam.position.set(-35,4,-84);groveCam.lookAt(-35,6,-65);
  renderer.render(grove,groveCam);gl.readPixels(0,0,240,100,gl.RGBA,gl.UNSIGNED_BYTE,drawn);
  let leafy=0;for(let i=0;i<drawn.length;i+=4)if(drawn[i+1]>drawn[i]+2&&drawn[i+1]>drawn[i+2]+5)leafy++;
  const town=new T.Scene(),panes=new T.MeshStandardMaterial({color:0x627171}),setInterior=finishWindows(panes);
  const flats=new T.InstancedMesh(new T.BoxGeometry(.85,.9,.04),panes,24);
  for(let i=0;i<24;i++)flats.setMatrixAt(i,new T.Matrix4().makeTranslation(i%8-3.5,Math.floor(i/8)-1,0));
  town.add(flats);const townCam=new T.OrthographicCamera(-4,4,1.67,-1.67,.1,20);townCam.position.z=5;
  const lamps=[];
  for(const night of [false,true]){
   setInterior(night,false);renderer.render(town,townCam);gl.readPixels(0,0,240,100,gl.RGBA,gl.UNSIGNED_BYTE,drawn);
   let lit=0;for(let i=0;i<drawn.length;i+=4)if(drawn[i]>55)lit++;lamps.push(lit);
  }
  // Static planar mirror should actually reflect a colored object off camera's
  // direct line of sight, not merely render a grey rectangle.
  const mirrorScene=new T.Scene();mirrorScene.background=new T.Color(0x111111);
  const mirror=new Reflector(new T.PlaneGeometry(4,3),{color:0xcacaca,textureWidth:256,textureHeight:128,clipBias:.003,multisample:0});mirrorScene.add(mirror);
  const object=new T.Mesh(new T.BoxGeometry(.85,.85,.85),new T.MeshBasicMaterial({color:0xf03b1d}));object.position.set(-1.2,0,2);mirrorScene.add(object);
  const mirrorCam=new T.PerspectiveCamera(45,2.4,.1,30);mirrorCam.position.set(3,0,5);mirrorCam.lookAt(0,0,0);
  renderer.render(mirrorScene,mirrorCam);gl.readPixels(120,50,1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba);const reflection=[rgba[0],rgba[1],rgba[2]];
  // Actual WebGL rendering of the new distant and detailed player batches.
  const athleteScene=new T.Scene();athleteScene.background=new T.Color(0x111111);athleteScene.add(new T.HemisphereLight(0xffffff,0x92918b,2));
  const athletes=createPlayers(T,athleteScene,rng),playerCam=new T.PerspectiveCamera(58,2.4,.1,220);
  athletes.setQuality('auto',true);
  playerCam.position.set(0,80,80);playerCam.lookAt(0,0,0);athletes.update(1000,playerCam);renderer.render(athleteScene,playerCam);
  const distantPlayers={...athletes.detailStats,drawn:renderer.info.render.triangles};
  playerCam.position.set(-49,2,5);playerCam.lookAt(-49,1,0);athletes.update(1000,playerCam);renderer.render(athleteScene,playerCam);
  const closePlayers={...athletes.detailStats,drawn:renderer.info.render.triangles};
  // The horizon must not collapse into empty sky following the mesh rewrite.
  const desert=new T.Scene();desert.background=new T.Color(0x222222);desert.add(new T.HemisphereLight(0xffffff,0x987a5c,2));addLandscape(T,desert);
  const desertCam=new T.PerspectiveCamera(20,2.4,.1,1100);desertCam.position.set(0,4,0);desertCam.lookAt(100,7,260);renderer.render(desert,desertCam);
  gl.readPixels(0,0,240,100,gl.RGBA,gl.UNSIGNED_BYTE,drawn);let desertPixels=0;
  for(let i=0;i<drawn.length;i+=4)if(drawn[i]>drawn[i+2]+10&&drawn[i]>70)desertPixels++;
  // A green field/stand behind the actual net should remain visible at
  // both near and grandstand scale; mipmapped strands must not form a white wall.
  const goalScene=new T.Scene();goalScene.background=new T.Color(0x457743);goalScene.add(new T.HemisphereLight(0xffffff,0x808080,2));
  addPitchDetails(T,goalScene);const nets=goalScene.children.filter(m=>m.name.startsWith('goal-net-'));
  const netReport=[];
  for(const side of [-1,1])for(const range of ['close','distant']){
   const cam=range==='close'?new T.OrthographicCamera(-4.8,4.8,2,-2,.1,120):new T.OrthographicCamera(-45,45,18.75,-18.75,.1,120);
   cam.position.set(side*(range==='close'?43:12),1.4,0);cam.lookAt(side*54,1.4,0);cam.updateMatrixWorld();
   const halfW=range==='close'?58:6,halfH=range==='close'?18:2;
   const region=new Uint8Array(halfW*2*halfH*2*4),clear=new Uint8Array(region.length);
   nets.forEach(n=>n.visible=false);renderer.render(goalScene,cam);gl.readPixels(120-halfW,50-halfH,halfW*2,halfH*2,gl.RGBA,gl.UNSIGNED_BYTE,clear);
   nets.forEach(n=>n.visible=true);renderer.render(goalScene,cam);gl.readPixels(120-halfW,50-halfH,halfW*2,halfH*2,gl.RGBA,gl.UNSIGNED_BYTE,region);
   let change=0,green=0;for(let i=0;i<region.length;i+=4){change+=Math.abs(region[i]-clear[i]);if(region[i+1]>region[i]+8&&region[i+1]>region[i+2]+8)green++;}
   netReport.push({side,range,meanChange:change/(region.length/4),greenFraction:green/(region.length/4)});
  }
  // Real advertising face and reverse: printed panel plus steel supports,
  // not opaque untextured planes or invisible geometry.
  const adScene=new T.Scene();adScene.background=new T.Color(0x111111);adScene.add(new T.HemisphereLight(0xffffff,0x888888,2));
  const adGroup=new T.Group();adScene.add(adGroup);
  const adWorld=(side,u,y,v)=>Math.abs(side)===2?[Math.sign(side)*v,y,u]:[u,y,Math.sign(side)*v];
  const adStats=addMatchDetails(T,adScene,adGroup,renderer,[],adWorld,rng,[]);
  const b=advertisingLayout([])[0],target=adWorld(b.side,b.u,b.base+b.h/2,b.v);
  const adCam=new T.OrthographicCamera(-2.4,2.4,1,-1,.1,50),boardReport=[];
  for(const dir of [1,-1]){
   adCam.position.set(target[0],target[1],target[2]+dir*5);adCam.lookAt(...target);renderer.render(adScene,adCam);
   gl.readPixels(0,0,240,100,gl.RGBA,gl.UNSIGNED_BYTE,drawn);
   let bright=0,contrast=0;const values=new Set();
   for(let y=39;y<61;y++)for(let x=20;x<220;x++){const i=(y*240+x)*4;if(drawn[i]>55||drawn[i+1]>55||drawn[i+2]>55)bright++;values.add(drawn[i]>>3);if(Math.max(drawn[i],drawn[i+1],drawn[i+2])-Math.min(drawn[i],drawn[i+1],drawn[i+2])>30)contrast++;}
   boardReport.push({dir,bright,tones:values.size,contrast});
  }
  const photoScene=new T.Scene();photoScene.background=new T.Color(0x608ab0);
  const basic=new T.MeshBasicMaterial({color:0xb7b6b1}),groundPhoto=new T.Mesh(new T.PlaneGeometry(12,12).rotateX(-Math.PI/2),basic);
  const block=new T.Mesh(new T.BoxGeometry(2,1.5,2),basic);block.position.set(0,.75,0);photoScene.add(groundPhoto,block);
  const camPhoto=new T.PerspectiveCamera(47,2.4,.1,50);camPhoto.position.set(2.6,2.4,5.8);camPhoto.lookAt(0,.55,0);camPhoto.updateMatrixWorld();
  const photo=createPhotoPipeline(T,renderer),direct=new Uint8Array(drawn.length),photoPixels=new Uint8Array(drawn.length);
  photo.configure('low',false,false);photo.render(photoScene,camPhoto);gl.readPixels(0,0,240,100,gl.RGBA,gl.UNSIGNED_BYTE,direct);
  photo.configure('high',false,false);photo.render(photoScene,camPhoto);gl.readPixels(0,0,240,100,gl.RGBA,gl.UNSIGNED_BYTE,photoPixels);
  const photoStats=photo.stats;let darker=0,bright=0,changed=0;
  for(let i=0;i<direct.length;i+=4){if(photoPixels[i]>55&&photoPixels[i+1]>55)bright++;if(direct[i]-photoPixels[i]>5&&direct[i+1]-photoPixels[i+1]>5)darker++;if(Math.abs(direct[i]-photoPixels[i])>6)changed++;}
  photo.configure('high',true,false);photo.render(photoScene,camPhoto);const ecoStats=photo.stats;
  photo.dispose();renderer.dispose();return {leafy,lamps,visibleBlades,photoReport:{photoStats,ecoStats,darker,bright,changed},boardReport,boardParts:adStats.boardParts,boardCount:adStats.boards,turf:pixels,ground:groundPixels,crowd:crowdPixels,shadows:shadowSamples,architecture:archPixels,street,foliage:{green,gaps},reflection,distantPlayers,closePlayers,desertPixels,netReport};
 };`,resolveDir:process.cwd(),sourcefile:'turf-regression.js'},bundle:true,write:false,format:'iife'});
 await page.addScriptTag({content:bundle.outputFiles[0].text});
 const report=await page.evaluate(()=>globalThis.__turfTest());
 console.log(JSON.stringify({report,errors},null,2));
 assert.equal(errors.length,0,'no shader compilation errors');
 assert.ok(report.leafy>100,'missing Pacifico foliage');
 assert.ok(report.lamps[0]===0&&report.lamps[1]>100&&report.lamps[1]<15500,'window lights');
 assert.ok(report.visibleBlades>50,"missing blades");
 assert.equal(report.distantPlayers.far,25);assert.equal(report.distantPlayers.near,0);assert.ok(report.distantPlayers.drawn>0);
 assert.ok(report.closePlayers.near>0&&report.closePlayers.far>0&&report.closePlayers.drawn>0);
 assert.equal(report.photoReport.ecoStats.active,false);assert.equal(report.photoReport.ecoStats.width,0);
 assert.ok(report.photoReport.bright>8000,'photographic frame blank '+JSON.stringify(report.photoReport));
 if(report.photoReport.photoStats.supported){assert.ok(report.photoReport.photoStats.active&&report.photoReport.photoStats.passes===2);assert.ok(report.photoReport.darker>12,'no depth contact effect '+JSON.stringify(report.photoReport));}
 assert.ok(report.boardCount>35&&report.boardParts>report.boardCount*8);
 assert.ok(report.boardReport.every(p=>p.bright>1500&&p.tones>=3),'ad front/back missing '+JSON.stringify(report.boardReport));
 assert.ok(report.desertPixels>100,'desert silhouette missing');
 for(const n of report.netReport){assert.ok(n.meanChange>.2&&n.meanChange<25,'net invisible or over-opaque '+JSON.stringify(n));assert.ok(n.greenFraction>.78,'net obscures background '+JSON.stringify(n));}
 for(const {r,g,b,quality,stripe} of report.turf)assert.ok(g>r+5&&g>b+15,'turf not green in mode '+quality+', stripe '+stripe+' ('+[r,g,b]+')');
 for(const q of [0,1]){const [dark,bright]=report.turf.filter(x=>x.quality===q);assert.ok(bright.g>dark.g,'mowing stripes must retain visible contrast');}
 assert.ok(report.ground.length>=64,'insufficient ground-level samples');
 for(const {r,g,b,mode,mapped,q,x,z} of report.ground){
  assert.ok(g>r+5&&g>b+13&&g<246,'turf glare or color loss at field level '+JSON.stringify({mode,mapped,q,x,z,r,g,b}));
 }
 for(const {mode,count,contact,bare} of report.shadows){assert.equal(count,mode==='day'?2:mode==='evening'?4:3);assert.ok(contact<bare-8,'missing contact shadow '+mode);}
 for(const {q,x,r,g,b} of report.architecture)assert.ok(Math.max(r,g,b)>45,'architecture material invisible '+q+' '+x);
 for(const q of [0,1]){const [road,walk]=report.street.filter(p=>p.q===q);assert.ok(road.g>30&&walk.g>road.g,'road or sidewalk surface did not render');}
 assert.ok(report.foliage.green>500&&report.foliage.gaps>150,'foliage lost its alpha gaps or green color');
 assert.ok(report.reflection[0]>report.reflection[1]+20&&report.reflection[0]>report.reflection[2]+20,'mirror does not reflect off-axis red geometry '+report.reflection);
 for(const {r,g,b,quality,x} of report.crowd)assert.ok(r>g+12&&g>b+10,'orange instanced supporter not visible in mode '+quality+' at '+x);
}finally{await browser?.close();}
