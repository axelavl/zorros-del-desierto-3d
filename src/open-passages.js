import {longEdge} from './access-rails.js';
// Open-through access tunnels beneath the upper seating tiers.
// Keep the deck under each numbered seat; only the concrete BELOW that deck is removed.
export function openPassages(andesRows,pacLayout,G){
 const a=andesRows[4].filter(q=>q.cut).map(q=>({l:q.cut[0],h:q.cut[1],first:4,last:11,floor:1+3*.49-.52,front:39,rows:21}));
 const p=pacLayout.portals.map(q=>({l:q.l,h:q.h,first:pacLayout.first,last:pacLayout.last,floor:1+(pacLayout.first-1)*.49-.65,front:39,rows:17}));
 const g=G.aisles.map(u=>({l:u-G.halfPortal,h:u+G.halfPortal,first:G.portalFirst,last:G.portalLast,floor:.12,landingY:1+(G.portalFirst-1)*.49+.245,front:G.front,rows:G.rows}));
 return {1:a,"-1":p,2:g,"-2":g};
}
export function splitDeck(l,h,r,passages){
 const open=passages.filter(p=>r>p.last),points=[l,...open.flatMap(p=>[p.l,p.h]).filter(x=>x>l&&x<h),h].sort((a,b)=>a-b);
 return points.slice(1).map((b,i)=>{const a=points[i],mid=(a+b)/2;return {a,b,bridge:open.some(p=>mid>p.l&&mid<p.h)};}).filter(q=>q.b-q.a>.001);
}
export function passageAt(passages,u,pad=0){return passages.some(p=>u>p.l-pad&&u<p.h+pad);}
// Andes and gallery access: a single straight flight recessed into the rear bay.
export function directAccessFlight(p){
 const base=.12,back=p.front+p.rows*.86-.43,top=p.landingY??p.floor;
 const gallery=p.landingY!==undefined,steps=Math.ceil((top-base)/(gallery ? .173:.18));
 const rise=(top-base)/steps,run=gallery ? .31:.28,entry=back+.18;
 // The gallery flight finishes at the pitch end of the tunnel. Its top
 // tread extends the level landing to 1.55 m. The gates stay at the facade.
 const inner=gallery?p.front+p.first*.86-.43+1.55-run:entry-steps*run;
 return {base,back,entry,top,steps,rise,run,outer:inner+steps*run,inner,levels:1,length:steps*run};
}
export const galleryAccessFlight=directAccessFlight;
export function addOpenPassages(passages,{S,beam,world,concrete,steel,mat,corridorLamp,fenceMesh}){
 const plaster=mat(0xe7e5dd,.96),frame=mat(0xbfc3c1,.71,.18);
 const safety=mat(0xe1b83a,.91);
 const nosing=mat(0x95958e,.93),ceilingLight=corridorLamp||mat(0xe1ded4,.65),fixture=mat(0x83898a,.77,.15),joint=mat(0x9c9b91,.96);
 for(const side of [-1,1,-2,2])for(const p of passages[side]){
  const u=(p.l+p.h)/2,w=p.h-p.l,v0=p.front+(p.last+1)*.86-.43,back=p.front+p.rows*.86-.43;
  const direct=side!==-1,flight=direct?directAccessFlight(p):null;
  const gallery=Math.abs(side)===2;
  const floorEnd=gallery?flight.entry:direct?flight.inner:back+.75;
  const floorStart=gallery?flight.outer:v0;
  const mouth=p.front+p.first*.86-.43;
  if(gallery){
   const {top,inner,base}=flight;
   S(side,u,(top+base)/2,(mouth+inner)/2,w-.26,top-base,inner-mouth,concrete);
   // Two short returns protect the seats but keep the descending aisle open.
   for(const dir of [-1,1]){
    const a=u+dir*.95,b=u+dir*(w/2+.035),v=mouth+.04;
    for(const x of [a,b]){
     S(side,x,top+.54,v,.055,1.08,.055,frame);
     S(side,x,top+.035,v,.11,.07,.11,frame);
    }
    for(const h of [.14,1.06])S(side,(a+b)/2,top+h,v,Math.abs(b-a),.05,.05,frame);
    if(fenceMesh)S(side,(a+b)/2,top+.60,v,Math.abs(b-a)-.05,.87,.014,fenceMesh,false);
   }
   // Pale inner faces follow the stepped side walls up to the lintel.
   for(const x of [p.l+.14,p.h-.14])for(let r=p.first;r<=p.last;r++){
    const h=1+r*.49-base-.02;
    S(side,x,base+h/2,p.front+r*.86,.022,h,.86,plaster);
   }
  }else{
   // Finish the climb in the open shaft. Match the rear half-tread of the
   // last uninterrupted aisle row, keeping the existing rear concourse level.
   const top=1+(p.first-1)*.49+.245;
   const count=Math.ceil((top-p.floor)/.175),rise=(top-p.floor)/count;
   const landing=1.20,run=.32;
   S(side,u,p.floor-.12,(mouth+v0)/2,w,.24,v0-mouth,concrete);
   for(let i=0;i<count;i++){
    const depth=i===0?landing:run,end=mouth+landing+i*run;
    const y=top-i*rise;
    S(side,u,(p.floor+y)/2,end-depth/2,w-.26,y-p.floor,depth,concrete);
    S(side,u,y+.006,end-.035,w-.30,.012,.07,safety,false);
   }
  }
  // Level entry from the facade to the first riser.
  S(side,u,p.floor-.12,(floorStart+floorEnd)/2,w,.24,floorEnd-floorStart,concrete);
  // Flush concrete floor joints and skirting below the tread, no obstructions.
  for(let v=floorStart+.8;v<floorEnd-.05;v+=1.65)S(side,u,p.floor+.003,v,w-.16,.006,.014,joint,false);
  for(const x of [p.l+.075,p.h-.075])S(side,x,p.floor+.045,(floorStart+floorEnd)/2,.025,.09,floorEnd-floorStart,joint,false);
  for(const x of [p.l+.07,p.h-.07]){
   for(let r=p.last+1;r<p.rows;r++){
    const y=1+r*.49,v=p.front+r*.86,base=direct?flight.base:p.floor,h=y-.32-base;
    if(h>0)S(side,x,base+h/2,v,.14,h,.86,gallery?plaster:concrete);
   }
  }
  // Flush-mounted fixtures under the existing bridge, not on the open mouth.
  for(let r=p.last+2;r<p.rows;r+=3){
   const y=1+r*.49-.36,v=p.front+r*.86;
   if(y>p.floor+2.1){S(side,u,y,v,.60,.055,.13,fixture,false);S(side,u,y-.035,v,.50,.018,.10,ceilingLight,false);}
  }
  if(direct){
   const {base,inner,outer,steps,rise,run,top}=flight;
   // No second deck or exterior return flight: climb straight from the apron.
   for(let j=0;j<steps;j++){
    const y=top-j*rise,v=inner+(j+.5)*run;
    S(side,u,(y+base)/2,v,w-(gallery ? .26:.16),y-base,run,concrete);
    S(side,u,y+.005,v+run*.42,w-(gallery ? .33:.21),.010,.045,nosing,false);
   }
   if(gallery)continue;
   for(const x of [p.l+.115,p.h-.115]){
    beam(world(side,x,p.floor+.96,inner),world(side,x,base+.96,outer),.048,steel);
    for(const j of [...new Set([...Array.from({length:Math.floor(steps/3)+1},(_,i)=>i*3),steps])]){
     const y=p.floor-j*rise,v=inner+j*run;
     beam(world(side,x,y+.04,v),world(side,x,y+.96,v),.038,steel);
    }
   }
   continue;
  }
  // Pacifico uses its separate continuous concourse and lateral flights.

 }
 return Object.values(passages).reduce((n,p)=>n+p.length,0);
}
export function addEdgeRails({beam,world,steel}){
 // Guard immediately follows the last seat column.
 // Continuous mesh-style protection follows the stepped profile at both ends.
 for(const u of [-longEdge,longEdge]){
  const L=(a,b,w)=>beam(world(1,...a),world(1,...b),w,steel);
  for(let r=0;r<21;r++){
   const v=39+r*.86-.43,y=1+r*.49;
   const nextY=r===20?y:y+.49;
   L([u,y+.06,v],[u,y+1.10,v],.06);
   L([u,y+1.10,v],[u,nextY+1.10,v+.86],.065);
   L([u,y+.18,v],[u,nextY+.18,v+.86],.035);
   for(let k=1;k<6;k++){const t=k/6,yy=y+(nextY-y)*t;L([u,yy+.18,v+t*.86],[u,yy+1.10,v+t*.86],.017);}
  }
  L([u,10.8,56.63],[u,11.9,56.63],.06);
 }
 return 2;
}


