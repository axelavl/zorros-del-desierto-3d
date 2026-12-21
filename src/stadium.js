import {periods,periodFromUrl,radianceMap,sunFrustum} from './solar-light.js';
import {lightVolume} from './baked-light.js';
import {createArrival} from './camera-arrival.js';
import {overviewSectors} from './overview-navigation.js';
import {mountTour} from './tour-shell.js';
import {addOreCollision} from './monument.js';
import {closeTurf} from './close-turf.js';
import {createPhotoPipeline} from './photo-pipeline.js';
import {buildRelief,applyRelief} from './surface-relief.js';
import {advertisingLayout} from './advertising-layout.js';
import {addCornerPlazas} from './corner-plaza.js';
import {turfLowLight} from './pitch-finish.js';
import {passageLightPools,pacificoLightPools,addConcourseLighting} from './concourse-lighting.js';
import {broadcastEquipment,broadcastView} from './broadcast-detail.js';
import {PACIFICO_BOX_LAYOUT,pacificoRooms,pacificoHospitality,furnishHospitality} from './pacifico-boxes.js';
import {addPacificoEntrance,pacificoEntranceViews} from './pacifico-entrance.js';
import {addPueblaMural} from './puebla-mural.js';
import {createGalleryPanelMaterial,addGalleryPanels,galleryPanelViews,galleryScreenLayout} from './gallery-panels.js';
import {addExteriorDetails,exteriorDetailViews} from './exterior-details.js';
import {addPacificoRear,pacificoRearViews} from './pacifico-rear.js';
import { directAccessFlight, openPassages, splitDeck, addOpenPassages, addEdgeRails } from './open-passages.js';
import { pacificAccess, addPacificAccess } from './pacifico-layout.js';
import { andesColor, buildAndesMosaic } from './andes-mosaic.js';
import { andesRow, andesFrontCenters, andesMasts, addAndesAccess } from './andes-layout.js';
import { addSouthFront } from './south-front.js';
import { galleryLayout as G, galleryPortal, galleryClear, galleryStairSpans, galleryRails } from './gallery-layout.js';
import { addHeritage } from './heritage.js';
import { seatAnchor, stairColumns } from './source-layout.js';
import {numberedSeatId,seatFov,seatTarget} from './seat-view.js';
import { weatherMaterial } from './weathering.js';
import {materialProfile,glassFresnel,glassBatches} from './material-quality.js';
import { addSurroundings } from './surroundings.js';
import { createStadiumLights } from './stadium-lights.js';
import { seatingSurfaces,M2010,seatNumberAtlas } from './seating-surfaces.js';
import { loadPBR } from './materials.js';
import * as T from 'three';
import {addPitchDetails} from './pitch-detail.js';
import {createTreadShadows,structuralContacts,addStructuralContacts} from './contact-shadows.js';
import {createNavigation} from './navigation.js';
import {createCollisionIndex} from './camera-collision.js';
import {createWalkSurfaces,auditWalkRoute} from './walking.js';
import {frameBounds,galleryBounds} from './view-framing.js';
import {addExitRail,addPortalCrowns,longEdge,galleryEdge} from './access-rails.js';
import {addMattaFrontage} from './matta-frontage.js';
import {openRearDeck,addRearArcade} from './rear-arcade.js';
import {addRoofGrid} from './roof-grid.js';
import {vipNumbers,pairedMasts} from './photo-details.js';
import {addCornerBays} from './canopy-details.js';
import {buildGalleryMosaic,galleryColor} from './gallery-mosaic.js';
import {BENCH_FLOOR,BENCH_PITS,insideBenchPit,excavatedRects,addFieldStair,FIELD_GATE_HALF,FIELD_FENCE_OFFSET,benchSection} from './field-access.js';
import {addSectorSigns} from './sector-signs.js';
import {addArchitecturalFinishes} from './architectural-finishes.js';
import {renderRatio,shadowResolution,frameDeadline} from './render-quality.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import plan from './seat-plan.json';
import { addAtmosphere, surfaceTexture, addLandscape, createSky } from './atmosphere.js';
import {createStadiumAudio} from './stadium-audio.js';
import {setupViewerControls,primaryViews} from './viewer-controls.js';
import {overviewPose,setupOverviewNavigation} from './overview-navigation.js';
import {setupMinimap} from './minimap.js';
import {parseSeatLink,viewLink,setupShare} from './view-links.js';
import {setupTours,tours} from './guided-tours.js';
import {setupCinema} from './cinema.js';
import {auditGroups} from './geometry-audit.js';
import {seatDetail} from './detail-policy.js';
import {vipIntegration} from './seat-contact.js';
import {pacificoInteriorLayout,pacificoInteriorViews,addPacificoInterior} from './pacifico-interior.js';
import {visualLight} from './visual-finish.js';
import {STRIPE_COLORS,PAINT_CENTER,PAINT_DEPTH,marking} from './pitch-finish.js';
import {interiorLighting,suiteDeskSupports,suiteLightFinish} from './interior-finish.js';
const $=id=>document.getElementById(id),canvas=$('view');
const rng=(n)=>{let f=Math.sin(n*127.1+17.13)*43758.5453;return f-Math.floor(f)};
const totals=Object.fromEntries(Object.entries(plan).map(([k,v])=>[k,v.reduce((n,s)=>n+s.rows.flat().length,0)]));
const seatTotal=Object.values(totals).reduce((a,b)=>a+b,0);
const andesMosaic=buildAndesMosaic(plan.andes);
function start(){
 const startupAt=performance.now();let firstFrameMs=null,perfSnapshot=null,renderedFrames=0;
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
const scene=new T.Scene(),sky=createSky(T);scene.background=sky(false);scene.fog=new T.FogExp2(0xc4d7df,.00145);
const pmrem=new T.PMREMGenerator(renderer);
// Reflections sample the same sky as the view, instead of a generic indoor room.
const skyEnvironments=new Map();
function setSkyEnvironment(key,period){
 scene.background=sky(key,period.sun);
 if(!renderer.extensions.has('EXT_color_buffer_float')&&!renderer.extensions.has('EXT_color_buffer_half_float'))return;
 if(!skyEnvironments.has(key)){
  const source=radianceMap(T,scene.background,period);
  skyEnvironments.set(key,pmrem.fromEquirectangular(source));source.dispose();
 }
 scene.environment=skyEnvironments.get(key).texture;
}
const camera=new T.PerspectiveCamera(57,1,.12,1100),photo=createPhotoPipeline(T,renderer);
const controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.dampingFactor=.12;controls.enablePan=true;controls.minDistance=.35;controls.maxDistance=330;controls.maxPolarAngle=Math.PI*.495;controls.rotateSpeed=.55;
const hemi=new T.HemisphereLight(0xe9f4ff,0xa28a6a,1.12);scene.add(hemi);
const sun=new T.DirectionalLight(0xfff3df,3.65);sun.position.set(-72,95,40);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=2.3;Object.assign(sun.shadow.camera,{left:-83,right:83,top:85,bottom:-85,near:1,far:280});sun.shadow.bias=-.00012;sun.shadow.normalBias=.035;scene.add(sun,sun.target);
const mat=(c,r=.8,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function noiseTexture(kind){const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d'),im=ctx.createImageData(256,256);for(let i=0;i<65536;i++){let a=rng(i+9),b=rng(i+30000),k=kind==='grass';let v=k?38*a+15*b:30*a+8*b;let j=i*4;im.data[j]=(k?64:158)+v;im.data[j+1]=(k?99:155)+v;im.data[j+2]=(k?34:148)+v;im.data[j+3]=255}ctx.putImageData(im,0,0);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex}
const concrete=mat(0xc8c4ba,.94),cTex=surfaceTexture(T,renderer,'concrete');cTex.repeat.set(18,2);concrete.map=cTex;concrete.bumpMap=cTex;concrete.bumpScale=.013;const concreteRelief=buildRelief(T,cTex,'concrete');applyRelief(concrete,concreteRelief,null,.39);
const sand=mat(0xc2aa88),track=mat(0x83827b),white=mat(0xf2f3e8),steel=mat(0xa8b0b3,.72,.44),rust=mat(0x805044,.83,.20),roof=mat(0xaf806b,.88,.16),yellow=mat(0xe2b42c,.87),dark=mat(0x323c3d),glass=mat(0x547580,.22,.55);
const roofTex=surfaceTexture(T,renderer,'roof');roofTex.repeat.set(30,8);roof.map=roofTex;roof.bumpMap=roofTex;roof.bumpScale=.018;glass.roughness=.19;glass.envMapIntensity=1.0;
// Perforations are represented by alpha-tested texture, not thousands of holes.
const holes=document.createElement('canvas');holes.width=holes.height=256;const hx=holes.getContext('2d');hx.fillStyle='#fff';hx.fillRect(0,0,256,256);hx.fillStyle='#000';for(let y=4;y<256;y+=8)for(let x=4;x<256;x+=8){hx.beginPath();hx.arc(x,y,2.55,0,Math.PI*2);hx.fill()}
const wire=document.createElement('canvas');wire.width=wire.height=256;const wx=wire.getContext('2d');wx.fillStyle='#000';wx.fillRect(0,0,256,256);wx.fillStyle='#fff';for(let i=0;i<256;i+=32){wx.fillRect(i,0,3,256);wx.fillRect(0,i,256,3)}
const wireAlpha=new T.CanvasTexture(wire);wireAlpha.wrapS=wireAlpha.wrapT=T.RepeatWrapping;wireAlpha.repeat.set(3,2);wireAlpha.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());
const msaa=renderer.getContext().getContextAttributes()?.antialias===true;
const fenceMesh=new T.MeshStandardMaterial({color:0xb3b9ba,metalness:.32,roughness:.68,alphaMap:wireAlpha,alphaTest:.4,alphaToCoverage:msaa,side:T.DoubleSide});
const holeMap=new T.CanvasTexture(holes);holeMap.wrapS=holeMap.wrapT=T.RepeatWrapping;holeMap.repeat.set(3,9);holeMap.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());roof.alphaMap=holeMap;roof.alphaTest=.45;roof.alphaToCoverage=msaa;roof.side=T.DoubleSide;
// Wind screens are a separate, more open copper-colored perforated material.
const screenHoles=document.createElement('canvas');screenHoles.width=screenHoles.height=128;const sh=screenHoles.getContext('2d');sh.fillStyle='#fff';sh.fillRect(0,0,128,128);sh.fillStyle='#000';for(let y=0;y<128;y+=8)for(let x=0;x<128;x+=8)sh.fillRect(x+1.6,y+1.6,4.8,4.8);
const screenAlpha=new T.CanvasTexture(screenHoles);screenAlpha.wrapS=screenAlpha.wrapT=T.RepeatWrapping;screenAlpha.repeat.set(4,3);screenAlpha.anisotropy=holeMap.anisotropy;
const windscreen=roof.clone();windscreen.alphaMap=screenAlpha;windscreen.color.set(0x937569);windscreen.alphaTest=.42;
// Pacífico's video shows narrow warm copper slats and perforated rectangular patches.
const pacHoles=document.createElement('canvas');pacHoles.width=pacHoles.height=256;
const ph=pacHoles.getContext('2d');ph.fillStyle='#fff';ph.fillRect(0,0,256,256);
ph.fillStyle='#000';
for(let y=4;y<256;y+=8)for(let x=4;x<256;x+=8){
 const band=Math.floor(y/32),col=Math.floor(x/64);
 if((band+col)%3===1||(band%4===0&&col%2===0)){ph.beginPath();ph.arc(x,y,2.40,0,Math.PI*2);ph.fill();}
}
const pacHoleMap=new T.CanvasTexture(pacHoles);pacHoleMap.wrapS=pacHoleMap.wrapT=T.RepeatWrapping;pacHoleMap.repeat.set(2,5);pacHoleMap.anisotropy=holeMap.anisotropy;
const pacRoof=roof.clone();pacRoof.alphaMap=pacHoleMap;pacRoof.color.set(0xb27b59);
const roofRelief=buildRelief(T,roofTex,'roof');for(const m of [roof,pacRoof])applyRelief(m,roofRelief,null,.42);

const lamp=new T.MeshStandardMaterial({color:0xe9e4d0,roughness:.26,metalness:.15,emissive:0xf1f5ff,emissiveIntensity:.08});
const suiteGlow=new T.MeshStandardMaterial({color:0xb5a58c,roughness:.62,metalness:.10,emissive:0xffdcb0,emissiveIntensity:0});
const corridorLamp=new T.MeshStandardMaterial({color:0xe8dfce,roughness:.5,emissive:0xffebcb,emissiveIntensity:.03});
const floodlights=createStadiumLights(T,scene);
const orange=0xe87336,ivory=0xf0ede5;const concreteJoint=mat(0x9e9c94,.94),concreteEdge=mat(0xbdbab0,.94);addLandscape(T,scene);const surroundings=addSurroundings(T,scene,rng,sand);const weatherDetail={value:1},roofBounce={value:0},suiteBounce={value:0};weatherMaterial(concrete,'concrete',weatherDetail);weatherMaterial(steel,'steel',weatherDetail);weatherMaterial(rust,'rust',weatherDetail);weatherMaterial(roof,'roof',weatherDetail,roofBounce);weatherMaterial(pacRoof,'roof',weatherDetail,roofBounce);weatherMaterial(windscreen,'rust',weatherDetail);
const unit=new T.BoxGeometry(1,1,1),roofPlane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),groups=new Map(),dummy=new T.Object3D(),Y=new T.Vector3(0,1,0);
const roofDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,alphaMap:holeMap,alphaTest:roof.alphaTest,side:T.DoubleSide});
const pacRoofDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,alphaMap:pacHoleMap,alphaTest:pacRoof.alphaTest,side:T.DoubleSide});
function put(m,x,y,z,w,h,d,rot=0,shadow=true){let key=m.uuid+':'+shadow;if(!groups.has(key))groups.set(key,{m,shadow,a:[]});groups.get(key).a.push([x,y,z,w,h,d,rot]);}
function finish(){for(const {m,shadow,a} of groups.values()){
 const skin=m===roof||m===pacRoof,batches=m===suiteGlass?glassBatches(a):[a];
 for(const items of batches){
  if(!items.length)continue;
  const mesh=new T.InstancedMesh(skin?roofPlane:(m===benchSeat||m===benchBack||m===upholstery||m===sofaCloth?benchCushionGeometry:unit),m,items.length);
  items.forEach((v,i)=>{dummy.position.set(v[0],v[1],v[2]);dummy.rotation.set(0,v[6],0);dummy.scale.set(v[3],skin?1:v[4],v[5]);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)});
  if(m===sand)mesh.renderOrder=-20;
  mesh.castShadow=shadow;mesh.receiveShadow=true;if(skin)mesh.customDepthMaterial=m===pacRoof?pacRoofDepth:roofDepth;mesh.computeBoundingSphere();scene.add(mesh);
 }
}}
const beamGroups=new Map();
function beam(a,b,r,m=steel){if(!beamGroups.has(m.uuid))beamGroups.set(m.uuid,{m,items:[]});beamGroups.get(m.uuid).items.push({a,b,r})}
function finishBeams(){for(const {m,items} of beamGroups.values()){if(!items.length)continue;const mesh=new T.InstancedMesh(unit,m,items.length);items.forEach(({a,b,r},i)=>{const aa=new T.Vector3(...a),bb=new T.Vector3(...b),d=bb.clone().sub(aa);dummy.position.copy(aa.add(bb).multiplyScalar(.5));dummy.quaternion.setFromUnitVectors(Y,d.clone().normalize());dummy.scale.set(r,d.length(),r);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)});mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh)}}
function excavatedBase(m,y,h,w,depth){for(const [a,b,c,e] of excavatedRects(w,depth))put(m,(a+b)/2,y,(c+e)/2,b-a,h,e-c,0,false);}
excavatedBase(sand,-.545,1,1800,1800);excavatedBase(concrete,-.12,.2,180,145);excavatedBase(track,.02,.12,120,81);
const closeGrass=closeTurf(T,scene);
const turfLighting={value:0},grassMaterials=[],gtex=surfaceTexture(T,renderer,'grass');gtex.repeat.set(8,52);const turfRelief=buildRelief(T,gtex,'grass');const stripeCount=13,stripeWidth=105/stripeCount;
 const stripeMaterials=STRIPE_COLORS.map(c=>{const m=mat(c,.97);m.map=gtex;m.bumpMap=gtex;m.bumpScale=.008;applyRelief(m,turfRelief);weatherMaterial(m,'grass',weatherDetail,undefined,turfLighting);grassMaterials.push(m);return m;});
 for(let i=0;i<stripeCount;i++)put(stripeMaterials[i%2],-52.5+stripeWidth*(i+.5),.11,0,stripeWidth,.10,68,0,false);
