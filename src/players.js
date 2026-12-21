import {footballBoot,relaxedHand} from './athlete-gear.js';
import {portrait} from './portrait.js';
import {playerDetail} from './player-lod.js';
import {makeClubKitTexture,kitModes,normalizeKit} from './club-branding.js';
import {athleteMotion,ballMotion,stepPose} from './match-motion.js';
import {createAthleteShadows} from './athlete-shadows.js';
// Original procedural athletes, not scanned or licensed player likenesses.
// One instanced draw per shared body primitive, rather than one draw per limb.
export function createPlayers(T,group,rng){
 const athletes=[],dummy=new T.Object3D(),up=new T.Vector3(0,1,0),axis=new T.Vector3(),mid=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),col=new T.Color();
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.86});
 const ellipse=new T.SphereGeometry(1,12,8),cyl=new T.CylinderGeometry(.77,1,1,10),farEllipse=new T.SphereGeometry(1,8,5),farCyl=new T.CylinderGeometry(.78,1,1,6);
 const torsoProfile=[[0,-.5],[.88,-.5],[.93,-.45],[.89,-.37],[.92,-.31],[.86,-.18],[.91,.055],[1,.28],[.98,.37],[.85,.435],[.36,.5],[0,.5]].map(([x,y])=>new T.Vector2(x,y));
 const torso=new T.LatheGeometry(torsoProfile,14),clubTorso=new T.LatheGeometry(torsoProfile,24,-Math.PI/2,Math.PI*2);
 // Reparameterize the artwork by actual garment height. Lathe's default
 // UVs give each tiny hem fold as much space as the full chest.
 for(const g of [torso,clubTorso]){
  const {position,uv}=g.attributes;
  for(let i=0;i<position.count;i++){
   const y=position.getY(i),phi=uv.getX(i)*2*Math.PI;
   const fold=1+(.013*Math.sin(7*phi+5*y)+.014*Math.sin(11*phi-9*y))*(.5-y);
   position.setXYZ(i,position.getX(i)*fold,y,position.getZ(i)*fold);
   uv.setY(i,y+.5);
  }
  g.computeVertexNormals();
 }
 const kitTextures={home:makeClubKitTexture(T,'home'),away:makeClubKitTexture(T,'away')};
 const clubMaterial=new T.MeshStandardMaterial({color:0xffffff,roughness:.86,map:kitTextures.home});let kit='home';
 const faceMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.84});
 const defs={hand:{g:relaxedHand(T),n:2},boot:{g:footballBoot(T),n:2},face:{g:portrait(T,2),n:1},ell:{g:ellipse,n:25},tube:{g:cyl,n:14},farEll:{g:farEllipse,n:8},farTube:{g:farCyl,n:14},shirt:{g:torso,n:1},clubShirt:{g:clubTorso,n:1}};
 const palette=[0xc18d68,0x8d6046,0xd7ad8b,0xaa7555,0xe0bc9b,0x76513b];
 function add(team,i,x,z,keeper=false){athletes.push({team,i,x,z,keeper,phase:rng(i+50)*6.283,skin:palette[i%palette.length],height:.94+.12*rng(i+70),shirt:keeper?(team===0?0x407ac3:0x9fae35):[0xe9651c,0x17655a,0x263137][team],short:keeper?0x30353b:[0xe9651c,0x1e534b,0x22272b][team],hair:[0x2a231e,0x3a2b23,0x181719,0x65472d][i%4]})}
 for(let team=0;team<2;team++){const sign=team===0?-1:1;add(team,team*11,sign*49,0,true);for(let i=1;i<=10;i++)add(team,team*11+i,sign*(5+Math.floor((i-1)/4)*13)+(rng(i+team*100)-.5)*7,((i-1)%4-1.5)*14+(rng(i+75)-.5)*4)}
 for(let i=0;i<3;i++)add(2,22+i,i===0?0:i===1?-18:18,i===0?5:i===1?-35:35);
 for(const [k,v] of Object.entries(defs)){v.mesh=new T.InstancedMesh(v.g,['hand','boot','face'].includes(k)?faceMat:k==='clubShirt'?clubMaterial:mat,v.n*athletes.length);v.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);v.mesh.frustumCulled=false;v.mesh.receiveShadow=true;group.add(v.mesh)}
 // Shirt numbers on one dynamic mesh, with a shared original decal atlas.
 const decals=makeNumbers(T,group,athletes),shadows=createAthleteShadows(T,group,athletes.length);
 const indices={};let px=0,pz=0,ground=.16,heading=0,H=1,near=true,quality='auto',mobile=false,nearCount=0;
 function transform(x,y,z,out){const co=Math.cos(heading),si=Math.sin(heading);return out.set(px+x*co+z*si,ground+y*H,pz-x*si+z*co)}
 function write(key,p,q,s,c){const v=defs[key],i=indices[key]++;dummy.position.copy(p);dummy.quaternion.copy(q);dummy.scale.set(...s);dummy.updateMatrix();v.mesh.setMatrixAt(i,dummy.matrix);if(c!==undefined){col.set(c);v.mesh.setColorAt(i,col)}}
 const q=new T.Quaternion(),wrist=new T.Euler();
 function oval(x,y,z,s,c){transform(x,y,z,a);q.setFromAxisAngle(up,heading);write(near?'ell':'farEll',a,q,[s[0],s[1]*H,s[2]],c)}
 function limb(A,B,r,c){transform(...A,a);transform(...B,b);axis.copy(b).sub(a);mid.copy(a).add(b).multiplyScalar(.5);const len=axis.length();q.setFromUnitVectors(up,axis.normalize());write(near?'tube':'farTube',mid,q,[r,len+.012,r],c)}
 const between=(A,B,t)=>[A[0]+t*(B[0]-A[0]),A[1]+t*(B[1]-A[1]),A[2]+t*(B[2]-A[2])];
 // All body parts use one local pose, including the number and the soles.
 function pose(p,t,camera){H=p.height;const local=p.team===0&&!p.keeper,shirt=local?kitModes[kit].shirt:p.shirt,short=local?kitModes[kit].short:p.short;const motion=athleteMotion(p,t);
 px=motion.x;pz=motion.z;heading=motion.heading;
 const pos=camera?.position;near=playerDetail(pos?Math.hypot(px-pos.x,pz-pos.z,1.2-pos.y):Infinity,quality,mobile,p.near);p.near=near;if(near)nearCount++;
 ground=Math.abs(pz)>34?.14:.16;
 const left=stepPose(motion,-1,p.keeper),right=stepPose(motion,1,p.keeper),bob=left.bob;
 shadows.add(px,pz,1.78*H);
 transform(0,1.29+bob,0,a);q.setFromAxisAngle(up,heading);write(local?'clubShirt':'shirt',a,q,[.185,.49*H,.112],local?0xffffff:shirt);
 if(p.team<2)decals.place(p.i,1.29+bob,transform,heading);
 oval(0,1.01+bob,-.005,[.161,.102,.108],short);
 oval(0,1.54+bob,0,[.055,.066,.054],p.skin);
 if(near){
  transform(0,1.665+bob,.012,a);
  q.setFromAxisAngle(up,heading+.17*Math.sin(t*.0017+p.phase));
  write('face',a,q,[1+.045*Math.sin(p.i),H,1],p.skin);
  oval(0,1.521+bob,.052,[.064,.012,.028],local?(kit==='home'?0xec6318:0xe6e7df):0x34383a);
 }else{
  oval(0,1.665+bob,.008,[.084,.115,.083],p.skin);
  oval(0,1.724+bob,-.012,[.093,p.i%4===1?.083:.067,.09],p.hair);
 }
 for(const sign of [-1,1]){
  const {hip,knee,ankle,lift,arm}=sign<0?left:right;
  const shortsEnd=between(hip,knee,.54),sock=between(knee,ankle,.20);
  limb(hip,shortsEnd,.094,short);limb(shortsEnd,knee,.070,p.skin);
  limb(knee,sock,.049,p.skin);limb(sock,ankle,.054,shirt);
  const boot=p.i%5===0?0xe5e0d1:p.i%4===0?0xb5b942:0x25272b;
  const [fx,,fz]=ankle;
  if(!near)oval(fx,.052+lift,fz+.055,[.056,.052,.134],boot);
  if(near){
   oval(...sock,[.055,.014,.055],local?(kit==='home'?0xf8b573:0xd9dbdb):shirt);
   oval(...between(sock,ankle,.27),[.054,.098,.054],shirt);
   transform(fx,lift,fz,a);q.setFromAxisAngle(up,heading+sign*.09);
   write('boot',a,q,[1,H,1],boot);
  }
  const shoulder=[sign*.162,1.44+bob,0],elbow=[sign*(p.keeper?.29:.228),1.178+bob+.031*arm*arm,-.035-arm*.135];
  const bend=.48-.47*arm+.12*Math.sin(p.phase+sign*motion.gait*.45);
  const hand=[sign*(p.keeper?.324:.227),elbow[1]-.25*Math.cos(bend),elbow[2]+.25*Math.sin(bend)];
  const sleeve=between(shoulder,elbow,.64);
  limb(shoulder,sleeve,.065,shirt);limb(sleeve,elbow,.045,p.skin);limb(elbow,hand,.039,p.skin);
  if(near){
   transform(...hand,a);
   q.setFromEuler(wrist.set(-bend*.64,heading-.33*sign,sign*.09,'YXZ'));
   write('hand',a,q,p.keeper?[1.56,1.25*H,1.38]:[1,H,1],p.keeper?0xe0e2d9:p.skin);
   oval(...shoulder,[.067,.061,.064],shirt);oval(...knee,[.051,.054,.051],p.skin);
   oval(...elbow,[.038,.041,.039],p.skin);
  }
 }
 }
 function update(t,camera){nearCount=0;for(const key in defs)indices[key]=0;shadows.begin();for(const p of athletes)pose(p,t,camera);shadows.finish();decals.update();for(const [key,v] of Object.entries(defs)){v.mesh.count=indices[key];v.mesh.visible=v.mesh.count>0;v.mesh.instanceMatrix.needsUpdate=true;if(v.mesh.instanceColor)v.mesh.instanceColor.needsUpdate=true}}
 update(0);
 return {count:athletes.length,shadows,get detailStats(){return {near:nearCount,far:athletes.length-nearCount,triangles:Object.values(defs).reduce((n,v)=>n+v.mesh.count*v.g.index.count/3,0)}},setQuality(q,m=false){quality=q;mobile=m;},setHour(mode,sun,banks){shadows.setHour(mode,sun,banks);},get kit(){return kit},setKit(mode){kit=normalizeKit(mode);clubMaterial.map=kitTextures[kit];clubMaterial.needsUpdate=true;decals.setKit(kit);},update,ballAt(t){const b=ballMotion(athletes,t);shadows.ball(b);return b;}};
}

