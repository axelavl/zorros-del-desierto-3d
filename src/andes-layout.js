// Andes reconstruction from 99711–99713 and the existing numbered layout.
// Coordinates approximate metres in the model, not a survey.
export function andesRow(plan,r){
 const x=n=>(n-114.5)*.48, out=[];
 for(let i=0;i<6;i++){
  const a=plan[i].rows[r],b=plan[i+1].rows[r];const left=x(a.at(-1))+.245,right=x(b[0])-.245,w=right-left;
  if(w<.58)continue;
  if(r>=4&&r<=11&&w>4.3){const sw=1.15;out.push({i,left,right,stairs:[[left,left+sw],[right-sw,right]],cut:[left+sw,right-sw]});}
  else out.push({i,left,right,stairs:[[left,right]],cut:null});
 }return out;
}
export const andesFrontCenters=[17.5,56.5,173.5,212.5].map(n=>(n-114.5)*.48);
export const andesMasts={centers:[-40.5,-13.5,13.5,40.5],offset:1.65,height:10.65,tiers:4};
export function addAndesAccess(T,scene,{S,beam,world,mat,concrete,steel,dark,plan,rows}){
 const side=1,front=39,paint=mat(0xe1b83a,.91),edge=mat(0xcaa533,.93);
 const L=(a,b,w,m=steel)=>beam(world(side,...a),world(side,...b),w,m);
 // Full yellow half-step treads, including the intermediate split stairs.
 for(let r=0;r<rows.length;r++){const y=1+r*.49,v=front+r*.86;
  for(const a of rows[r])for(const [l,h] of a.stairs){const u=(l+h)/2,w=h-l;
   S(side,u,y+.022,v-.215,w,.044,.43,paint,false);
   S(side,u,y+.1225,v+.215,w,.245,.43,concrete);
   S(side,u,y+.257,v+.215,w,.024,.43,paint,false);
   S(side,u,y+.269,v+.015,w,.018,.06,edge,false);
  }
 }
 // Rails on the outside edges of actual stair spans; no rail goes through a seat.
 for(let r=0;r<rows.length;r++){const y=1+r*.49,v=front+r*.86;
  for(const a of rows[r]){const next=rows[r+1]?.find(b=>b.i===a.i);
   for(const [l,h] of a.stairs)for(const [j,x] of [l+.055,h-.055].entries()){
    L([x,y+.06,v-.32],[x,y+1.00,v-.32],.045);
    L([x,y+1.00,v-.32],[x,y+.99,v],.046);
    L([x,y+.24,v-.32],[x,y+.24,v],.026);
    const span=next?.stairs.find(z=>Math.abs(z[j]-[l,h][j])<.09);
    if(!span){
     L([x,y+1.00,v-.32],[x,y+1.25,v+.40],.05);
     L([x,y+.24,v-.32],[x,y+.49,v+.40],.026);
     L([x,y+.27,v+.40],[x,y+1.25,v+.40],.045);
     for(const t of [.25,.5,.75])L([x,y+.24+.25*t,v-.32+.72*t],[x,y+1+.25*t,v-.32+.72*t],.014);
     continue;
    }
    const xx=span[j]+(j===0?.055:-.055);
    L([x,y+.99,v],[xx,y+1.48,v+.86],.046);
    L([x,y+.24,v],[xx,y+.73,v+.86],.026);
    for(const t of [.25,.50,.75]){const q=x+(xx-x)*t;L([q,y+.24+t*.49,v+t*.86],[q,y+.99+t*.49,v+t*.86],.014);}
   }
  }
 }
 // Six recessed vomitories. Their width follows the plan's gap, with stairs on either side.
 for(const a of rows[4]){if(!a.cut)continue;const [l,h]=a.cut,u=(l+h)/2,w=h-l,v0=front+4*.86-.43,v1=front+12*.86-.43,y0=1+3*.49,y1=1+12*.49,floor=y0-.52;
  S(side,u,floor-.12,(v0+v1)/2,w,.24,v1-v0,concrete);
  for(const x of [l+.065,h-.065]){
   // Walls are tapered to the rake, without blocking the yellow stairs.
   for(let r=4;r<=11;r++){const y=1+r*.49,v=front+r*.86,wallH=y-floor;
    S(side,x,floor+wallH/2,v,.13,wallH,.86,concrete);
    L([x,y+.05,v],[x,y+.98,v],.042);
    if(r<11){L([x,y+.98,v],[x,y+1.47,v+.86],.052);L([x,y+.30,v],[x,y+.79,v+.86],.027);}
   }
  }
  // Recessed dark rear surface and concrete lintel (visual tunnel, not a surveyed passage).
  // No opaque rear wall: passage continues underneath the upper deck.
  S(side,u,y1-.20,v1-.07,w,.40,.52,concrete);
  S(side,u,y0+.018,v0-.39,w,.036,.78,paint,false);
 }
 return {portals:rows[4].filter(x=>x.cut).length,stairIntervals:rows.flat().reduce((n,a)=>n+a.stairs.length,0)};
}