// Turf continues beyond painted touchlines, leaving the concrete circulation strip.
const apron=mat(0x829c55,.97),apronTex=gtex.clone(),apronRepeat=[8*113/stripeWidth,52*72.4/68];apronTex.repeat.set(...apronRepeat);apronTex.needsUpdate=true;apron.map=apronTex;apron.bumpMap=apronTex;apron.bumpScale=.008;applyRelief(apron,turfRelief,apronRepeat);weatherMaterial(apron,'grass',weatherDetail,undefined,turfLighting);grassMaterials.push(apron);
excavatedBase(apron,.095,.10,113,72.4);
let pbrState='PBR local';

const pitchPaint=mat(0xf1f0df,.99);weatherMaterial(pitchPaint,'chalk',weatherDetail);
function line(x1,z1,x2,z2,w=.13){const p=marking(x1,z1,x2,z2,w);put(pitchPaint,p.x,p.y,p.z,p.length,p.depth,p.width,p.rot,false)}
function rect(a,b,c,d){line(a,b,c,b);line(c,b,c,d);line(c,d,a,d);line(a,d,a,b)}
rect(-52.5,-34,52.5,34);line(0,-34,0,34);for(let i=0;i<72;i++){let a=i*Math.PI/36,b=(i+1)*Math.PI/36;line(9.15*Math.cos(a),9.15*Math.sin(a),9.15*Math.cos(b),9.15*Math.sin(b))}
for(const sign of [-1,1]){rect(sign*36,-20.16,sign*52.5,20.16);rect(sign*47,-9.16,sign*52.5,9.16);put(pitchPaint,sign*41.5,PAINT_CENTER,0,.22,PAINT_DEPTH,.22,0,false);}
const pitchDetail=addPitchDetails(T,scene);
// Penalty arcs, corner arcs and flags. Pitch markings lie above the turf.
for(const sign of [-1,1]){for(let i=0;i<24;i++){const a=-.93+i*1.86/24,b=-.93+(i+1)*1.86/24;line(sign*(41.5-9.15*Math.cos(a)),9.15*Math.sin(a),sign*(41.5-9.15*Math.cos(b)),9.15*Math.sin(b))}
for(const zsign of [-1,1]){for(let i=0;i<12;i++){let a=i*Math.PI/24,b=(i+1)*Math.PI/24;line(sign*(52.5-Math.cos(a)),zsign*(34-Math.sin(a)),sign*(52.5-Math.cos(b)),zsign*(34-Math.sin(b)),.10)}beam([sign*52.5,.17,zsign*34],[sign*52.5,1.67,zsign*34],.035,white);put(yellow,sign*52.5-.17,1.49,zsign*34,.34,.28,.018,0,false)}}
put(pitchPaint,0,PAINT_CENTER,0,.20,PAINT_DEPTH,.20,0,false);
const mapped=[],gallery=[],treadShadows=createTreadShadows(T,scene);
function world(side,u,y,v){return Math.abs(side)===2?[Math.sign(side)*v,y,u]:[u,y,Math.sign(side)*v]}
function S(side,u,y,v,w,h,d,m,shadow=true){let p=world(side,u,y,v);put(m,...p,Math.abs(side)===2?d:w,h,Math.abs(side)===2?w:d,0,shadow)}
const galleryMosaics={2:buildGalleryMosaic(G,galleryClear,2),[-2]:buildGalleryMosaic(G,galleryClear,-2)};
function color(side,u,r,section){
 const t=r/(side===-1?21:20),raw=Math.sin(Math.round(u/.58)*127.1+r*311.7+side*81.9)*43758.5453,n=raw-Math.floor(raw);
 if(side===1)return andesColor(andesMosaic,Math.round(u/.48+114.5),r,section,n);
 if(Math.abs(side)===2){const j=Math.round((u+G.length/2-.48)/.58);return galleryColor(galleryMosaics[side],j,r,n);}
 return n<.96-.88*Math.pow(t,.83)?orange:ivory;
}
const andesRows=Array.from({length:21},(_,r)=>andesRow(plan.andes,r));
const pacLayout=pacificAccess(plan.pacifico);
const pacInteriorLayout=pacificoInteriorLayout(pacLayout);
const throughPassages=openPassages(andesRows,pacLayout,G);
const portalCrowns=addPortalCrowns(throughPassages,{S,beam,world,steel,fenceMesh});
let roofBayCount=0;
const aislesAndes=[17.5,56.5,95.5,134.5,173.5,212.5].map(n=>(n-114.5)*.48),aislesPac=[16.5,56,95,134.5,173.5,212].map(n=>(n-114.5)*.48);
for(const side of [-1,1,-2,2]){
const end=Math.abs(side)===2,len=end?77:112,front=end?58:39,rows=side===-1?22:21,aisles=end?G.aisles:side===1?aislesAndes:aislesPac;
const regular=side===1?plan.andes:plan.pacifico;
const portalRows=new Map(),stairPaint=mat(0xe5b522,.87),stairRiser=mat(0xc99b22,.89);
for(const m of [stairPaint,stairRiser,yellow])weatherMaterial(m,'paint',weatherDetail);
stairRiser.userData.walkable=true;
for(let r=0;r<rows;r++){let y=1+r*.49,v=front+r*.86;
if(side===-1&&r>=17)continue;
// Recessed access shafts only where the existing numbered seating leaves a clear gap.
const occupied=end?[]:regular.flatMap(sec=>(sec.rows[r]||[]).map(n=>(n-114.5)*.48));
const portals=!end&&r>=5&&r<=11?aisles.filter(u=>!occupied.some(p=>Math.abs(p-u)<1.65)): [];
portalRows.set(r,portals);
const cuts=side===1?andesRows[r].filter(a=>a.cut).map(a=>a.cut):end&&galleryPortal(r)?aisles.map(u=>[u-G.halfPortal,u+G.halfPortal]):[];
// Exact seat-free cut rule in the source v2.11.
if(side===-1)for(const a of pacLayout.rows[r])if(a.cut)cuts.push(a.cut);
if(side===-1&&r<=4)cuts.push([-1.25,1.25]);
if(side===-1&&r>=5&&r<=12){const a=occupied.filter(x=>x<0).sort((a,b)=>a-b).at(-1)??-14,b=occupied.filter(x=>x>0).sort((a,b)=>a-b)[0]??14;if(b-a>6)cuts.push([Math.max(-14,a+.32),Math.min(14,b-.32)]);}
cuts.sort((a,b)=>a[0]-b[0]);const edge=end?galleryEdge:longEdge;let cursor=-edge;
function tread(l,h){
 if(h<=l)return;
 for(const deck of splitDeck(l,h,r,throughPassages[side])){
  const limits=side===-1&&r>=13&&r<=16?[deck.a,...[-14.5,14.5].filter(k=>k>deck.a&&k<deck.b),deck.b]:[deck.a,deck.b];
  for(let j=1;j<limits.length;j++){const a=limits[j-1],b=limits[j],c=(a+b)/2,elevated=deck.bridge||(side===-1&&r>=13&&r<=16&&Math.abs(c)<14.5);
   if(side===-2||elevated||openRearDeck(side,r)){
    S(side,c,y-.16,v,b-a,.32,.87,concrete);
    if(r>0)S(side,c,y-.245,v-.43,b-a,.49,.14,concrete);
   }else S(side,c,y/2,v,b-a,y,.87,concrete);
   // Subtle precast tread edge and horizontal casting seam, following each
   // individual deck span instead of bridging an access cut.
   treadShadows.add(side,a,b,y,v);
   if(r>0&&b-a>.18){
    S(side,c,y-.047,v-.439,b-a-.012,.055,.022,concreteEdge,false);
    S(side,c,y-.115,v-.439,b-a-.012,.016,.017,concreteJoint,false);
   }
  }
 }
}
for(const [a,b] of cuts){tread(cursor,a);cursor=Math.max(cursor,b)}tread(cursor,edge);
// Match the source's empty-column stair rule. Galleries retain continuous treads.
if(!end){
 const numbers=side===1?[]:regular.flatMap(sec=>sec.rows[r]||[]);
 for(const u of []){
  S(side,u,y+.025,v,.46,.05,.80,stairPaint,false);
  S(side,u,y+.13,v-.22,.46,.24,.39,stairRiser);
  S(side,u,y+.253,v-.38,.46,.018,.07,yellow,false);
  S(side,u,y+.055,v+.04,.46,.035,.07,yellow,false);
 }
}else{
 // Two half-height yellow treads per seating tier, split around the four recessed accesses.
 for(const a of aisles)for(const [l,h] of galleryStairSpans(a,r)){
  const u=(l+h)/2,w=h-l;
  S(side,u,y+.018,v-.215,w,.036,.43,stairPaint,false);
  S(side,u,y+.1225,v+.215,w,.245,.43,stairRiser);
  S(side,u,y+.255,v+.215,w,.026,.43,stairPaint,false);
  S(side,u,y+.034,v-.40,w,.014,.048,yellow,false);
  S(side,u,y+.269,v+.025,w,.014,.048,yellow,false);
 }
 // Preserve circulation in the unnumbered seating and keep all fans out of the openings.
 for(let u=-len/2+.48;u<len/2-.3;u+=.58)if(!galleryClear(u,r))gallery.push({side,u,y,v,col:color(side,u,r)});
}
if(!end)for(const sec of regular){for(const n of sec.rows[r]||[]){let u=(n-114.5)*.48;mapped.push({side,u,y,v,col:color(side,u,r,sec.section),seatId:numberedSeatId(side===1?'andes':'pacifico',sec.section,r,n)});}}
}
const top=1+rows*.49,back=front+rows*.86;
// Field-front walls and rail openings are built separately using the source coordinates.
if(!end){
 for(let u=-longEdge;u<longEdge;u+=2){const w=Math.min(2,longEdge-u);
 S(side,u+w/2,top+.58,back-.25,w-.055,.96,.022,fenceMesh,false);
 S(side,u,top+.58,back-.25,.06,1.10,.06,steel,false);
 }
 for(const y of [top+.08,top+1.10])S(side,0,y,back-.25,longEdge*2,.06,.06,steel,false);
}
// Stair rails are aligned to the source offsets, but omitted where they would intersect a mapped seat.
for(const u of aisles){
 if(side===1||side===-1)continue; // Long-stand rails follow the calculated stairs.
 if(end){
  // Open recessed access; guard only the drop-facing side.
   for(let r=G.portalFirst;r<=G.portalLast;r++)for(const x of galleryRails(u,r))addExitRail({side,x,y:1+r*.49,v:front+r*.86,beam,world,steel});
   const v1=front+(G.portalLast+1)*.86-.43,y1=1+(G.portalLast+1)*.49,passageY=throughPassages[side][0].floor;
   // Stepped retaining concrete stays below the tread; no tall rectangular parapets.
   for(const x of [u-G.halfPortal+.065,u+G.halfPortal-.065])for(let r=G.portalFirst;r<=G.portalLast;r++){
    const y=1+r*.49,v=front+r*.86,h=y-passageY;
    S(side,x,passageY+h/2,v,.13,h,.86,concrete);
   }
   S(side,u,y1-.20,v1-.07,2*G.halfPortal,.40,.52,concrete);
   continue;
 }
 const offsets=side===1?[-.42,.42]:[-.92,.92];
 const maxRow=side===-1?16:rows-1;
 const clear=(x,r)=>end||!regular.some(sec=>(sec.rows[r]||[]).some(n=>Math.abs((n-114.5)*.48-x)<.245));
 for(const delta of offsets){const x=u+delta;
  for(let r=0;r<maxRow;r++){
   const y=1+r*.49,v=front+r*.86;
   if(!clear(x,r)||!clear(x,r+1))continue;
   beam(world(side,x,y+.95,v),world(side,x,y+1.44,v+.86),.055,steel);
   beam(world(side,x,y+.23,v),world(side,x,y+.72,v+.86),.027,steel);
   beam(world(side,x,y+.08,v),world(side,x,y+1.02,v),.045,steel);
   for(const t of [.25,.5,.75])beam(world(side,x,y+t*.49+.23,v+t*.86),world(side,x,y+t*.49+.95,v+t*.86),.012,steel);
  }
 }
 // Source mid-tier landing and portal front: place only if the span has no numbered seats.
 if(!end){
  const r=8,y=1+r*.49,v=front+r*.86,clearSpan=(half,rows)=>rows.every(row=>regular.every(sec=>(sec.rows[row]||[]).every(n=>Math.abs((n-114.5)*.48-u)>half+.22)));
  if(clearSpan(1.05,[7,8,9])){S(side,u,y+.04,v,2.1,.10,2,concrete);for(const dx of [-1.02,1.02]){S(side,u+dx,y+.45,v,.16,.85,1.8,concrete);beam(world(side,u+dx,y+.95,v-1),world(side,u+dx,y+.95,v+1),.05,steel);for(let q=-1;q<=1;q+=.25)beam(world(side,u+dx,y+.19,v+q),world(side,u+dx,y+.95,v+q),.015,steel);}}
  if(side===-1&&clearSpan(1.55,[7,8,9,10])){S(side,u,y+.77,v+1.05,2.8,1.65,.13,dark);S(side,u,y+1.75,v+.7,3.1,.24,1.8,concrete);for(const dx of [-1.47,1.47]){S(side,u+dx,y+.84,v+.15,.22,1.8,2.3,concrete);beam(world(side,u+dx,y+1.78,v-1),world(side,u+dx,y+1.78,v+1.25),.052,steel);for(let q=-1;q<=1.25;q+=.25)beam(world(side,u+dx,y+.95,v+q),world(side,u+dx,y+1.78,v+q),.015,steel);}}
 }
}
if(!end){
const h=top+(side===-1?5:3.1),r0=back-13,r1=back+3.1;
// Roof modules with perforated copper-colored skin and structural trusses.
const panelWidth=(len+1)/22;
 roofBayCount+=addRoofGrid({side,lo:-(len+1)/2,hi:(len+1)/2,front:r0,back:r1,count:22,height:h+.44,beam,world,rust});
 for(let i=0;i<22;i++){const u=-(len+1)/2+panelWidth*(i+.5);S(side,u,h+.27,(r0+r1)/2,panelWidth-.045,.095,r1-r0,side===-1?pacRoof:roof);}
 for(const u of [-len/2,len/2]){const rise=side===-1?4.5:3.0;S(side,u,h-rise*.5+.12,(r0+r1)/2,.10,rise,r1-r0,windscreen,false);for(let v=r0;v<r1-.05;v+=3.5){const b=Math.min(r1,v+3.5);beam(world(side,u,h+.24,v),world(side,u,h-rise+.12,b),.075,rust);beam(world(side,u,h-rise+.12,v),world(side,u,h+.24,b),.075,rust);beam(world(side,u,h-rise+.12,v),world(side,u,h+.24,v),.10,rust);}for(const yy of [h-rise+.12,h-rise*.5+.12,h+.24])beam(world(side,u,yy,r0),world(side,u,yy,r1),.09,rust);}
S(side,0,h+.23,r0-.09,len+1,side===1?.64:.50,.16,rust);
{const lower=mat(0x65483f,.85,.20);for(let u=-len/2;u<len/2;u+=5.1){const b=Math.min(len/2,u+5.1);for(const v of [r0+.15,(r0+r1)/2,r1-.2])beam(world(side,u,h-.34,v),world(side,b,h-.34,v),.095,lower);beam(world(side,u,h-.34,r0+.15),world(side,b,h-.34,r1-.2),.08,lower);beam(world(side,b,h-.34,r0+.15),world(side,u,h-.34,r1-.2),.08,lower);}}
S(side,0,h+.23,r1+.09,len+1,.42,.16,rust);
// Thin continuous folded roof edge, module joints and visible connection plates.
const roofEdge=mat(0x815a4c,.82,.25);
for(let u=-len/2;u<len/2-.01;u+=panelWidth){
 const b=Math.min(len/2,u+panelWidth),c=(u+b)/2;
 S(side,c,h-.055,r0-.06,b-u-.025,.09,.12,roofEdge,false);
 S(side,u,h+.17,r0-.105,.055,.36,.035,steel,false);
 S(side,u,h-.27,r0+.06,.24,.18,.16,rust);
}
for(let v=r0;v<=r1;v+=1.65)beam(world(side,-len/2,h-.11,v),world(side,len/2,h-.11,v),.095,rust);
// Fine ribs visible from underneath, like the reference perforated roof sheets.
if(side===-1)for(let v=r0+.25;v<r1;v+=.31)S(side,0,h+.205,v,len,.025,.023,rust,false);
for(let u=-len/2;u<len/2;u+=.72)beam(world(side,u,h+.18,r0),world(side,u,h+.18,r1),.026,rust);
 // The photo shows a shallow rectangular grid underneath the perforated sheets.
 for(let v=r0+.82;v<r1;v+=1.65)beam(world(side,-len/2,h+.16,v),world(side,len/2,h+.16,v),.036,rust);
for(let u=-len/2+2;u<len/2;u+=5.1){
 const a=world(side,u,h-.23,r0),b=world(side,u,h-.23,r1);
 beam(a,b,.13,rust);beam(world(side,u,h-1.35,r1),a,.10,rust);beam(world(side,u,top+.4,r1),world(side,u,h+.25,r1),.19,rust);
 for(let v=r0;v+2.2<=r1;v+=2.2){let yy=h-.23,lower=h-.50-1.02*(v-r0)/(r1-r0);beam(world(side,u,yy,v),world(side,u,lower,v+2.2),.055,rust);beam(world(side,u,lower,v+2.2),world(side,u,yy,v+2.2),.045,rust)}
}
// Four pairs of individual floodlight masts on the long stands.
// Source v2.11: roof extensions towards opposite ends of the two long stands.
const edge=(side===1?1:-1)*len/2,far=edge+(side===1?12:-18),lo=Math.min(edge,far),hi=Math.max(edge,far),mid=(r0+r1)/2;
for(let u=lo;u<hi;u+=3){const b=Math.min(hi,u+3);S(side,(u+b)/2,h+.27,mid,b-u-.025,.095,r1-r0,side===-1?pacRoof:roof);
for(const v of [r0,mid,r1])beam(world(side,u,h+.36,v),world(side,b,h+.36,v),.20,rust);
for(const [v,w] of [[r0,mid],[mid,r1]]){beam(world(side,u,h+.36,v),world(side,b,h+.36,w),.105,rust);beam(world(side,b,h+.36,v),world(side,u,h+.36,w),.105,rust);}}
// Continuous fascia on the extension.
 S(side,(lo+hi)/2,h+.23,r0-.09,hi-lo,side===1?.64:.50,.16,rust);
 S(side,(lo+hi)/2,h+.23,r1+.09,hi-lo,.42,.16,rust);
 for(let u=lo;u<hi;u+=3){const b=Math.min(hi,u+3);S(side,(u+b)/2,h-.055,r0-.06,b-u-.025,.09,.12,rust,false);}
for(const v of [r0,r1])beam(world(side,far,top-1.1,v),world(side,far,h-.35,v),.22,rust);
S(side,far,(h-.35+top-1.1)/2,(r0+r1)/2,.065,h-.35-(top-1.1),r1-r0,windscreen,false);
for(let v=r0;v<r1;v+=3.2){const endV=Math.min(v+3.2,r1);beam(world(side,far,top-1.1,v),world(side,far,h-.35,v),.105,rust);beam(world(side,far,top-1.1,v),world(side,far,h-.35,endV),.075,rust);}
beam(world(side,far,top-1.1,r0),world(side,far,top-1.1,r1),.19,rust);
beam(world(side,far,top-1.1,r0),world(side,far,h,r1),.13,rust);
const mastLayout=pairedMasts(side,andesMasts);
for(const center of mastLayout.centers){
 const mastTop=h+mastLayout.height,mastV=back-.2;floodlights.pair(side,center,mastTop,mastV);
 const off=mastLayout.offset;
 {S(side,center,h+.35,mastV,2*off+.65,.12,1.1,steel,false);for(const y of [h+.80,h+1.35])beam(world(side,center-off-.25,y,mastV+.52),world(side,center+off+.25,y,mastV+.52),.045,steel);}
 for(const offset of [-off,off]){
 const u=center+offset;beam(world(side,u,h+.32,mastV),world(side,u,mastTop,mastV),side===1?.17:.21,rust);
 const {tiers,spacing}=mastLayout;
 for(let j=0;j<tiers;j++){const yy=mastTop-.3-j*spacing;S(side,u,yy,mastV-.20,1.10,.065,.15,rust);for(const dx of [-.37,.37]){beam(world(side,u,yy-.16,mastV),world(side,u+dx,yy,mastV-.25),.043,rust);S(side,u+dx,yy,mastV-.32,.34,.28,.32,dark);S(side,u+dx,yy,mastV-.50,.31,.25,.055,lamp,false);}}
 floodlights.glow(world(side,u,mastTop-.3-(tiers-1)*spacing*.5,mastV-.82));
 }
}
// Roof maintenance walkway and warm concourse fixtures.
for(let u=-len/2+1;u<len/2;u+=2.6)beam(world(side,u,h+.32,r1-.45),world(side,u,h+1.14,r1-.45),.04,steel);
for(const yy of [h+.72,h+1.12])beam(world(side,-len/2,yy,r1-.45),world(side,len/2,yy,r1-.45),.04,steel);
for(let u=-len/2+4;u<len/2;u+=8){
 // Existing fixture position, now with housing and suspension to the roof.
 S(side,u,h-.235,r1-2,1.08,.07,.24,steel,false);
 S(side,u,h-.29,r1-2,1.0,.035,.18,corridorLamp,false);
 for(const dx of [-.40,.40])S(side,u+dx,h+.025,r1-2,.035,.45,.035,steel,false);
}

}
}
const andesAccess=addAndesAccess(T,scene,{S,beam,world,mat,concrete,steel,dark,plan:plan.andes,rows:andesRows});
const pacificoAccess=addPacificAccess(pacLayout,{S,beam,world,mat,concrete,steel,dark});
const openExitCount=addOpenPassages(throughPassages,{S,beam,world,concrete,steel,mat,corridorLamp,fenceMesh});
const andesEdgeRails=addEdgeRails({beam,world,steel});
// Full grey edge guards on Pacifico, including the final tier.
for(const u of [-longEdge,longEdge])for(let r=0;r<17;r++){
 const y=1+r*.49,v=39+r*.86-.43,rise=r===16?0:.49;
 for(const h of [.18,1.05])beam(world(-1,u,y+h,v),world(-1,u,y+h+rise,v+.86),h>1?.06:.032,steel);
 for(let j=0;j<=5;j++){const t=j/5;beam(world(-1,u,y+.04+rise*t,v+.86*t),world(-1,u,y+1.05+rise*t,v+.86*t),j%5===0?.05:.017,steel);}
}
// Four lateral front stairways retained from the source; align Andes to four outer aisles.
const stairXs=pacLayout.rows[0].map(q=>(q.l+q.h)/2-2.45),galleryStairs=G.aisles.map(a=>a-2.45);
const fieldGate=mat(0xc9a12f,.86,.16),fieldTemporary=mat(0xa34d36,.87,.18);
const fieldGateMesh=fenceMesh.clone();fieldGateMesh.color.set(0xc5a34b);
const fieldAccesses=[];
const galleryMesh=fenceMesh.clone();galleryMesh.color.set(0xb3b9ba);galleryMesh.roughness=.73;
function fenceSpan(side,a,b,v,h,base,metal=steel){for(let k=a;k<b-.001;k+=1.9){const w=Math.min(1.9,b-k),cy=(h+base)/2;S(side,k+w/2,cy,v,w,h-base,.022,Math.abs(side)===2?galleryMesh:fenceMesh,false);for(const yy of (Math.abs(side)===2?[base+.06,base+.72,h-.025]:[base+.06,h-.025]))S(side,k+w/2,yy,v,w,.052,.052,metal,false);for(const u of [k,k+w])S(side,u,cy,v,Math.abs(side)===2?.075:.052,h-base,Math.abs(side)===2?.075:.052,metal,false);}}
function withGaps(a,b,gaps,fn){let cur=a;for(const k of gaps.sort((x,y)=>x-y)){const l=k-FIELD_GATE_HALF,r=k+FIELD_GATE_HALF;if(l>cur)fn(cur,l);cur=Math.max(cur,r)}if(cur<b)fn(cur,b)}
for(const side of [-1,1,-2,2]){const end=Math.abs(side)===2,limit=end?37:54,v=end?57.6:38.65,stairs=end?galleryStairs:side===1?andesFrontCenters.map(a=>a-2.45):stairXs,wallV=end?57.8:38.85;
 const spans=side===-1?[[-55,-1.6],[1.6,55]]:[[-(end?38:55),end?38:55]];
 for(const [a,b] of spans)for(let u=a;u<b;u+=3.8){const w=Math.min(3.8,b-u);S(side,u+w/2,.57,wallV,w,1.14,.30,concrete);}
 const gaps=stairs.map(u=>u+2.45);if(side===-1)gaps.push(-1.05,0,1.05);
 if(side!==-2)withGaps(-limit,limit,gaps,(a,b)=>{
 fenceSpan(side,a,b,v,end?1.14+1.84:2.15,1.14,steel);
 // Steel posts descend onto the exposed concrete retaining wall (99387).
 for(let u=a;u<=b+.001;u+=1.9){S(side,u,.84,v-.018,.074,.64,.075,steel,false);S(side,u,.62,v-.063,.13,.17,.025,steel,false);}
 });
 for(const u of stairs)fieldAccesses.push(addFieldStair(side,u,v-FIELD_FENCE_OFFSET,{S,beam,world,steel,yellow,gateFrame:fieldGate,gateMesh:fieldGateMesh,temporary:fieldTemporary}));
}
const southFront=addSouthFront(T,scene,{S,beam,world,mat,renderer});
const galleryGates=fieldAccesses.filter(a=>Math.abs(a.side)===2).length;
// Sur–Andes paved access and tree planter (coordinates copied from v2.11).
put(concrete,-60,.065,41,12,.13,10,0,false);
for(const [x,z,w,l] of [[-64.9,44,.22,5.8],[-61.1,44,.22,5.8],[-63,41.1,3.8,.22],[-63,46.9,3.8,.22]])put(concrete,x,.32,z,w,.64,l);
const soil=mat(0x64523e);put(soil,-63,.19,44,3.55,.1,5.5,0,false);
function gate(a,b){for(const y of [.17,1.65])beam([a[0],y,a[1]],[b[0],y,b[1]],.065,steel);for(let t=0;t<=1.001;t+=.1){let x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;beam([x,.17,z],[x,1.65,z],.027,steel)}for(let y=.32;y<1.6;y+=.2)beam([a[0],y,a[1]],[b[0],y,b[1]],.017,steel);}
gate([-57,37],[-58.5,38.45]);gate([-54,38],[-55.1,39.8]);
for(const [x,z] of [[-57,37],[-54,38]])put(steel,x,.91,z,.1,1.82,.1);
for(const sec of plan.vip)sec.rows.forEach((nums,r)=>nums.forEach(n=>{const rr=16-r;mapped.push({side:-1,u:(n-29)*.49,y:1+rr*.49,v:39+rr*.86,col:0xd7b076,vip:true,seatId:numberedSeatId('vip',sec.section,r,n)})}));
const suiteGlass=new T.MeshPhysicalMaterial({color:0xd0e1e4,roughness:.115,metalness:.05,transparent:true,opacity:.26,depthWrite:false,clearcoat:.55,clearcoatRoughness:.19,envMapIntensity:1.16});glassFresnel(suiteGlass);
// Central VIP bridge, open underneath, like the original HTML.
const bridgeV=39+13*.86-.42,bridgeY=1+13*.49;
S(-1,0,bridgeY-.28,bridgeV,28.8,.48,.74,concrete);
S(-1,0,bridgeY-.53,bridgeV+1.1,28.8,.12,2.8,concrete);
for(const u of [-13.8,-7.4,7.4,13.8])S(-1,u,(bridgeY-.55)/2,bridgeV+1.8,.52,bridgeY-.55,.7,concrete);
// Central concrete platform recessed beneath the VIP, approximate from aerial reference.
const slabY=4.15,slabFront=45.05,slabBack=49.25,slabW=20.6;
// Exposed slab is not seating: visible concrete fascia, expansion joints and side approaches.
const slabFinish=mat(0xb8b7ae,.94),joint=mat(0x96958c,.96),corridorFinish=mat(0x858d90,.96);
weatherMaterial(corridorFinish,'concrete',weatherDetail);weatherMaterial(slabFinish,'concrete',weatherDetail);
S(-1,0,slabY-.19,(slabFront+slabBack)/2,slabW,.38,slabBack-slabFront,concrete);
S(-1,0,slabY+.008,(slabFront+slabBack)/2,slabW-.04,.016,slabBack-slabFront-.04,slabFinish,false);
for(let u=-7.5;u<=7.5;u+=3.75)S(-1,u,slabY+.018,(slabFront+slabBack)/2,.018,.007,slabBack-slabFront-.05,joint,false);
// Central Pacifico stair flights follow the vacant seat columns.
const centralStairs=[];
function centralRail(x,y,v,run=.86,rise=.49){
 const L=(a,b,w)=>beam(world(-1,...a),world(-1,...b),w,steel);
 for(const h of [.19,1.02])L([x,y+h,v],[x,y+h+rise,v+run],h>1?.056:.03);
 for(let j=0;j<=4;j++){const t=j/4;L([x,y+.04+rise*t,v+run*t],[x,y+1.02+rise*t,v+run*t],j%4===0?.048:.015);}
}
for(const sign of [-1,1]){
 for(let r=0;r<17;r++){
  const u=sign*(r<4?(sign<0?9.36:9.60):r<11?11.05:15.65);
  const w=r<4?(sign<0?1.28:.86):r<11?1.12:1.60;
  const y=1+r*.49,v=39+r*.86;
  centralStairs.push({r,u,w});
  if(r>=4&&r<=10)S(-1,u,y-.14,v,w,.28,.86,concrete);
  S(-1,u,y+.018,v-.215,w,.036,.43,yellow,false);
  S(-1,u,y+.1225,v+.215,w,.245,.43,concrete);
  S(-1,u,y+.257,v+.215,w,.024,.43,yellow,false);
  if(r>=4&&r<=12)centralRail(u-sign*(w/2-.055),y,v-.43);
 }
 // Turning platforms where the seat-free aisle widens.
 for(const [r,from,to] of [[4,sign<0?9.36:9.60,11.05],[11,11.05,15.65]]){
  const y=1+r*.49,v=39+r*.86-.32,l=Math.min(from,to)-.42,h=Math.max(from,to)+.42;
  S(-1,sign*(l+h)/2,y-.13,v,h-l,.26,.64,concrete);
  S(-1,sign*(l+h)/2,y+.012,v,h-l,.024,.61,yellow,false);
  // Guard the back edge only between flight openings.
  const a=Math.min(from,to)+.65,b=Math.max(from,to)-.65;
  if(b>a){for(const hh of [.19,1.02])beam(world(-1,sign*a,y+hh,v+.30),world(-1,sign*b,y+hh,v+.30),hh>1?.055:.03,steel);
   for(let x=a;x<=b;x+=.32)beam(world(-1,sign*x,y+.03,v+.30),world(-1,sign*x,y+1.02,v+.30),.023,steel);}
 }
 S(-1,sign*15.1,bridgeY-.13,bridgeV+.08,1.85,.26,1.05,concrete);
 S(-1,sign*15.1,1+17*.49-.13,39+17*.86,3.15,.26,.86,concrete);
}
for(const u of [-9.7,-5.9,5.9,9.7])S(-1,u,(slabY-.38)/2,slabBack-.25,.40,slabY-.38,.56,concrete);
// R56: integrate the intermediate landing, glazed recess and stepped VIP
// deck into a continuous construction without closing the central passage.
const integration=vipIntegration(),{extension,glassV,colV,colTop,deckBottom}=integration;
const extensionDepth=extension.back-extension.front,extensionV=(extension.front+extension.back)/2;
S(-1,0,slabY-.19,extensionV,extension.w,.38,extensionDepth,concrete);
S(-1,0,slabY+.008,extensionV,extension.w-.04,.016,extensionDepth-.02,slabFinish,false);
for(const u of [-9.7,9.7]){
 S(-1,u,(slabY-.38)/2,slabFront+.42,.48,slabY-.38,.60,concrete);
 S(-1,u,slabY-.49,(slabFront+extension.back)/2,.48,.24,extension.back-slabFront,concrete);
}
for(const v of [slabFront+.42,slabBack-.25,glassV+.22])
 S(-1,0,slabY-.47,v,20.6,.22,.48,concrete);
