// Lightweight static camera collision: spatial hash + oriented boxes and
// beam capsules. Not a walking physics engine. No dynamic crowd collisions.
const CELL=4,RADIUS=.18;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function boxDistance(p,b){
 const dx=p[0]-b.x,dy=p[1]-b.y,dz=p[2]-b.z;
 const c=Math.cos(b.rot||0),s=Math.sin(b.rot||0);
 const q=[Math.abs(c*dx-s*dz)-b.w/2,Math.abs(dy)-b.h/2,Math.abs(s*dx+c*dz)-b.d/2];
 return Math.hypot(...q.map(v=>Math.max(0,v)))+Math.min(0,Math.max(...q));
}
export function beamDistance(p,b){
 const v=b.b.map((x,i)=>x-b.a[i]),q=p.map((x,i)=>x-b.a[i]);
 const n=v.reduce((s,x)=>s+x*x,0),t=n?clamp(q.reduce((s,x,i)=>s+x*v[i],0)/n,0,1):0;
 return Math.hypot(...q.map((x,i)=>x-t*v[i]))-b.r;
}
export function createCollisionIndex(radius=RADIUS){
 const cells=new Map(),items=[];
 function eachCell(lo,hi,fn){
  const l=lo.map(v=>Math.floor(v/CELL)),h=hi.map(v=>Math.floor(v/CELL));
  for(let x=l[0];x<=h[0];x++)for(let y=l[1];y<=h[1];y++)for(let z=l[2];z<=h[2];z++)fn(x+':'+y+':'+z);
 }
 function add(obj,lo,hi){
  if(![...lo,...hi].every(Number.isFinite)||hi[1]<.35)return;
  const id=items.length;items.push(obj);
  eachCell(lo.map(v=>v-radius),hi.map(v=>v+radius),key=>{if(!cells.has(key))cells.set(key,[]);cells.get(key).push(id);});
 }
 function addBox(x,y,z,w,h,d,rot=0){
  if(![x,y,z,w,h,d,rot].every(Number.isFinite)||Math.min(w,h,d)<=0)return;
  const c=Math.abs(Math.cos(rot)),s=Math.abs(Math.sin(rot)),ex=(c*w+s*d)/2,ez=(s*w+c*d)/2;
  add({kind:0,x,y,z,w,h,d,rot},[x-ex,y-h/2,z-ez],[x+ex,y+h/2,z+ez]);
 }
 function addBeam(a,b,width){
  if(![...a,...b,width].every(Number.isFinite)||width<=0)return;
  const r=width*Math.SQRT1_2;
  add({kind:1,a,b,r},a.map((v,i)=>Math.min(v,b[i])-r),a.map((v,i)=>Math.max(v,b[i])+r));
 }
 function overlaps(p){
  const ids=cells.get(p.map(v=>Math.floor(v/CELL)).join(':'))||[],result=new Map();
  for(const id of ids){
   const b=items[id],distance=b.kind?beamDistance(p,b):boxDistance(p,b);
   if(distance<radius)result.set(id,radius-distance);
  }
  return result;
 }
 // When a preset is already inside approximate geometry, allow movement
 // that reduces penetration, but never move deeper or enter another object.
 function valid(old,next){
  const before=overlaps(old),after=overlaps(next);
  for(const [id,depth] of after)if(!before.has(id)||depth>before.get(id)+1e-6)return false;
  return true;
 }
 function resolve(start,target){
  const d=target.map((v,i)=>v-start[i]),n=Math.max(1,Math.ceil(Math.hypot(...d)/.075));
  let p=start.slice();
  const step=d.map(v=>v/n);
  for(let i=0;i<n;i++){
   const next=p.map((v,j)=>v+step[j]);
   if(valid(p,next)){p=next;continue;}
   // Slide along the surface when only one component is blocked.
   for(const j of [0,2,1]){if(Math.abs(step[j])<1e-10)continue;const q=p.slice();q[j]+=step[j];if(valid(p,q))p=q;}
  }
  return {position:p,blocked:Math.hypot(...p.map((v,i)=>v-target[i]))>1e-5};
 }
 // Body samples for walking; low sample clears a normal half-step riser.
 function canWalk(a,b){return [.54,1.02,1.62].every(h=>valid([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]]));}
 return {addBox,addBeam,resolve,overlaps,canWalk,get count(){return items.length;},get cells(){return cells.size;}};
}
