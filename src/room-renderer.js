import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {roomGeometry,roomReferences} from './documented-rooms.js';
import {weatherMaterial} from './weathering.js';
const $=id=>document.getElementById(id);
const color={wall:0xe2e0d9,ceiling:0xe4e3dd,tiles:0xd4d2cb,orangeTile:0xc4723c,grout:0xaaa69e,orange:0xc86531,orangeDark:0xa94c24,gray:0x818783,steel:0xa4a9aa,metal:0x676c6d,recess:0x666862,conduit:0xb1b4ac,wood:0xc6a276,fixture:0xaaa9a0,luminous:0xf5f5ed,carpet:0xc45b2d,skirt:0x78716b,backdrop:0xe5dfd3,black:0x26272a,chair:0xe7e6e0,ceramic:0xeae8df,water:0x899b9e,wallJoint:0xbdb9b0,partition:0xb7b7b3,stallDoor:0x969b97,counter:0xaaa6a0,mirror:0xbac9d0,extinguisher:0xb72d26};
function noiseTexture(kind){
 const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d'),img=ctx.createImageData(128,128);
 for(let i=0;i<128*128;i++){const x=i%128,y=Math.floor(i/128),a=Math.sin(i*17.423+Math.sin(i*3.17)*96),b=Math.sin(x*1.7+y*.13+Math.sin(y*.19)*1.4),n=kind==='wood'?180+24*b+10*a:kind==='carpet'?193+15*a+10*Math.sin(x*2.4+y*2.4):226+11*a;
 img.data[i*4]=img.data[i*4+1]=img.data[i*4+2]=n;img.data[i*4+3]=255;}ctx.putImageData(img,0,0);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(kind==='wood'?2:5,kind==='wood'?1:5);return map;
}
function textTexture(kind){
 const c=document.createElement('canvas');c.width=kind==='transmissionPlaque'?512:kind==='wc'?256:1024;c.height=kind==='pressBackdrop'?360:kind==='transmissionPlaque'?384:kind==='wc'?160:256;const ctx=c.getContext('2d');
 const w=c.width,h=c.height;ctx.textAlign='center';ctx.textBaseline='middle';
 if(kind==='pressTable'){ctx.fillStyle='#bc5a29';ctx.fillRect(0,0,w,h);ctx.fillStyle='#fff9f0';ctx.font='bold 92px Arial';ctx.fillText('SALA DE PRENSA',w/2,h/2);}
 if(kind==='pressPlaque'){ctx.fillStyle='#a17e53';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#725336';ctx.lineWidth=5;ctx.strokeRect(10,10,w-20,h-20);ctx.font='bold 52px Georgia';ctx.fillStyle='#29231c';ctx.fillText('Sala de Prensa',w/2,88);ctx.fillText('Mario Lira Solas',w/2,164);}
 if(kind==='visitorMural'){ctx.fillStyle='#dedad1';ctx.fillRect(0,0,w,h);ctx.fillStyle='#b6592d';ctx.font='bold 42px Arial';ctx.fillText('COBRELOA',w/2,40);ctx.fillStyle='#34302c';ctx.font='bold 31px Arial';ctx.fillText('TRIUNFOS EN LA COPA LIBERTADORES',w/2,99);ctx.font='bold 35px Arial';ctx.fillText('URUGUAY · COLOMBIA · MÉXICO',w/2,147);ctx.fillStyle='#b6592d';ctx.font='bold 46px Arial';ctx.fillText('91 PARTIDOS INVICTOS',w/2,211);}
 if(kind==='transmissionPlaque'){ctx.fillStyle='#a17b50';ctx.fillRect(0,0,w,h);for(let i=0;i<42;i++){ctx.strokeStyle='rgba(83,51,28,.12)';ctx.beginPath();ctx.moveTo(0,i*9+Math.sin(i)*3);ctx.lineTo(w,i*9+Math.cos(i)*4);ctx.stroke();}ctx.strokeStyle='#745233';ctx.lineWidth=7;ctx.strokeRect(12,12,w-24,h-24);ctx.fillStyle='#30251b';ctx.font='bold 29px Georgia';ctx.fillText('Casetas de transmisión',w/2,93);ctx.font='bold 42px Georgia';ctx.fillText('Alfredo Lewellin',w/2,180);ctx.fillText('Bustos',w/2,249);}
 if(kind==='wc'){ctx.fillStyle='#525953';ctx.fillRect(0,0,w,h);ctx.fillStyle='#fff';ctx.font='bold 44px Arial';ctx.fillText('BAÑOS',w/2,h/2);}
 if(kind==='pressBackdrop'){
  // Illustrative backdrop, not a claim about dated sponsor logos.
  const columns=8,rows=5;for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
   ctx.fillStyle=(x+y)%3===0?'#bd5c2d':(x+y)%3===1?'#e4dfd6':'#292d30';ctx.fillRect(x*w/columns+1,y*h/rows+1,w/columns-2,h/rows-2);
   ctx.fillStyle=(x+y)%3===1?'#633621':'#fff5e2';ctx.font='bold 14px Arial';ctx.fillText((x+y)%2?'COBRELOA':'CALAMA',(x+.5)*w/columns,(y+.5)*h/rows);
  }
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}
function sceneFor(id){
 const data=roomGeometry(id),r=data.reference,scene=new T.Scene();scene.background=new T.Color(0x17191a);
 const maps={},materials={};for(const [key,c] of Object.entries(color)){
  const m=new T.MeshStandardMaterial({color:c,roughness:key==='metal'||key==='steel'?.43:key==='tiles'||key==='orangeTile'?.54:.89,metalness:key==='metal'||key==='steel'?.43:0});
  if(['wall','wood','carpet','tiles','orangeTile'].includes(key)){const texture=maps[key]=noiseTexture(key);m.map=texture;m.bumpMap=texture;m.bumpScale=key==='carpet'?.013:key==='wood'?.009:.005;}
  if(key==='mirror'){m.roughness=.18;m.metalness=.35;}if(key==='ceramic'){m.roughness=.35;}
  if(key==='luminous'){m.emissive.set(0xfff1df);m.emissiveIntensity=1.8;}
  if(key==='wall'||key==='tiles'||key==='orangeTile')weatherMaterial(m,'concrete',{value:1});
  materials[key]=m;
 }
 const reflectionAvailable=renderer?.extensions.has('EXT_color_buffer_float')===true;
 const batch=new Map();for(const item of data.boxes){if(item.m==='mirror'&&reflectionAvailable)continue;const k=item.m+'|'+(item.shape||(item.round?'r':'b'));if(!batch.has(k))batch.set(k,[]);batch.get(k).push(item);}
 const dummy=new T.Object3D(),basicBox=new T.BoxGeometry(1,1,1),rounded=new RoundedBoxGeometry(1,1,1,2,.085),cylinder=new T.CylinderGeometry(1,1,1,10),up=new T.Vector3(0,1,0);
 const oval=new T.SphereGeometry(.5,18,12),ring=new T.TorusGeometry(.37,.12,12,24);ring.rotateX(-Math.PI/2);ring.scale(1,1/.24,1);
 for(const [key,items] of batch){
  const [m,type]=key.split('|'),mesh=new T.InstancedMesh(type==='oval'?oval:type==='ring'?ring:type==='r'?rounded:basicBox,materials[m],items.length);
  items.forEach((a,i)=>{dummy.position.set(a.x,a.y,a.z);dummy.scale.set(a.w,a.h,a.d);dummy.rotation.set(0,a.rotation,0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});
  mesh.computeBoundingSphere();mesh.receiveShadow=true;mesh.castShadow=true;scene.add(mesh);
 }
 // One on-demand reflection for the three existing mirror fields, with
 // opaque wall strips and individual metal frames masking their gaps.
 // The independent room viewer only draws when requested, not at 60 fps.
 const mirrors=data.boxes.filter(a=>a.m==='mirror');
 if(mirrors.length&&reflectionAvailable){
  const min=Math.min(...mirrors.map(a=>a.z-a.d/2)),max=Math.max(...mirrors.map(a=>a.z+a.d/2)),a=mirrors[0];
  const mirror=new Reflector(new T.PlaneGeometry(max-min,a.h),{color:0xcacaca,textureWidth:512,textureHeight:256,clipBias:.003,multisample:0});
  mirror.position.set(a.x-.015,a.y,(min+max)/2);mirror.rotation.y=-Math.PI/2;scene.add(mirror);
 }
 const rods=new Map();for(const a of data.rods){if(!rods.has(a.m))rods.set(a.m,[]);rods.get(a.m).push(a);}
 for(const [m,list] of rods){const mesh=new T.InstancedMesh(cylinder,materials[m],list.length);
  list.forEach((a,i)=>{const start=new T.Vector3(...a.a),end=new T.Vector3(...a.b),delta=end.clone().sub(start);dummy.position.copy(start.add(end).multiplyScalar(.5));dummy.scale.set(a.r,delta.length(),a.r);dummy.quaternion.setFromUnitVectors(up,delta.normalize());dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});
  mesh.computeBoundingSphere();scene.add(mesh);
 }
 for(const d of data.labels){const tex=textTexture(d.kind),mesh=new T.Mesh(new T.PlaneGeometry(d.w,d.h),new T.MeshStandardMaterial({map:tex,roughness:.86}));mesh.position.set(d.x,d.y,d.z);mesh.rotation.y=d.rotation;scene.add(mesh);}
 // Baked soft contact shadows support a believable interior without dynamic
 // shadow maps for dozens of chair legs.
 const sm=document.createElement('canvas');sm.width=sm.height=64;const sc=sm.getContext('2d');const g=sc.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(26,22,17,.38)');g.addColorStop(.6,'rgba(26,22,17,.18)');g.addColorStop(1,'rgba(26,22,17,0)');sc.fillStyle=g;sc.fillRect(0,0,64,64);
 const shadowTex=new T.CanvasTexture(sm);const shadow=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),data.shadows.length);
 data.shadows.forEach((a,i)=>{dummy.position.set(a.x,.014,a.z);dummy.rotation.set(-Math.PI/2,0,0);dummy.scale.set(a.w,a.d,1);dummy.updateMatrix();shadow.setMatrixAt(i,dummy.matrix);});shadow.computeBoundingSphere();scene.add(shadow);
 scene.add(new T.HemisphereLight(0xffffff,0xa98e75,1.15));scene.add(new T.AmbientLight(0xffffff,.22));
 for(const lamp of data.boxes.filter(b=>b.m==='luminous')){const light=new T.PointLight(0xfff2e3,19,6,2);light.position.set(lamp.x,lamp.y-.13,lamp.z);scene.add(light);}
 return {scene,data,mirrorCount:mirrors.length&&reflectionAvailable?1:0,mirrorMode:mirrors.length?(reflectionAvailable?'reflection':'matte'):'none'};
}
const canvas=$('room-view'),status=$('room-status'),title=$('room-name'),description=$('room-description'),source=$('room-reference');
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;}
catch(e){status.textContent='No se pudo iniciar WebGL. Consulta las fotografías de referencia.';status.hidden=false;}
const camera=new T.PerspectiveCamera(62,1,.04,30),cache=new Map(),direction=new T.Vector3();
let current='local',scene=null,yaw=0,pitch=0,baseFov=62,zoom=1,frame=0,scheduled=false;
function render(){if(!renderer||!scene||scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;renderer.render(scene,camera);frame++;status.hidden=true;});}
function rotate(){camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);render();}
function resize(){
 if(!renderer)return;const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);camera.aspect=w/h;baseFov=w<h?85:62;camera.fov=T.MathUtils.clamp(baseFov*zoom,35,100);camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.65,devicePixelRatio,Math.sqrt(1550000/(w*h))));renderer.setSize(w,h,false);render();
}
function select(id){
 if(!Object.hasOwn(roomReferences,id))id='local';current=id;const r=roomReferences[id];
 title.textContent=r.name;description.textContent=r.description;source.href=r.source;source.textContent=r.sourceLabel||'Ver fotografía de referencia';$('room-confidence').textContent=r.confidence||'RECONSTRUCCIÓN DE REFERENCIA';$('room-date').textContent=r.date;$('room-select').value=id;
 if(renderer){if(!cache.has(id))cache.set(id,sceneFor(id));scene=cache.get(id).scene;camera.position.set(...r.camera);camera.lookAt(...r.target);camera.getWorldDirection(direction);yaw=Math.atan2(-direction.x,-direction.z);pitch=Math.asin(direction.y);zoom=1;rotate();resize();}
}
function changeZoom(m){zoom=T.MathUtils.clamp(zoom*m,.53,1.26);resize();}
const pointers=new Map();let distance=0;
canvas.addEventListener('pointerdown',e=>{canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);distance=0;});
canvas.addEventListener('pointermove',e=>{const prev=pointers.get(e.pointerId);if(!prev)return;pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(pointers.size===2){const [a,b]=[...pointers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(distance>0)changeZoom(distance/Math.max(d,1));distance=d;}
 else if(pointers.size===1){yaw-=(e.clientX-prev[0])*.005;pitch=T.MathUtils.clamp(pitch-(e.clientY-prev[1])*.005,-1.32,1.32);rotate();}
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{pointers.delete(e.pointerId);distance=0;});
canvas.addEventListener('wheel',e=>{e.preventDefault();changeZoom(e.deltaY>0?1.08:.92);},{passive:false});
canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key))return;e.preventDefault();if(e.key==='+')changeZoom(.9);else if(e.key==='-')changeZoom(1.1);else{if(e.key==='ArrowLeft')yaw+=.09;if(e.key==='ArrowRight')yaw-=.09;if(e.key==='ArrowUp')pitch+=.07;if(e.key==='ArrowDown')pitch-=.07;pitch=T.MathUtils.clamp(pitch,-1.32,1.32);rotate();}});
$('room-select').onchange=e=>{select(e.target.value);history.replaceState(null,'','?sala='+current);};
$('room-reset').onclick=()=>select(current);$('room-plus').onclick=()=>changeZoom(.86);$('room-minus').onclick=()=>changeZoom(1.16);
let observer=new ResizeObserver(resize);observer.observe(canvas);
select(new URLSearchParams(location.search).get('sala')||'local');
window.__zddRooms={get current(){return current},get frame(){return frame},get counts(){return cache.get(current)?.data?.boxes.length||0},get mirrorCount(){return cache.get(current)?.mirrorCount||0},get mirrorMode(){return cache.get(current)?.mirrorMode||'none'},get camera(){return {yaw,pitch,fov:camera.fov}},get ready(){return frame>0}};