for(const u of integration.piers){
 // Existing column ends at colTop; continue it to the actual tread underside.
 S(-1,u,(colTop+deckBottom)/2,colV,.52,deckBottom-colTop,.70,concrete);
}
S(-1,0,deckBottom-.14,colV,28.8,.28,.62,concrete);
S(-1,0,bridgeY-.45,bridgeV+.31,28.8,.32,.60,concrete);
for(const u of integration.piers){
 // A short transverse raker ties the front bridge beam to the supported deck.
 beam(world(-1,u,bridgeY-.57,bridgeV+.32),world(-1,u,deckBottom-.14,colV),.32,concrete);
}
for(const u of [-8,-4,4,8]){
 S(-1,u,slabY-.405,slabFront+1.28,.74,.055,.15,steel,false);
 S(-1,u,slabY-.442,slabFront+1.28,.61,.025,.11,corridorLamp,false);
 S(-1,u,slabY+.013,extensionV,.014,.009,extensionDepth-.04,joint,false);
}
for(let u=-slabW/2;u<slabW/2;u+=1.45){
 const w=Math.min(1.45,slabW/2-u);
 S(-1,u+w/2,slabY+.55,slabFront,w-.04,.87,.022,fenceMesh,false);
 S(-1,u,slabY+.54,slabFront,.055,1.04,.055,steel,false);
}
S(-1,0,slabY+1.06,slabFront,slabW,.065,.065,steel,false);
for(const u of [-slabW/2,slabW/2]){
 const sideStart=slabFront+1.05;
 S(-1,u,slabY+.55,(sideStart+slabBack)/2,.022,.87,slabBack-sideStart,fenceMesh,false);
 beam(world(-1,u,slabY+1.06,sideStart),world(-1,u,slabY+1.06,slabBack),.065,steel);
 for(const v of [sideStart,slabBack])beam(world(-1,u,slabY+.05,v),world(-1,u,slabY+1.06,v),.055,steel);
}
for(const u of [-8,-4,4,8]){
 for(const dx of [-.91,.91])S(-1,u+dx,slabY+1.16,glassV,1.76,2.08,.025,suiteGlass,false);
 for(const dx of [-1.88,0,1.88])S(-1,u+dx,slabY+1.13,glassV-.055,.08,2.26,.12,steel,false);
 S(-1,u,slabY+.065,glassV-.05,3.84,.13,.14,steel,false);
 S(-1,u,slabY+2.22,glassV-.05,3.84,.11,.14,steel,false);
}
// A recessed soffit and joint covers connect the window row to the VIP deck.
// No opaque panel is added across any window or the central doorway.
const soffitFront=bridgeV+.08,soffitBack=extension.back,soffitY=slabY+2.58;
S(-1,0,soffitY,(soffitFront+soffitBack)/2,20.6,.14,soffitBack-soffitFront,concrete);
for(const u of [-6,6])S(-1,u,slabY+1.13,glassV+.012,.15,2.26,.16,steel,false);
for(const u of [-2.06,2.06])S(-1,u,slabY+1.13,glassV+.012,.13,2.26,.19,steel,false);
for(const u of [-8,-4,4,8]){
 S(-1,u,soffitY-.092,glassV-.47,1.85,.045,.14,steel,false);
 S(-1,u,soffitY-.12,glassV-.47,1.68,.02,.10,corridorLamp,false);
 S(-1,u,slabY+.034,glassV-.11,3.84,.035,.24,steel,false);
}
// Glazing header joins the structural underside; the middle doorway stays open.
S(-1,0,slabY+2.39,glassV+.02,20.6,.28,.40,concrete);
for(const u of [-10.15,10.15])S(-1,u,slabY+1.13,glassV+.02,.30,2.26,.40,concrete);
// Recessed service doorway with an open centre and grey frame.
for(const u of [-1.82,1.82])S(-1,u,slabY+1.12,bridgeV+2.52,.12,2.18,.14,steel,false);
S(-1,0,slabY+2.22,bridgeV+2.52,3.75,.12,.14,steel,false);

