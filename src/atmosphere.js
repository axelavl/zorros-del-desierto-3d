import {fanClothingTone} from './fan-clothing.js';
import {loadCrest,drawCrest} from './club-branding.js';
import { southFront, southBanners } from './south-front.js';
import { addMatchDetails } from './match-details.js';
import { createPlayers } from './players.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {crowdDetail,crowdPose} from './detail-policy.js';
import {evictDetail} from './spatial-batches.js';
import {seatedY,fanPlacement} from './seat-contact.js';
import {fanFootprint} from './pitch-finish.js';
import {suppressInstance} from './seat-view.js';
import {occupancy,isStanding,bannerSlot,ambienceLayout,addMatchAmbience} from './match-ambience.js';
import {paintTwilight} from './twilight.js';
import {galleryLayout as G} from './gallery-layout.js';
import {galleryScreenLayout} from './gallery-panels.js';
import {southFanVariant,southCrowdStats,southRearBanners,addSouthRibbons,applyCrowdMovement} from './south-support.js';

export function surfaceTexture(T,renderer,type){
 const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),im=x.createImageData(512,512);
 let seed=83157;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let y=0;y<512;y++)for(let j=0;j<512;j++){const i=(y*512+j)*4;let n=r(),v=r(),wave=Math.sin(j*.032+Math.sin(y*.021)*2)+Math.cos(y*.043+j*.018),rgb;
 if(type==='grass'){const q=31*n+17*v+5*wave;rgb=[183+q,191+q*.96,174+q*.83]}
 else if(type==='roof'){const q=16*n+7*wave+13*Math.cos(j*Math.PI/8);rgb=[174+q,166+q,155+q]}
 else{const q=29*n+12*wave-8*v;rgb=[198+q,195+q,187+q]}
 im.data[i]=rgb[0];im.data[i+1]=rgb[1];im.data[i+2]=rgb[2];im.data[i+3]=255}
 x.putImageData(im,0,0);
 if(type==='grass'){x.lineWidth=.72;for(let k=0;k<20000;k++){let a=r()*512,b=r()*512;x.strokeStyle=r()<.5?'rgba(242,248,224,.23)':'rgba(52,66,40,.28)';x.beginPath();x.moveTo(a,b);x.lineTo(a+(r()-.5)*2,b-1-r()*5);x.stroke()}}
 if(type==='concrete'){
  for(let k=0;k<3100;k++){let a=r()*512,b=r()*512,rad=.35+r()*1.7;x.fillStyle='rgba(48,43,39,'+(.04+r()*.22)+')';x.beginPath();x.ellipse(a,b,rad,rad*(.45+r()*.55),r()*6.28,0,Math.PI*2);x.fill();}
  for(let k=0;k<95;k++){let a=r()*512,b=r()*512,rad=5+r()*23;const g=x.createRadialGradient(a,b,0,a,b,rad);g.addColorStop(0,r()<.5?'rgba(101,83,64,.09)':'rgba(255,252,241,.09)');g.addColorStop(1,'rgba(128,117,104,0)');x.fillStyle=g;x.fillRect(a-rad,b-rad,rad*2,rad*2);}
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());return tex;
}
// Generated sky and desert terrain; no photographic assets or geographic claims.
export function createSky(T){
 const cache=new Map();
 return function sky(dusk){
 const key=dusk==='night'?'night':dusk?'evening':'day';if(cache.has(key))return cache.get(key);
 const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');
 if(key!=='day')paintTwilight(x,1024,512,key);
 else{
 const g=x.createLinearGradient(0,0,0,512);
 const stops=[[0,'#185492'],[.22,'#3785c9'],[.40,'#8bbce2'],[.49,'#d6e6ed'],[.53,'#d4c9b8'],[.76,'#b8a58a'],[1,'#a18d73']];
 stops.forEach(([p,v])=>g.addColorStop(p,v));x.fillStyle=g;x.fillRect(0,0,1024,512);
 for(let i=0;i<8;i++){const cx=80+(i*137.5)%860,cy=60+(i*17)%150,rx=20+(i*31)%105,ry=3+(i*3)%8;
  x.save();x.translate(cx,cy);x.scale(rx,ry);const cloud=x.createRadialGradient(0,0,0,0,0,1);cloud.addColorStop(0,'rgba(244,249,252,.07)');cloud.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=cloud;x.fillRect(-1,-1,2,2);x.restore();}
 }
 const tex=new T.CanvasTexture(c);tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;cache.set(key,tex);return tex;
 }
}
export function addLandscape(T,scene){
 const color=new T.Color();
 // Multiple rings with irregular ridge heights, sloping flanks and a continuous base.
 for(let layer=0;layer<2;layer++){
 const N=240,R=6,base=layer?355:245,depth=layer?115:95,vertices=[],indices=[],colors=[];
 for(let j=0;j<=R;j++){const t=j/R;
 for(let i=0;i<=N;i++){const a=i*Math.PI*2/N,noise=Math.sin(a*5+layer*2)*.42+Math.cos(a*11+1)*.24+Math.sin(a*23)*.13+Math.cos(a*47+layer)*.08;
 const ridge=layer?28+noise*19:13+noise*13;
 const r=base+t*depth+6*Math.sin(a*7+layer);
 const slope=Math.sin(Math.PI*t)**1.2;
 const y=Math.max(-.2,slope*(ridge+2*Math.cos(a*17+t*9)));
 vertices.push(Math.cos(a)*r,y,Math.sin(a)*r);
 color.set(layer?0x998b7e:0xb39a7c).multiplyScalar(.92+.075*Math.sin(a*17+t*11)+.04*Math.cos(a*43));colors.push(color.r,color.g,color.b);
 if(j<R&&i<N){const k=j*(N+1)+i;indices.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)}
 }}
 const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3));mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));mesh.setIndex(indices);mesh.computeVertexNormals();scene.add(new T.Mesh(mesh,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide})));
 }
}
export function addAtmosphere({T,scene,renderer,mapped,gallery,world,rng,screen,fieldAccesses,cv,cy}){
 const group=new T.Group();scene.add(group);
 const fans=mapped.concat(gallery).filter((s,i)=>rng(i+414)<occupancy(s));
 const n=fans.length;
 const details=addMatchDetails(T,scene,group,renderer,fans,world,rng);
 const ambience=addMatchAmbience(T,group,world,ambienceLayout(cv,cy,fieldAccesses,rng),rng);
 const crowd=buildCrowd(T,group,fans,world,rng);
 const southStats=southCrowdStats(gallery,fans,isStanding,rng),paperRibbons=addSouthRibbons(T,group,rng);
 const up=new T.Vector3(0,1,0);
 const banners=[];let lastCloth=-Infinity,clothInterval=80;
 function banner(side,u,w,words,colors,options={}){
 const upper=options.upper===true;
 if(!upper){const slot=bannerSlot(side,u,w,fieldAccesses);if(!slot)return;u=slot.u;w=slot.w;}
 const low=side===-2&&!upper;
 const c=document.createElement('canvas');c.width=upper?1024:1536;c.height=upper?160:256;const x=c.getContext('2d'),W=c.width,H=c.height;
 x.fillStyle=colors[0];x.fillRect(0,0,W,H);
 x.fillStyle=colors[1];x.fillRect(0,0,W,H*.075);x.fillRect(0,H*.925,W,H*.075);
 if(low&&options.cream){x.fillStyle='#e2d7bf';x.fillRect(0,H*.09,W,H*.82);}
 x.textAlign='center';x.textBaseline='middle';
 const inset=options.crest?W*.16:W*.038,available=W-2*inset;
 x.font=(upper?'italic 900 ':'900 ')+Math.round(H*(upper?.69:.64))+'px '+(upper?'Impact, Arial Narrow, sans-serif':'Georgia, serif');
 x.strokeStyle=options.cream?'#3c3028':'#241c18';x.lineWidth=H*.035;x.strokeText(words,W/2,H*.51,available);
 x.fillStyle=colors[2];x.fillText(words,W/2,H*.51,available);
 // Sewn edge, irregular color and shallow folds, rather than rigid flat signs.
 for(let j=0;j<36;j++){let a=j*W/36,g=x.createLinearGradient(a,0,a+W/36,0);g.addColorStop(0,'rgba(0,0,0,.15)');g.addColorStop(.42,'rgba(255,255,255,.07)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(a,0,W/36,H);}
 x.strokeStyle='rgba(225,214,192,.35)';x.setLineDash([7,5]);x.strokeRect(8,7,W-16,H-14);x.setLineDash([]);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 if(options.crest)loadCrest().then(crest=>{if(crest){drawCrest(x,crest,W*.032,H*.15,H*.70,H*.70);drawCrest(x,crest,W-H*.70-W*.032,H*.15,H*.70,H*.70);tex.needsUpdate=true;}});
 const height=options.h|| (low?.99:1.02),g=new T.PlaneGeometry(w,height,Math.ceil(w*2),5),p=g.attributes.position;
 for(let i=0;i<p.count;i++){let a=p.getX(i),b=p.getY(i);p.setZ(i,.045*Math.sin(a*4.3)+.02*Math.sin(a*9.1+b*6));p.setY(i,b+.025*Math.cos(a*2.4));}g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({map:tex,roughness:1,side:T.DoubleSide}));
 const v=options.v??(low?southFront.barrierV-.09:Math.abs(side)===2?56.57:37.57);
 mesh.position.set(...world(side,u,options.y??(low?.80:1.65),v));mesh.rotation.y=side===1?Math.PI:side===-1?0:side===2?-Math.PI/2:Math.PI/2;group.add(mesh);banners.push({mesh,phase:banners.length*1.3,upper,side});
 }
 // Front banners on the actual sections of railing (central gap behind goal
 // and flanking cloths). Upper lienzos occupy the lower rear screen band.
 for(const b of southBanners)banner(-2,b.u,b.w,Math.abs(b.u)<3?'HINCHADA NARANJA':b.words,Math.abs(b.u)<3?['#d9c7a5','#8b4f29','#2a2624']:['#d96b2b','#2f2420','#e5d7bb'],{cream:Math.abs(b.u)<3,crest:Math.abs(b.u)<3});
 const rear=southRearBanners(G,galleryScreenLayout(G)),rearPalettes=[['#312725','#c46734','#ddd0b9'],['#b4572e','#241e1a','#e4d5bd'],['#392b29','#b3542e','#eee0c3'],['#a75a34','#211b19','#201d1c']];
 for(const b of rear)banner(-2,b.u,b.w,b.words,rearPalettes[b.style],{...b,upper:true});
 banner(2,0,15,'ARRIBA COBRELOA',['#171717','#f2a723','#f8b32a']);banner(1,-28,13,'CALAMA ES NARANJA',['#e96c20','#181818','#181818']);banner(1,28,13,'ORGULLO DEL DESIERTO',['#151515','#e87822','#f5e8d1']);banner(-1,28,13,'VAMOS LOÍNOS',['#e7771d','#161616','#161616']);banner(-1,-28,11,'CALAMA ES NARANJA',['#dd6528','#1d2021','#f1e7d4']);
 // GPU-instanced procedural footballers with alternating articulated gait.
 const athletes=createPlayers(T,group,rng);
 const ball=new T.Mesh(new T.SphereGeometry(.11,20,12),new T.MeshStandardMaterial({color:0xf1eee2,roughness:.57}));
 const ballCanvas=document.createElement('canvas');ballCanvas.width=256;ballCanvas.height=128;const bc=ballCanvas.getContext('2d');bc.fillStyle='#eee9de';bc.fillRect(0,0,256,128);bc.fillStyle='#343537';for(let row=0;row<4;row++)for(let j=0;j<7;j++){const cx=j*40+(row%2)*20,cy=row*38;bc.beginPath();for(let i=0;i<5;i++){const a=i*Math.PI*2/5-Math.PI/2,x=cx+9*Math.cos(a),y=cy+9*Math.sin(a);i?bc.lineTo(x,y):bc.moveTo(x,y)}bc.closePath();bc.fill()}const ballTex=new T.CanvasTexture(ballCanvas);ballTex.colorSpace=T.SRGBColorSpace;ball.material.map=ballTex;ball.material.needsUpdate=true;ball.position.set(-1,.28,2);group.add(ball);
 const scoreboard=document.createElement('canvas');scoreboard.width=1024;scoreboard.height=656;const q=scoreboard.getContext('2d');
 const led=new T.CanvasTexture(scoreboard);led.colorSpace=T.SRGBColorSpace;const empty=screen.material.map;
 function paintScore(crest=null){q.fillStyle='#10191b';q.fillRect(0,0,1024,656);q.textAlign='center';q.fillStyle='#e77527';q.font='bold 46px Arial';q.fillText('ZORROS DEL DESIERTO',512,76);
 drawCrest(q,crest,105,120,170,170);q.fillStyle='#eeeeea';q.font='bold 54px Arial';q.fillText('COBRELOA',190,327);q.fillText('VISITA',834,327);
 q.font='bold 154px Arial';q.fillText('2 – 1',512,405);q.font='48px Arial';q.fillText('68′   ·   2° TIEMPO',512,530);q.font='25px Arial';q.fillStyle='#9cafb1';q.fillText('PARTIDO SIMULADO',512,605);
 q.fillStyle='rgba(0,0,0,.13)';for(let y=0;y<656;y+=4)q.fillRect(0,y,1024,1);led.needsUpdate=true;}
 paintScore();loadCrest().then(crest=>{if(crest)paintScore(crest);});
 let animationStep=1000/45,lastAthlete=-Infinity;
 const match={active:true,count:n,players:athletes.count,get kit(){return athletes.kit},setKit(mode){athletes.setKit(mode);lastAthlete=-Infinity;},crowd,details,ambience,banners:banners.length,southStats,southBanners:banners.filter(b=>b.side===-2).length,paperRibbons,get shadowStats(){return {count:athletes.shadows.count,mode:athletes.shadows.mode}},setHour(mode,sun,banks){crowd.setHour(mode);athletes.setHour(mode,sun,banks);lastAthlete=-Infinity;},setQuality(q,mobile=false){crowd.setQuality(q,mobile);ambience.setQuality(q,mobile);details.setQuality(q,mobile);clothInterval=q==='low'?220:mobile?140:80;animationStep=1000/(q==='low'?20:q==='high'?60:30);lastAthlete=-Infinity;},setActive(v){this.active=v;group.visible=v;if(!v)crowd.release();screen.material.map=v?led:empty;screen.material.needsUpdate=true},update(t,camera){if(!this.active)return;crowd.update(camera,t);if(t-lastAthlete>=animationStep-1){lastAthlete=t;athletes.update(t);details.update(t);}if(t-lastCloth>clothInterval){lastCloth=t;for(const b of banners){const p=b.mesh.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),loose=Math.max(0,Math.min(1,.5-y));p.setZ(i,.045*Math.sin(x*4.3)+.02*Math.sin(x*9.1+y*6)+loose*.032*Math.sin(x*3.1-t*.004+b.phase));}p.needsUpdate=true;b.mesh.geometry.computeVertexNormals();}}const b=athletes.ballAt(t);ball.position.set(b.x,b.y,b.z);ball.rotation.z=-t*.004;ball.rotation.x=t*.002}};match.setActive(true);return match;
}

 // Seated synthetic supporters: colored, merged meshes with two geometric LODs.
 // Each instance faces the field; blocks switch independently near the camera.
 function buildCrowd(T,group,fans,world,rng){
 const shirts=[0xe46d2c,0xb74722,0xcd923e,0x26292a,0xdfdcd2,0x35414b,0x8c4930,0xeb8644,0xcb5d26,0x4b443d,0x22282c,0xf08135,0xe86b23,0xcf5e23,0xf1e7dc,0x3e4243];
 const skins=[0x936345,0xba835b,0xd0a17b,0x734b36,0xab795d,0xd8aa85,0x89583d,0xc4926b];
 const trousers=[0x30363c,0x49535b,0x24282b,0x62605b];
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.88});
 const crowdTime={value:0},crowdMotion={value:1};
 material.onBeforeCompile=shader=>applyCrowdMovement(shader,crowdTime,crowdMotion);
 material.customProgramCacheKey=()=> 'zdd-crowd-motion-r88';
 const seatedVariants=10,variants=16,geoms=[],v3=(a)=>new T.Vector3(...a),up=new T.Vector3(0,1,0),color=new T.Color();
 function groundGeometry(g,standing,vip=false){
 if(!g)throw Error('Invalid spectator geometry');
 const p=g.attributes.position;
 if(standing){g.computeBoundingBox();const bottom=g.boundingBox.min.y;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-bottom);}
 else for(let i=0;i<p.count;i++)p.setY(i,seatedY(p.getY(i),vip));
 p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
 }
 function model(k,detail,vip=false){
 const near=detail===2,far=detail===0,standing=k>=seatedVariants;
 const parts=[],shirt=shirts[k%shirts.length],skin=skins[k%skins.length],pants=trousers[k%4],hair=k%5===0?0x5a4131:0x292423;
 function add(g,p,s,c,q,clothing=false){g.scale(...s);if(q)g.applyQuaternion(q);g.translate(...p);const attr=g.getAttribute('position'),colors=new Float32Array(attr.count*3);color.set(c);for(let i=0;i<attr.count;i++){let f=.94+.06*(attr.getY(i)>0?1:0);if(clothing)f*=fanClothingTone(k,(attr.getX(i)-p[0])/s[0],(attr.getY(i)-p[1])/s[1],(attr.getZ(i)-p[2])/s[2]);colors.set([color.r*f,color.g*f,color.b*f],i*3)}g.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(g)}
 function ell(p,s,c,clothing=false){add(new T.SphereGeometry(1,near?14:far?5:8,near?10:far?3:5),p,s,c,null,clothing)}
 function limb(a,b,r1,r2,c){const A=v3(a),B=v3(b),d=B.clone().sub(A);const g=new T.CylinderGeometry(r2,r1,d.length(),near?10:far?4:6,1);add(g,A.clone().add(B).multiplyScalar(.5).toArray(),[1,1,1],c,new T.Quaternion().setFromUnitVectors(up,d.normalize()))}
 const height=.86+.14*rng(k+5),shoulder=.145+.038*rng(k+60);
 if(standing){
 const h=height,cheer=k%3===0,oneArm=k%3===1;
 ell([0,1.29*h,0],[shoulder,.25*h,.105],shirt,!far);
 ell([0,1.68*h,.012],[.085,.115,.086],skin);
 ell([0,1.74*h,-.008],[.092,.068,.092],hair);
 if(near){ell([0,1.665*h,.094],[.023,.029,.022],skin);for(const sign of [-1,1]){ell([sign*.031,1.699*h,.09],[.011,.006,.004],0x49382d);ell([sign*.086,1.67*h,.01],[.014,.024,.018],skin);}ell([0,1.635*h,.091],[.022,.004,.005],0x82543f);}
 if(!far){
 ell([0,1.53*h,0],[.051,.067,.050],skin);
 ell([0,1.04*h,0],[.146,.11,.102],pants);
 if(k%3===0){ell([0,1.76*h,.012],[.101,.048,.105],shirt);ell([0,1.74*h,.095],[.098,.013,.062],shirt)}
 if(k%3===1){ell([0,1.47*h,.09],[.105,.055,.045],0x232526);for(const sign of [-1,1])limb([sign*.065,1.45*h,.10],[sign*.085,1.16*h,.12],.038,.037,sign<0?0xf28c30:0x252525)}
 }
 for(const sign of [-1,1]){
 const hip=[sign*.083,1.02*h,0],knee=[sign*.092,.54*h,.025],foot=[sign*.104,.11,.04];
 limb(hip,knee,.074,.057,pants);limb(knee,foot,.057,.04,pants);
 if(!far)ell([sign*.104,.07,.085],[.061,.045,.12],0x313234);
 const raised=cheer||(oneArm&&sign===1),shoulderP=[sign*shoulder,1.43*h,0],elbow=[sign*.20,(raised?1.62:1.18)*h,.07],hand=[sign*.16,(raised?1.96:1.04)*h,.14];
 limb(shoulderP,elbow,.063,.043,shirt);limb(elbow,hand,.039,.027,skin);if(near)ell(hand,[.031,.043,.031],skin);
 }
 const g=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());return groundGeometry(g,true);
 }
 // +Z faces pitch. Legs extend forwards from hips, feet remain on tread.
 ell([0,.66*height,-.025],[shoulder,.235*height,.105],shirt,!far);
 if(!far){ell([0,.83*height,.056],[.068,.030,.028],k%3===0?0x242629:shirt);if(k%3===1)ell([0,.69*height,.079],[.092,.024,.020],0xeee8df);}
 ell([0,.43,-.018],[.155,.11,.12],pants);
 if(!far)ell([0,.86*height,.005],[.056,.075,.055],skin);
 ell([0,.99*height,.015],[.085,.116,.087],skin);
 ell([0,1.035*height,-.005],[.089,.078,.091],hair);
 if(near){ell([0,.982*height,.095],[.024,.034,.022],skin);for(const s of [-1,1]){ell([s*.030,.998*height,.092],[.011,.006,.004],0x4e3830);ell([s*.030,1.014*height,.086],[.014,.003,.005],hair)}ell([0,.945*height,.095],[.024,.004,.005],0x8b5844);for(const s of [-1,1])ell([s*.084,.977*height,.01],[.015,.027,.02],skin);
 if(k%4===0){ell([0,1.07*height,.005],[.096,.048,.095],shirt);ell([0,1.045*height,.085],[.091,.012,.065],shirt)}
 if(k%3===0){ell([0,.80*height,.09],[.09,.055,.023],0x282829)}}
 for(const s of [-1,1]){
 const knee=[s*.105,.31,.245],ankle=[s*.106,.075,.30],hip=[s*.083,.43,.01];
 limb(hip,knee,.073,.063,pants);if(!far){limb(knee,ankle,.059,.045,pants);ell([s*.106,.045,.365],[.064,.043,.105],k%4===1?0xc9c7c0:0x343638);}
 const shoulderP=[s*shoulder,.77*height,-.015],elbow=[s*(shoulder+.025),k%3===1?.79*height:.52,.09],hand=[s*.125,k%3===1?1.02*height:.41,k%3===1?.15:.24];
 limb(shoulderP,elbow,.065,.043,shirt);if(!far)limb(elbow,hand,.038,.027,skin);if(near)ell(hand,[.032,.044,.032],skin);
 }
 const g=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());return groundGeometry(g,false,vip);
 }
 // Shared coarse silhouettes: three poses, individual shirt colors via instanceColor.
 // The nearby models retain all 16 original variants and facial details.
 const distantMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.91});
 distantMaterial.onBeforeCompile=shader=>{
  applyCrowdMovement(shader,crowdTime,crowdMotion);
  shader.vertexShader='attribute float zddShirt;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
   #if defined(USE_COLOR) && defined(USE_INSTANCING_COLOR) && !defined(USE_COLOR_ALPHA)
   float skinVariation=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453);
   vec3 skinTone=mix(color*vec3(.65,.62,.59),min(color*vec3(1.28,1.22,1.17),vec3(1.)),skinVariation);
   vColor=zddShirt<-.5?skinTone:mix(color,color*instanceColor,zddShirt);
   #endif`);
 };distantMaterial.customProgramCacheKey=()=> 'zdd-crowd-distant-r90';
 function silhouette(pose,vip=false){
  const parts=[],standing=pose!==0;
  function part(g,x,y,z,w,h,d,c,shirt=0){
   g.scale(w,h,d);g.translate(x,y,z);const n=g.attributes.position.count;
   const cs=new Float32Array(n*3),mask=new Float32Array(n);color.set(c);
   for(let i=0;i<n;i++){
    const py=g.attributes.position.getY(i),f=shirt>0?.90+.10*Math.max(0,Math.min(1,(py-(standing?.85:.35))/.55)):1;
    cs.set([color.r*f,color.g*f,color.b*f],i*3);mask[i]=shirt;
   }
   g.setAttribute('color',new T.BufferAttribute(cs,3));g.setAttribute('zddShirt',new T.BufferAttribute(mask,1));parts.push(g);
  }
  const box=(x,y,z,w,h,d,c,shirt=0)=>part(new T.BoxGeometry(1,1,1),x,y,z,w,h,d,c,shirt);
  // Low-sided articulated limbs replace vertical rectangular silhouettes.
  function segment(a,b,r1,r2,c,shirt=0){
   const A=v3(a),B=v3(b),d=B.clone().sub(A),m=A.clone().add(B).multiplyScalar(.5);
   const g=new T.CylinderGeometry(r2,r1,d.length(),4,1,shirt!==-1);
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()));
   part(g,m.x,m.y,m.z,1,1,1,c,shirt);
  }
  const skin=0xb68a69,black=0x33383b;
  // Rounded low-poly torso and a hair cap replace the rectangular mannequin chest.
  part(new T.SphereGeometry(1,6,3),0,standing?1.29:.66,0,.185,standing?.28:.23,.112,0xffffff,1);
  part(new T.SphereGeometry(1,5,3),0,standing?1.68:.99,.015,.090,.116,.090,skin,-1);
  part(new T.SphereGeometry(1,5,3),0,standing?1.735:1.045,-.016,.093,.058,.092,0x302822);
  for(const sign of [-1,1]){
   if(standing){
    const raised=pose===2,hip=[sign*.084,1.02,0],foot=[sign*.102,.095,.037],shoulder=[sign*.15,1.43,0],elbow=[sign*.22,raised?1.65:1.20,.07],hand=[sign*.17,raised?1.93:1.02,.13];
    segment(hip,foot,.076,.049,black);box(sign*.103,.038,.09,.122,.075,.17,black);
    segment(shoulder,elbow,.067,.045,0xffffff,1);segment(elbow,hand,.043,.028,skin,-1);
   }else{
    segment([sign*.083,.43,0],[sign*.102,.30,.24],.075,.06,black);
    segment([sign*.102,.30,.24],[sign*.105,.075,.30],.060,.043,black);
    box(sign*.105,.038,.32,.12,.076,.19,black);
    segment([sign*.147,.77,-.015],[sign*.177,.52,.08],.061,.043,0xffffff,1);
    segment([sign*.177,.52,.08],[sign*.126,.42,.23],.038,.028,skin,-1);
   }
  }
  if(!standing)box(0,.43,-.015,.29,.22,.21,black);
  const g=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());return groundGeometry(g,standing,vip);
 }
 const distant=Array.from({length:3},(_,i)=>silhouette(i)),vipDistant=silhouette(0,true);
 const detailGeom=(k,lod,vip=false)=>{const key=k+(vip?16:0);geoms[key]??=[];return geoms[key][lod]??(geoms[key][lod]=model(k,lod,vip));};
 const blocks=new Map(),personBySeat=new Map();let selectedId=null;
 const sampleSeats={};
 for(let i=0;i<fans.length;i++){
  const s=fans[i],standing=isStanding(s,i,rng),k=s.side===-2?southFanVariant(standing,i,rng):standing?seatedVariants+Math.floor(rng(i+500)*(variants-seatedVariants)):Math.floor(rng(i+500)*seatedVariants),key=s.side+':'+Math.floor(s.u/20)+':'+Math.floor(s.v/7)+':'+!!s.vip;
  if(!blocks.has(key))blocks.set(key,{p:new T.Vector3(),count:0,people:Array.from({length:variants},()=>[]),poses:Array.from({length:3},()=>[]),lod:0,meshes:[],far:[],lastDetail:0,vip:!!s.vip});
  const b=blocks.get(key),person={s,i,k,refs:[]};
  if(s.seatId){personBySeat.set(s.seatId,person);const tab=s.seatId.split(':')[0];sampleSeats[tab]??=s.seatId;}
  b.people[k].push(person);b.poses[crowdPose(k)].push(person);b.p.add(v3(world(s.side,s.u,s.y,s.v)));b.count++;
 }
 const dummy=new T.Object3D();
 function register(person,mesh,index,kind){
  if(!person.s.seatId)return;
  const ref={mesh,index,kind,restore:null};person.refs.push(ref);
  if(person.s.seatId===selectedId)ref.restore=suppressInstance(mesh,index,T);
 }
 function setExcludedSeat(id=null){
  if(id===selectedId)return;
  for(const ref of personBySeat.get(selectedId)?.refs||[]){ref.restore?.();ref.restore=null;}
  selectedId=id;
  for(const ref of personBySeat.get(selectedId)?.refs||[])ref.restore=suppressInstance(ref.mesh,ref.index,T);
 }
 function forgetDetail(person){
  person.refs=person.refs.filter(ref=>{if(ref.kind!=='detail')return true;ref.restore?.();return false;});
 }
 // One two-triangle footprint per occupied seat; stays inside the tread.
 const shadeCanvas=document.createElement('canvas');shadeCanvas.width=shadeCanvas.height=64;
 const shadeCtx=shadeCanvas.getContext('2d'),shadeGradient=shadeCtx.createRadialGradient(32,32,2,32,32,32);
 shadeGradient.addColorStop(0,'rgba(27,24,21,.32)');shadeGradient.addColorStop(.45,'rgba(27,24,21,.18)');shadeGradient.addColorStop(1,'rgba(27,24,21,0)');shadeCtx.fillStyle=shadeGradient;shadeCtx.fillRect(0,0,64,64);
 const shadeMap=new T.CanvasTexture(shadeCanvas);shadeMap.colorSpace=T.SRGBColorSpace;
 const shadeMat=new T.MeshBasicMaterial({map:shadeMap,transparent:true,depthWrite:false,alphaTest:.016,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false});
 const shadeGeometry=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),contact=new T.InstancedMesh(shadeGeometry,shadeMat,fans.length);
 let contactIndex=0;const contactPeople=[];
 for(const b of blocks.values())for(const people of b.people)for(const person of people){const {s,k}=person;
  const fp=fanFootprint(s,k>=seatedVariants);dummy.position.set(...world(s.side,fp.u,fp.y,fp.v));dummy.rotation.set(0,Math.abs(s.side)===2?Math.PI/2:0,0);dummy.scale.set(fp.w,1,fp.d);dummy.updateMatrix();contactPeople.push(person);contact.setMatrixAt(contactIndex++,dummy.matrix);
 }
 contact.computeBoundingSphere();contact.renderOrder=1;group.add(contact);
 contactPeople.forEach((person,i)=>register(person,contact,i,'shadow'));
 function meshFor(people,geometry,mat,coarse){
  const mesh=new T.InstancedMesh(geometry,mat,people.length);mesh.receiveShadow=true;mesh.castShadow=false;
  people.forEach(({s,i,k},j)=>{const standing=k>=seatedVariants,anchor=fanPlacement(s,standing,(rng(i+900)-.5)*.035);const p=world(s.side,anchor.u,anchor.y,anchor.v);dummy.position.set(...p);const angle=s.side===1?Math.PI:s.side===-1?0:s.side===2?-Math.PI/2:Math.PI/2;dummy.rotation.set(0,angle+(rng(i+800)-.5)*.18,0);const sz=.85+.21*rng(i+77),build=.85+.27*rng(i+176);dummy.scale.set(sz*build,standing?sz:1,standing?sz*(.94+.12*rng(i+296)):.96);dummy.updateMatrix();mesh.setMatrixAt(j,dummy.matrix);const tint=.84+.22*rng(i+715);mesh.setColorAt(j,coarse?color.set(shirts[k]).multiplyScalar(tint):color.setRGB(tint,tint,tint));});
  mesh.computeBoundingSphere();group.add(mesh);people.forEach((person,i)=>register(person,mesh,i,coarse?'far':'detail'));return mesh;
 }
 let farBatches=0,originalBatches=0;
 for(const b of blocks.values()){
  b.p.divideScalar(b.count);originalBatches+=b.people.filter(p=>p.length).length;
  for(let k=0;k<3;k++)if(b.poses[k].length){b.far.push(meshFor(b.poses[k],b.vip?vipDistant:distant[k],distantMaterial,true));farBatches++;}
 }
 let last=-Infinity,quality='auto',mobile=false,detailedFans=0,visibleBatches=farBatches,releasedBatches=0;
 function releaseBlock(b){if(b.meshes.length)for(const people of b.people)for(const person of people)forgetDetail(person);for(const {mesh} of b.meshes){group.remove(mesh);mesh.dispose();releasedBatches++;}b.meshes=[];b.lod=0;b.far.forEach(m=>m.visible=true);}
 function release(){for(const b of blocks.values())releaseBlock(b);detailedFans=0;visibleBatches=farBatches;last=-Infinity;}
 return {blocks:blocks.size,farBatches,originalBatches,contactCount:contactIndex,sampleSeats,setExcludedSeat,get selection(){const p=personBySeat.get(selectedId);return {id:selectedId,occupied:!!p,suppressed:p?.refs.filter(ref=>!!ref.restore).length||0};},setHour(mode){shadeMat.opacity=mode==='night'?.65:mode==='evening'?.85:1;},get detailedFans(){return detailedFans},get visibleBatches(){return visibleBatches},get cachedBatches(){let n=0;for(const b of blocks.values())n+=b.meshes.length;return n;},get releasedBatches(){return releasedBatches},release,invalidate(){last=-Infinity;},
 setQuality(q,m=false){quality=q;mobile=m;crowdMotion.value=q==='low'?0:1;contact.visible=q!=='low';last=-Infinity},
 update(camera,t){crowdTime.value=t*.001;if(t-last<250)return;last=t;detailedFans=0;visibleBatches=0;
  for(const b of blocks.values()){
   const lod=crowdDetail(quality,camera.position.distanceTo(b.p),b.lod,mobile);
   if(lod!==b.lod){
    if(lod>0&&!b.meshes.length)for(let k=0;k<variants;k++)if(b.people[k].length)b.meshes.push({mesh:meshFor(b.people[k],detailGeom(k,lod,b.vip),material,false),k});
    b.far.forEach(m=>m.visible=lod===0);
    for(const {mesh,k} of b.meshes){mesh.visible=lod>0;if(lod>0){mesh.geometry=detailGeom(k,lod,b.vip);mesh.computeBoundingSphere();}}
    b.lod=lod;
   }
   if(lod>0){b.lastDetail=t;detailedFans+=b.count;visibleBatches+=b.meshes.length;}else{visibleBatches+=b.far.length;if(b.meshes.length&&evictDetail(lod,t-b.lastDetail))releaseBlock(b);}
  }
 }};

 }


