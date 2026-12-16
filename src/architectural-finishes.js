import {exitRailEdges,longEdge} from './access-rails.js';
// Detail overlays follow existing geometry; dimensions are photographic estimates.
// Keep all access openings and numbered seating unchanged.
export function addArchitecturalFinishes({S,beam,world,mat,steel,concrete,andesRows,pacLayout,G}){
 const joint=mat(0x92928a,.96),nosing=mat(0xbebaae,.91),paint=mat(0xd8aa29,.86);
 const zinc=mat(0x9fa5a5,.77,.28),bolt=mat(0x858b8b,.78,.4);
 let stairTreads=0,basePlates=0,portalFrames=0;
 const line=(side,a,b,w,m=steel)=>beam(world(side,...a),world(side,...b),w,m);
 function anchor(side,x,y,v){
  S(side,x,y+.018,v,.13,.032,.13,zinc,false);
  for(const dx of [-.044,.044])for(const dz of [-.044,.044])S(side,x+dx,y+.038,v+dz,.020,.015,.020,bolt,false);
  basePlates++;
 }
 function stair(side,r,l,h,front,cut=null){
  const y=1+r*.49,v=front+r*.86,w=h-l,u=(l+h)/2;
  if(w<.48)return;
  // Two contrasting worn nosings per yellow stair, no cover over the opening.
  for(const [dy,dv] of [[.044,-.405],[.272,.025]]){
   S(side,u,y+dy,v+dv,w-.025,.008,.042,paint,false);
   S(side,u,y+dy-.023,v+dv-.018,w-.025,.021,.014,nosing,false);
   stairTreads++;
  }
  if(r%2===0)for(const x of exitRailEdges(cut,[[l,h]]))anchor(side,x,y+.045,v-.43);
 }
 for(let r=0;r<andesRows.length;r++)for(const a of andesRows[r])for(const [l,h] of a.stairs)stair(1,r,l,h,39,a.cut);
 for(let r=0;r<pacLayout.rows.length;r++)for(const a of pacLayout.rows[r])for(const [l,h] of a.stairs)stair(-1,r,l,h,39,a.cut);
 for(const side of [-2,2])for(let r=0;r<G.rows;r++)for(const u of G.aisles){
  const split=r>=G.portalFirst&&r<=G.portalLast,spans=split?[[u-G.halfPortal-.95,u-G.halfPortal],[u+G.halfPortal,u+G.halfPortal+.95]]:[[u-.95,u+.95]];
  for(const [l,h] of spans)stair(side,r,l,h,G.front,split?[u-G.halfPortal,u+G.halfPortal]:null);
 }
 // Concrete reveals and underside joints at access lintels. The aperture
 // remains free: all trim stays at the side walls or above the clear opening.
 function reveal(side,l,h,first,last,front){
  const v=front+(last+1)*.86-.48,y=1+(last+1)*.49,w=h-l,u=(l+h)/2;
  S(side,u,y-.095,v-.24,w,.075,.055,nosing,false);
  S(side,u,y-.32,v-.24,w,.025,.06,joint,false);
  for(const x of [l+.015,h-.015])for(let r=first;r<=last;r++){
   const yr=1+r*.49,vr=front+r*.86;
   // Narrow concrete cap along existing parapet, under the grey handrail.
   S(side,x,yr-.025,vr,.13,.055,.85,nosing,false);
  }
  portalFrames++;
 }
 for(const a of andesRows[4])if(a.cut)reveal(1,...a.cut,4,11,39);
 for(const p of pacLayout.portals)reveal(-1,p.l,p.h,pacLayout.first,pacLayout.last,39);
 // Anchor plates and bolted feet on the outer guards of the long stands.
 for(const [side,rows] of [[1,21],[-1,17]])for(const x of [-longEdge,longEdge])for(let r=0;r<rows;r+=2)anchor(side,x,1+r*.49,39+r*.86-.40);
 return {stairTreads,basePlates,portalFrames};
}