// Corridor behind the existing under-VIP glass, with service doors opposite it.
const corridorEnd=55.25,corridorStart=extension.back,corridorDepth=corridorEnd-corridorStart;
const concourseLighting=addConcourseLighting(T,scene,[...passageLightPools(throughPassages),...pacificoLightPools(throughPassages[-1],slabY,corridorStart,corridorEnd)],world);
const serviceDoor=mat(0x555a56,.83),doorTrim=mat(0x333d3d,.71,.15),glassStripe=mat(0xd5a933,.88);
S(-1,0,slabY-.19,(corridorStart+corridorEnd)/2,20.6,.38,corridorDepth,concrete);
S(-1,0,slabY+.008,(corridorStart+corridorEnd)/2,20.55,.016,corridorDepth-.025,corridorFinish,false);
S(-1,0,slabY+2.50,corridorEnd,20.6,.22,.30,concrete);
// Rear corridor slab bears on its outer supports and transverse beam.
// Keep the central opening and corridor walking surface free of new columns.
for(const u of [-10.02,10.02]){
 S(-1,u,(slabY-.38)/2,corridorEnd-.27,.48,slabY-.38,.52,concrete);
 S(-1,u,slabY-.48,(corridorStart+corridorEnd)/2,.48,.22,corridorDepth,concrete);
}
S(-1,0,slabY-.49,corridorEnd-.27,20.52,.22,.48,concrete);
// Overhead spandrel closes the seam above the existing service door frames.
S(-1,0,slabY+2.37,corridorEnd,20.6,.15,.25,concrete);
for(const u of [-8,-4,0,4,8]){
 S(-1,u,slabY+1.13,corridorEnd,.98,2.22,.14,serviceDoor);
 for(const dx of [-.53,.53])S(-1,u+dx,slabY+1.13,corridorEnd-.09,.075,2.26,.10,doorTrim,false);
 S(-1,u,slabY+2.27,corridorEnd-.09,1.12,.075,.10,doorTrim,false);
 S(-1,u+.33,slabY+1.03,corridorEnd-.18,.14,.04,.085,steel,false);
 for(const sign of [-1,1])S(-1,u+sign*1.265,slabY+1.15,corridorEnd,1.46,2.30,.25,concrete);
 beam(world(-1,u-1.8,slabY+2.57,corridorStart),world(-1,u-1.8,slabY+2.86,corridorEnd),.18,concrete);
 S(-1,u,slabY+2.55,(corridorStart+corridorEnd)/2,.84,.035,.13,corridorLamp,false);
}
for(const u of [-8,-4,4,8])S(-1,u,slabY+1.05,glassV-.025,3.72,.042,.018,glassStripe,false);
// Pacífico: a shortened central box / press band, leaving both side
// stair heads open. The central boxes have tall glass; press rooms have
// opaque white spandrels and workstations instead of hospitality seating.
const frame=steel,windowDark=mat(0x26383e,.76,.06),upholstery=mat(0xd18a37,.75),sofaCloth=mat(0x3b3e3e,.93);
const suiteCeiling=new T.MeshStandardMaterial({color:0xd0cec4,roughness:.92,emissive:0xffe2b4,emissiveIntensity:0}),suiteDesk=mat(0x6b6a61,.87),fascia=mat(0xe3e1da,.85);
const suiteInterior=new T.MeshStandardMaterial({color:0xd0c8ba,roughness:.9,emissive:0xffd8a3,emissiveIntensity:0});
const sourceBack=39+22*.86,sourceTop=1+22*.49,cv=pacInteriorLayout.cv,cy=sourceTop-1.02,py=sourceTop+1.55;
suiteLightFinish(suiteCeiling,'ceiling',suiteBounce,cv,cy);suiteLightFinish(suiteInterior,'wall',suiteBounce,cv,cy);suiteLightFinish(suiteGlow,'back',suiteBounce,cv,cy);
const deskSupport=mat(0x555c5d,.74,.22),interiorTrim=mat(0x918e84,.9),redBand=mat(0xa8624d,.85);
const pressBack=new T.MeshStandardMaterial({color:0xb98c71,roughness:.88,emissive:0xf3a66b,emissiveIntensity:0}),pressChair=mat(0x42474a,.87),screenFrame=mat(0x242b2e,.63,.10);
const boxLayout=PACIFICO_BOX_LAYOUT,rooms=pacificoRooms(),hospitality=pacificoHospitality(),band=boxLayout.half*2,deckWidth=boxLayout.deckHalf*2;
let suiteSupportCount=0;
const broadcastMaterials={dark:screenFrame,metal:deskSupport,screen:mat(0x6e858c,.55),controls:mat(0x9a9c9b,.73),indicator:mat(0x86a789,.62)};
// A single slab, enclosure and ceiling: no break at the stadium centre line.
S(-1,0,cy+.1,cv+1.9,band,2.25,.21,fascia);
S(-1,0,cy-1.05,cv,band,.34,4.1,concrete);
S(-1,0,cy+1.45,cv,band,.22,4.2,concrete);
for(const u of [-boxLayout.half,boxLayout.half])S(-1,u,cy+.1,cv,.16,2.28,3.85,fascia);
// Joined hospitality area with a continuous near-floor glazed frontage.
// Only the two outer walls divide hospitality from the press cabins.
const hospitalityBottom=cy-.86,hospitalityTop=cy+.91;
S(-1,0,cy+.05,cv+1.70,hospitality.w,1.95,.12,suiteGlow);
S(-1,0,cy-1.0,cv,hospitality.w,.13,3.7,concrete);
S(-1,0,cy+1.12,cv,hospitality.w,.12,3.7,suiteCeiling);
S(-1,0,cy-.93,cv-2.04,hospitality.w,.14,.18,fascia);
S(-1,0,cy+1.12,cv-2.10,hospitality.w,.29,.14,fascia,false);
for(const {u,w} of hospitality.panes)S(-1,u,(hospitalityBottom+hospitalityTop)/2,cv-1.98,w-.075,hospitalityTop-hospitalityBottom,.022,suiteGlass,false);
for(const u of hospitality.mullions)S(-1,u,(hospitalityBottom+hospitalityTop)/2,cv-2.08,.075,hospitalityTop-hospitalityBottom+.09,.13,frame,false);
for(const yy of [hospitalityBottom,hospitalityTop])S(-1,0,yy,cv-2.08,hospitality.w,.085,.13,frame,false);
for(const u of hospitality.sideWalls)S(-1,u,cy+.05,cv,.13,1.94,3.55,suiteInterior);
const loungeTile=mat(0xdad6c9,.67);
loungeTile.userData.walkable=true;
furnishHospitality(hospitality,rooms,cy,cv,S,{
 tile:loungeTile,joint:interiorTrim,wood:mat(0x885939,.77),trim:screenFrame,amber:upholstery,
 sofa:sofaCloth,table:mat(0xe3dcc8,.51),metal:deskSupport,wall:suiteInterior,lamp:corridorLamp
});
for(const [i,room] of rooms.entries()){
 const {u,w,a,b,kind}=room,palco=kind==='palco',glassBottom=cy-.26,glassTop=cy+.91;
 // Build separate acoustic press rooms. The palco modules below are only
 // furniture/lighting; they do not introduce internal walls or gaps.
 if(!palco){
  S(-1,u,cy+.05,cv+1.70,w-.19,1.95,.12,i%3===0?windowDark:pressBack);
  if(Math.abs(a-hospitality.b)>.01)S(-1,a+.065,cy+.05,cv,.13,1.94,3.55,suiteInterior);
  S(-1,u,cy-1.0,cv,w-.12,.13,3.7,concrete);
  S(-1,u,cy+1.12,cv,w-.12,.12,3.7,suiteCeiling);
  const sillHeight=glassBottom-(cy-1.0);
  S(-1,u,cy-1.0+sillHeight/2,cv-2.04,w-.07,sillHeight,.18,fascia);
  const panes=kind==='tv'?3:2,span=(w-.20)/panes;
  for(let j=0;j<panes;j++){
   const x=a+.10+(j+.5)*span;
   S(-1,x,(glassBottom+glassTop)/2,cv-1.98,span-.09,glassTop-glassBottom,.022,suiteGlass,false);
  }
  for(let j=0;j<=panes;j++)S(-1,a+.10+j*span,(glassBottom+glassTop)/2,cv-2.08,.075,glassTop-glassBottom+.09,.13,frame,false);
  for(const yy of [glassBottom,glassTop])S(-1,u,yy,cv-2.08,w-.10,.085,.13,frame,false);
  S(-1,a,cy+.08,cv-2.02,.14,2.10,.20,fascia);
  S(-1,u,cy+1.12,cv-2.10,w-.08,.29,.14,redBand,false);
  if(a===-boxLayout.half)S(-1,a+w*.32,(glassBottom+glassTop)/2,cv-2.14,w*.64,glassTop-glassBottom,.12,fascia);
 }
 if(!palco){
  S(-1,u,cy+1.04,cv+.3,Math.min(2.5,w-.4),.035,.10,corridorLamp,false);
  // Radio / TV positions face pitch through higher windows.
  S(-1,u,cy-.18,cv-.82,w-.40,.09,.62,suiteDesk);
  S(-1,u,cy-.52,cv-.82,w-.50,.065,.62,interiorTrim,false);
  for(const p of suiteDeskSupports(u,cy,cv-1.5)){S(-1,p.u,p.y,p.v,p.w,p.h,p.d,deskSupport,false);suiteSupportCount++;}
  for(const off of [-w*.23,w*.23]){
   S(-1,u+off,cy-.52,cv+.09,.50,.10,.52,pressChair);
   S(-1,u+off,cy-.18,cv+.31,.50,.54,.11,pressChair);
   S(-1,u+off,cy+.045,cv-1.01,kind==='tv'?.63:.42,.36,.065,screenFrame,false);
   S(-1,u+off,cy-.115,cv-1.01,.10,.12,.12,deskSupport,false);
  }
  const detail=broadcastEquipment(room,cy,cv);
  for(const a of detail.boxes)S(-1,a.u,a.y,a.v,a.w,a.h,a.d,broadcastMaterials[a.m],false);
  for(const b of detail.beams)beam(world(-1,...b.a),world(-1,...b.b),b.r,broadcastMaterials[b.m]);
 }
}
S(-1,0,cy+1.36,cv-2.12,band,.16,.14,redBand,false);
// The photo shows an open upper technical walkway behind a metal guard,
// not a second row of enclosed transmission boxes.
S(-1,0,py-.4,cv,deckWidth,.32,3.8,concrete);
for(const u of [-boxLayout.deckHalf,-30,-20,-10,0,10,20,30,boxLayout.deckHalf]){
 S(-1,u,py+.64,cv+1.8,.12,1.90,.20,steel);
 if(Math.abs(u)<39)beam(world(-1,u,py-.28,cv+1.8),world(-1,u+Math.sign(u||1)*8,py+1.60,cv+1.8),.075,rust);
}
for(const y of [py-.25,py+.45,py+1.55])beam(world(-1,-boxLayout.deckHalf,y,cv+1.8),world(-1,boxLayout.deckHalf,y,cv+1.8),.065,steel);
for(let u=-35;u<=35;u+=10)S(-1,u,py+1.2,cv-1.9,.85,.06,.12,corridorLamp,false);
// Continuous upper circulation in front of the recessed suite glazing and
// the separate mid-level landing in front of VIP: from video 100200.mp4.
const pacificoInterior=addPacificoInterior(T,pacInteriorLayout,{S,beam,world,mat,concrete,steel,fenceMesh});
// Upper technical balcony: rectangular mesh panels between existing posts.
fenceSpan(-1,-boxLayout.deckHalf,boxLayout.deckHalf,cv-1.92,py+.79,py-.24,steel);
 for(const u of [-boxLayout.deckHalf,boxLayout.deckHalf]){
  for(const y of [py-.14,py+.79])beam(world(-1,u,y,cv-1.92),world(-1,u,y,cv+1.82),.052,steel);
  for(let v=cv-1.92;v<cv+1.82;v+=.24)beam(world(-1,u,py-.20,v),world(-1,u,py+.79,v),.022,steel);
 }
 S(-1,0,py-.233,cv-1.73,deckWidth,.012,.065,steel,false);
