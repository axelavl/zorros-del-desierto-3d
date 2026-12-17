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
 import {weatherMaterial} from './src/weathering.js';
 import {surfaceTexture} from './src/atmosphere.js';
 import {STRIPE_COLORS} from './src/pitch-finish.js';
 import {visualLight} from './src/visual-finish.js';
 import {applyCrowdMovement} from './src/south-support.js';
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
  renderer.dispose();return {turf:pixels,crowd:crowdPixels};
 };`,resolveDir:process.cwd(),sourcefile:'turf-regression.js'},bundle:true,write:false,format:'iife'});
 await page.addScriptTag({content:bundle.outputFiles[0].text});
 const report=await page.evaluate(()=>globalThis.__turfTest());
 console.log(JSON.stringify({report,errors},null,2));
 assert.equal(errors.length,0,'no shader compilation errors');
 for(const {r,g,b,quality,stripe} of report.turf)assert.ok(g>r+5&&g>b+15,'turf not green in mode '+quality+', stripe '+stripe+' ('+[r,g,b]+')');
 for(const q of [0,1]){const [dark,bright]=report.turf.filter(x=>x.quality===q);assert.ok(bright.g>dark.g,'mowing stripes must retain visible contrast');}
 for(const {r,g,b,quality,x} of report.crowd)assert.ok(r>g+12&&g>b+10,'orange instanced supporter not visible in mode '+quality+' at '+x);
}finally{await browser?.close();}
