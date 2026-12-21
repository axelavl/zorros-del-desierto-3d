// Soft projected player contacts and directional shadows. Light locations
// come from the existing scene; this is an optical approximation, not a lux
// or shadow-ray simulation. One instanced draw in every quality mode.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function athleteShadowProfile(mode){
 return mode==='night'?{contact:.28,sun:0,banks:.20,max:3.1}:mode==='evening'?{contact:.27,sun:.18,banks:.085,max:4.0}:{contact:.34,sun:.32,banks:0,max:2.2};
}
export function shadowPatches(x,z,height,mode,sun,banks){
 const p=athleteShadowProfile(mode),inside=Math.abs(x)<52.5&&Math.abs(z)<34,patches=[{x,z,y:inside?.169:.153,angle:0,w:.55,d:.70,alpha:p.contact}];
 if(!inside)return patches;
 function project(dx,dz,dy,alpha){
  const n=Math.hypot(dx,dz);if(n<.01||!alpha)return;
  const ux=dx/n,uz=dz/n;
  // End before the playing-surface lip; do not project into the lower benches.
  let length=Math.min(p.max,height*n/Math.max(.1,dy));
  for(const [v,u,limit] of [[x,ux,52.5],[z,uz,34]])if(Math.abs(u)>.001)length=Math.min(length,Math.max(0,(Math.sign(u)*limit-v)/u-.31));
  if(length<.20)return;
  patches.push({x:x+ux*length*.48,z:z+uz*length*.48,y:.169,angle:Math.atan2(ux,uz),w:.43+Math.min(.15,length*.028),d:length,alpha});
 }
 if(p.sun>0&&sun)project(-sun[0],-sun[2],sun[1],p.sun);
 if(p.banks>0&&banks?.length){
  // Two opposing banks (one per side) keep the cost independent of the
  // number of floodlight emitters. Weight by ground incidence and distance.
  const candidates=[-1,1].map(sign=>banks.filter(b=>Math.sign(b[2])===sign).map(b=>{
   const dx=x-b[0],dz=z-b[2],dy=b[1]-.16,d=Math.hypot(dx,dz,dy);
   return {dx,dz,dy,weight:dy/(d*d*d)};
  }).sort((a,b)=>b.weight-a.weight)[0]).filter(Boolean);
  const sum=candidates.reduce((s,b)=>s+b.weight,0);
  for(const b of candidates)project(b.dx,b.dz,b.dy,p.banks*(.40+.60*b.weight/sum));
 }
 return patches;
}
export function createAthleteShadows(T,group,count){
 const c=document.createElement('canvas');c.width=c.height=64;
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,2,32,32,32);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.40,'rgba(255,255,255,.82)');g.addColorStop(.75,'rgba(255,255,255,.26)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
 const map=new T.CanvasTexture(c),material=new T.MeshBasicMaterial({map,color:0x152317,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false});
 const geometry=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),opacity=new T.InstancedBufferAttribute(new Float32Array(count*4+1),1);
 geometry.setAttribute('zddShadowAlpha',opacity);opacity.setUsage(T.DynamicDrawUsage);
 material.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float zddShadowAlpha; varying float vZddShadowAlpha;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vZddShadowAlpha=zddShadowAlpha;');
  shader.fragmentShader='varying float vZddShadowAlpha;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.a*=vZddShadowAlpha;');
 };
 material.customProgramCacheKey=()=> 'zdd-player-shadow-r90';
 const mesh=new T.InstancedMesh(geometry,material,count*4+1);mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.renderOrder=1;group.add(mesh);
 const dummy=new T.Object3D();let index=0,mode='day',sun=[-72,95,40],banks=[];
 return {setHour(m,s,b){mode=m;sun=s;banks=b;},begin(){index=1;},add(x,z,height){
  for(const p of shadowPatches(x,z,height,mode,sun,banks)){dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(0,p.angle,0);dummy.scale.set(p.w,1,p.d);dummy.updateMatrix();mesh.setMatrixAt(index,dummy.matrix);opacity.setX(index++,p.alpha);}
 },ball({x,y,z}){
  const lift=Math.max(0,y-.28),size=.31+.65*lift;
  dummy.position.set(x,.169,z);dummy.rotation.set(0,0,0);
  dummy.scale.set(size,1,size);dummy.updateMatrix();
  mesh.setMatrixAt(0,dummy.matrix);
  mesh.instanceMatrix.needsUpdate=true;opacity.needsUpdate=true;
  opacity.setX(0,athleteShadowProfile(mode).contact*1.6/(1+lift*9));
 },finish(){mesh.count=index;mesh.instanceMatrix.needsUpdate=true;opacity.needsUpdate=true;},get count(){return Math.max(0,mesh.count-1)},get mode(){return mode}};
}