// VIP armrests and support feet from source v2.11; no extra numbered seats.
const vipArm=mat(0xc99a51,.76),vipEdge=mat(0xdcc294,.81);
for(const seat of mapped.filter(s=>s.vip)){
 S(-1,seat.u,seat.y+.07,seat.v-.025,.09,.14,.22,dark,false);
 for(const offset of [-.225,.225]){S(-1,seat.u+offset,seat.y+.26,seat.v-.035,.045,.24,.055,vipEdge,false);S(-1,seat.u+offset,seat.y+.38,seat.v-.025,.075,.065,.39,vipArm,false);}
 S(-1,seat.u,seat.y+.61,seat.v+.15,.35,.08,.11,upholstery,false);
}
const vipNumberCount=vipNumbers(T,scene,renderer,plan);
const vipFront=bridgeV-.13,vipFloor=bridgeY;
S(-1,0,vipFloor-.27,vipFront,30.1,.46,.7,concrete);
S(-1,0,vipFloor-.49,vipFront+.10,30.1,.10,.76,concrete,false);
for(let u=-14.3;u<14.4;u+=1.3)S(-1,u,vipFloor+.575,vipFront,.058,.91,.058,frame,false);
for(const y of [.14,1.02])S(-1,0,vipFloor+y,vipFront,28.7,.066,.066,frame,false);
for(let u=-14.35;u<14.35;u+=1.3){const w=Math.min(1.3,14.35-u);S(-1,u+w/2,vipFloor+.54,vipFront,w-.035,.76,.018,fenceMesh,false);}
for(const u of [-14.35,14.35]){
 const vEnd=bridgeV+3.2;
 for(let v=vipFront+.86;v<vEnd-.60;v+=.86){const y=vipFloor+Math.max(0,Math.floor((v-vipFront)/.86))*.49,next=Math.min(v+.86,vEnd-.60),dy=(next-v)/.86*.49;
 beam(world(-1,u,y+.98,v),world(-1,u,y+.98+dy,next),.055,steel);
 beam(world(-1,u,y+.22,v),world(-1,u,y+.22+dy,next),.028,steel);
 beam(world(-1,u,y+.06,v),world(-1,u,y+.98,v),.05,steel);
 for(const f of [.25,.5,.75])beam(world(-1,u,y+.22+dy*f,v+(next-v)*f),world(-1,u,y+.98+dy*f,v+(next-v)*f),.014,steel);
 }
}

// Front fencing is now built as framed mesh panels above.
// Recessed technical benches, integrated into the front retaining wall.
const benchSeat=mat(0xb6c1c5,.82),benchBack=mat(0xb4c0c5,.77),benchBase=mat(0x30383c,.78),benchPanel=mat(0xc95b2b,.88,.08),benchFloor=mat(0x8e918b,.91);
function benchLabel(words,background,stars=false){
 const c=document.createElement('canvas');c.width=1024;c.height=stars?256:96;
 const x=c.getContext('2d');x.fillStyle=background;x.fillRect(0,0,c.width,c.height);x.fillStyle='#eee6dc';x.textAlign='center';x.textBaseline='middle';x.font='bold '+(stars?72:54)+'px sans-serif';x.fillText(words,512,stars?113:48,990);
 if(stars){x.font='bold 39px sans-serif';x.fillText('★ ★ ★ ★ ★ ★ ★ ★',512,193);}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:tex});
}
const benchCushionGeometry=new RoundedBoxGeometry(1,1,1,2,.12);
const adMat=benchLabel('TIENDACOBRELOA.CL','#bb4b23',true),fasciaMat=benchLabel('¡HAZTE SOCIO DE COBRELOA!','#ac4d30');
for(const {u,x0,x1} of BENCH_PITS){
 const {floor,front,back,canopyFront,canopyBack,canopyUnderside}=benchSection(),entry=x0+.62,clear=.96,curbStart=entry+clear/2;
 S(-1,u,floor-.09,(front+back)/2,10.4,.18,back-front,concrete);
 S(-1,u,floor+.006,(front+back)/2,10.35,.012,back-front-.04,benchFloor,false);
 S(-1,(curbStart+x1)/2,(floor+.16)/2,front+.07,x1-curbStart,.16-floor,.14,concrete);
 for(const xx of [x0+.07,x1-.07])S(-1,xx,(floor+.08)/2,(front+back)/2,.14,.08-floor,back-front,concrete);
 S(-1,u,(floor+1.14)/2,back-.08,10.4,1.14-floor,.16,concrete);
 // The recess remains open above the descending access and front footpath.
 S(-1,u,canopyUnderside+.08,(canopyFront+canopyBack)/2,10.4,.16,canopyBack-canopyFront,concrete);
 S(-1,u,.97,canopyFront+.012,10.4,.16,.065,benchPanel);
 S(-1,u,.62,38.16,10.08,1.15,.035,benchPanel);
 for(let k=0;k<3;k++){const xx=u+(k-1)*3.34;S(-1,xx,.70,38.136,3.16,.47,.018,adMat,false);S(-1,xx,.978,canopyFront-.030,3.28,.103,.018,fasciaMat,false);}
 for(let k=0;k<13;k++){
  const xx=u-3.8+k*.65;
  S(-1,xx,floor+.19,37.49,.53,.36,.48,benchBase);
  S(-1,xx,floor+.405,37.43,.52,.10,.54,benchSeat);
  S(-1,xx,floor+.72,37.73,.52,.51,.13,benchBack);
  S(-1,xx,floor+.97,37.73,.46,.09,.14,benchBack,false);
  for(const dx of [-.28,.28])S(-1,xx+dx,floor+.54,37.39,.065,.12,.43,benchBase,false);
  for(let j=0;j<5;j++)S(-1,xx+(j-2)*.075,floor+.18,37.238,.016,.25,.012,steel,false);
 }
 for(let i=0;i<4;i++){const t=.08-(i+1)*.175;S(-1,entry,(floor+t)/2,front+.14+i*.28,clear,Math.max(.012,t-floor+.005),.28,concrete);S(-1,entry,t+.008,front+.02+i*.28,clear-.03,.016,.045,yellow,false);}
 for(const xx of [x0+.14,entry+clear/2]){
  beam(world(-1,xx,.95,front+.08),world(-1,xx,.25,front+1.12),.045,steel);
  for(let i=0;i<4;i++){const v=front+.14+i*.28,t=.08-(i+1)*.175;beam(world(-1,xx,t+.02,v),world(-1,xx,t+.89,v),.038,steel);}
 }
 // Capped edge and joints on the exposed concrete curb.
 S(-1,(curbStart+x1)/2,.162,front+.07,x1-curbStart,.035,.17,concreteEdge,false);
}
// Low orange arch: source radius 1.25, spring height 1.05, depth 3.6.
const portalMat=mat(0xad532e,.78,.05),tunnelPositions=[],tunnelIndices=[];
const profile=[[-1.25,.16],...Array.from({length:25},(_,j)=>{const a=Math.PI-j*Math.PI/24;return [1.25*Math.cos(a),1.05+1.25*Math.sin(a)]}),[1.25,.16]];
for(const [x,y] of profile)tunnelPositions.push(x,y,-36.8,x,y,-40.4);
for(let i=0;i<profile.length-1;i++){const k=i*2;tunnelIndices.push(k,k+1,k+2,k+1,k+3,k+2)}
const tunnelGeometry=new T.BufferGeometry();tunnelGeometry.setAttribute('position',new T.Float32BufferAttribute(tunnelPositions,3));tunnelGeometry.setIndex(tunnelIndices);tunnelGeometry.computeVertexNormals();
const lining=new T.Mesh(tunnelGeometry,new T.MeshStandardMaterial({color:0xad532e,roughness:.79,side:T.DoubleSide}));lining.castShadow=true;lining.receiveShadow=true;scene.add(lining);
for(let i=0;i<profile.length-1;i++){let a=profile[i],b=profile[i+1];beam([...a,-36.8],[...b,-36.8],.075,portalMat);for(let z=-39.55;z<-36.8;z+=.85)beam([...a,z],[...b,z],.037,steel);}
S(-1,0,1.05,40.4,2.5,1.78,.10,dark);S(-1,0,.10,38.6,2.5,.14,3.6,track,false);
// Recessed flush lights and lower edge protection; preserve the existing tunnel mouth.
for(const v of [37.5,38.6,39.7]){S(-1,0,2.245,v,.34,.055,.25,corridorLamp,false);for(const x of [-1.20,1.20])S(-1,x,.19,v,.045,.13,.92,portalMat,false);}
// LED screen on the pitch-facing side of the rear wind screen. The former v=76.55 placed the lower half behind the wind screen.
const score=G.score;
S(-2,score.u,score.y,score.v,score.w,score.h,.30,dark);
const scoreFrame=mat(0x353938,.86,.18);
for(const x of [score.u-score.w/2+.04,score.u+score.w/2-.04])S(-2,x,score.y,score.v-.17,.08,score.h,.045,scoreFrame,false);
for(const y of [score.y-score.h/2+.04,score.y+score.h/2-.04])S(-2,score.u,y,score.v-.17,score.w,.08,.045,scoreFrame,false);
for(const u of [score.u-score.w*.43,score.u+score.w*.43]){
 beam(world(-2,u,10.85,76.23),world(-2,u,score.y+score.h*.48,76.23),.15,rust);
 for(const y of [score.y-score.h*.42,score.y+score.h*.42])beam(world(-2,u,y,76.23),world(-2,u,y,score.v+.15),.12,rust);
}
beam(world(-2,score.u-score.w*.5,score.y-score.h*.5,score.v+.14),world(-2,score.u+score.w*.5,score.y-score.h*.5,score.v+.14),.15,rust);
// Gallery screens: fine perforated copper-brown sheets and exposed steel trusses.
const galleryScreen=createGalleryPanelMaterial(T,holeMap.anisotropy);
weatherMaterial(galleryScreen,'rust',weatherDetail);
const galleryPanels=addGalleryPanels(T,scene,G,{S,beam,world,concrete,frame:mat(0x72574e,.83,.24),bracing:mat(0x624c45,.85,.22),material:galleryScreen});
for(const side of [-2,2]){
 // Side screen follows the rake, not a large flat suspended rectangle.
 for(const u of [-galleryEdge,galleryEdge])for(let r=0;r<21;r++){
  const v=58+r*.86,y=1+r*.49;
  beam(world(side,u,y+.08,v),world(side,u,y+1.05,v),.045,steel);
  const rise=r===20?0:.49;
  beam(world(side,u,y+1.05,v),world(side,u,y+1.05+rise,v+.86),.055,steel);
  beam(world(side,u,y+.26,v),world(side,u,y+.26+rise,v+.86),.027,steel);
  for(let j=1;j<5;j++){const t=j/5;beam(world(side,u,y+.26+rise*t,v+.86*t),world(side,u,y+1.05+rise*t,v+.86*t),.017,steel);}
 }
}
// Connect only the two documented diagonal corners, without duplicate triangular braces.
// The upper diagonal corner panels remain permeable, with darker copper ribs.
const cornerScreen=galleryScreen.clone();cornerScreen.color.set(0x92786e);weatherMaterial(cornerScreen,'rust',weatherDetail);
const cornerPanelCount=addCornerBays(T,scene,G,{beam,rust,material:cornerScreen});
// The original Andes rear screen remains; Pacifico now has its own structural arcade.
for(const side of [1]){
 const len=112,rows=side===-1?22:21,v=39+rows*.86,top=1+rows*.49;
 for(let u=-len/2+2;u<len/2-1;u+=5.1){
  S(side,u,top+.63,v+.12,4.94,1.5,.085,windscreen,false);
  beam(world(side,u-2.43,top-.15,v+.17),world(side,u-2.43,top+1.42,v+.17),.055,rust);
  beam(world(side,u-2.4,top-.12,v+.20),world(side,u+2.4,top+1.35,v+.20),.04,rust);

 }
 S(side,0,top+1.45,v+.16,len,.10,.14,rust,false);
}
const pacificoRear=addPacificoRear(T,scene,throughPassages[-1],{S,beam,world,mat,concrete,steel,rust,windscreen,fenceMesh,corridorLamp});
function labelTexture(){const c=document.createElement('canvas');c.width=1024;c.height=656;const x=c.getContext('2d');x.fillStyle='#2a2c28';x.fillRect(0,0,c.width,c.height);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex}
const screen=new T.Mesh(new T.PlaneGeometry(score.w-.17,score.h-.17),new T.MeshBasicMaterial({map:labelTexture()}));screen.position.set(-score.v+.161,score.y,score.u);screen.rotation.y=Math.PI/2;screen.material.toneMapped=false;scene.add(screen);
// Sur arcade rebuilt from July 2026 exterior photos and the supplied drone video.
const mattaFront=addMattaFrontage({S,put,beam,world,mat,concrete,rust,steel,corridorLamp,passages:throughPassages[-2]});
// Open rear structure, replacing the old isolated rakers.
const rearArcade=addRearArcade(throughPassages,{S,beam,world,concrete,mat,corridorLamp});
const cornerPlazaCount=addCornerPlazas({put,beam,concrete,steel,rust,concreteJoint});
// Frontage Matta/Bilbao: mirror only the facade, exactly as in source; approximate dimensions.
const facadeX=-85.8,ivoryWall=mat(0xe2e0d9),clad=mat(0x534035),ribMat=mat(0x776050),pave=mat(0xb6b2a8);weatherMaterial(pave,'concrete',weatherDetail);weatherMaterial(ivoryWall,'concrete',weatherDetail);weatherMaterial(clad,'rust',weatherDetail);
// Model road x=-98 with half-width 5.8: its east curb is at x=-92.2.
 // Previous slab reached x=-97.15 and covered nearly half the road.
 put(pave,-89.15,.015,49,6.10,.16,48,0,false);
 const pavingJoint=mat(0x99978f,.95);
 for(let z=25.8;z<73;z+=2.4)put(pavingJoint,-89.15,.096,z,6.06,.006,.018,0,false);
 for(const x of [-90.2,-88.1])put(pavingJoint,x,.096,49,.018,.006,47.7,0,false);
function facadeWall(a,b,y,h,m,x=facadeX){put(m,x,y,100-(a+b)/2,.36,h,b-a);}
function facadeRib(a,b,y,h){facadeWall(a,b,y,h,clad);for(let z=a+.15;z<b;z+=.31)put(ribMat,facadeX-.20,y,100-z,.075,h,.037,0,false);}
facadeRib(27,35,1.86,3.6);facadeRib(54,73,1.86,3.6);facadeWall(54,73,1.18,2.36,ivoryWall,facadeX-.27);
for(const [a,b] of [[27,35],[54,73]])facadeWall(a,b,3.75,.19,ivoryWall);
for(let j=0;j<5;j++){const z=100-(57+j*2.5);put(ivoryWall,facadeX-.47,1.1,z,.06,2.04,2.12);put(steel,facadeX-.515,1.12,z,.015,.14,.31,0,false);}
for(const z of [35,41.33,47.67,54]){put(ivoryWall,facadeX,2.12,100-z,.75,4.24,.66);put(ivoryWall,facadeX-.02,4.26,100-z,.80,.36,.72);}
for(let j=0;j<3;j++){const a=35.36+j*6.333,b=a+5.60,m=(a+b)/2;
 // Continuous threshold and framed gate leaves on the existing three access bays.
 put(pave,facadeX+.58,.09,100-m,1.70,.18,b-a-.04,0,false);
 for(const z of [100-a,100-m,100-b])put(steel,facadeX-.08,1.19,z,.075,2.24,.075,0,false);
 for(const y of [.12,2.28])put(steel,facadeX-.08,y,100-m,.075,.065,b-a,0,false);
 facadeRib(a,b,3.04,.98);facadeWall(a,b,2.45,.18,ivoryWall);facadeWall(a,b,3.68,.19,ivoryWall);for(const [l,r] of [[a,m-.045],[m+.045,b]]){put(fenceMesh,facadeX-.05,1.175,100-(l+r)/2,.022,2.19,r-l,0,false);beam([facadeX-.08,.18,100-l],[facadeX-.08,2.19,100-r],.052,steel);beam([facadeX-.08,2.19,100-l],[facadeX-.08,.18,100-r],.045,steel);}}
