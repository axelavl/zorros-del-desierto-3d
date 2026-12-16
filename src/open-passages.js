import {longEdge} from './access-rails.js';
// Open-through access tunnels beneath the upper seating tiers.
// Keep the deck under each numbered seat; only the concrete BELOW that deck is removed.
export function openPassages(andesRows,pacLayout,G){
 const a=andesRows[4].filter(q=>q.cut).map(q=>({l:q.cut[0],h:q.cut[1],first:4,last:11,floor:1+3*.49-.52,front:39,rows:21}));
 const p=pacLayout.portals.map(q=>({l:q.l,h:q.h,first:pacLayout.first,last:pacLayout.last,floor:1+(pacLayout.first-1)*.49-.65,front:39,rows:17}));
 const g=G.aisles.map(u=>({l:u-G.halfPortal,h:u+G.halfPortal,first:G.portalFirst,last:G.portalLast,floor:1+(G.portalFirst-1)*.49-.78,front:G.front,rows:G.rows}));
 return {1:a,"-1":p,2:g,"-2":g};
}
export function splitDeck(l,h,r,passages){
 const open=passages.filter(p=>r>p.last),points=[l,...open.flatMap(p=>[p.l,p.h]).filter(x=>x>l&&x<h),h].sort((a,b)=>a-b);
 return points.slice(1).map((b,i)=>{const a=points[i],mid=(a+b)/2;return {a,b,bridge:open.some(p=>mid>p.l&&mid<p.h)};}).filter(q=>q.b-q.a>.001);
}
export function passageAt(passages,u,pad=0){return passages.some(p=>u>p.l-pad&&u<p.h+pad);}
// Gallery access: a single straight flight recessed into the rear structural bay.
export function galleryAccessFlight(p){
 const base=.12,back=p.front+p.rows*.86-.43,steps=Math.ceil((p.floor-base)/.18),rise=(p.floor-base)/steps,run=.28;
 const outer=back+.18,inner=outer-steps*run;
 return {base,back,steps,rise,run,outer,inner,levels:1,length:steps*run};
}
export function addOpenPassages(passages,{S,beam,world,concrete,steel,mat,corridorLamp}){
 const nosing=mat(0x95958e,.93),ceilingLight=corridorLamp||mat(0xe1ded4,.65),fixture=mat(0x83898a,.77,.15),joint=mat(0x9c9b91,.96);
 for(const side of [-1,1,-2,2])for(const p of passages[side]){
  const u=(p.l+p.h)/2,w=p.h-p.l,v0=p.front+(p.last+1)*.86-.43,back=p.front+p.rows*.86-.43;
  const gallery=Math.abs(side)===2,flight=gallery?galleryAccessFlight(p):null;
  const floorEnd=gallery?flight.inner:back+.75;
  // For the end stands the upper floor stops INSIDE the structural footprint.
  S(side,u,p.floor-.12,(v0+floorEnd)/2,w,.24,floorEnd-v0,concrete);
  // Flush concrete floor joints and skirting below the tread, no obstructions.
  for(let v=v0+.8;v<floorEnd-.05;v+=1.65)S(side,u,p.floor+.003,v,w-.16,.006,.014,joint,false);
  for(const x of [p.l+.075,p.h-.075])S(side,x,p.floor+.045,(v0+floorEnd)/2,.025,.09,floorEnd-v0,joint,false);
  for(const x of [p.l+.07,p.h-.07]){
   for(let r=p.last+1;r<p.rows;r++){
    const y=1+r*.49,v=p.front+r*.86,base=gallery?flight.base:p.floor,h=y-.32-base;
    if(h>0)S(side,x,base+h/2,v,.14,h,.86,concrete);
   }
  }
  // Flush-mounted fixtures under the existing bridge, not on the open mouth.
  for(let r=p.last+2;r<p.rows;r+=3){
   const y=1+r*.49-.36,v=p.front+r*.86;
   if(y>p.floor+2.1){S(side,u,y,v,.60,.055,.13,fixture,false);S(side,u,y-.035,v,.50,.018,.10,ceilingLight,false);}
  }
  if(gallery){
   const {base,inner,outer,steps,rise,run}=flight;
   // No second deck or exterior return flight: climb straight from the apron.
   for(let j=0;j<steps;j++){
    const y=p.floor-j*rise,v=inner+(j+.5)*run;
    S(side,u,(y+base)/2,v,w-.16,y-base,run,concrete);
    S(side,u,y+.005,v+run*.42,w-.21,.010,.045,nosing,false);
   }
   for(const x of [p.l+.115,p.h-.115]){
    beam(world(side,x,p.floor+.96,inner),world(side,x,base+.96,outer),.048,steel);
    for(let j=0;j<=steps;j+=3){
     const y=p.floor-j*rise,v=inner+j*run;
     beam(world(side,x,y+.04,v),world(side,x,y+.96,v),.038,steel);
    }
   }
   continue;
  }
  // Pacifico connects to its continuous rear concourse in pacifico-rear.js.
  if(side===-1)continue;
  // Rear landing and short stair down to the exterior concourse.
  S(side,u,p.floor-.12,back+1.10,w,.24,1.55,concrete);
  const base=.21,n=Math.ceil((p.floor-base)/.17),rise=(p.floor-base)/n,run=.29;
  for(let j=0;j<n;j++){const y=p.floor-(j+1)*rise,v=back+1.85+(j+.5)*run;
   S(side,u,(y+base)/2,v,w,Math.max(.035,y-base),run,concrete);
   S(side,u,y+.012,v+run*.38,w,.024,.045,nosing,false);
  }
  for(const x of [p.l+.08,p.h-.08]){
   beam(world(side,x,p.floor+1.02,back+.3),world(side,x,p.floor+1.02,back+1.85),.052,steel);
   for(const k of [0,1])beam(world(side,x,p.floor+.24+.78*k,back+1.85),world(side,x,base+.24+.78*k,back+1.85+n*run),.05,steel);
   for(let j=0;j<=n;j++){
    const y=p.floor-j*rise,v=back+1.85+j*run;
    beam(world(side,x,y+.06,v),world(side,x,y+1.02,v),j%2===0?.045:.018,steel);
   }
   beam(world(side,x,p.floor+.24,back+.3),world(side,x,p.floor+.24,back+1.85),.029,steel);
   for(let v=back+.3;v<=back+1.85;v+=.25)beam(world(side,x,p.floor+.06,v),world(side,x,p.floor+1.02,v),.022,steel);
  }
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

