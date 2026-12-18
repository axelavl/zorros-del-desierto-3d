// Low-cost diffuse pools on the actual modeled floor surfaces. No new
// physical light sources or geometry in the walking collision index.
// Fixture positions follow existing modeled luminaires, not a lighting survey.
import {directAccessFlight} from './open-passages.js';
import {pacificoRearLayout} from './pacifico-rear.js';
export function concourseLightProfile(mode){return mode==='night'?.23:mode==='evening'?.085:0;}
export function passageLightPools(passages){
 const patches=[];
 for(const side of [-1,1,-2,2])for(const p of passages[side]){
  const u=(p.l+p.h)/2,w=p.h-p.l,v0=p.front+(p.last+1)*.86-.43;
  const f=side===-1?null:directAccessFlight(p),start=p.landingY!==undefined?f.outer:v0,end=p.landingY!==undefined?f.entry:f?f.inner:p.front+p.rows*.86-.43+.75;
  // Same fixture loop as addOpenPassages, clipped to the upper flat floor.
  for(let r=p.last+2;r<p.rows;r+=3){
   const y=1+r*.49-.36,v=p.front+r*.86;
   if(y<=p.floor+2.1)continue;
   const a=Math.max(start+.05,v-1.65),b=Math.min(end-.05,v+1.65);
   if(b-a>.20)patches.push({side,u,y:p.floor+.018,v:(a+b)/2,w:Math.min(w-.30,3.10),d:b-a,gain:.90,kind:'passage',l:p.l,h:p.h,from:start,to:end});
  }
  // Subtle reflected light over the straight flight treads, each fully on its
  // own step, never a sloped surface floating over the stairs.
  if(f)for(let j=0;j<f.steps;j++){
   const v=f.inner+(j+.5)*f.run;
   patches.push({side,u,y:f.top-j*f.rise+.018,v,w:Math.min(w-.38,2.8),d:f.run-.035,gain:.67-.29*j/f.steps,kind:'step',l:p.l,h:p.h,from:f.inner+j*f.run,to:f.inner+(j+1)*f.run});
  }
 }
 return patches;
}
export function pacificoLightPools(passages,slabY,corridorStart,corridorEnd){
 const q=pacificoRearLayout(passages),patches=[];
 for(let u=q.lo+2;u<q.hi;u+=4.5){
  // Existing fixture at v=57.86 above the raised rear concourse.
  const a=Math.max(q.lo+.1,u-1.95),b=Math.min(q.hi-.1,u+1.95);
  // Avoid the central lift door area; the lift landing has its own fixture.
  if(a<q.liftHalf+.1&&b>-q.liftHalf-.1)continue;
  patches.push({side:-1,u:(a+b)/2,y:q.floor+.017,v:57.86,w:b-a,d:Math.min(3.1,2*(q.outer-57.86-.12)),gain:.88,kind:'rear',l:q.lo,h:q.hi,from:q.inner,to:q.outer});
 }
 // Fixtures over the existing corridor behind VIP glass.
 const v=(corridorStart+corridorEnd)/2;
 if(corridorEnd-corridorStart>.40)for(const u of [-8,-4,0,4,8])
  patches.push({side:-1,u,y:slabY+.027,v,w:3.45,d:Math.min(2.7,corridorEnd-corridorStart-.2),gain:1,kind:'vip',l:-10.3,h:10.3,from:corridorStart,to:corridorEnd});
 return patches;
}
export function addConcourseLighting(T,scene,patches,world){
 const c=document.createElement('canvas');c.width=c.height=64;
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'rgba(255,243,223,.85)');g.addColorStop(.34,'rgba(255,244,229,.52)');g.addColorStop(.70,'rgba(255,246,235,.14)');g.addColorStop(1,'rgba(255,249,240,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const material=new T.MeshBasicMaterial({map,color:0xfff5e9,transparent:true,blending:T.AdditiveBlending,opacity:0,depthWrite:false,depthTest:true,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1});
 const geo=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),mesh=new T.InstancedMesh(geo,material,patches.length),dummy=new T.Object3D(),color=new T.Color();
 patches.forEach((p,i)=>{
  dummy.position.set(...world(p.side,p.u,p.y,p.v));dummy.rotation.set(0,Math.abs(p.side)===2?Math.PI/2:0,0);dummy.scale.set(p.w,1,p.d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
  color.setRGB(p.gain,p.gain,p.gain);mesh.setColorAt(i,color);
 });
 mesh.computeBoundingSphere();mesh.visible=false;scene.add(mesh);
 return {count:patches.length,setMode(mode){material.opacity=concourseLightProfile(mode);mesh.visible=material.opacity>0;},get active(){return mesh.visible},get strength(){return material.opacity}};
}