facadeWall(27.3,34.65,1.13,2.26,clad,facadeX-.16);
for(let z=27.5;z<34.6;z+=.23)put(ribMat,facadeX-.37,1.13,100-z,.04,2.18,.033,0,false);
// Continue the pedestrian threshold from the avenue sidewalk to the modeled gates.
for(let j=0;j<3;j++){const a=35.36+j*6.333,b=a+5.60,z=100-(a+b)/2;put(pave,-86.55,.025,z,1.50,.14,b-a-.08,0,false);for(const side of [-1,1])put(pavingJoint,-86.55,.099,z+side*(b-a)/2,.1+1.4,.006,.018,0,false);}
for(const [x,z,w,l] of [[-90.5,74,2.7,6],[-90.5,24,2.7,5],[-81,68,4.5,6],[-80,29,4.5,5]]){put(concrete,x,.10,z,w,.20,l);put(mat(0x6c754c),x,.21,z,w-.26,.06,l-.26,0,false);}
// Small recessed façade fittings, retaining the three established gate spans.
for(const z of [65,58.67,52.33,46]){put(steel,facadeX-.415,3.45,z,.12,.18,.30,0,false);put(corridorLamp,facadeX-.485,3.39,z,.05,.065,.23,0,false);}
for(let j=0;j<3;j++){const a=35.36+j*6.333,b=a+5.60,m=(a+b)/2;for(const z of [100-m-.12,100-m+.12])put(steel,facadeX-.145,1.11,z,.09,.26,.045,0,false);}
const sectorSigns=addSectorSigns(T,scene,renderer,plan,world);
$('sector-signs').onchange=e=>sectorSigns.setVisible(e.target.checked);
const pueblaMural=addPueblaMural(T,scene,{put,beam,mat,steel,concrete,corridorLamp,panelMaterial:cornerScreen,rust});
const heritage=addHeritage(T,scene,renderer,{put,beam,concrete,steel,rust,roof,mat,rng});
const architecture=addArchitecturalFinishes({S,beam,world,mat,steel,concrete,andesRows,pacLayout,G});
const exteriorDetails=addExteriorDetails(T,scene,throughPassages,{S,put,beam,world,mat,concrete,steel,corridorLamp,weatherDetail});
const entryConcrete=[];
const pacificoEntrance=addPacificoEntrance({T,scene,put,beam,mat,concrete,steel,corridorLamp,
 finish({white,pave,frame,brown,ribs,dark,barrier}){
  for(const m of [white,pave]){weatherMaterial(m,'concrete',weatherDetail);entryConcrete.push(m);}
  for(const m of [frame,brown,ribs,dark,barrier])weatherMaterial(m,'steel',weatherDetail);
 }});
// Share metric relief across all major concrete walking surfaces and
// façade planes; the photo-calibrated maps preserve the individual tint.
const roadsPBR=surroundings.surfaceTargets();
const concreteTargets=[concrete,slabFinish,corridorFinish,pave,ivoryWall,roadsPBR.sidewalk,...entryConcrete];
for(const m of concreteTargets.slice(1))applyRelief(m,concreteRelief,null,.26);
loadPBR(T,renderer,{
 grass:{materials:grassMaterials,repeat:[8,52],materialRepeats:new Map([[apron,apronRepeat]]),normal:.35,pbrColors:new Map([[stripeMaterials[0],0xd3ddbd],[stripeMaterials[1],0xe3edd6],[apron,0xe2e9d4]])},
 concrete:{materials:concreteTargets,repeat:[30,3],normal:.32},
 asphalt:{materials:[roadsPBR.asphalt],repeat:[2.8,2.8],normal:.48,pbrColors:new Map([[roadsPBR.asphalt,0xd5d4cd]])}
},r=>{const ready=[r.grass?'césped':null,r.concrete?'hormigón':null,r.asphalt?'asfalto':null].filter(Boolean);pbrState=ready.length?'PBR '+ready.join(' + '):'PBR local';});
const geometryAudit=auditGroups(groups,beamGroups);if(geometryAudit.invalid)console.warn('ZDD geometría inválida omitida',geometryAudit.invalid);finish();finishBeams();
const treadShadowCount=treadShadows.finish(world);
const structuralBoxes=[...groups.values()].filter(g=>[concrete,concreteEdge,concreteJoint,track].includes(g.m)).flatMap(g=>g.a);
const structuralShadow=addStructuralContacts(T,scene,structuralContacts(structuralBoxes,structuralBoxes.filter(p=>p[4]<=.55&&p[3]>=1.5&&p[5]>=1.5)));
// Instanced shells share geometry and one material; every numbered seat retains its own coordinates.
// Distance-dependent seat meshes. Keep exact seat positions and colors; only geometry changes.
function seats(list){
 const surfaces=seatingSurfaces(T,renderer),blocks=new Map();
 const near=surfaces.near;
 const far=surfaces.far,ultra=surfaces.ultra;
 const mountGeometry=new T.BoxGeometry(.09,.115,.21),mountMaterial=new T.MeshStandardMaterial({color:0x74736d,roughness:.84,metalness:.28});
 const anchorGeometry=new T.BoxGeometry(.045,.016,.045),numberMaterial=seatNumberAtlas(T,renderer);
 const vipNear=[new RoundedBoxGeometry(.45,.145,.43,3,.065),new RoundedBoxGeometry(.45,.43,.14,3,.060)];
 const vipFar=[new T.BoxGeometry(.45,.145,.43),new T.BoxGeometry(.45,.43,.14)];
 for(const [i,seat] of list.entries()){const key=seat.side+':'+Math.floor(seat.u/15)+':'+Math.floor(seat.v/7)+':'+!!seat.vip;if(!blocks.has(key))blocks.set(key,{items:[],vip:!!seat.vip,center:new T.Vector3(),lod:0});const b=blocks.get(key);b.items.push({s:seat,i});b.center.add(new T.Vector3(...world(seat.side,seat.u,seat.y,seat.v)))}
 for(const b of blocks.values()){
 b.center.divideScalar(b.items.length);const shapes=b.vip?vipFar:ultra;
 b.meshes=shapes.map(g=>{const m=new T.InstancedMesh(g,b.vip?surfaces.fabric:surfaces.plastic,b.items.length);m.receiveShadow=true;m.castShadow=true;return m});
 if(!b.vip){b.simpleMounts=new T.InstancedMesh(mountGeometry,mountMaterial,b.items.length);b.simpleMounts.receiveShadow=true;b.mounts=new T.InstancedMesh(mountGeometry,mountMaterial,b.items.length*2);b.mounts.visible=false;b.mounts.receiveShadow=true;b.anchors=new T.InstancedMesh(anchorGeometry,mountMaterial,b.items.length*M2010.fixings);b.anchors.visible=false;b.anchors.receiveShadow=true;}
 if(!b.vip&&b.items.every(({s})=>s.seatId)){
 const labelGeo=new T.PlaneGeometry(M2010.labelWidth,M2010.labelHeight),offsets=new Float32Array(b.items.length*2);
 b.items.forEach(({s},j)=>{const n=Number(s.seatId.split(':').at(-1));offsets[j*2]=n%16;offsets[j*2+1]=15-Math.floor(n/16);});
 labelGeo.setAttribute('seatAtlasOffset',new T.InstancedBufferAttribute(offsets,2));
 b.labels=new T.InstancedMesh(labelGeo,numberMaterial,b.items.length);b.labels.visible=false;
 }
 b.contact=new T.InstancedMesh(surfaces.shadowGeometry,surfaces.shadowMaterial,b.items.length);b.contact.visible=false;b.contact.castShadow=false;b.contact.receiveShadow=false;b.contact.renderOrder=1;
 b.items.forEach(({s,i},j)=>{const rot=s.side===1?0:s.side===-1?Math.PI:s.side===2?Math.PI/2:-Math.PI/2;
 dummy.scale.set(1,1,1);dummy.rotation.set(0,rot,0);dummy.position.set(...world(s.side,s.u,s.y+(s.vip?.18:0),s.v-(s.vip?.055:0)));dummy.updateMatrix();b.meshes[0].setMatrixAt(j,dummy.matrix);
 if(s.vip){dummy.position.set(...world(s.side,s.u,s.y+.405,s.v+.17));dummy.rotation.set(.10,rot,0,'YXZ');dummy.updateMatrix();b.meshes[1].setMatrixAt(j,dummy.matrix);}
 if(b.mounts){dummy.rotation.set(0,rot,0);dummy.position.set(...world(s.side,s.u,s.y+.061,s.v+.025));dummy.updateMatrix();b.simpleMounts.setMatrixAt(j,dummy.matrix);for(let k=0;k<2;k++){dummy.rotation.set(0,rot,0);dummy.position.set(...world(s.side,s.u+(k===0?-.123:.123),s.y+.061,s.v+.025));dummy.updateMatrix();b.mounts.setMatrixAt(j*2+k,dummy.matrix);for(let a=0;a<2;a++){dummy.position.set(...world(s.side,s.u+(k===0?-.123:.123),s.y+.010,s.v+(a===0?-.07:.12)));dummy.updateMatrix();b.anchors.setMatrixAt(j*4+k*2+a,dummy.matrix);}}}
 if(b.labels){dummy.rotation.set(0,rot+Math.PI,0);dummy.position.set(...world(s.side,s.u,s.y+.134,s.v-.202));dummy.updateMatrix();b.labels.setMatrixAt(j,dummy.matrix);}
 dummy.rotation.set(0,rot,0);dummy.position.set(...world(s.side,s.u,s.y+.008,s.v-.018));dummy.updateMatrix();b.contact.setMatrixAt(j,dummy.matrix);
 const c=new T.Color(s.col).multiplyScalar(.91+.12*rng(i+9));b.meshes.forEach(mesh=>mesh.setColorAt(j,c))});
 b.meshes.forEach(m=>{m.computeBoundingSphere();scene.add(m)});b.contact.computeBoundingSphere();scene.add(b.contact);if(b.mounts){b.simpleMounts.computeBoundingSphere();scene.add(b.simpleMounts);b.mounts.computeBoundingSphere();scene.add(b.mounts);b.anchors.computeBoundingSphere();scene.add(b.anchors);}if(b.labels){b.labels.computeBoundingSphere();scene.add(b.labels);}
 }
 let last=-Infinity,quality='auto',nearSeats=0,mediumSeats=0,coarseSeats=0,mobile=false;
 return {blocks:blocks.size,get nearSeats(){return nearSeats},get mediumSeats(){return mediumSeats},get coarseSeats(){return coarseSeats},
 setQuality(q,m=false){quality=q;mobile=m;last=-Infinity},invalidate(){last=-Infinity;},
 update(camera,t){if(t-last<300)return;last=t;nearSeats=mediumSeats=coarseSeats=0;
 for(const b of blocks.values()){
  const lod=seatDetail(quality,camera.position.distanceTo(b.center),b.lod,mobile);
  if(lod===2)nearSeats+=b.items.length;else if(lod===1)mediumSeats+=b.items.length;else coarseSeats+=b.items.length;
  if(lod===b.lod)continue;b.lod=lod;const close=lod===2;b.contact.visible=lod>0;
  if(b.mounts){b.simpleMounts.visible=!close;b.mounts.visible=close;b.anchors.visible=close;}if(b.labels)b.labels.visible=close;
  const shapes=b.vip?(close?vipNear:vipFar):(close?near:lod===1?far:ultra);
  b.meshes.forEach((m,i)=>{m.geometry=shapes[i];if(!b.vip)m.material=close?surfaces.nearPlastic:surfaces.plastic;m.computeBoundingSphere()});
 }
 }};

}
// Build the CPU-only navigation index on the first protected movement or walk request.
let navIndex=null;
function getNavigationIndex(){
 if(navIndex)return navIndex;
 // Index the actual architectural primitives once, independently of rendering LOD.
const cameraCollision=createCollisionIndex(),walkSurfaces=createWalkSurfaces((x,z)=>!insideBenchPit(x,z));
addOreCollision(cameraCollision,heritage.deck);
// Perforations are visually open but the physical screen remains a barrier.
const screenLayout=galleryScreenLayout(G);
for(const side of [-2,2])cameraCollision.addBox(side/2*screenLayout.v,(screenLayout.base+screenLayout.top)/2,0,.055,screenLayout.top-screenLayout.base,G.length);

for(const {m,a} of groups.values())for(const [x,y,z,w,h,d,rot] of a){
 // Use existing concrete, turf, paving and broad metal treads as candidate surfaces.
 const broad=Math.min(w,d)>=.18;
 const floorMaterial=m.userData?.walkable||m===concrete||m===track||m===pave||m===benchFloor||m===slabFinish||m===corridorFinish||grassMaterials.includes(m);
 if(broad&&(floorMaterial||(m===steel&&h<=.12&&Math.min(w,d)>=.24)))walkSurfaces.addBox(x,y,z,w,h,d,rot);
 // Ignore paint, tiny bolts and low ground planes. Keep decks, glass and mesh barriers.
 if(y+h/2<.35||Math.max(w,h,d)<.12)continue;
 if(m===roof||m===pacRoof){cameraCollision.addBox(x,y,z,w,.035,d,rot);continue;}
 if(h<.035&&Math.min(w,d)<.14)continue;
 cameraCollision.addBox(x,y,z,w,h,d,rot);
}
for(const {items} of beamGroups.values())for(const {a,b,r} of items){
 if(r>=.014&&Math.hypot(...a.map((v,i)=>v-b[i]))>=.20)cameraCollision.addBeam(a,b,r);
}
for(const {side,u,v,w,h,base} of advertisingLayout(fieldAccesses)){
 const end=Math.abs(side)===2;cameraCollision.addBox(...world(side,u,base+h/2,v),end?.115:w,h,end?w:.115);
}
for(const seat of mapped.concat(gallery)){
 const end=Math.abs(seat.side)===2;
 const p=world(seat.side,seat.u,seat.y+.32,seat.v+.16);
 cameraCollision.addBox(...p,end?.12:.43,.55,end?.43:.12);
}

 navIndex={cameraCollision,walkSurfaces};return navIndex;
}
function auditStadiumWalking(){
 const {cameraCollision:c,walkSurfaces:surfaces}=getNavigationIndex();
 const stairs=fieldAccesses.map(a=>{
  const v=a.gateV-FIELD_FENCE_OFFSET,u=a.center;
  const start=world(a.side,u-2.82,1.70,v),goals=[[u,v],[u,a.gateV+.20],[u,v],[u-2.82,v]].map(([x,z])=>world(a.side,x,0,z));
  return {side:a.side,center:u,...auditWalkRoute(start,goals,surfaces,c.canWalk)};
 });
 for(const side of [-1,1,-2,2])for(const p of throughPassages[side]){
  const u=(p.l+p.h)/2,mouth=p.front+p.first*.86-.43;
  const start=world(side,u,p.floor+1.62,Math.abs(side)===2?directAccessFlight(p).entry+.55:p.front+(p.last+1)*.86);
  const goals=[world(side,u,0,mouth-.68),start];
  stairs.push({side,center:u,kind:'portal',...auditWalkRoute(start,goals,surfaces,c.canWalk)});
 }
 const benches=BENCH_PITS.map(p=>{const x=p.x0+.62;return {center:p.u,...auditWalkRoute([x,1.765,-35.70],[[x,0,-37.16],[x,0,-35.70]],surfaces,c.canWalk)};});
 return {stairs,benches,passed:stairs.concat(benches).filter(r=>r.passed).length,total:stairs.length+benches.length};
}
const cameraCollision={
 resolve:(a,b)=>getNavigationIndex().cameraCollision.resolve(a,b),
 canWalk:(a,b)=>getNavigationIndex().cameraCollision.canWalk(a,b),
 get count(){return navIndex?.cameraCollision.count||0;},
 get cells(){return navIndex?.cameraCollision.cells||0;}
};
const walkSurfaces={near:(...a)=>getNavigationIndex().walkSurfaces.near(...a),get count(){return navIndex?.walkSurfaces.count||0;}};
const byMaterial=materials=>[...groups.values()].filter(g=>materials.includes(g.m)).flatMap(g=>g.a);
weatherDetail.bake=lightVolume(T,byMaterial([concrete,slabFinish,corridorFinish,roof,pacRoof]),byMaterial([corridorLamp]));
const seatLOD=seats(mapped.concat(gallery));
const match=addAtmosphere({T,scene,renderer,mapped,gallery,world,rng,screen,fieldAccesses,cv,cy});
$('club-kit').onchange=e=>{match.setKit(e.target.value);renderer.shadowMap.needsUpdate=true};
const matchAudio=createStadiumAudio({button:$('match-audio'),volume:$('audio-volume'),isMatch:()=>match.active});
function showMatch(active){match.setActive(active);$('match').textContent=match.active?'Partido':'Estadio vacío';$('match').setAttribute('aria-pressed',String(match.active));matchAudio.refresh();renderer.shadowMap.needsUpdate=true};
let beforeQuiet=null;
$('match').onclick=()=>{
 if($('hour').value==='quiet'){
  $('hour').value='night';beforeQuiet=true;
  $('hour').dispatchEvent(new Event('change',{bubbles:true}));return;
 }
 showMatch(!match.active);
};
if(new URLSearchParams(location.search).get('partido')==='0')showMatch(false);
else $('match').setAttribute('aria-pressed','true');
function passageView(side,name){const p=throughPassages[side][0],u=(p.l+p.h)/2,v=p.landingY?directAccessFlight(p).outer+.25:p.front+(p.last+1)*.86+.65;return {name,p:world(side,u,p.floor+1.55,v+1.2),t:world(side,u,p.landingY?p.landingY+.4:p.floor+1.55,v-4)};}
const views={
 salonPalcos:{name:'Palcos · interior del salón',p:[-15.55,cy+.64,-cv],t:[6,cy-.63,-cv+1.7],fieldPan:true},
 monumento:{name:'Pacífico · zorro de perfil',p:[-72.55,2.40,-52.10],t:[-73.44,2.18,-45.2],fitWidth:5.20,fitHeight:1.94},
 zorroFrontal:{name:'Pacífico · zorro de frente',p:[-67.6,2.85,-45.28],t:[-72.4,2.18,-45.2],fitWidth:2.86,fitHeight:2.02},
 mineral:{name:'Pacífico · roca de cobre',p:[-68.65,2.19,-49.05],t:[-64.5,1.90,-44.9],fitWidth:4.48,fitHeight:1.91},
 plazaPacifico:{name:'Pacífico · acceso desde arriba',p:[-115,36,-93],t:[-54,5,-41],fitWidth:89,fitHeight:38},
 casetaRadio:broadcastView(rooms,cy,cv),...pacificoInteriorViews(plan,pacInteriorLayout),equipaciones:{name:'Cancha · equipaciones y jugadores',p:[-17.68,1.46,7.93],t:[-20.76,1.11,8.41]},...galleryPanelViews,...exteriorDetailViews,...pacificoRearViews,escaleraCancha:{name:'Pacífico · escalera de cancha y puerta',p:[-32.8,1.70,-35.25],t:[-28.08,1.45,-38.4]},pasilloVIP:{name:'Pacífico · pasillo acristalado bajo VIP',p:[-8.7,slabY+1.62,-53.9],t:[8.5,slabY+1.45,-53.9]},calleMatta:{name:'Matta · recorrido exterior',p:[-100,1.75,-42],t:[-90,2.2,20]},piscinas:{name:'Parque acuático · nivel peatonal',p:[-5,1.75,87],t:[-5,1.2,109]},parqueAcuatico:{name:'Parque acuático · vista aérea',p:[-59,48,143],t:[-4,1,107],fitWidth:108,fitDepth:75,fitHeight:58},paseoBilbao:{name:'Entorno Bilbao · paseo junto a estadio',p:[-48,1.7,84.5],t:[13,2,91]},pasarelaTecnica:{name:'Pacífico · pasarela técnica',p:[-29,py+1.36,-(cv-1.20)],t:[-5,py+.32,-(cv-.8)]},cubiertaSuperior:{name:'Cubierta Andes · retícula superior',p:[-24,27,61],t:[11,15.0,48],fitWidth:80,fitDepth:43,fitHeight:32},estructuraAndes:{name:'Andes · estructura posterior',p:[-48,1.65,62.5],t:[-28,4.8,51.5]},estructuraNorte:{name:'Norte · estructura posterior',p:[81,1.65,-30],t:[70,4.5,-12]},matta:{name:'Av. Matta · exterior Galería Sur',p:[-97.5,1.7,-4],t:[-75,5.6,-4],fitWidth:68,fitDepth:22,fitHeight:16},arcadaSur:{name:'Galería Sur · pilares y explanada',p:[-82.8,1.65,1],t:[-69,5.3,1],fitWidth:33,fitDepth:14,fitHeight:14},tunel:{name:'Pacífico · interior del túnel',p:[0,1.6,-39.4],t:[0,1.35,-31]},bancaLocal:{name:'Pacífico · banca bajo nivel de cancha',p:[-16,1.60,-33.5],t:[-16,.05,-37.2]},pasilloAndes:passageView(1,'Andes · pasillo inferior'),pasilloNorte:passageView(2,'Norte · pasillo inferior'),entornoAereo:{name:'Estadio · entorno urbano aproximado',p:[-162,105,152],t:[10,4,-15],fitWidth:310,fitDepth:210,fitHeight:135},aerea:{name:'Estadio · cubiertas desde el aire',p:[-118,95,105],t:[0,2,0],fitWidth:180,fitDepth:150,fitHeight:115},mosaicoNorte:{name:'Galería Norte · IMC',p:[-7,5.5,0],t:[70,7.2,0],fitWidth:80,bounds:galleryBounds(G,2)},butacas:{name:'Andes · detalle de butacas',p:[-39.0,5.1,44.0],t:[-36.0,4.5,45.6]},unionSur:{name:'Unión Pacífico–Sur · estructura',p:[-67,6.2,-34],t:[-75,13.1,-43]},unionNorte:{name:'Unión Andes–Norte · estructura',p:[62,5.5,34],t:[72,12.7,43]},plaza:{name:'Pacífico–Sur · plaza y escalinatas',p:[-69,1.65,-58.5],t:[-68,2.7,-42]},cubiertaVIP:{name:'Pacífico · cubierta y VIP',p:[-19,5.2,-43.8],t:[6,10,-54],fitWidth:36,fitDepth:27,fitHeight:12},marcador:{name:'Galería Sur · marcador LED',p:[-28,2.3,0],t:[-75.7,13.1,1],fitWidth:18,fitHeight:8},portones:{name:'Exterior · tres portones de fachada',p:[-91.5,1.8,52],t:[-85.8,2.1,52],fitWidth:19,fitDepth:5.7,fitHeight:4.4},fachada:{name:'Exterior · fachada y accesos',p:[-95,2.1,53],t:[-85.8,2.7,53]},exterior:{name:'Entorno · acceso exterior',p:[-92,3.2,-65],t:[-46,7,-50]},cubiertaAndes:{name:'Andes · estructura de cubierta',p:[-32,8.3,49.4],t:[1,13.3,52.3]},detalleVIP:{name:'VIP · frente desde cancha',p:[0,1.8,2],t:[0,7.2,-49],fitWidth:42,fitDepth:42,fitHeight:14},salidaAndes:{name:'Andes · salida abierta',p:[-46.8,2.5,38.1],t:[-46.8,3.0,58]},bordeAndes:{name:'Andes · última columna y reja',p:[-53.1,4.3,43.5],t:[-54.82,6.4,49.5]},detallePacifico:{name:'Pacífico · escalera y acceso',p:[-32,5.6,-46.9],t:[-28,4.7,-41.1]},bancas:{name:'Bancas y túnel · nivel cancha',p:[0,2.2,-26],t:[0,1.7,-37]},frenteAndes:{name:'Andes · vista frontal',p:[0,7.8,-34],t:[0,7.8,49],fitWidth:122,fitDepth:72,fitHeight:20},frentePacifico:{name:'Pacífico · VIP y palcos',p:[0,7.8,34],t:[0,7.8,-49],fitWidth:122,fitDepth:72,fitHeight:23},pieAndes:{name:'Andes · nivel cancha',p:[42,1.7,30],t:[-8,5.1,48]},pieSur:{name:'Galería Sur · pie de reja',p:[-52,1.72,20],t:[-58,2.6,7]},frontalSur:{name:'Galería Sur · desde cancha',p:[-5,2.1,0],t:[-70,8.6,0],fitWidth:80,bounds:galleryBounds(G,-2)},frontalNorte:{name:'Galería Norte · desde cancha',p:[5,2.1,0],t:[70,7.6,0],fitWidth:80,bounds:galleryBounds(G,2)},acceso:{name:'Acceso Pacífico · plaza patrimonial',p:[-69,2.5,-56.8],t:[-69.5,3.0,-38.7]},arbol:{name:'Esquina Sur–Andes · árbol',p:[-55.2,2.6,36.3],t:[-63,5.0,44]},general:{name:'Vista general',p:[150,115,145],t:[0,3,0]},cancha:{name:'Cancha',p:[-21,1.9,32],t:[12,2,-22]},andes:{name:'Andes · Héroes de Topater',p:[0,8.2,50],t:[0,3,-32]},norte:{name:'Norte · Río Loa',p:[68,8.2,0],t:[-30,3,0]},sur:{name:'Sur · Corazón de Minero',p:[-68,8.2,0],t:[30,3,0]},...pacificoEntranceViews,exterior:{...pacificoEntranceViews.acceso,name:'Entorno · acceso exterior Pacífico'}};
