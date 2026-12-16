// Protect the drop into a recessed access, leaving the seat-side edge unobstructed.
export function exitRailEdges(cut,stairs){
 if(!cut)return [];
 return stairs.flatMap(([l,h])=>[...(Math.abs(h-cut[0])<.025?[h-.035]:[]),...(Math.abs(l-cut[1])<.025?[l+.035]:[])]);
}
export function addExitRail({side,x,y,v,beam,world,steel}){
 const L=(a,b,w)=>beam(world(side,...a),world(side,...b),w,steel);
 for(const h of [.20,1.02])L([x,y+h,v-.43],[x,y+h+.49,v+.43],h>1?.052:.029);
 for(let j=0;j<=4;j++){const t=j/4,yy=y+.49*t,vv=v-.43+.86*t;L([x,yy+.04,vv],[x,yy+1.02,vv],j%4===0?.047:.016);}
}
export const longEdge=54.82;
export const galleryEdge=38.30;
