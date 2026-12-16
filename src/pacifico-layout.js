import {exitRailEdges,addExitRail} from './access-rails.js';
// Four outer Pacífico access shafts; approximate dimensions derived from numbered plan.
export function pacificAccess(plan){
 const x=n=>(n-114.5)*.48,pairs=[[7,6],[6,5],[3,2],[2,1]],first=5,last=10;
 const rows=Array.from({length:17},(_,r)=>pairs.map(([a,b],i)=>({i,l:x(Math.max(...plan.find(q=>q.section===a).rows[r]))+.245,h:x(Math.min(...plan.find(q=>q.section===b).rows[r]))-.245})));
 const portals=pairs.map((_,i)=>{const a=rows.slice(first,last+1).map(row=>row[i]);const l=Math.max(...a.map(q=>q.l))+1.02,h=Math.min(...a.map(q=>q.h))-1.02;if(h-l<1.3)throw Error("Portal width");return {i,l,h};});
 return {first,last,portals,rows:rows.map((row,r)=>row.filter(a=>a.h-a.l>=.55).map(a=>{const p=portals[a.i],cut=r>=first&&r<=last?[p.l,p.h]:null;return {...a,cut,stairs:cut?[[a.l,p.l],[p.h,a.h]]:[[a.l,a.h]]};}))};
}
export function addPacificAccess(layout,{S,beam,world,mat,concrete,steel,dark}){
 const side=-1,front=39,paint=mat(0xe1b83a,.91),edge=mat(0xcaa533,.93);
 const L=(a,b,w)=>beam(world(side,...a),world(side,...b),w,steel);
 let railSegments=0;
 for(let r=0;r<layout.rows.length;r++){
  const y=1+r*.49,v=front+r*.86;
  for(const a of layout.rows[r])for(const [l,h] of a.stairs){
   const u=(l+h)/2,w=h-l;
   S(side,u,y+.022,v-.215,w,.044,.43,paint,false);
   S(side,u,y+.1225,v+.215,w,.245,.43,concrete);
   S(side,u,y+.257,v+.215,w,.024,.43,paint,false);
   S(side,u,y+.269,v+.015,w,.018,.06,edge,false);
   for(const x of exitRailEdges(a.cut,[[l,h]])){addExitRail({side,x,y,v,beam,world,steel});railSegments++;}
  }
 }
 for(const p of layout.portals){
  const u=(p.l+p.h)/2,w=p.h-p.l,v0=front+layout.first*.86-.43,v1=front+(layout.last+1)*.86-.43;
  const y0=1+(layout.first-1)*.49,y1=1+(layout.last+1)*.49,floor=y0-.65;
  S(side,u,floor-.12,(v0+v1)/2,w,.24,v1-v0,concrete);
  for(const x of [p.l+.06,p.h-.06])for(let r=layout.first;r<=layout.last;r++){const y=1+r*.49,v=front+r*.86;
   S(side,x,(floor+y)/2,v,.12,y-floor,.86,concrete);

  }
  // No opaque rear wall: passage continues underneath the upper deck.
  S(side,u,y1-.19,v1-.08,w,.38,.48,concrete);
  S(side,u,y0+.02,v0-.36,w,.04,.72,paint,false);
  for(const x of [p.l+.06,p.h-.06]){

   L([x,y1-.42,v1],[x,y1+.98,v1],.055);
   L([x,y1+.98,v1],[x,y1+.98,v1+.45],.055);
  }
 }
 return {railSegments,portals:layout.portals.length,stairIntervals:layout.rows.flat().reduce((n,a)=>n+a.stairs.length,0)};
}
