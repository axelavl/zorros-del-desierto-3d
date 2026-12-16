import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import plan from './seat-plan.json';
import { addAtmosphere, surfaceTexture, addLandscape, createSky } from './atmosphere.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const $=id=>document.getElementById(id),canvas=$('view');
const rng=(n)=>{let f=Math.sin(n*127.1+17.13)*43758.5453;return f-Math.floor(f)};
const totals=Object.fromEntries(Object.entries(plan).map(([k,v])=>[k,v.reduce((n,s)=>n+s.rows.flat().length,0)]));
const seatTotal=Object.values(totals).reduce((a,b)=>a+b,0);
function start(){
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
const scene=new T.Scene(),sky=createSky(T);scene.background=sky(false);scene.fog=new T.FogExp2(0xc4d7df,.00145);
const pmrem=new T.PMREMGenerator(renderer);
const room=new RoomEnvironment();const env=pmrem.fromScene(room,.04);scene.environment=env.texture;scene.environmentIntensity=.30;room.dispose();pmrem.dispose();
const camera=new T.PerspectiveCamera(57,1,.12,1100);
const controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.dampingFactor=.12;controls.enablePan=false;controls.minDistance=.35;controls.maxDistance=330;controls.maxPolarAngle=Math.PI*.495;controls.rotateSpeed=.55;
const hemi=new T.HemisphereLight(0xe9f4ff,0xa28a6a,2.0);scene.add(hemi);
const sun=new T.DirectionalLight(0xffedda,3.2);sun.position.set(-72,95,40);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-83,right:83,top:85,bottom:-85,near:1,far:280});sun.shadow.bias=-.00015;sun.shadow.normalBias=.035;scene.add(sun,sun.target);
const mat=(c,r=.8,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function noiseTexture(kind){const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d'),im=ctx.createImageData(256,256);for(let i=0;i<65536;i++){let a=rng(i+9),b=rng(i+30000),k=kind==='grass';let v=k?38*a+15*b:30*a+8*b;let j=i*4;im.data[j]=(k?64:158)+v;im.data[j+1]=(k?99:155)+v;im.data[j+2]=(k?34:148)+v;im.data[j+3]=255}ctx.putImageData(im,0,0);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex}
const concrete=mat(0xbab8b0,.94),cTex=surfaceTexture(T,renderer,'concrete');cTex.repeat.set(6,1);concrete.map=cTex;concrete.bumpMap=cTex;concrete.bumpScale=.028;
const sand=mat(0xc2aa88),track=mat(0x68736c),white=mat(0xf2f3e8),steel=mat(0x9ba6a7,.45,.65),rust=mat(0x895138,.75,.3),roof=mat(0xa16e4f,.83,.25),yellow=mat(0xd5a629,.75),dark=mat(0x323c3d),glass=mat(0x547580,.22,.55);
const roofTex=surfaceTexture(T,renderer,'roof');roofTex.repeat.set(30,8);roof.map=roofTex;roof.bumpMap=roofTex;roof.bumpScale=.035;glass.roughness=.14;glass.envMapIntensity=.85;
const orange=0xe95c19,ivory=0xe4e2db;addLandscape(T,scene);
const unit=new T.BoxGeometry(1,1,1),groups=new Map(),dummy=new T.Object3D(),Y=new T.Vector3(0,1,0);
function put(m,x,y,z,w,h,d,rot=0,shadow=true){let key=m.uuid+':'+shadow;if(!groups.has(key))groups.set(key,{m,shadow,a:[]});groups.get(key).a.push([x,y,z,w,h,d,rot]);}
function finish(){for(const {m,shadow,a} of groups.values()){const mesh=new T.InstancedMesh(unit,m,a.length);a.forEach((v,i)=>{dummy.position.set(v[0],v[1],v[2]);dummy.rotation.set(0,v[6],0);dummy.scale.set(v[3],v[4],v[5]);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)});mesh.castShadow=shadow;mesh.receiveShadow=true;scene.add(mesh)}}
const beamGroups=new Map();
function beam(a,b,r,m=steel){if(!beamGroups.has(m.uuid))beamGroups.set(m.uuid,{m,items:[]});beamGroups.get(m.uuid).items.push({a,b,r})}
function finishBeams(){for(const {m,items} of beamGroups.values()){const mesh=new T.InstancedMesh(unit,m,items.length);items.forEach(({a,b,r},i)=>{const aa=new T.Vector3(...a),bb=new T.Vector3(...b),d=bb.clone().sub(aa);dummy.position.copy(aa.add(bb).multiplyScalar(.5));dummy.quaternion.setFromUnitVectors(Y,d.clone().normalize());dummy.scale.set(r,d.length(),r);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)});mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh)}}
put(sand,0,-.7,0,850,1,850,0,false);put(concrete,0,-.12,0,180,.2,145,0,false);put(track,0,.02,0,120,.12,81,0,false);
const gtex=surfaceTexture(T,renderer,'grass');gtex.repeat.set(7,32);for(let i=0;i<10;i++){const m=mat(i%2?0xe0e8cc:0xbdcfa7,.94);m.map=gtex;m.bumpMap=gtex;m.bumpScale=.009;put(m,-47.25+10.5*i,.11,0,10.5,.10,68,0,false)}
function line(x1,z1,x2,z2,w=.13){const dx=x2-x1,dz=z2-z1;put(white,(x1+x2)/2,.178,(z1+z2)/2,Math.hypot(dx,dz),.012,w,-Math.atan2(dz,dx),false)}
function rect(a,b,c,d){line(a,b,c,b);line(c,b,c,d);line(c,d,a,d);line(a,d,a,b)}
rect(-52.5,-34,52.5,34);line(0,-34,0,34);for(let i=0;i<72;i++){let a=i*Math.PI/36,b=(i+1)*Math.PI/36;line(9.15*Math.cos(a),9.15*Math.sin(a),9.15*Math.cos(b),9.15*Math.sin(b))}
for(const s of [-1,1]){rect(s*36,-20.16,s*52.5,20.16);rect(s*47,-9.16,s*52.5,9.16);put(white,s*41.5,.18,0,.22,.012,.22,0,false);for(let z of [-3.66,3.66]){beam([s*52.5,.17,z],[s*52.5,2.61,z],.11,white);beam([s*52.5,2.61,z],[s*55,2.61,z],.07,white)}beam([s*52.5,2.61,-3.66],[s*52.5,2.61,3.66],.11,white);for(let z=-3.66;z<=3.67;z+=.45)beam([s*55,.17,z],[s*55,2.61,z],.012,white);for(let y=.17;y<2.62;y+=.35)beam([s*55,y,-3.66],[s*55,y,3.66],.012,white)}
// Penalty arcs, corner arcs and flags. Pitch markings lie above the turf.
for(const sign of [-1,1]){for(let i=0;i<24;i++){const a=-.93+i*1.86/24,b=-.93+(i+1)*1.86/24;line(sign*(41.5-9.15*Math.cos(a)),9.15*Math.sin(a),sign*(41.5-9.15*Math.cos(b)),9.15*Math.sin(b))}
for(const zsign of [-1,1]){for(let i=0;i<12;i++){let a=i*Math.PI/24,b=(i+1)*Math.PI/24;line(sign*(52.5-Math.cos(a)),zsign*(34-Math.sin(a)),sign*(52.5-Math.cos(b)),zsign*(34-Math.sin(b)),.10)}beam([sign*52.5,.17,zsign*34],[sign*52.5,1.67,zsign*34],.035,white);put(yellow,sign*52.5-.17,1.49,zsign*34,.34,.28,.018,0,false)}}
put(white,0,.182,0,.20,.015,.20,0,false);
// Goal side and roof netting, fine enough to read as mesh rather than bars.
for(const sign of [-1,1]){for(let z=-3.66;z<=3.67;z+=.27)beam([sign*52.5,2.60,z],[sign*55,2.60,z],.009,white);for(let j=0;j<=9;j++){let x=sign*(52.5+j*2.5/9);beam([x,2.60,-3.66],[x,2.60,3.66],.009,white);for(const z of [-3.66,3.66])beam([x,.18,z],[x,2.60,z],.009,white)}for(let y=.18;y<2.60;y+=.30)for(const z of [-3.66,3.66])beam([sign*52.5,y,z],[sign*55,y,z],.009,white)}
const mapped=[],gallery=[];
function world(side,u,y,v){return Math.abs(side)===2?[Math.sign(side)*v,y,u]:[u,y,Math.sign(side)*v]}
function S(side,u,y,v,w,h,d,m,shadow=true){let p=world(side,u,y,v);put(m,...p,Math.abs(side)===2?d:w,h,Math.abs(side)===2?w:d,0,shadow)}
const letters={C:['01111','11000','10000','10000','10000','11000','01111'],A:['01110','11011','10001','11111','10001','10001','10001'],L:['10000','10000','10000','10000','10000','10000','11111'],M:['10001','11011','11111','10101','10001','10001','10001'],I:['11111','00100','00100','00100','00100','00100','11111'],Z:['11111','00011','00110','01100','11000','10000','11111'],D:['11110','10011','10001','10001','10001','10011','11110'],E:['11111','10000','10000','11110','10000','10000','11111']};
function glyph(word,q,t){if(q<0||q>=1||t<0||t>=1)return false;let x=Math.floor(q*(word.length*6-1)),i=Math.floor(x/6),j=x%6,y=Math.floor(t*7);return j<5&&letters[word[i]]?.[y]?.[j]==='1'}
function color(side,u,r,section){if(r<5)return orange;let n=rng(Math.round(u*9)+r*997+side*1299),word=side===1?'CALAMA':side===2?'IMC':side===-2?'ZDELD':null,half=Math.abs(side)===2?31:38;let q=(u+half)/(2*half);if(side===1||side===-2)q=1-q;let mark=word&&glyph(word,q,(19-r)/14);return mark?orange:n<.18+.22*(1-r/21)?orange:ivory}
const aislesAndes=[17.5,56.5,95.5,134.5,173.5,212.5].map(n=>(n-114.5)*.48),aislesPac=[16.5,56,95,134.5,173.5,212].map(n=>(n-114.5)*.48);
for(const side of [-1,1,-2,2]){
const end=Math.abs(side)===2,len=end?77:112,front=end?58:39,rows=side===-1?22:21,aisles=end?[-.337,-.12,.12,.337].map(x=>x*len):side===1?aislesAndes:aislesPac;
const regular=side===1?plan.andes:plan.pacifico;
for(let r=0;r<rows;r++){let y=1+r*.49,v=front+r*.86;
if(side===-1&&r>=17)continue;
if(side===-1){for(const sign of [-1,1])S(side,sign*(len/4+.65),y/2,v,len/2-1.3,y,.87,concrete);if(r>=13)S(side,0,y-.15,v,1.3,.3,.87,concrete)}else S(side,0,y/2,v,len,y,.87,concrete);
for(const u of aisles){S(side,u,y+.018,v,1.05,.036,.84,yellow,false);S(side,u,y+.25,v+.2,1.02,.49,.4,concrete);S(side,u,y+.51,v+.02,1.04,.025,.07,yellow,false)}
if(end){for(let u=-len/2+.48;u<len/2-.3;u+=.58)if(!aisles.some(a=>Math.abs(a-u)<1.0))gallery.push({side,u,y,v,col:color(side,u,r)});}
else for(const sec of regular){for(const n of sec.rows[r]||[]){let u=(n-114.5)*.48;mapped.push({side,u,y,v,col:color(side,u,r,sec.section)});}}
}
const top=1+rows*.49,back=front+rows*.86;
S(side,0,.6,front-1.25,len,1.2,.25,concrete);
S(side,0,top+.45,back-.25,len,1.2,.22,rust);
for(let u=-len/2;u<=len/2+.1;u+=2.15){S(side,u,1.78,front-1.32,.065,1.2,.065,steel,false);if(u+2.15<=len/2)for(let yy of [1.28,1.65,2.23])S(side,u+1.075,yy,front-1.32,2.15,.035,.035,steel,false)}
for(const u of aisles)for(const delta of [-.65,.65]){beam(world(side,u+delta,1.9,front-.3),world(side,u+delta,top+.7,back-.3),.055);for(let r=0;r<rows-1;r+=4){let y=1+r*.49,v=front+r*.86;beam(world(side,u+delta,y,v),world(side,u+delta,y+1,v),.045)}}
if(!end){let h=top+(side===-1?5:3.1),r0=front+1.5,r1=back+2;S(side,0,h+.27,(r0+r1)/2,len+1,.14,r1-r0,roof);
for(let v=r0;v<=r1;v+=2.3)beam(world(side,-len/2,h-.1,v),world(side,len/2,h-.1,v),.10,rust);
for(let u=-len/2+2;u<len/2-5.1;u+=5.1){beam(world(side,u,h-.28,r0),world(side,u+5.1,h-.28,r0+4),.075,rust);beam(world(side,u+5.1,h-.28,r0+4),world(side,u,h-.28,r0+8),.075,rust);}for(let u=-len/2+2;u<len/2;u+=5.1){let a=world(side,u,h-.25,r0),b=world(side,u,h-.25,r1);beam(a,b,.13,rust);beam(world(side,u,h-1.4,r1),a,.09,rust);beam(world(side,u,top+.4,r1),world(side,u,h+.25,r1),.16,rust)}for(let u=-42;u<=42;u+=28){beam(world(side,u,h+.3,r1),world(side,u,h+4.2,r1),.25,steel);S(side,u,h+4.2,r1,4.4,1.2,.5,dark);for(let j=0;j<5;j++)S(side,u-1.7+j*.85,h+4.2,r1-.34,.68,.76,.12,white,false)}}
}
for(const sec of plan.vip)sec.rows.forEach((nums,r)=>nums.forEach(n=>{const rr=20-r;mapped.push({side:-1,u:(n-29)*.49,y:1+rr*.49,v:39+rr*.86,col:0xc4b59b,vip:true})}));
for(let r=17;r<=20;r++){const y=1+r*.49,v=39+r*.86;S(-1,0,y/2,v,30,y,.87,concrete)}
for(let i=0;i<20;i++){const u=-49+i*5.15;S(-1,u,13.1,58,4.95,1.95,.15,glass);S(-1,u,12.0,58,5.05,.27,.3,concrete);S(-1,u-2.5,13.1,57.9,.11,2.05,.24,steel);S(-1,u,14.25,58,5.15,.25,3.5,concrete)}
S(-1,0,11.8,58.5,112,3.3,.8,concrete);
for(const side of [-1,1,-2,2]){
const len=Math.abs(side)===2?77:112,front=Math.abs(side)===2?58:39;
for(let u=-len/2;u<=len/2;u+=.32)S(side,u,1.69,front-1.30,.018,.94,.018,steel,false);
for(let h=1.25;h<2.14;h+=.18)S(side,0,h,front-1.30,len,.015,.015,steel,false);
}
for(const u of [-12,12]){S(-1,u,.68,35.9,12,1.22,1.8,glass);S(-1,u,2.05,35.9,12.3,.12,2.05,rust);for(let x=u-5.4;x<u+6;x+=.8)S(-1,x,.65,36.4,.55,.55,.42,dark);}
S(-1,0,1.42,40.2,2.8,2.8,2.5,dark);
const portalMat=mat(0xe87529,.72,.08);
for(const x of [-1.65,1.65]){beam([x,.17,-38.2],[x,2.4,-38.2],.22,portalMat);beam([x,.17,-40.4],[x,2.4,-40.4],.22,portalMat)}
for(let j=0;j<20;j++){const a=j*Math.PI/20,b=(j+1)*Math.PI/20;for(const z of [-38.2,-40.4])beam([1.65*Math.cos(a),2.4+.8*Math.sin(a),z],[1.65*Math.cos(b),2.4+.8*Math.sin(b),z],.22,portalMat)}
for(let j=0;j<=20;j++){const a=j*Math.PI/20;beam([1.65*Math.cos(a),2.4+.8*Math.sin(a),-38.2],[1.65*Math.cos(a),2.4+.8*Math.sin(a),-40.4],.13,portalMat)}
S(-2,0,13.8,77,9.8,5.7,.7,dark);
function labelTexture(){const c=document.createElement('canvas');c.width=1024;c.height=512;let x=c.getContext('2d');x.fillStyle='#192024';x.fillRect(0,0,1024,512);x.fillStyle='#ed792d';x.font='bold 78px Arial';x.textAlign='center';x.fillText('ZORROS DEL DESIERTO',512,120);x.fillStyle='#eee';x.font='bold 110px Arial';x.fillText('COBRELOA',512,300);x.font='40px Arial';x.fillText('CALAMA',512,400);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex}
const screen=new T.Mesh(new T.PlaneGeometry(9.3,5.1),new T.MeshBasicMaterial({map:labelTexture()}));screen.position.set(-76.61,13.8,0);screen.rotation.y=Math.PI/2;scene.add(screen);
finish();finishBeams();
// Instanced shells share geometry and one material; every numbered seat retains its own coordinates.
// Distance-dependent seat meshes. Keep exact seat positions and colors; only geometry changes.
function seats(list){
 const material=mat(0xffffff,.55,.035),blocks=new Map();
 const near=[new RoundedBoxGeometry(.415,.105,.40,1,.045),new RoundedBoxGeometry(.415,.38,.09,1,.04)];
 const far=[new T.BoxGeometry(.415,.105,.40),new T.BoxGeometry(.415,.38,.09)];
 const vipNear=[new RoundedBoxGeometry(.45,.145,.43,2,.06),new RoundedBoxGeometry(.45,.43,.14,2,.055)];
 const vipFar=[new T.BoxGeometry(.45,.145,.43),new T.BoxGeometry(.45,.43,.14)];
 for(const [i,seat] of list.entries()){const key=seat.side+':'+Math.floor(seat.u/15)+':'+Math.floor(seat.v/7)+':'+!!seat.vip;if(!blocks.has(key))blocks.set(key,{items:[],vip:!!seat.vip,center:new T.Vector3(),near:false});const b=blocks.get(key);b.items.push({s:seat,i});b.center.add(new T.Vector3(...world(seat.side,seat.u,seat.y,seat.v)))}
 for(const b of blocks.values()){
 b.center.divideScalar(b.items.length);const shapes=b.vip?vipFar:far;
 b.meshes=shapes.map(g=>{const m=new T.InstancedMesh(g,material,b.items.length);m.receiveShadow=true;m.castShadow=false;return m});
 b.items.forEach(({s,i},j)=>{const rot=s.side===1?0:s.side===-1?Math.PI:s.side===2?Math.PI/2:-Math.PI/2;
 dummy.scale.set(1,1,1);dummy.rotation.set(0,rot,0);dummy.position.set(...world(s.side,s.u,s.y+(s.vip?.18:.16),s.v-.055));dummy.updateMatrix();b.meshes[0].setMatrixAt(j,dummy.matrix);
 dummy.position.set(...world(s.side,s.u,s.y+(s.vip?.405:.36),s.v+.17));dummy.rotation.set(.10,rot,0);dummy.updateMatrix();b.meshes[1].setMatrixAt(j,dummy.matrix);
 const c=new T.Color(s.col).multiplyScalar(.91+.12*rng(i+9));b.meshes[0].setColorAt(j,c);b.meshes[1].setColorAt(j,c)});
 b.meshes.forEach(m=>{m.computeBoundingSphere();scene.add(m)});
 }
 let last=-Infinity,quality='auto',nearSeats=0;
 return {blocks:blocks.size,get nearSeats(){return nearSeats},setQuality(q){quality=q;last=-Infinity},update(camera,t){if(t-last<300)return;last=t;const threshold=quality==='low'?0:quality==='high'?36:23;nearSeats=0;
 for(const b of blocks.values()){const dist=camera.position.distanceTo(b.center);const close=threshold>0&&dist<(b.near?threshold+4:threshold);if(close)nearSeats+=b.items.length;if(close===b.near)continue;b.near=close;const shapes=b.vip?(close?vipNear:vipFar):(close?near:far);b.meshes.forEach((m,i)=>{m.geometry=shapes[i];m.computeBoundingSphere()})}
 }};
}
const seatLOD=seats(mapped.concat(gallery));
const match=addAtmosphere({T,scene,renderer,mapped,gallery,world,rng,screen});
$('match').onclick=()=>{match.setActive(!match.active);$('match').textContent=match.active?'Partido':'Estadio vacío';$('match').setAttribute('aria-pressed',String(match.active));renderer.shadowMap.needsUpdate=true};
$('match').setAttribute('aria-pressed','true');
const views={general:{name:'Vista general',p:[150,115,145],t:[0,3,0]},cancha:{name:'Cancha',p:[-21,1.9,32],t:[12,2,-22]},andes:{name:'Tribuna Andes',p:[0,8.2,50],t:[0,3,-32]},pacifico:{name:'Tribuna Pacífico',p:[8,8.2,-50],t:[0,3,32]},norte:{name:'Galería Norte',p:[68,8.2,0],t:[-30,3,0]},sur:{name:'Galería Sur',p:[-68,8.2,0],t:[30,3,0]}};
function choose(v){camera.position.set(...v.p);controls.target.set(...v.t);controls.update();$('location').textContent=v.name}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-view]').forEach(n=>n.classList.toggle('active',n===b));choose(views[b.dataset.view])});
choose(views.andes);
let inside=false;let yaw=0,pitch=0,pointer=null;const dir=new T.Vector3();
function look(){camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0)}
function enter(v,orbit=false){inside=!orbit;controls.enabled=orbit;camera.fov=57;camera.updateProjectionMatrix();choose(v);if(inside){camera.getWorldDirection(dir);yaw=Math.atan2(-dir.x,-dir.z);pitch=Math.asin(dir.y);look()}}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-view]').forEach(n=>n.classList.toggle('active',n===b));enter(views[b.dataset.view],b.dataset.view==='general')});enter(views.andes);
const touches=new Map();let lastPinch=0;canvas.addEventListener('pointerdown',e=>{if(!inside)return;canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY]);pointer=e.pointerId;lastPinch=0});
function zoom(f){camera.fov=T.MathUtils.clamp(camera.fov*f,28,85);camera.updateProjectionMatrix()}
canvas.addEventListener('pointermove',e=>{if(!inside||!touches.has(e.pointerId))return;let a=touches.get(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY]);if(touches.size===2){let [p,q]=touches.values(),d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(lastPinch>0)zoom(lastPinch/Math.max(d,1));lastPinch=d;return}if(touches.size===1){yaw-=(e.clientX-a[0])*.004;pitch=T.MathUtils.clamp(pitch-(e.clientY-a[1])*.004,-1.35,1.35);look()}});
for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,e=>{touches.delete(e.pointerId);lastPinch=0});canvas.addEventListener('wheel',e=>{if(inside){e.preventDefault();zoom(e.deltaY>0?1.08:.92)}},{passive:false});
$('plus').onclick=()=>zoom(.86);$('minus').onclick=()=>zoom(1.16);
$('hour').onchange=()=>{const dusk=$('hour').value==='evening';sun.position.set(dusk?-95:-72,dusk?28:95,40);sun.color.set(dusk?0xffc181:0xffedda);scene.background=sky(dusk);scene.fog.color.set(dusk?0xd4b39b:0xc4d7df);hemi.color.set(dusk?0xd6e4f6:0xe9f4ff);hemi.intensity=dusk?1.45:2;sun.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true};
let adaptiveRatio=Math.min(devicePixelRatio,1.65),slowWindows=0,fastWindows=0;
function resize(){const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
$('quality').onchange=()=>{const q=$('quality').value;adaptiveRatio=Math.min(devicePixelRatio,q==='high'?2:q==='low'?1:1.65);renderer.setPixelRatio(adaptiveRatio);match.crowd.setQuality(q);seatLOD.setQuality(q);slowWindows=fastWindows=0;renderer.shadowMap.enabled=q!=='low';renderer.shadowMap.needsUpdate=true;resize()};
new ResizeObserver(resize).observe(canvas);resize();
function fill(el,items){el.replaceChildren(...items.map(([value,label])=>{let o=document.createElement('option');o.value=value;o.textContent=label;return o}))}
function sectors(){fill($('sector'),plan[$('tribune').value].map(s=>[s.section,'Sector '+s.section]));rows()}
function rows(){let s=plan[$('tribune').value][+$('sector').value-1];fill($('row'),s.rows.flatMap((r,i)=>r.length?[[i,'Fila '+String.fromCharCode(65+i+s.first)]]:[]));nums()}
function nums(){let s=plan[$('tribune').value][+$('sector').value-1];fill($('seat'),s.rows[+$('row').value].map(n=>[n,n]))}
$('tribune').onchange=sectors;$('sector').onchange=rows;$('row').onchange=nums;sectors();
$('go').onclick=()=>{let tab=$('tribune').value,r=+$('row').value,n=+$('seat').value,side=tab==='andes'?1:-1,rr=tab==='vip'?20-r:r,u=tab==='vip'?(n-29)*.49:(n-114.5)*.48;enter({name:tab.toUpperCase()+' · sector '+$('sector').value+' · '+$('row').selectedOptions[0].text+' · '+n,p:world(side,u,1+rr*.49+1.45,39+rr*.86),t:[0,1,0]});document.querySelectorAll('[data-view]').forEach(b=>b.classList.remove('active'));canvas.scrollIntoView({block:'nearest'})};
let frames=0,t0=performance.now();document.addEventListener('visibilitychange',()=>{frames=0;t0=performance.now();slowWindows=fastWindows=0});renderer.setAnimationLoop(t=>{if(document.hidden)return;if(controls.enabled)controls.update();seatLOD.update(camera,t);match.update(t,camera);renderer.render(scene,camera);frames++;if(t-t0>1800){const fps=Math.round(frames*1000/(t-t0));$('status').textContent='Beta 3.5.0 · '+fps+' FPS · '+adaptiveRatio.toFixed(2)+'×';$('perf').textContent='Three.js r'+T.REVISION+' · '+renderer.info.render.calls+' llamadas · '+renderer.info.render.triangles.toLocaleString('es-CL')+' triángulos · '+seatLOD.nearSeats.toLocaleString('es-CL')+' asientos de alta definición · '+canvas.width+' × '+canvas.height+' px';if($('quality').value==='auto'){slowWindows=fps<29?slowWindows+1:0;fastWindows=fps>53?fastWindows+1:0;let next=adaptiveRatio;if(slowWindows>=2)next=Math.max(Math.min(devicePixelRatio,1),adaptiveRatio-.15);else if(fastWindows>=4)next=Math.min(devicePixelRatio,1.65,adaptiveRatio+.10);if(Math.abs(next-adaptiveRatio)>.001){adaptiveRatio=next;renderer.setPixelRatio(next);resize();slowWindows=fastWindows=0}}frames=0;t0=t}});
window.__zdd={version:'3.5.0-beta',seatBlocks:seatLOD.blocks,crowdBlocks:match.crowd.blocks,seatTotal,totals,gallerySeats:gallery.length,matchFans:match.count,matchPlayers:match.players,renderer:'Three.js r'+T.REVISION};
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('status').textContent='Contexto gráfico perdido · recarga la página';renderer.setAnimationLoop(null)});
}
try{start()}catch(e){$('status').textContent='Error al iniciar: '+e.message;console.error(e)}