function makeNumbers(T,group,athletes){
 const players=athletes.filter(p=>p.team<2),c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');
 // Wrap the digits around the upper back and follow the jersey taper.
 // The same atlas and draw call handle both squads.
 const strip=[],segments=6;
 for(const [dy,radius] of [[-.079,.882],[.027,.928],[.105,.988]]){
  for(let j=0;j<=segments;j++){
   const u=j/segments,x=.094*(1-2*u),sin=x/(.185*radius),cos=Math.sqrt(1-sin*sin);
   strip.push({x,dy,z:-.112*radius*cos-.004,u,v:(dy+.079)/.184,sin,cos});
  }
 }
 const cols=8,cell=128,total=players.length*strip.length*3;
 const positions=new Float32Array(total),normals=new Float32Array(total),uv=[],indices=[],slot=new Map(),v=new T.Vector3();
 players.forEach((p,i)=>{const xx=i%cols*cell,yy=Math.floor(i/cols)*cell;slot.set(p.i,i);
 const l=(xx+2)/1024,r=(xx+126)/1024,b=1-(yy+126)/512,t=1-(yy+2)/512;
 strip.forEach(({u,v},j)=>{
  uv.push(l+(r-l)*u,b+(t-b)*v);
  if(j%(segments+1)===segments||j>=2*(segments+1))return;
  const k=i*strip.length+j,n=k+segments+1;indices.push(k,k+1,n+1,k,n+1,n);
 });
 });
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
 function setKit(mode){x.clearRect(0,0,c.width,c.height);players.forEach((p,i)=>{const xx=i%cols*cell,yy=Math.floor(i/cols)*cell;x.fillStyle=p.team===0&&!p.keeper&&mode==='away'?'#f36a16':'#f7f3e9';x.font='bold 88px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(String(p.i%11+1),xx+64,yy+64,116);});texture.needsUpdate=true;}setKit('home');
 const geometry=new T.BufferGeometry(),pa=new T.BufferAttribute(positions,3),na=new T.BufferAttribute(normals,3);pa.setUsage(T.DynamicDrawUsage);na.setUsage(T.DynamicDrawUsage);
 geometry.setAttribute('position',pa);geometry.setAttribute('normal',na);geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);
 const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({map:texture,transparent:false,alphaTest:.35,roughness:.88,polygonOffset:true,polygonOffsetFactor:-1}));mesh.frustumCulled=false;mesh.receiveShadow=true;group.add(mesh);
 return {setKit,place(id,y,transform,heading){const i=slot.get(id);if(i===undefined)return;
 const c=Math.cos(heading),s=Math.sin(heading);
 for(let j=0;j<strip.length;j++){
  const {x,dy,z,sin,cos}=strip[j],k=i*strip.length+j;
  transform(x,y+dy,z,v);
  pa.setXYZ(k,v.x,v.y,v.z);
  na.setXYZ(k,c*sin-s*cos,0,-s*sin-c*cos);
 }
 },update(){pa.needsUpdate=true;na.needsUpdate=true}};
}


