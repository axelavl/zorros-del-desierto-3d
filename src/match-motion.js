// Original illustrative match sequence, not a reconstruction of a real game.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function athleteMotion(p,t){
 const sec=t*.001,phase=p.phase||0;
 // One midfielder holds his mark, giving the kit viewpoint a stable subject.
 // Unlike a camera lock, this also leaves the walking controls free.
 const moving=!p.keeper&&p.team!==2&&p.i!==7;
 const w=moving?.40+.048*Math.cos(phase):.34,a=sec*w+phase;
 const rx=moving?3.2:p.keeper?.42:.27,rz=moving?2.0:.29;
 const x=clamp(p.x+rx*Math.sin(a),-50.5,50.5);
 const z=clamp(p.z+rz*Math.cos(a),-35.8,35.8);
 const heading=moving?Math.atan2(rx*Math.cos(a),-rz*Math.sin(a)):Math.atan2(-x,-z)+.105*Math.sin(a*2);
 const speed=w*Math.hypot(rx*Math.cos(a),rz*Math.sin(a));
 const cadence=moving?6.95+.28*Math.sin(phase):2.9;
 return {x,z,heading,stride:Math.min(1,speed/1.38),gait:sec*cadence+phase,cadence};
}

// Heel strike, support and swing. The supporting boot moves backwards relative
// to the hip at walking speed. Solve the knee on the forward half of the
// two-link chain instead of translating it along with the ankle.
export function stepPose({stride,gait,cadence},side,keeper=false){
 const phase=((gait/Math.PI+(side<0?1:0))%2+2)%2;
 const swing=phase>=1,t=swing?phase-1:phase;
 const reach=Math.min(.279,Math.PI*.69*stride/cadence);
 const z=reach*(swing?-1-2*t+4*t*t*(3-2*t):1-2*t);
 const lift=swing?.122*stride*Math.sin(t*Math.PI)**2:0;
 const bob=-.044*stride*Math.cos(gait)**2-(keeper?.038:0);
 const hipY=.995+bob,ankleY=.095+lift;
 const drop=hipY-ankleY,length=Math.hypot(drop,z);
 const flex=Math.sqrt(Math.max(0,.454**2-length**2*.25));
 const hip=[side*.081,hipY,0],ankle=[side*(keeper?.198:.098),ankleY,z];
 const knee=[(hip[0]+ankle[0])/2,(hipY+ankleY)/2+z*flex/length,z*.5+drop*flex/length];
 return {hip,knee,ankle,lift,bob,swing,arm:z/.279};
}
const sequence=[2,3,14,15,13,12,1];
const slotMs=3300,hold=.36;
export function ballMotion(players,t){
 const ids=sequence.filter(i=>players.some(p=>p.i===i));
 if(ids.length<2)return {x:0,y:.28,z:0,passing:false};
 const sec=Math.max(0,t),slot=Math.floor(sec/slotMs),f=sec/slotMs-slot;
 const p=players.find(p=>p.i===ids[slot%ids.length]),q=players.find(p=>p.i===ids[(slot+1)%ids.length]);
 const foot=(p,t)=>{const m=athleteMotion(p,t);return [m.x+Math.sin(m.heading)*.39,m.z+Math.cos(m.heading)*.39]};
 const a=foot(p,sec);
 if(f<=hold)return {x:a[0],z:a[1],y:.28,passing:false};
 const A=foot(p,(slot+hold)*slotMs),B=foot(q,(slot+1)*slotMs),u=(f-hold)/(1-hold);
 const distance=Math.hypot(B[0]-A[0],B[1]-A[1]);
 // Short passes roll. Longer ones bounce with progressively less energy.
 let elapsed=(f-hold)*slotMs*.001,lift=0;
 let velocity=Math.sqrt(2*9.81*clamp((distance-9)*.026,0,.32));
 while(velocity>.18){
  const flight=2*velocity/9.81;
  if(elapsed<flight){lift=elapsed*(velocity-4.905*elapsed);break;}
  elapsed-=flight;velocity*=.53;
 }
 const travel=u+.22*u*(1-u);
 return {x:A[0]+(B[0]-A[0])*travel,z:A[1]+(B[1]-A[1])*travel,y:.28+Math.max(0,lift),passing:true};
}
