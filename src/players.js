import {portrait} from './portrait.js';
import {playerDetail} from './player-lod.js';
import {makeClubKitTexture,kitModes,normalizeKit} from './club-branding.js';
import {athleteMotion,ballMotion} from './match-motion.js';
import {createAthleteShadows} from './athlete-shadows.js';
// Original procedural athletes, not scanned or licensed player likenesses.
// One instanced draw per shared body primitive, rather than one draw per limb.
export function createPlayers(T,group,rng){
 const athletes=[],dummy=new T.Object3D(),up=new T.Vector3(0,1,0),axis=new T.Vector3(),mid=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),col=new T.Color();
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.86});
 const ellipse=new T.SphereGeometry(1,18,12),cyl=new T.CylinderGeometry(.78,1,1,12),farEllipse=new T.SphereGeometry(1,8,5),farCyl=new T.CylinderGeometry(.78,1,1,6);
 const torsoProfile=[[0,-.5],[.76,-.5],[.90,-.38],[.86,-.15],[1,.25],[.94,.38],[.62,.49],[0,.5]].map(([x,y])=>new T.Vector2(x,y));
 const torso=new T.LatheGeometry(torsoProfile,14),clubTorso=new T.LatheGeometry(torsoProfile,24,-Math.PI/2,Math.PI*2);
 const kitTextures={home:makeClubKitTexture(T,'home'),away:makeClubKitTexture(T,'away')};
 const clubMaterial=new T.MeshStandardMaterial({color:0xffffff,roughness:.86,map:kitTextures.home});let kit='home';
 const faceMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.84});
 const defs={face:{g:portrait(T,2),n:1},ell:{g:ellipse,n:25},tube:{g:cyl,n:12},farEll:{g:farEllipse,n:8},farTube:{g:farCyl,n:12},shirt:{g:torso,n:1},clubShirt:{g:clubTorso,n:1}};
 const palette=[0xc18d68,0x8d6046,0xd7ad8b,0xaa7555,0xe0bc9b,0x76513b];
 function add(team,i,x,z,keeper=false){athletes.push({team,i,x,z,keeper,phase:rng(i+50)*6.283,skin:palette[i%palette.length],height:.94+.12*rng(i+70),shirt:keeper?(team===0?0x407ac3:0x9fae35):[0xe9651c,0x17655a,0x263137][team],short:keeper?0x30353b:[0xe9651c,0x1e534b,0x22272b][team],hair:[0x2a231e,0x3a2b23,0x181719,0x65472d][i%4]})}
 for(let team=0;team<2;team++){const sign=team===0?-1:1;add(team,team*11,sign*49,0,true);for(let i=1;i<=10;i++)add(team,team*11+i,sign*(5+Math.floor((i-1)/4)*13)+(rng(i+team*100)-.5)*7,((i-1)%4-1.5)*14+(rng(i+75)-.5)*4)}
 for(let i=0;i<3;i++)add(2,22+i,i===0?0:i===1?-18:18,i===0?5:i===1?-35:35);
 for(const [k,v] of Object.entries(defs)){v.mesh=new T.InstancedMesh(v.g,k==='face'?faceMat:k==='clubShirt'?clubMaterial:mat,v.n*athletes.length);v.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);v.mesh.frustumCulled=false;v.mesh.receiveShadow=true;group.add(v.mesh)}
 // Shirt numbers on one dynamic mesh, with a shared original decal atlas.
 const decals=makeNumbers(T,group,athletes),shadows=createAthleteShadows(T,group,athletes.length);
 const indices={};let px=0,pz=0,heading=0,H=1,near=true,quality='auto',mobile=false,nearCount=0;
 function transform(x,y,z,out){const co=Math.cos(heading),si=Math.sin(heading);return out.set(px+x*co+z*si,.17+y*H,pz-x*si+z*co)}
 function write(key,p,q,s,c){const v=defs[key],i=indices[key]++;dummy.position.copy(p);dummy.quaternion.copy(q);dummy.scale.set(...s);dummy.updateMatrix();v.mesh.setMatrixAt(i,dummy.matrix);if(c!==undefined){col.set(c);v.mesh.setColorAt(i,col)}}
 const q=new T.Quaternion();
 function oval(x,y,z,s,c){transform(x,y,z,a);q.setFromAxisAngle(up,heading);write(near?'ell':'farEll',a,q,[s[0],s[1]*H,s[2]],c)}
 function limb(A,B,r,c){transform(...A,a);transform(...B,b);axis.copy(b).sub(a);mid.copy(a).add(b).multiplyScalar(.5);const len=axis.length();q.setFromUnitVectors(up,axis.normalize());write(near?'tube':'farTube',mid,q,[r,len,r],c)}
 // Subtle contact shadow, separated from geometry so shadow maps can stay cached.
 function pose(p,t,camera){H=p.height;const local=p.team===0&&!p.keeper,shirt=local?kitModes[kit].shirt:p.shirt,short=local?kitModes[kit].short:p.short;const motion=athleteMotion(p,t);
 px=motion.x;pz=motion.z;heading=motion.heading;
 const pos=camera?.position;near=playerDetail(pos?Math.hypot(px-pos.x,pz-pos.z,1.2-pos.y):Infinity,quality,mobile,p.near);p.near=near;if(near)nearCount++;
 const {stride,gait}=motion,bob=.026*Math.abs(Math.sin(gait))*stride;
 shadows.add(px,pz,1.78*H);
 transform(0,1.29+bob,0,a);q.setFromAxisAngle(up,heading);write(local?'clubShirt':'shirt',a,q,[.185,.49*H,.112],local?0xffffff:shirt);
 if(p.team<2)decals.place(p.i,1.29+bob,transform,heading);
 oval(0,1.015+bob,-.005,[.151,.115,.107],short);
 oval(0,1.54+bob,0,[.055,.066,.054],p.skin);
 if(near){
  transform(0,1.665+bob,.012,a);
  q.setFromAxisAngle(up,heading+.17*Math.sin(t*.0017+p.phase));
  write('face',a,q,[1+.045*Math.sin(p.i),H,1],p.skin);
  oval(0,1.49+bob,.076,[.055,.016,.028],local?(kit==='home'?0xec6318:0xe6e7df):0x34383a);
 }else{
  oval(0,1.665+bob,.008,[.084,.115,.083],p.skin);
  oval(0,1.724+bob,-.012,[.093,p.i%4===1?.083:.067,.09],p.hair);
 }
 for(const sign of [-1,1]){
 const swing=Math.sin(gait+(sign===1?0:Math.PI))*stride,lift=Math.max(0,-Math.cos(gait+(sign===1?0:Math.PI)))*stride*.16;
 const hip=[sign*.078,1.02+bob,0],knee=[sign*.09,.60+lift,.07+swing*.13],ankle=[sign*.10,.135+lift,swing*.28],sock=[sign*.095,.45+lift,.04+swing*.20];
 const shortsEnd=[sign*.085,.76+lift,.04+swing*.085];
 limb(hip,shortsEnd,.080,short);limb(shortsEnd,knee,.058,p.skin);
 limb(knee,sock,.045,p.skin);limb(sock,ankle,.049,shirt);
 if(near)oval(...sock,[.052,.022,.052],local?(kit==='home'?0xf2a05f:0xc5c6c4):shirt);
 oval(sign*.10,.085+lift,swing*.28+.055,[.061,.052,.128],p.i%5===0?0xe5e0d1:p.i%4===0?0xb5b942:0x25272b);
 if(near)oval(sign*.10,.052+lift,swing*.28+.063,[.064,.016,.128],0x333638);
 const shoulder=[sign*.16,1.44+bob,0],elbow=[sign*.23,1.23+bob,-.045-swing*.15],hand=[sign*.22,1.15+bob+.05*Math.abs(swing),.13-swing*.21];
 limb(shoulder,elbow,.062,shirt);limb(elbow,hand,.039,p.skin);if(near)oval(...hand,[.031,.045,.033],p.skin);
 if(near){oval(...shoulder,[.068,.067,.064],shirt);oval(...knee,[.049,.048,.048],p.skin);}
 }
 }
 function update(t,camera){nearCount=0;for(const key in defs)indices[key]=0;shadows.begin();for(const p of athletes)pose(p,t,camera);shadows.finish();decals.update();for(const [key,v] of Object.entries(defs)){v.mesh.count=indices[key];v.mesh.visible=v.mesh.count>0;v.mesh.instanceMatrix.needsUpdate=true;if(v.mesh.instanceColor)v.mesh.instanceColor.needsUpdate=true}}
 update(0);
 return {count:athletes.length,shadows,get detailStats(){return {near:nearCount,far:athletes.length-nearCount,triangles:Object.values(defs).reduce((n,v)=>n+v.mesh.count*v.g.index.count/3,0)}},setQuality(q,m=false){quality=q;mobile=m;},setHour(mode,sun,banks){shadows.setHour(mode,sun,banks);},get kit(){return kit},setKit(mode){kit=normalizeKit(mode);clubMaterial.map=kitTextures[kit];clubMaterial.needsUpdate=true;decals.setKit(kit);},update,ballAt:t=>ballMotion(athletes,t)};
}

