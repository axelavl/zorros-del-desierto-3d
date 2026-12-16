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
 for(let r=0;r<layout.rows.length;r++){
  const y=1+r*.49,v=front+r*.86;
  for(const a of layout.rows[r])for(const [l,h] of a.stairs){
   const u=(l+h)/2,w=h-l;
   S(side,u,y+.022,v-.215,w,.044,.43,paint,false);
   S(side,u,y+.1225,v+.215,w,.245,.43,concrete);
   S(side,u,y+.257,v+.215,w,.024,.43,paint,false);
   S(side,u,y+.269,v+.015,w,.018,.06,edge,false);
   for(const [j,x] of [l+.05,h-.05].entries()){
    L([x,y+.04,v-.31],[x,y+.99,v-.31],.045);
    L([x,y+.99,v-.31],[x,y+1.23,v+.12],.048);
    L([x,y+.24,v-.31],[x,y+.48,v+.12],.026);
    const b=layout.rows[r+1]?.find(q=>q.i===a.i);
    const next=b?.stairs.find(q=>Math.abs(q[j]-[l,h][j])<.09);
    if(next){const xx=next[j]+(j===0?.05:-.05);
     L([x,y+1.23,v+.12],[xx,y+1.48,v+.55],.048);
     L([x,y+.48,v+.12],[xx,y+.73,v+.55],.026);
     for(const t of [.25,.5,.75]){const q=x+(xx-x)*t;L([q,y+.48+.25*t,v+.12+.43*t],[q,y+1.23+.25*t,v+.12+.43*t],.014);}
    }else{
     // Terminate with a full grey return panel rather than an isolated post.
     L([x,y+1.23,v+.12],[x,y+1.23,v+.40],.048);
     L([x,y+.48,v+.12],[x,y+.48,v+.40],.026);
     L([x,y+.27,v+.40],[x,y+1.23,v+.40],.045);
    }
    for(const t of [.33,.66])L([x,y+.24+.24*t,v-.31+.43*t],[x,y+.99+.24*t,v-.31+.43*t],.014);
   }
  }
 }
 for(const p of layout.portals){
  const u=(p.l+p.h)/2,w=p.h-p.l,v0=front+layout.first*.86-.43,v1=front+(layout.last+1)*.86-.43;
  const y0=1+(layout.first-1)*.49,y1=1+(layout.last+1)*.49,floor=y0-.65;
  S(side,u,floor-.12,(v0+v1)/2,w,.24,v1-v0,concrete);
  for(const x of [p.l+.06,p.h-.06])for(let r=layout.first;r<=layout.last;r++){const y=1+r*.49,v=front+r*.86;
   S(side,x,(floor+y)/2,v,.12,y-floor,.86,concrete);
   L([x,y+.05,v-.43],[x,y+1,v-.43],.048);
   L([x,y+1,v-.43],[x,y+1.49,v+.43],.053);
   L([x,y+.22,v-.43],[x,y+.71,v+.43],.026);
   for(const t of [.25,.5,.75])L([x,y+.22+t*.49,v-.43+t*.86],[x,y+1+t*.49,v-.43+t*.86],.014);
  }
  // No opaque rear wall: passage continues underneath the upper deck.
  S(side,u,y1-.19,v1-.08,w,.38,.48,concrete);
  S(side,u,y0+.02,v0-.36,w,.04,.72,paint,false);
  for(const x of [p.l+.06,p.h-.06]){
   L([x,y0+.04,v0-.46],[x,y0+1.04,v0-.46],.058);
   L([x,y0+1.04,v0-.46],[x,y0+1.53,v0+.40],.058);
   L([x,y0+.19,v0-.46],[x,y0+.68,v0+.40],.035);
   L([x,y1-.42,v1],[x,y1+.98,v1],.055);
   L([x,y1+.98,v1],[x,y1+.98,v1+.45],.055);
  }
 }
 return {portals:layout.portals.length,stairIntervals:layout.rows.flat().reduce((n,a)=>n+a.stairs.length,0)};
}
