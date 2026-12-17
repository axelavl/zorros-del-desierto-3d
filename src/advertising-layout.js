// Board runs occupy the existing apron, with separate modules and clear
// circulation at both corners, four stair groups and the dugout/tunnel zone.
export const advertisingHeight=.72;
export function advertisingLayout(accesses){
 const result=[];
 for(const side of [-1,1,-2,2]){
  const end=Math.abs(side)===2,v=end?55.72:36.22,limit=end?34.95:54.50;
  let spans=[[-limit,limit]];
  // Each stair starts 2.45 m before its gate centre; keep its approach
  // and the open swing/landing clear. No board crosses a bench excavation.
  const cuts=accesses.filter(a=>a.side===side).map(a=>[a.center-3.75,a.center+1.35]);
  if(side===-1)cuts.push([-22.6,22.6]);
  for(const [l,h] of cuts)spans=spans.flatMap(([a,b])=>h<=a||l>=b?[[a,b]]:[[a,Math.max(a,l)],[Math.min(b,h),b]].filter(([x,y])=>y-x>1e-6));
  for(const [a,b] of spans){
   const len=b-a;if(len<1.65)continue;
   const n=Math.ceil(len/5.4),cell=len/n;
   for(let j=0;j<n;j++){
    const u=a+(j+.5)*cell,w=cell-.075;
    result.push({side,u,v,w,h:advertisingHeight,base:.17});
   }
  }
 }
 return result;
}
