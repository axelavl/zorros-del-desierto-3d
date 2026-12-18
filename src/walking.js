// Grounded camera on existing static box tops; not a surveyed navmesh.
export const EYE=1.62,STEP=.34,DROP=.55;
const CELL=4;
export function createWalkSurfaces(hasGround=()=>true){
 const cells=new Map();let count=0;
 function addBox(x,y,z,w,h,d,rot=0){
  if(![x,y,z,w,h,d,rot].every(Number.isFinite)||Math.min(w,h,d)<=0)return;
  const c=Math.cos(rot),s=Math.sin(rot),ex=(Math.abs(c)*w+Math.abs(s)*d)/2,ez=(Math.abs(s)*w+Math.abs(c)*d)/2;
  const a={x,z,w,d,c,s,top:y+h/2};count++;
  for(let i=Math.floor((x-ex)/CELL);i<=Math.floor((x+ex)/CELL);i++)for(let j=Math.floor((z-ez)/CELL);j<=Math.floor((z+ez)/CELL);j++){
   const key=i+':'+j;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(a);
  }
 }
 function heights(x,z){
  const values=hasGround(x,z)?[-.20]:[];
  for(const a of cells.get(Math.floor(x/CELL)+':'+Math.floor(z/CELL))||[]){
   const dx=x-a.x,dz=z-a.z;
   if(Math.abs(a.c*dx-a.s*dz)<=a.w/2+1e-6&&Math.abs(a.s*dx+a.c*dz)<=a.d/2+1e-6)values.push(a.top);
  }
  return [...new Set(values)].sort((a,b)=>b-a);
 }
 function near(x,z,foot,up=STEP,down=DROP){
  return heights(x,z).find(y=>y<=foot+up+1e-6&&y>=foot-down-1e-6);
 }
 return {addBox,near,heights,get count(){return count;}};
}
export function startWalking(position,surfaces){
 const [x,y,z]=position,ground=surfaces.near(x,z,y-EYE,.65,.75);
 return ground===undefined?null:{foot:[x,ground,z],eye:y,velocity:0};
}
export function walkStep(state,delta,dt,surfaces,canMove=()=>true){
 const origin=state.foot.slice(),n=Math.max(1,Math.ceil(Math.hypot(delta[0],delta[2])/.075));
 let p=origin.slice();
 const step=[delta[0]/n,0,delta[2]/n];
 function attempt(x,z){
  const ground=surfaces.near(x,z,p[1]);
  if(ground===undefined)return false;
  const q=[x,ground,z];if(!canMove(p,q))return false;
  p=q;return true;
 }
 for(let i=0;i<n;i++){
  if(attempt(p[0]+step[0],p[2]+step[2]))continue;
  if(step[0])attempt(p[0]+step[0],p[2]);
  if(step[2])attempt(p[0],p[2]+step[2]);
 }
 const target=p[1]+EYE,t=Math.max(0,Math.min(.05,dt));let eye=state.eye,velocity=state.velocity||0;
 // Damped eye height, independent of the collision surface underfoot.
 // Reset momentum on reversal so a quick turn on stairs cannot overshoot.
 const diff=eye-target,k=17;
 if(diff*velocity>0)velocity=0;
 const tail=velocity+k*diff,decay=Math.exp(-k*t);
 eye=target+(diff+tail*t)*decay;
 velocity=(velocity-k*tail*t)*decay;
 eye=Math.max(target-.21,Math.min(target+.28,eye));
 if(Math.abs(target-eye)<.0005){eye=target;velocity=0;}
 return {foot:p,eye,velocity,position:[p[0],eye,p[2]],blocked:Math.hypot(p[0]-origin[0]-delta[0],p[2]-origin[2]-delta[2])>1e-5};
}

// Deterministic diagnostic using the same walking and collision functions as
// the visitor. It never moves the live camera or disables collisions.
export function auditWalkRoute(start,goals,surfaces,canMove){
 let state=startWalking(start,surfaces);
 if(!state)return {passed:false,reason:'no-ground',reached:0,foot:null};
 let minY=state.foot[1],maxY=minY,reached=0,steps=0;
 const result=(passed,reason=null)=>({passed,reason,reached,steps,foot:state.foot.slice(),minY,maxY});
 for(const goal of goals){
  let arrived=false;
  for(let i=0;i<240;i++){
   const dx=goal[0]-state.foot[0],dz=goal[2]-state.foot[2],distance=Math.hypot(dx,dz);
   if(distance<.005){arrived=true;break;}
   const length=Math.min(distance,.075);
   const next=walkStep(state,[dx/distance*length,0,dz/distance*length],.05,surfaces,canMove);
   if(Math.hypot(next.foot[0]-state.foot[0],next.foot[2]-state.foot[2])<1e-6)return result(false,'obstacle-or-step');
   state=next;steps++;minY=Math.min(minY,state.foot[1]);maxY=Math.max(maxY,state.foot[1]);
  }
  if(!arrived)return result(false,'step-limit');
  reached++;
 }
 return result(true);
}

