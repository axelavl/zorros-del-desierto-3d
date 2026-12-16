// Original illustrative match sequence, not a reconstruction of a real game.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function athleteMotion(p,t){
 const moving=!p.keeper&&p.team!==2,sec=t*.001;
 const phase=p.phase||0,w=moving?.44:.34,a=sec*w+phase;
 const rx=moving?3.2: .48,rz=moving?2.0:.32;
 const x=clamp(p.x+rx*Math.sin(a),-50.5,50.5);
 const z=clamp(p.z+rz*Math.cos(a),-35.8,35.8);
 const heading=moving?Math.atan2(rx*Math.cos(a),-rz*Math.sin(a)):Math.atan2(-x,-z);
 return {x,z,heading,stride:moving?.73:.16,gait:sec*(moving?7.1:3.8)+phase};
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
 return {x:A[0]+(B[0]-A[0])*u,z:A[1]+(B[1]-A[1])*u,y:.28+.32*Math.sin(Math.PI*u),passing:true};
}