let inside=false,yaw=0,pitch=0,activeView=null,activeOrbit=false,navigation=null,userZoom=false,tourUI=null,cinema=null,panYaw=null;
const dir=new T.Vector3();
let overviewUI=null;
function look(){camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0)}
function fitView(v){const a=Math.max(.20,canvas.clientWidth/Math.max(1,canvas.clientHeight));if(v.overview)return frameBounds(v.p,v.t,v.bounds,a,v.margin,30);if(v.seatId)return seatFov(a);if(v.fieldPan)return Math.max(65,Math.min(88,seatFov(a)+8));if(v.bounds)return frameBounds(v.p,v.t,v.bounds,a);const d=v.fitDepth||Math.hypot(...v.p.map((p,i)=>p-v.t[i]));return v.fitWidth?Math.max(50,Math.min(155,2*Math.atan(1.10*Math.max(v.fitWidth/(2*d*a),(v.fitHeight||0)/d))*180/Math.PI)):57;}
function enter(v,orbit=false){
 panYaw=null;
 activeView=v;activeOrbit=orbit;inside=!orbit;userZoom=false;
 navigation?.resetState();controls.enabled=orbit;
 camera.fov=fitView(v);camera.updateProjectionMatrix();
 camera.position.set(...v.p);controls.target.set(...v.t);
 if(orbit){const damping=controls.enableDamping;controls.enableDamping=false;controls.update();camera.position.set(...v.p);controls.target.set(...v.t);controls.update();controls.enableDamping=damping;}
 else{camera.lookAt(...v.t);camera.getWorldDirection(dir);yaw=Math.atan2(-dir.x,-dir.z);pitch=Math.asin(dir.y);look();}
 $('location').textContent=v.overview?'Toca un sector para entrar':v.name;
 overviewUI?.setActive(!!v.overview);
 match.crowd.setExcludedSeat(v.seatId||null);seatLOD.invalidate();match.crowd.invalidate();
 navigation?.syncView();
}
navigation=createNavigation({T,camera,controls,canvas,panel:$('nav-panel'),toggle:$('nav-toggle'),reset:$('nav-reset'),speed:$('nav-speed'),readout:$('nav-readout'),mode:$('nav-mode'),collision:cameraCollision,surfaces:walkSurfaces,onReset:()=>{cinema?.interrupt();if(activeView)enter(activeView,activeOrbit);},onMove:()=>{arrival.stop();cinema?.interrupt();tourUI?.pause();$('location').textContent=activeView.name+' · recorrido';}});
let shareTarget={view:'general'};
const shareUI=setupShare({button:$('share-view'),field:$('share-url'),feedback:$('share-feedback'),getLink:()=>viewLink(location.href,shareTarget,{hour:$('hour').value,quality:$('quality').value,match:match.active})});
const arrival=createArrival({camera,canvas,mask:$('arrival-mask'),reduce:matchMedia('(prefers-reduced-motion: reduce)'),enabled:()=>!!activeView&&!$('arrival')&&$('transitions').checked&&!cinema.active});
function selectView(key,fromTour=false){
 if(!Object.hasOwn(views,key))return;
 if(!fromTour)tourUI?.stop();
 arrival.begin(activeOrbit&&overviewSectors.find(s=>s.key===key)?.anchor);
 document.querySelectorAll('[data-view]').forEach(n=>n.classList.toggle('active',n.dataset.view===key));
 const apply=()=>{enter(key==='general'?overviewPose(canvas.clientWidth/Math.max(1,canvas.clientHeight)):views[key],key==='general');viewUI.setView(key);shell.place(key);shareTarget={view:key};shareUI.reset();
 if(['butacas','mosaicoNorte','aerea','estructuraAndes','estructuraNorte'].includes(key)&&match.active)$('match').onclick();};
 if(cinema?.active)cinema.cut(apply);else apply();
}
const viewUI=setupViewerControls({stage:canvas.closest('.stage'),fullscreen:$('fullscreen'),filter:$('view-filter'),search:$('view-search'),views:$('views'),results:$('view-results'),picker:$('view-picker'),onSelect:selectView});
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{selectView(b.dataset.view);canvas.scrollIntoView({block:'nearest'});});
overviewUI=setupOverviewNavigation({T,camera,canvas,layer:$('overview-hotspots'),stage:canvas.closest('.stage'),onSelect:selectView});
$('overview-return').onclick=()=>selectView('general');
const miniMap=setupMinimap({T,camera,panel:$('mini-map'),toggle:$('map-toggle'),marker:$('map-marker'),readout:$('map-readout'),onSelect:selectView});
tourUI=setupTours({select:$('tour-select'),start:$('tour-start'),panel:$('tour-panel'),title:$('tour-title'),description:$('tour-description'),position:$('tour-position'),progress:$('tour-progress'),prev:$('tour-prev'),next:$('tour-next'),play:$('tour-play'),stop:$('tour-stop'),onView:key=>selectView(key,true),onStart:()=>canvas.scrollIntoView({block:'nearest'})});
for(const el of [canvas,$('nav-panel'),$('plus'),$('minus')])el.addEventListener('pointerdown',()=>tourUI.pause(),{capture:true});
window.addEventListener('keydown',e=>{if(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&!e.target?.closest?.('input,select,textarea,button,a'))tourUI.pause();});
cinema=setupCinema({stage:canvas.closest('.stage'),button:$('cinema-toggle'),exit:$('cinema-exit'),fade:$('cinema-fade'),screenshot:$('capture'),download:$('capture-download'),feedback:$('capture-feedback'),
 clearInput:()=>navigation.clear(),
 onPan:offset=>{if(!inside||controls.enabled)return;if(panYaw===null)panYaw=yaw;yaw=panYaw+offset;look();},
 resetPan:()=>{panYaw=null;},
 renderCapture:()=>{closeGrass.update(camera.position);floodlights.updateView(camera);photo.render(scene,camera);return canvas;}
});
for(const el of [$('nav-panel'),$('plus'),$('minus')])el.addEventListener('pointerdown',()=>cinema.interrupt(),{capture:true});
const shell=mountTour(selectView);
const initial=new URLSearchParams(location.search).get('vista');const first=Object.hasOwn(views,initial)?initial:'general';selectView(first);
const touches=new Map();let lastPinch=0;canvas.addEventListener('pointerdown',e=>{if(!inside)return;canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY]);lastPinch=0});
function zoom(f){cinema?.interrupt();tourUI?.pause();userZoom=true;camera.fov=T.MathUtils.clamp(camera.fov*f,28,activeView?.fitWidth?155:85);camera.updateProjectionMatrix()}
canvas.addEventListener('pointermove',e=>{if(!inside||!touches.has(e.pointerId))return;let a=touches.get(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY]);if(touches.size===2){let [p,q]=touches.values(),d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(lastPinch>0)zoom(lastPinch/Math.max(d,1));lastPinch=d;return}if(touches.size===1){yaw-=(e.clientX-a[0])*.004;pitch=T.MathUtils.clamp(pitch-(e.clientY-a[1])*.004,-1.35,1.35);look()}});
for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,e=>{touches.delete(e.pointerId);lastPinch=0});canvas.addEventListener('wheel',e=>{if(inside){e.preventDefault();zoom(e.deltaY>0?1.08:.92)}},{passive:false});
$('plus').onclick=()=>zoom(.86);$('minus').onclick=()=>zoom(1.16);
function refreshMaterialQuality(){
 const p=materialProfile($('quality').value,$('eco').checked,periods[$('hour').value].base);
 weatherDetail.value=p.detail;
 const changed=(suiteGlass.clearcoat>0)!==(p.glassClearcoat>0);
 suiteGlass.opacity=p.glassOpacity;suiteGlass.envMapIntensity=p.glassReflection;
 suiteGlass.clearcoat=p.glassClearcoat;suiteGlass.roughness=p.glassRoughness;
 if(changed)suiteGlass.needsUpdate=true;
 return p.name;
}
function setHour(){
 const selected=$('hour').value,p=periods[selected],mode=p.base,quiet=selected==='quiet',dusk=mode==='evening',night=mode==='night';
 if(quiet&&beforeQuiet===null){beforeQuiet=match.active;showMatch(false);}
 else if(!quiet&&beforeQuiet!==null){showMatch(beforeQuiet);beforeQuiet=null;}
 turfLighting.value=turfLowLight(mode);photo.setHour(mode);
 sun.visible=!night;sun.position.set(...p.sun).setLength(190);sun.color.set(p.color);
 Object.assign(sun.shadow.camera,sunFrustum(p.sun));sun.shadow.camera.updateProjectionMatrix();
 setSkyEnvironment(quiet?'night':selected,p);
 scene.fog.color.set(p.fog);scene.fog.density=p.density;
 const light=visualLight(selected);scene.environmentIntensity=light.env;
 match.setHour(mode,sun.position.toArray(),floodlights.lights.map(l=>l.position.toArray()));
 hemi.color.set(p.sky);hemi.groundColor.set(p.ground);hemi.intensity=light.hemi;sun.intensity=light.sun;
 floodlights.setActive(!quiet&&(night||dusk),quiet?'quiet':night?'night':'evening');
 concourseLighting.setMode(mode);treadShadows.setMode(mode);structuralShadow.setMode(mode);surroundings.setNight(night,dusk,p.sun);
 lamp.emissiveIntensity=quiet?.01:night?8:dusk?4:.08;
 weatherDetail.bake.gain.value=night?.34:dusk?.14:.012;
 const localLight=interiorLighting(mode);roofBounce.value=localLight.roof;suiteBounce.value=localLight.strength;corridorLamp.emissiveIntensity=localLight.fixture;
 suiteCeiling.emissiveIntensity=night?.065:dusk?.025:0;suiteInterior.emissiveIntensity=night?.035:dusk?.012:0;
 pressBack.emissiveIntensity=night?.12:dusk?.04:0;suiteGlow.emissiveIntensity=night?.17:dusk?.06:0;suiteGlow.color.set(0xc4b9a6);suiteGlow.roughness=.88;suiteGlow.metalness=.02;
 refreshMaterialQuality();renderer.toneMappingExposure=light.exposure;sun.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;
}
$('hour').onchange=setHour;
$('hour').value=periodFromUrl(new URLSearchParams(location.search).get('hora'));
setHour();
const gpuMax=renderer.capabilities.maxTextureSize,viewportMax=renderer.getContext().getParameter(renderer.getContext().MAX_VIEWPORT_DIMS);
const safeMax=Math.min(gpuMax,viewportMax[0],viewportMax[1]);
const mobileGraphics=matchMedia('(pointer: coarse)').matches;
let adaptiveRatio=1,requestedRatio=Infinity,slowWindows=0,fastWindows=0;
function resize(){
 const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
 adaptiveRatio=renderRatio($('quality').value,w,h,devicePixelRatio,safeMax,requestedRatio,mobileGraphics,$('eco').checked);
 renderer.setPixelRatio(adaptiveRatio);renderer.setSize(w,h,false);
 const aspect=w/h,changed=Math.abs(camera.aspect-aspect)>.001;camera.aspect=aspect;
 if(changed){
  arrival.stop();
  if(activeOrbit&&activeView?.overview)enter(overviewPose(aspect),true);
 }
 if(changed&&!userZoom&&(activeView?.fitWidth||activeView?.seatId||activeView?.fieldPan))camera.fov=fitView(activeView);camera.updateProjectionMatrix();
}
function applyQuality(){
 const q=$('quality').value;
 requestedRatio=Infinity;slowWindows=fastWindows=0;
 const effective=$('eco').checked?'low':q;
 closeGrass.configure(effective,mobileGraphics);photo.configure(q,$('eco').checked,mobileGraphics);
 match.setQuality(effective,mobileGraphics);seatLOD.setQuality(effective,mobileGraphics);treadShadows.setQuality(effective);structuralShadow.setQuality(effective);floodlights.setQuality(effective);surroundings.setQuality(effective);refreshMaterialQuality();
 const size=shadowResolution(q,gpuMax,mobileGraphics,$('eco').checked);
 renderer.shadowMap.enabled=size>0;
 if(size&&sun.shadow.mapSize.x!==size){
  if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}
  sun.shadow.mapSize.set(size,size);
 }
 renderer.shadowMap.needsUpdate=true;sun.shadow.needsUpdate=true;resize();
}
$('quality').onchange=applyQuality;
const qualityParam=new URLSearchParams(location.search).get('calidad');
if(['low','auto','high'].includes(qualityParam))$('quality').value=qualityParam;
new ResizeObserver(resize).observe(canvas);applyQuality();
function fill(el,items){el.replaceChildren(...items.map(([value,label])=>{let o=document.createElement('option');o.value=value;o.textContent=label;return o}))}
function sectors(){fill($('sector'),plan[$('tribune').value].map(s=>[s.section,'Sector '+s.section]));rows()}
function rows(){let s=plan[$('tribune').value][+$('sector').value-1];fill($('row'),s.rows.flatMap((r,i)=>r.length?[[i,'Fila '+String.fromCharCode(65+i+s.first)]]:[]));nums()}
function nums(){let s=plan[$('tribune').value][+$('sector').value-1];fill($('seat'),s.rows[+$('row').value].map(n=>[n,n]))}
$('tribune').onchange=sectors;$('sector').onchange=rows;$('row').onchange=nums;sectors();
function selectSeat(tab,sector,r,n,scroll=false){
 const a=seatAnchor(tab,sector,r,n,plan);if(!a)return false;tourUI?.stop();cinema?.interrupt();arrival.begin(activeOrbit&&a.eye);
 enter({name:(tab==='vip'?'VIP':tab==='andes'?'Andes':'Pacífico')+' · sector '+sector+' · fila '+a.label+' · '+n,p:a.eye,t:seatTarget(a.eye),seatId:a.id});
 document.querySelectorAll('[data-view]').forEach(b=>b.classList.remove('active'));viewUI.setView('');shell.place('');
 shareTarget={tab,sector,row:r,seat:n};shareUI.reset();if(scroll)canvas.scrollIntoView({block:'nearest'});return true;
}
$('go').onclick=()=>selectSeat($('tribune').value,+$('sector').value,+$('row').value,+$('seat').value,true);
const linkedSeat=parseSeatLink(new URLSearchParams(location.search),plan);
if(linkedSeat){$('tribune').value=linkedSeat.tab;sectors();$('sector').value=String(linkedSeat.sector);rows();$('row').value=String(linkedSeat.row);nums();$('seat').value=String(linkedSeat.seat);selectSeat(linkedSeat.tab,linkedSeat.sector,linkedSeat.row,linkedSeat.seat);}
// Entry preferences open existing panels without changing the scene geometry.
const entryParams=new URLSearchParams(location.search);
const advanced=$('advanced-mode'),stage=canvas.closest('.stage');
function syncAdvanced(){
 stage.classList.toggle('advanced-mode',advanced.open);
 // Closing advanced settings must not hide basic navigation tools.
}
advanced.addEventListener('toggle',syncAdvanced);
if(entryParams.get('modo')==='avanzado')advanced.open=true;
syncAdvanced();
function openEntryPanel(){const id=location.hash.slice(1);if(['seat-panel','advanced-mode','advanced-views','settings-panel'].includes(id)){if(['advanced-views','settings-panel'].includes(id))advanced.open=true;$(id).open=true;shell.show(id==='seat-panel'?id:'advanced-mode');syncAdvanced();requestAnimationFrame(()=>$(id).scrollIntoView({block:'start'}));}}
if(advanced.open)shell.show('advanced-mode');
window.addEventListener('hashchange',openEntryPanel);openEntryPanel();
let frames=0,t0=performance.now(),nextFrame=-Infinity;
$('eco').onchange=()=>{applyQuality();nextFrame=-Infinity;frames=0;t0=performance.now();};document.addEventListener('visibilitychange',()=>{frames=0;t0=performance.now();slowWindows=fastWindows=0;nextFrame=-Infinity});renderer.setAnimationLoop(t=>{if(document.hidden)return;if(controls.enabled)controls.update();tourUI.update(t);cinema.update(t);navigation.update(t);miniMap.update(t);overviewUI.update();if($('eco').checked){const f=frameDeadline(t,nextFrame,1000/30);nextFrame=f.next;if(!f.draw)return;}const shot=arrival.sample(t);
 seatLOD.update(shot,t);match.update(t,shot);closeGrass.update(shot.position);floodlights.updateView(shot);photo.render(scene,shot);renderedFrames++;if(firstFrameMs===null){firstFrameMs=Math.round(performance.now()-startupAt);shell.ready();}frames++;if(t-t0>1800){const fps=Math.round(frames*1000/(t-t0));perfSnapshot={frame:renderedFrames,fps,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,pixels:canvas.width*canvas.height,width:canvas.width,height:canvas.height,ratio:adaptiveRatio,photographic:photo.stats,quality:$('quality').value,eco:$('eco').checked,match:match.active,nearSeats:seatLOD.nearSeats,mediumSeats:seatLOD.mediumSeats,coarseSeats:seatLOD.coarseSeats,crowdBatches:match.active?match.crowd.visibleBatches:0,detailedFans:match.active?match.crowd.detailedFans:0,cachedCrowdBatches:match.crowd.cachedBatches,releasedCrowdBatches:match.crowd.releasedBatches};$('status').dataset.ready='true';$('status').textContent=fps+' FPS · '+adaptiveRatio.toFixed(2)+'×';$('perf').textContent=fps+' FPS · '+adaptiveRatio.toFixed(2)+'× · Three.js r'+T.REVISION+' · '+renderer.info.render.calls+' llamadas · '+renderer.info.render.triangles.toLocaleString('es-CL')+' triángulos · '+seatLOD.nearSeats.toLocaleString('es-CL')+' asientos de alta definición · '+canvas.width+' × '+canvas.height+' px · sombras '+(renderer.shadowMap.enabled?sun.shadow.mapSize.x+' px':'off')+' · '+pbrState+' · '+photo.stats.status+' · '+renderer.info.memory.geometries+' geometrías · '+renderer.info.memory.textures+' texturas · material '+(weatherDetail.value?'detallado':'ligero');if($('quality').value==='auto'||$('quality').value==='high'){const eco=$('eco').checked;slowWindows=fps<(eco?23:29)?slowWindows+1:0;fastWindows=fps>(eco?28:53)?fastWindows+1:0;let next=adaptiveRatio;if(slowWindows>=2)next=Math.max(Math.min(adaptiveRatio,.75),adaptiveRatio-.15);else if(fastWindows>=4)next=renderRatio($('quality').value,canvas.clientWidth,canvas.clientHeight,devicePixelRatio,safeMax,adaptiveRatio+.12,mobileGraphics,eco);if(Math.abs(next-adaptiveRatio)>.001){requestedRatio=next;resize();slowWindows=fastWindows=0}}frames=0;t0=t}});
