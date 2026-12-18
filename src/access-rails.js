// Protect the drop into a recessed access, leaving the seat-side edge unobstructed.
export function exitRailEdges(cut,stairs){
 if(!cut)return [];
 return stairs.flatMap(([l,h])=>[...(Math.abs(h-cut[0])<.025?[h-.035]:[]),...(Math.abs(l-cut[1])<.025?[l+.035]:[])]);
}
export function addExitRail({side,x,y,v,beam,world,steel}){
 const L=(a,b,w)=>beam(world(side,...a),world(side,...b),w,steel);
 for(const h of [.20,1.02])L([x,y+h,v-.43],[x,y+h+.49,v+.43],h>1?.052:.029);
 const gallery=Math.abs(side)===2;
 // Fine welded infill follows the slope between the square frame edges.
 if(gallery)for(let k=1;k<8;k++){
  const h=.20+.1025*k;
  L([x,y+h,v-.43],[x,y+h+.49,v+.43],.008);
 }
 const divisions=gallery?8:4;
 for(let j=0;j<=divisions;j++){
  const t=j/divisions,yy=y+.49*t,vv=v-.43+.86*t,post=j===0||j===divisions;
  L([x,yy+(gallery&&!post ? .20:.04),vv],[x,yy+1.02,vv],post ? .047:gallery ? .008:.016);
 }
}
export const longEdge=54.82;
export const galleryEdge=38.30;

// Horizontal safety guard at the leading edge of the upper tread, above the
// clear exit mouth. Connects the two existing drop-facing stair rails.
export function portalCrown(p){
 return {l:p.l-.035,h:p.h+.035,y:1+(p.last+1)*.49,v:p.front+(p.last+1)*.86-.43+.025};
}
export function addPortalCrowns(passages,{S,beam,world,steel,fenceMesh}){
 const counts={};
 for(const [key,list] of Object.entries(passages)){
  const side=Number(key);counts[key]=0;
  for(const p of list){
   const {l,h,y,v}=portalCrown(p),width=h-l;
   const L=(a,b,w)=>beam(world(side,...a),world(side,...b),w,steel);
   for(const yy of [.19,1.02])L([l,y+yy,v],[h,y+yy,v],yy>1?.052:.029);
   const bays=Math.ceil(width/1.25);
   for(let i=0;i<=bays;i++){const u=l+width*i/bays;L([u,y+.04,v],[u,y+1.02,v],.047);}
   for(let i=0;i<bays;i++){
    const w=width/bays;
    S(side,l+w*(i+.5),y+.605,v,w-.045,.79,.018,fenceMesh,false);
   }
   counts[key]++;
  }
 }
 return counts;
}

