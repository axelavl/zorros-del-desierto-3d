// Original procedural athletes, not scanned or licensed player likenesses.
// One instanced draw per shared body primitive, rather than one draw per limb.
export function createPlayers(T,group,rng){
 const athletes=[],dummy=new T.Object3D(),up=new T.Vector3(0,1,0),axis=new T.Vector3(),mid=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),col=new T.Color();
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.86});
 const shadowMat=new T.MeshBasicMaterial({color:0x182415,transparent:true,opacity:.24,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const ellipse=new T.SphereGeometry(1,14,10),cyl=new T.CylinderGeometry(1,1,1,10);
 const torso=new T.LatheGeometry([[0,-.5],[.76,-.5],[.90,-.38],[.86,-.15],[1,.25],[.94,.38],[.62,.49],[0,.5]].map(([x,y])=>new T.Vector2(x,y)),14);
 const defs={ell:{g:ellipse,n:12},tube:{g:cyl,n:12},shirt:{g:torso,n:1},shadow:{g:new T.CircleGeometry(1,16),n:1}};
 const palette=[0xc18d68,0x8d6046,0xd7ad8b,0xaa7555,0xe0bc9b,0x76513b];
 function add(team,i,x,z,keeper=false){athletes.push({team,i,x,z,keeper,phase:rng(i+50)*6.283,skin:palette[i%palette.length],height:.94+.12*rng(i+70),shirt:keeper?(team===0?0x407ac3:0x9fae35):[0xe9651c,0xe8e7df,0x263137][team],short:keeper?0x30353b:[0x292b2b,0xe0e1de,0x22272b][team],hair:[0x2a231e,0x3a2b23,0x181719,0x65472d][i%4]})}
 for(let team=0;team<2;team++){const sign=team===0?-1:1;add(team,team*11,sign*49,0,true);for(let i=1;i<=10;i++)add(team,team*11+i,sign*(5+Math.floor((i-1)/4)*13)+(rng(i+team*100)-.5)*7,((i-1)%4-1.5)*14+(rng(i+75)-.5)*4)}
 for(let i=0;i<3;i++)add(2,22+i,i===0?0:i===1?-18:18,i===0?5:i===1?-35:35);
 for(const [k,v] of Object.entries(defs)){v.mesh=new T.InstancedMesh(v.g,k==='shadow'?shadowMat:mat,v.n*athletes.length);v.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);v.mesh.frustumCulled=false;group.add(v.mesh)}
 const indices={};let person=null,px=0,pz=0,heading=0,H=1;
 function transform(x,y,z,out){const co=Math.cos(heading),si=Math.sin(heading);return out.set(px+x*co+z*si,.17+y*H,pz-x*si+z*co)}
 function write(key,p,q,s,c){const v=defs[key],i=indices[key]++;dummy.position.copy(p);dummy.quaternion.copy(q);dummy.scale.set(...s);dummy.updateMatrix();v.mesh.setMatrixAt(i,dummy.matrix);if(c!==undefined){col.set(c);v.mesh.setColorAt(i,col)}}
 const q=new T.Quaternion(),flat=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2);
 function oval(x,y,z,s,c){transform(x,y,z,a);q.setFromAxisAngle(up,heading);write('ell',a,q,[s[0],s[1]*H,s[2]],c)}
 function limb(A,B,r,c){transform(...A,a);transform(...B,b);axis.copy(b).sub(a);mid.copy(a).add(b).multiplyScalar(.5);const len=axis.length();q.setFromUnitVectors(up,axis.normalize());write('tube',mid,q,[r,len,r],c)}
 // Subtle contact shadow, separated from geometry so shadow maps can stay cached.
 function pose(p,t){person=p;H=p.height;const moving=!p.keeper&&p.team!==2;const cycle=t*.001*(moving?1.15:.65)+p.phase;
 const stride=moving?1:.22;px=p.x+Math.sin(cycle*.56)*1.5*stride;pz=p.z+Math.cos(cycle*.56)*.8*stride;
 heading=Math.atan2(Math.cos(cycle*.56)*1.5,-Math.sin(cycle*.56)*.8)+(moving?0:p.phase);
 const gait=cycle*4.4,bob=.026*Math.abs(Math.sin(gait))*stride;
 transform(0,0,0,a);a.y=.184;write('shadow',a,flat,[.27,.37,1]);
 transform(0,1.29+bob,0,a);q.setFromAxisAngle(up,heading);write('shirt',a,q,[.185,.49*H,.112],p.shirt);
 oval(0,1.015+bob,-.005,[.151,.115,.107],p.short);
 oval(0,1.54+bob,0,[.055,.066,.054],p.skin);
 oval(0,1.665+bob,.008,[.089,.115,.087],p.skin);
 oval(0,1.724+bob,-.012,[.093,.072,.09],p.hair);
 oval(0,1.655+bob,.09,[.021,.030,.019],p.skin);
 for(const sign of [-1,1]){
 const swing=Math.sin(gait+(sign===1?0:Math.PI))*stride,lift=Math.max(0,-swing)*.12;
 const hip=[sign*.078,1.02+bob,0],knee=[sign*.09,.60+lift,.07+swing*.13],ankle=[sign*.10,.135+lift,swing*.28],sock=[sign*.095,.45+lift,.04+swing*.20];
 limb(hip,knee,.072,p.short);limb(knee,sock,.045,p.skin);limb(sock,ankle,.047,p.shirt);
 oval(sign*.10,.085+lift,swing*.28+.055,[.061,.052,.128],p.i%5===0?0xe5e0d1:0x25272b);
 const shoulder=[sign*.16,1.44+bob,0],elbow=[sign*.23,1.25+bob,-swing*.12],hand=[sign*.22,1.10+bob,.06-swing*.20];
 limb(shoulder,elbow,.062,p.shirt);limb(elbow,hand,.037,p.skin);oval(...hand,[.031,.045,.033],p.skin);
 oval(sign*.083,1.663+bob,.006,[.014,.025,.019],p.skin)
 }
 }
 function update(t){for(const key in defs)indices[key]=0;for(const p of athletes)pose(p,t);for(const v of Object.values(defs)){v.mesh.count=indices[Object.keys(defs).find(k=>defs[k]===v)];v.mesh.instanceMatrix.needsUpdate=true;if(v.mesh.instanceColor)v.mesh.instanceColor.needsUpdate=true}}
 update(0);
 return {count:athletes.length,update};
}
