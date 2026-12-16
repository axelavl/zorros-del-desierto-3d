// Geometry reconstructed from supplied photographs; approximate model dimensions.
export const BENCH_FLOOR=-.62;
export const BENCH_PITS=[-16,16].map(u=>({u,x0:u-5.2,x1:u+5.2,z0:-38.3,z1:-36}));
export function insideBenchPit(x,z){return BENCH_PITS.some(p=>x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1);}
export function excavatedRects(w,h){
 let rects=[[-w/2,w/2,-h/2,h/2]];
 for(const p of BENCH_PITS)rects=rects.flatMap(r=>{
  const [x0,x1,z0,z1]=r,a=Math.max(x0,p.x0),b=Math.min(x1,p.x1),c=Math.max(z0,p.z0),d=Math.min(z1,p.z1);
  if(a>=b||c>=d)return [r];
  return [[x0,a,z0,z1],[b,x1,z0,z1],[a,b,z0,c],[a,b,d,z1]].filter(q=>q[1]-q[0]>1e-7&&q[3]-q[2]>1e-7);
 });
 return rects;
}
export const FIELD_GATE_HALF=.60;
export const FIELD_FENCE_OFFSET=.95;
export const FIELD_LANDING_FRONT=-.66,FIELD_LANDING_BACK=1.04;
export function fieldGateLayout(side){return {half:FIELD_GATE_HALF,leafHalf:.57,header:Math.abs(side)===2,openingHeight:Math.abs(side)===2?1.84:1.01};}
export function benchSection(){return {floor:BENCH_FLOOR,front:36,back:38.3,canopyFront:37.48,canopyBack:38.85,canopyUnderside:.98,accessDepth:1.12};}
export function fieldStairLayout(){
 const n=7,run=.27,base=.08,top=1.14,rise=(top-base)/n,flight=n*run,landing=2.45;
 return {n,run,base,top,rise,flight,landing,length:2*(landing-flight),steps:Array.from({length:n},(_,i)=>({u:(i+.5)*run,y:base+(i+1)*rise}))};
}
export function addFieldStair(side,start,v,{S,beam,world,steel,yellow,gateFrame,gateMesh,temporary}){
 const {base,top,flight,landing,length,run,steps}=fieldStairLayout();
 const B=(u,y,d,w,h,l,m=steel,shadow=true)=>S(side,start+u,y,v+d,w,h,l,m,shadow);
 const L=(a,b,w,m=steel)=>beam(world(side,start+a[0],a[1],v+a[2]),world(side,start+b[0],b[1],v+b[2]),w,m);
 for(const p of steps){B(p.u,p.y-.045,0,run+.001,.09,1.22);B(p.u-run/2+.024,p.y+.006,0,.048,.014,1.185,yellow,false);}
 // Extend the landing to overlap the retaining-wall top, not stop short of it.
 B(landing,top-.055,(FIELD_LANDING_FRONT+FIELD_LANDING_BACK)/2,length,.11,FIELD_LANDING_BACK-FIELD_LANDING_FRONT);
 for(const z of [-.645,.645]){
  L([0,base-.025,z],[flight,top-.065,z],.12);
  L([flight,top-.09,z],[flight+length,top-.09,z],.13);
  L([flight+length-.07,base,z],[flight+length-.07,top-.09,z],.10);
  B(flight+length-.07,base+.012,z,.22,.024,.22);
  for(const h of [.09,.56,1.04])L([0,base+h,z],[flight,top+h,z],h>1?.06:.035);
  for(let j=0;j<=21;j++){const t=j/21,u=t*flight,y=base+(top-base)*t;L([u,y+.09,z],[u,y+1.04,z],j%7===0?.055:.012);}
  for(const h of [.25,.40,.74,.89])L([0,base+h,z],[flight,top+h,z],.009);
 }
 for(const h of [.09,.56,1.04]){
  L([flight,top+h,-.66],[flight+length,top+h,-.66],h>1?.065:.035);
  L([flight+length,top+h,-.66],[flight+length,top+h,.95],h>1?.065:.035);
 }
 for(let j=0;j<=10;j++){const t=j/10;L([flight+t*length,top+.09,-.66],[flight+t*length,top+1.04,-.66],.012);L([flight+length,top+.09,-.66+t*1.61],[flight+length,top+1.04,-.66+t*1.61],.012);}
 // Gate at the existing opening, with leaf folded along the far side of the landing.
 const gate=fieldGateLayout(side),h=gate.openingHeight,hinge=landing+gate.leafHalf,g=FIELD_FENCE_OFFSET,e=-.13;
 for(const u of [landing-gate.leafHalf,hinge])L([u,top,g],[u,top+h,g],.061,gateFrame);
 // Low fence gates have no fixed lintel across the walking path.
 // Tall gallery gates retain their upper frame.
 // Keep the photographed upper frame. A 50 mm model member clears the virtual camera capsule.
 if(gate.header)L([landing-gate.leafHalf,top+h,g],[hinge,top+h,g],.05,gateFrame);
 for(const y of [.07,h-.07])L([hinge,top+y,g],[hinge,top+y,e],.045,gateFrame);
 L([hinge,top+.07,e],[hinge,top+h-.07,e],.045,gateFrame);
 B(hinge,top+h/2,(g+e)/2,.022,h-.17,1.02,gateMesh,false);
 // Temporary fence beside the foot, leaving the flight clear.
 B(-.68,base+.53,-.84,1.18,.96,.022,gateMesh,false);
 for(const y of [base+.05,base+1.06])B(-.68,y,-.84,1.26,.045,.045,gateFrame);
 for(const u of [-1.31,-.05]){B(u,base+.53,-.84,.055,1.06,.055,temporary);B(u,base+.025,-.84,.11,.05,.48,temporary);}
 return {side,center:start+landing,steps:steps.length,gateV:v+g,header:gate.header,landingBack:v+FIELD_LANDING_BACK,top};
}