window.__zdd={get lighting(){return {banks:floodlights.lights.filter(l=>l.parent.visible).length,sun:sun.intensity,exposure:renderer.toneMappingExposure,indirect:weatherDetail.bake.gain.value}},get closeBlades(){return closeGrass.count},version:'5.4.1',cornerPlazaCount,get playerDetail(){return match.playerDetail},get playerShadows(){return match.shadowStats},get turfLowLight(){return turfLighting.value},get concourseLighting(){return {count:concourseLighting.count,active:concourseLighting.active,strength:concourseLighting.strength}},primaryViews:primaryViews.length,auditWalking:auditStadiumWalking,get matchAmbience(){return {...match.ambience.stats,active:match.active,flags:match.details.flags,southFlags:match.details.southFlags,banners:match.banners,southBanners:match.southBanners,southCrowd:match.southStats,paperRibbons:match.paperRibbons,occupied:match.count};},get seatSelection(){return match.crowd.selection;},occupiedSeatSamples:match.crowd.sampleSeats,fieldAccessCount:fieldAccesses.length,fieldAccesses,benchSection:benchSection(),benchPits:BENCH_PITS,benchFloor:BENCH_FLOOR,vipIntegration:integration,suiteSupportCount,pacificoEntrance,referenceParking:exteriorDetails.parking,pacificoRooms:rooms,pacificoHospitality:hospitality,interiorLighting:'localized procedural reflected light',geometryAudit,grassMaterialCount:grassMaterials.length,get firstFrameMs(){return firstFrameMs;},get performance(){return perfSnapshot;},get renderedFrames(){return renderedFrames;},captureFrame(){
 // Read the drawing buffer synchronously after rendering, without enabling permanent preservation.
 // The capture excludes DOM controls and is independent of Playwright element stability.
 closeGrass.update(camera.position);floodlights.updateView(camera);photo.render(scene,camera);return {png:canvas.toDataURL('image/png'),state:{version:'5.4.1',...this.cameraState,...this.renderCounts,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,frame:renderedFrames}};
 },get cameraState(){return {position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov:camera.fov,aspect:camera.aspect,width:canvas.width,height:canvas.height,hour:$('hour').value,quality:$('quality').value,match:match.active,eco:$('eco').checked};},get renderCounts(){return {calls:renderer.info.render.calls,triangles:renderer.info.render.triangles};},fanContactShadows:match.crowd.contactCount,crowdFarBatches:match.crowd.farBatches,crowdOriginalBatches:match.crowd.originalBatches,get crowdCache(){return {cached:match.crowd.cachedBatches,released:match.crowd.releasedBatches};},guidedTours:tours.length,guidedStops:tours.reduce((n,t)=>n+t.stops.length,0),viewerFeatures:'camera filters / fullscreen / mobile budget / lazy collision index / minimap / view links / guided tours / cinema / PNG capture',get clubKit(){return match.kit},matchSimulation:'procedural passes and crowd sway; optional synthesized audio',materialProfiles:'ligero / realista / fotorrealista',get photoFinish(){return photo.stats},roofBayCount,pacificoRear,pacificoInterior,exteriorDetails,galleryPanels,rearArcade,portalCrowns,mattaFront,sectorSigns:sectorSigns.count,galleryGates,galleryMosaic:{north:galleryMosaics[2].panels,south:galleryMosaics[-2].panels},cornerPanelCount,vipNumberCount,stripeCount,navigation:'walking / free / protected camera · touch / keyboard',get navigationIndexReady(){return !!navIndex},get walkSurfaces(){return walkSurfaces.count},get collisionObjects(){return cameraCollision.count},get collisionCells(){return cameraCollision.cells},mobileGraphics,treadShadowCount,structuralShadowCount:structuralShadow.count,riserShadowCount:treadShadows.risers,alphaToCoverage:msaa,architecture,pitchDetail,seatBlocks:seatLOD.blocks,crowdBlocks:match.crowd.blocks,seatTotal,totals,gallerySeats:gallery.length,matchFans:match.count,matchPlayers:match.players,advertisingBoards:match.details.boards,advertisingBoardParts:match.details.boardParts,flags:match.details.flags,heritage,pueblaMural,surroundings,southFront,andesAccess,pacificoAccess,openExitCount,andesEdgeRails,mosaic:{letters:andesMosaic.panels.map(p=>p.word).join(''),paintedSeats:andesMosaic.pixels.size},renderer:'Three.js r'+T.REVISION};
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();delete $('status').dataset.ready;$('status').textContent='Contexto gráfico perdido · recarga la página';navigation.clear();renderer.setAnimationLoop(null)});
}
try{start()}catch(e){document.getElementById('arrival')?.remove();document.body.classList.add('failed');delete $('status').dataset.ready;$('status').textContent='Error al iniciar: '+e.message;console.error(e)}


