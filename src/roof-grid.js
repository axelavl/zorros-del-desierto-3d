// Approximate two-bay roof lattice from supplied aerial reference.
export function roofGrid(lo,hi,front,back,count){
 if(!(hi>lo&&back>front&&Number.isInteger(count)&&count>0))throw Error('Invalid roof bounds');
 const mid=(front+back)/2,boundaries=Array.from({length:count+1},(_,i)=>lo+(hi-lo)*i/count),bays=[];
 for(let i=0;i<count;i++)for(const [v,w] of [[front,mid],[mid,back]])bays.push({a:boundaries[i],b:boundaries[i+1],v,w});
 return {boundaries,depths:[front,mid,back],bays};
}
export function addRoofGrid({side,lo,hi,front,back,count,height,beam,world,rust}){
 const g=roofGrid(lo,hi,front,back,count),L=(a,b,w)=>beam(world(side,...a),world(side,...b),w,rust);
 for(const v of g.depths)L([lo,height,v],[hi,height,v],.155);
 for(const u of g.boundaries)L([u,height,front],[u,height,back],.155);
 for(const {a,b,v,w} of g.bays){L([a,height,v],[b,height,w],.072);L([b,height,v],[a,height,w],.072);}
 return g.bays.length;
}