function makeNumbers(T,group,athletes){
 const players=athletes.filter(p=>p.team<2),c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');
 const cols=8,cell=128,positions=new Float32Array(players.length*12),normals=new Float32Array(players.length*12),uv=[],indices=[],slot=new Map(),v=new T.Vector3();
 players.forEach((p,i)=>{const xx=i%cols*cell,yy=Math.floor(i/cols)*cell;slot.set(p.i,i);
 const l=(xx+2)/1024,r=(xx+126)/1024,b=1-(yy+126)/512,t=1-(yy+2)/512;
 uv.push(l,b,r,b,r,t,l,t);const k=i*4;indices.push(k,k+1,k+2,k,k+2,k+3);
 });
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
 function setKit(mode){x.clearRect(0,0,c.width,c.height);players.forEach((p,i)=>{const xx=i%cols*cell,yy=Math.floor(i/cols)*cell;x.fillStyle=p.team===0&&!p.keeper&&mode==='away'?'#f36a16':'#f7f3e9';x.font='bold 88px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(String(p.i%11+1),xx+64,yy+64,116);});texture.needsUpdate=true;}setKit('home');
 const geometry=new T.BufferGeometry(),pa=new T.BufferAttribute(positions,3),na=new T.BufferAttribute(normals,3);pa.setUsage(T.DynamicDrawUsage);na.setUsage(T.DynamicDrawUsage);
 geometry.setAttribute('position',pa);geometry.setAttribute('normal',na);geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);
 const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({map:texture,transparent:false,alphaTest:.35,roughness:.88,polygonOffset:true,polygonOffsetFactor:-1}));mesh.frustumCulled=false;mesh.receiveShadow=true;group.add(mesh);
 return {setKit,place(id,y,transform,heading){const i=slot.get(id);if(i===undefined)return;
 const points=[[.09,y-.08,-.119],[-.09,y-.08,-.119],[-.09,y+.105,-.119],[.09,y+.105,-.119]];
 points.forEach(([x,y,z],j)=>{transform(x,y,z,v);const k=(i*4+j)*3;positions.set([v.x,v.y,v.z],k);normals.set([-Math.sin(heading),0,-Math.cos(heading)],k)});
 },update(){pa.needsUpdate=true;na.needsUpdate=true}};
}


