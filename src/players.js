import {makeClubKitTexture,kitModes,normalizeKit} from './club-branding.js';
import {athleteMotion,ballMotion} from './match-motion.js';
// Original procedural athletes, not scanned or licensed player likenesses.
// One instanced draw per shared body primitive, rather than one draw per limb.
export function createPlayers(T,group,rng){
 const athletes=[],dummy=new T.Object3D(),up=new T.Vector3(0,1,0),axis=new T.Vector3(),mid=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),col=new T.Color();
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.86});
 const shadowMat=new T.MeshBasicMaterial({color:0x182415,transparent:true,opacity:.24,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const ellipse=new T.SphereGeometry(1,14,10),cyl=new T.CylinderGeometry(1,1,1,10);
 const torsoProfile=[[0,-.5],[.76,-.5],[.90,-.38],[.86,-.15],[1,.25],[.94,.38],[.62,.49],[0,.5]].map(([x,y])=>new T.Vector2(x,y));
 const torso=new T.LatheGeometry(torsoProfile,14),clubTorso=new T.LatheGeometry(torsoProfile,24,-Math.PI/2,Math.PI*2);
 const kitTextures={home:makeClubKitTexture(T,'home'),away:makeClubKitTexture(T,'away')};
 const clubMaterial=new T.MeshStandardMaterial({color:0xffffff,roughness:.86,map:kitTextures.home});let kit='home';
 const defs={ell:{g:ellipse,n:18},tube:{g:cyl,n:12},shirt:{g:torso,n:1},clubShirt:{g:clubTorso,n:1},shadow:{g:new T.CircleGeometry(1,16),n:1}};
 const palette=[0xc18d68,0x8d6046,0xd7ad8b,0xaa7555,0xe0bc9b,0x76513b];
 function add(team,i,x,z,keeper=false){athletes.push({team,i,x,z,keeper,phase:rng(i+50)*6.283,skin:palette[i%palette.length],height:.94+.12*rng(i+70),shirt:keeper?(team===0?0x407ac3:0x9fae35):[0xe9651c,0x17655a,0x263137][team],short:keeper?0x30353b:[0xe9651c,0x1e534b,0x22272b][team],hair:[0x2a231e,0x3a2b23,0x181719,0x65472d][i%4]})}
 for(let team=0;team<2;team++){const sign=team===0?-1:1;add(team,team*11,sign*49,0,true);for(let i=1;i<=10;i++)add(team,team*11+i,sign*(5+Math.floor((i-1)/4)*13)+(rng(i+team*100)-.5)*7,((i-1)%4-1.5)*14+(rng(i+75)-.5)*4)}
 for(let i=0;i<3;i++)add(2,22+i,i===0?0:i===1?-18:18,i===0?5:i===1?-35:35);
 for(const [k,v] of Object.entries(defs)){v.mesh=new T.InstancedMesh(v.g,k==='shadow'?shadowMat:k==='clubShirt'?clubMaterial:mat,v.n*athletes.length);v.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);v.mesh.frustumCulled=false;v.mesh.receiveShadow=k!=='shadow';group.add(v.mesh)}
 // Shirt numbers on one dynamic mesh, with a shared original decal atlas.
 const decals=makeNumbers(T,group,athletes);
 const indices={};let person=null,px=0,pz=0,heading=0,H=1;
 function transform(x,y,z,out){const co=Math.cos(heading),si=Math.sin(heading);return out.set(px+x*co+z*si,.17+y*H,pz-x*si+z*co)}
 function write(key,p,q,s,c){const v=defs[key],i=indices[key]++;dummy.position.copy(p);dummy.quaternion.copy(q);dummy.scale.set(...s);dummy.updateMatrix();v.mesh.setMatrixAt(i,dummy.matrix);if(c!==undefined){col.set(c);v.mesh.setColorAt(i,col)}}
 const q=new T.Quaternion(),flat=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2);
 function oval(x,y,z,s,c){transform(x,y,z,a);q.setFromAxisAngle(up,heading);write('ell',a,q,[s[0],s[1]*H,s[2]],c)}
 function limb(A,B,r,c){transform(...A,a);transform(...B,b);axis.copy(b).sub(a);mid.copy(a).add(b).multiplyScalar(.5);const len=axis.length();q.setFromUnitVectors(up,axis.normalize());write('tube',mid,q,[r,len,r],c)}
 // Subtle contact shadow, separated from geometry so shadow maps can stay cached.
 function pose(p,t){person=p;H=p.height;const local=p.team===0&&!p.keeper,shirt=local?kitModes[kit].shirt:p.shirt,short=local?kitModes[kit].short:p.short;const motion=athleteMotion(p,t);
 px=motion.x;pz=motion.z;heading=motion.heading;
 const {stride,gait}=motion,bob=.026*Math.abs(Math.sin(gait))*stride;
 transform(0,0,0,a);a.y=.184;write('shadow',a,flat,[.27,.37,1]);
 transform(0,1.29+bob,0,a);q.setFromAxisAngle(up,heading);write(local?'clubShirt':'shirt',a,q,[.185,.49*H,.112],local?0xffffff:shirt);
 if(p.team<2)decals.place(p.i,1.29+bob,transform,heading);
 oval(0,1.015+bob,-.005,[.151,.115,.107],short);
 oval(0,1.54+bob,0,[.055,.066,.054],p.skin);
 oval(0,1.665+bob,.008,[.089,.115,.087],p.skin);
 oval(0,1.724+bob,-.012,[.093,.072,.09],p.hair);
 oval(0,1.49+bob,.076,[.055,.016,.028],local?(kit==='home'?0xec6318:0xe6e7df):0x34383a);
 oval(0,1.655+bob,.09,[.021,.030,.019],p.skin);
 for(const sign of [-1,1]){oval(sign*.031,1.687+bob,.083,[.011,.006,.005],0x49382d);oval(sign*.031,1.704+bob,.079,[.017,.004,.006],p.hair);}
 for(const sign of [-1,1]){
 const swing=Math.sin(gait+(sign===1?0:Math.PI))*stride,lift=Math.max(0,-swing)*.12;
 const hip=[sign*.078,1.02+bob,0],knee=[sign*.09,.60+lift,.07+swing*.13],ankle=[sign*.10,.135+lift,swing*.28],sock=[sign*.095,.45+lift,.04+swing*.20];
 limb(hip,knee,.072,short);limb(knee,sock,.045,p.skin);limb(sock,ankle,.047,shirt);
 oval(sign*.10,.085+lift,swing*.28+.055,[.061,.052,.128],p.i%5===0?0xe5e0d1:p.i%4===0?0xb5b942:0x25272b);
 oval(sign*.10,.052+lift,swing*.28+.063,[.064,.016,.128],0x333638);
 const shoulder=[sign*.16,1.44+bob,0],elbow=[sign*.23,1.25+bob,-swing*.12],hand=[sign*.22,1.10+bob,.06-swing*.20];
 limb(shoulder,elbow,.062,shirt);limb(elbow,hand,.037,p.skin);oval(...hand,[.031,.045,.033],p.skin);
 oval(sign*.083,1.663+bob,.006,[.014,.025,.019],p.skin)
 }
 }
 function update(t){for(const key in defs)indices[key]=0;for(const p of athletes)pose(p,t);decals.update();for(const v of Object.values(defs)){v.mesh.count=indices[Object.keys(defs).find(k=>defs[k]===v)];v.mesh.instanceMatrix.needsUpdate=true;if(v.mesh.instanceColor)v.mesh.instanceColor.needsUpdate=true}}
 update(0);
 return {count:athletes.length,get kit(){return kit},setKit(mode){kit=normalizeKit(mode);clubMaterial.map=kitTextures[kit];clubMaterial.needsUpdate=true;decals.setKit(kit);},update,ballAt:t=>ballMotion(athletes,t)};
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

